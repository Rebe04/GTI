<#
    Despliegue de GTI  --  se ejecuta EN TU PC DE DESARROLLO.

    USO DIARIO:
        .\scripts\deploy.ps1

    PRIMERA VEZ (pide el servidor destino, configura WinRM y guarda las credenciales):
        .\scripts\deploy.ps1 -Configurar

    SERVIDOR DESTINO:
        Se lee de scripts\deploy.config.json (no versionado; plantilla en
        deploy.config.example.json) o de los parametros -Server / -ServerFQDN.

    QUE HACE:
        1. Verifica que estes en la rama correcta y sin cambios sin commitear.
        2. Compila los assets con las variables de produccion.
        3. Empuja el codigo al repositorio bare del servidor (por SMB).
        4. Copia public\build al servidor (git lo ignora, no viaja en el push).
        5. Dispara C:\Sites\deploy-gti.ps1 EN el servidor, por WinRM.

    POR QUE WINRM Y NO UN HOOK post-receive:
        Con un remoto UNC, git ejecuta receive-pack en ESTA maquina, no en el
        servidor: un hook post-receive correria aca, donde no hay ni PHP ni los
        servicios. WinRM (puerto 5985, ya abierto) ejecuta de verdad alla, sin
        abrir ningun puerto nuevo en el controlador de dominio.

    REEMPLAZA a build-update.ps1 + ZIP + copia manual. Ese flujo sigue
    disponible en scripts\build-update.ps1 por si alguna vez hace falta.
#>

[CmdletBinding()]
param(
    [string] $Branch     = 'main',
    [string] $Server,
    [string] $ServerFQDN,
    [string] $Remoto     = 'prod',
    [switch] $Configurar,
    [switch] $SinBuild,
    [switch] $SinRespaldo
)

$ErrorActionPreference = 'Stop'
$raiz       = Split-Path $PSScriptRoot -Parent
$credFile   = Join-Path $env:USERPROFILE '.gti-deploy-cred.xml'
$credSigc   = Join-Path $env:USERPROFILE '.sigc-deploy-cred.xml'
$configFile = Join-Path $PSScriptRoot 'deploy.config.json'

# Servidor destino: parametros explicitos > scripts\deploy.config.json.
$dominio = ''
$urlSitio = ''
if (Test-Path $configFile) {
    $cfg = Get-Content $configFile -Raw -Encoding UTF8 | ConvertFrom-Json
    if (-not $Server     -and $cfg.server)     { $Server     = $cfg.server }
    if (-not $ServerFQDN -and $cfg.serverFqdn) { $ServerFQDN = $cfg.serverFqdn }
    if ($cfg.dominio) { $dominio = $cfg.dominio }
    if ($cfg.url)     { $urlSitio = $cfg.url }
}
if ($Configurar -and -not $Server) {
    Write-Host "`nNo existe scripts\deploy.config.json; se crea ahora." -ForegroundColor Cyan
    $Server     = (Read-Host '  Nombre del servidor de produccion (ej. SRV-WEB01)').Trim()
    $ServerFQDN = (Read-Host "  FQDN del servidor [$Server]").Trim()
    $dominio    = (Read-Host '  Dominio Windows para las credenciales (ej. MIDOMINIO; vacio si no aplica)').Trim()
    if (-not $Server) { throw 'El nombre del servidor es obligatorio.' }
    if (-not $ServerFQDN) { $ServerFQDN = $Server }
    $urlSitio   = (Read-Host "  URL del sitio para mostrar al final [http://$Server]").Trim()
    if (-not $urlSitio) { $urlSitio = "http://$Server" }
    @{ server = $Server; serverFqdn = $ServerFQDN; dominio = $dominio; url = $urlSitio } |
        ConvertTo-Json | Set-Content $configFile -Encoding UTF8
    Write-Host "    OK  guardado en $configFile" -ForegroundColor Green
}
if (-not $Server) {
    throw 'Falta el servidor destino. Ejecuta .\scripts\deploy.ps1 -Configurar, o pasa -Server (y -ServerFQDN), o crea scripts\deploy.config.json a partir de deploy.config.example.json.'
}
if (-not $ServerFQDN) { $ServerFQDN = $Server }
if (-not $urlSitio)   { $urlSitio = "http://$Server" }

$uncBuild  = "\\$Server\C`$\Sites\gti\public\build"
$uncDeploy = "\\$Server\C`$\Sites\deploy-gti.ps1"

function Paso($n, $t) { Write-Host "`n[$n] $t" -ForegroundColor Cyan }
function Ok($t)       { Write-Host "    OK  $t"  -ForegroundColor Green }
function Aviso($t)    { Write-Host "    !   $t"  -ForegroundColor Yellow }

# El proveedor WSMan: solo existe si el servicio WinRM del CLIENTE esta
# corriendo. Arrancarlo NO abre ningun puerto de escucha: los listeners solo
# se crean con "winrm quickconfig", que aca no se usa.
function Confirm-ServicioWinRM {
    $svc = Get-Service WinRM -ErrorAction Stop
    if ($svc.StartType -eq 'Disabled') { Set-Service WinRM -StartupType Manual }
    if ($svc.Status -ne 'Running') { Start-Service WinRM }

    $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.Elapsed.TotalSeconds -lt 30) {
        if ((Get-Service WinRM).Status -eq 'Running' -and (Test-Path 'WSMan:\localhost\Client')) { return }
        Start-Sleep -Milliseconds 500
    }
    throw 'El servicio WinRM no llego a estar disponible. Arrancalo a mano con:  Start-Service WinRM'
}

# ---------------------------------------------------------------------------
#  MODO CONFIGURACION  (ejecutar una sola vez, como Administrador)
# ---------------------------------------------------------------------------
if ($Configurar) {
    Write-Host "`n=== CONFIGURACION INICIAL DEL DESPLIEGUE DE GTI ===" -ForegroundColor Cyan

    Paso 1 'Preparando el cliente WinRM'
    Confirm-ServicioWinRM
    Set-Service WinRM -StartupType Automatic
    Ok 'servicio WinRM disponible'

    Paso 2 'Agregando el servidor a TrustedHosts'
    $actual = ''
    try { $actual = (Get-Item 'WSMan:\localhost\Client\TrustedHosts' -ErrorAction Stop).Value } catch { $actual = '' }
    $nuevos = @($Server, $ServerFQDN) | Where-Object { $actual -notlike "*$_*" }
    if ($nuevos) {
        $valor = ((@($actual) + $nuevos) | Where-Object { $_ }) -join ','
        Set-Item WSMan:\localhost\Client\TrustedHosts -Value $valor -Force
        Ok "TrustedHosts = $valor"
    }
    else { Ok "ya estaba configurado: $actual" }

    Paso 3 'Credenciales'
    if (Test-Path $credSigc) {
        Copy-Item $credSigc $credFile -Force
        Ok 'reutilizadas las credenciales ya guardadas para SIGC'
    }
    else {
        if ($dominio) { Write-Host "    Usa el formato  $dominio\tu_usuario" -ForegroundColor Gray }
        $nueva = Get-Credential -Message 'Administrador del dominio para desplegar GTI'
        $nueva | Export-CliXml -Path $credFile
        Ok "guardadas en $credFile"
        Aviso 'Ese archivo solo lo puede descifrar tu usuario en esta maquina.'
    }
    $cred = Import-CliXml -Path $credFile

    Paso 4 'Probando la conexion WinRM'
    $r = Invoke-Command -ComputerName $Server -Credential $cred -ScriptBlock { $env:COMPUTERNAME }
    Ok "WinRM responde desde: $r"

    Paso 5 'Probando el acceso SMB'
    $u = $cred.UserName
    $p = $cred.GetNetworkCredential().Password
    cmd /c "net use \\$Server\C`$ /user:$u $p /persistent:yes" | Out-Null
    if (Test-Path "\\$Server\C`$\Sites") { Ok "acceso a \\$Server\C`$\Sites confirmado" }
    else { throw "No se llega a \\$Server\C`$\Sites" }

    Write-Host "`nListo. De ahora en adelante alcanza con:  .\scripts\deploy.ps1`n" -ForegroundColor Green
    exit 0
}

# ---------------------------------------------------------------------------
#  DESPLIEGUE
# ---------------------------------------------------------------------------
$inicio = Get-Date
Set-Location $raiz

Paso 1 'Verificando el estado del repositorio'
$ramaActual = (& git rev-parse --abbrev-ref HEAD).Trim()
if ($ramaActual -ne $Branch) {
    throw "Estas en la rama '$ramaActual' y se despliega '$Branch'. Cambiate con:  git checkout $Branch"
}
$sucio = & git status --porcelain
if ($sucio) {
    Write-Host $sucio -ForegroundColor Yellow
    throw 'Hay cambios sin commitear. Comiteelos o descartalos antes de desplegar.'
}
if (-not ((& git remote) -contains $Remoto)) {
    throw "No existe el remoto '$Remoto'. Agregalo con:  git remote add $Remoto '//$Server/C`$/Sites/repos/gti.git'"
}
$commit = (& git rev-parse --short HEAD).Trim()
Ok "rama $Branch limpia, commit $commit"

Paso 2 'Credenciales'
if (-not (Test-Path $credFile)) {
    throw 'No hay credenciales guardadas. Ejecuta primero:  .\scripts\deploy.ps1 -Configurar'
}
$cred = Import-CliXml -Path $credFile
Confirm-ServicioWinRM
Ok "usuario $($cred.UserName)"

Paso 3 'Compilando los assets de produccion'
if ($SinBuild) {
    Aviso 'omitido por -SinBuild'
}
else {
    if (-not (Test-Path (Join-Path $raiz '.env.production.local'))) {
        throw 'Falta .env.production.local. Sin el, VITE_REVERB_HOST se compila apuntando a localhost y las notificaciones en vivo no funcionan en produccion.'
    }
    & npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build fallo con codigo $LASTEXITCODE" }

    # Verificacion: el host del WebSocket NO debe quedar quemado como localhost.
    # Si eso pasa, el navegador de los funcionarios intenta conectarse a su
    # propia maquina y las notificaciones en vivo fallan sin ningun error
    # visible en el servidor. echo.js debe caer en window.location.hostname.
    $assets = Get-ChildItem (Join-Path $raiz 'public\build\assets') -Filter '*.js' -ErrorAction SilentlyContinue
    if (-not $assets) { throw 'No se generaron assets en public\build\assets' }
    $culpables = @($assets | Where-Object { (Get-Content $_.FullName -Raw) -match 'wsHost:.{0,2}localhost' })
    if ($culpables.Count -gt 0) {
        throw "El bundle quedo con wsHost=localhost ($($culpables[0].Name)). Vacia VITE_REVERB_HOST en .env.production.local."
    }
    Ok "assets compilados y verificados ($($assets.Count) archivos)"
}

Paso 4 "Enviando el codigo al servidor (git push $Remoto $Branch)"
& git push $Remoto $Branch
if ($LASTEXITCODE -ne 0) { throw "git push fallo con codigo $LASTEXITCODE" }
Ok 'codigo enviado'

Paso 5 'Copiando los assets compilados'
# /MIR refleja el contenido: borra del destino lo que ya no exista en origen.
# Imprescindible porque los nombres llevan hash y si no se acumularian sin fin.
& robocopy (Join-Path $raiz 'public\build') $uncBuild /MIR /NFL /NDL /NJH /NJS /R:2 /W:2 | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy fallo con codigo $LASTEXITCODE" }
Ok "assets copiados a $uncBuild"

Paso 6 'Sincronizando el script de despliegue del servidor'
# C:\Sites\deploy-gti.ps1 vive FUERA del web root y por lo tanto no lo
# actualiza el checkout. Se copia desde aca para que no quede atras.
Copy-Item (Join-Path $raiz 'scripts\deploy-gti.ps1') -Destination $uncDeploy -Force
Ok 'C:\Sites\deploy-gti.ps1 al dia'

Paso 7 'Ejecutando el despliegue EN el servidor (WinRM)'
$salida = Invoke-Command -ComputerName $Server -Credential $cred -ArgumentList $Branch, $SinRespaldo.IsPresent -ScriptBlock {
    param($rama, $sinRespaldo)
    # Hashtable, no array: el splatting de array pasa los elementos como
    # argumentos POSICIONALES y terminarian en los parametros equivocados.
    $parametros = @{ Branch = $rama }
    if ($sinRespaldo) { $parametros['SkipBackup'] = $true }
    & 'C:\Sites\deploy-gti.ps1' @parametros
    if ($LASTEXITCODE -ne 0) { throw "deploy-gti.ps1 termino con codigo $LASTEXITCODE" }
}
$salida | ForEach-Object { Write-Host "    | $_" }

Write-Host ("`nDESPLIEGUE COMPLETO  -  commit {0}  -  {1:N0} s" -f $commit, ((Get-Date) - $inicio).TotalSeconds) -ForegroundColor Green
Write-Host "    $urlSitio`n" -ForegroundColor Green
