<#
    Despliegue de GTI  --  se ejecuta EN EL SERVIDOR (SRV-ALCALDIA).

    Lo invoca scripts\deploy.ps1 por WinRM desde la PC de desarrollo,
    o podes correrlo a mano por RDP:   C:\Sites\deploy-gti.ps1

    Requiere privilegios de administrador.

    Reemplaza al despliegue por ZIP: ahora el codigo llega por git push al
    repositorio bare C:\Sites\repos\gti.git. La version anterior sigue en el
    historial del repositorio si hiciera falta volver a ella.

    REGLAS QUE ESTE SCRIPT NO ROMPE:
      * Nunca toca C:\Sites\sigc ni sus servicios.
      * Nunca ejecuta iisreset: solo detiene y arranca el app pool 'gti'.
      * Nunca escribe en D:\Archivos_Alcaldia (carpetas compartidas).
      * Nunca sobreescribe el .env del servidor (git lo ignora).
      * ELIMINA public\storage si aparece. En GTI las evidencias se sirven
        con autorizacion a traves de MediaFileController; ese enlace las
        publicaria como archivos estaticos y cualquiera con la URL las
        descargaria sin iniciar sesion.
      * ELIMINA public\hot si aparece: obliga al navegador a pedirle los
        assets al servidor de desarrollo de Vite y rompe la interfaz.
#>

[CmdletBinding()]
param(
    [string]   $Branch      = 'main',
    [string]   $SiteRoot    = 'C:\Sites\gti',
    [string]   $BareRepo    = 'C:\Sites\repos\gti.git',
    [string]   $BackupDir   = 'C:\Sites\backups\gti',
    [string]   $AppPool     = 'gti',
    [string[]] $Services    = @('GTI-Queue', 'GTI-Reverb'),
    [string]   $SmokeUrl    = 'http://localhost/',
    [int]      $KeepBackups = 10,
    [switch]   $SkipBackup
)

$ErrorActionPreference = 'Stop'
$inicio = Get-Date
$enMantenimiento = $false   # para no mentir en el mensaje de error

function Paso($n, $t) { Write-Host "`n[$n] $t" -ForegroundColor Cyan }
function Ok($t)       { Write-Host "    OK  $t"  -ForegroundColor Green }
function Aviso($t)    { Write-Host "    !   $t"  -ForegroundColor Yellow }

<#
    Ejecuta un programa externo y decide el exito por el CODIGO DE SALIDA.

    En una sesion remota de WinRM, PowerShell convierte cada linea que un
    ejecutable nativo escribe en stderr en un ErrorRecord. Con
    $ErrorActionPreference = 'Stop' eso aborta el script aunque el programa
    haya terminado bien. git usa stderr para mensajes normales ("Already on
    'main'", progreso), y composer y artisan tambien.
#>
function Invoke-Externo {
    param(
        [Parameter(Mandatory)][string]   $Programa,
        [Parameter(Mandatory)][string[]] $Argumentos,
        [Parameter(Mandatory)][string]   $Descripcion
    )
    $anterior = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $salida = & $Programa @Argumentos 2>&1 | ForEach-Object { "$_" }
        $codigo = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $anterior
    }
    if ($codigo -ne 0) {
        throw ("{0} fallo (codigo {1}):`n{2}" -f $Descripcion, $codigo, (@($salida) -join "`n"))
    }
    return @($salida)
}

# Espera por CONDICION, no por reloj: darle una orden a un app pool que esta
# en transicion devuelve 0x80070425 y la orden se pierde en silencio.
function Set-PoolState {
    param(
        [Parameter(Mandatory)][string] $Name,
        [Parameter(Mandatory)][ValidateSet('Started', 'Stopped')][string] $Target,
        [int] $TimeoutSec = 45
    )
    $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.Elapsed.TotalSeconds -lt $TimeoutSec) {
        $s = (Get-WebAppPoolState -Name $Name).Value
        if ($s -eq $Target) { return }
        if ($s -eq 'Stopped' -and $Target -eq 'Started') { Start-WebAppPool -Name $Name -ErrorAction SilentlyContinue }
        if ($s -eq 'Started' -and $Target -eq 'Stopped') { Stop-WebAppPool  -Name $Name -ErrorAction SilentlyContinue }
        Start-Sleep -Milliseconds 500
    }
    throw "El app pool '$Name' no alcanzo el estado '$Target' en $TimeoutSec s (quedo en $((Get-WebAppPoolState -Name $Name).Value))."
}

function Get-EnvValor {
    param([string] $Ruta, [string] $Clave)
    if (-not (Test-Path $Ruta)) { return $null }
    foreach ($l in (Get-Content $Ruta)) {
        if ($l -match "^\s*$([regex]::Escape($Clave))\s*=\s*(.*)$") {
            return $matches[1].Trim().Trim('"').Trim("'")
        }
    }
    return $null
}

try {
    Import-Module WebAdministration -ErrorAction Stop

    # ---------------------------------------------------------------- 1
    Paso 1 'Comprobaciones previas'
    foreach ($r in @($SiteRoot, $BareRepo, "$SiteRoot\.env")) {
        if (-not (Test-Path $r)) { throw "No existe la ruta requerida: $r" }
    }
    foreach ($c in @('git', 'php', 'composer')) {
        if (-not (Get-Command $c -ErrorAction SilentlyContinue)) {
            throw "'$c' no esta en el PATH del servidor."
        }
    }
    if (-not (Test-Path $BackupDir)) { New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null }
    Ok 'rutas y herramientas presentes'

    # ---------------------------------------------------------------- 2
    Paso 2 'Respaldo de la base de datos'
    if ($SkipBackup) {
        Aviso 'omitido por -SkipBackup'
    }
    else {
        $pgDump = Get-ChildItem 'C:\Program Files\PostgreSQL' -Recurse -Filter pg_dump.exe -ErrorAction SilentlyContinue |
            Select-Object -First 1 -ExpandProperty FullName

        if (-not $pgDump) {
            Aviso 'no se encontro pg_dump.exe; se continua SIN respaldo'
        }
        else {
            $db   = Get-EnvValor "$SiteRoot\.env" 'DB_DATABASE'
            $user = Get-EnvValor "$SiteRoot\.env" 'DB_USERNAME'
            $pass = Get-EnvValor "$SiteRoot\.env" 'DB_PASSWORD'
            $dest = Join-Path $BackupDir ("gti-{0}.sql" -f (Get-Date -Format 'yyyyMMdd-HHmmss'))

            $env:PGPASSWORD = $pass
            try {
                Invoke-Externo $pgDump @('-U', $user, '-h', '127.0.0.1', '-d', $db, '-f', $dest) 'pg_dump' | Out-Null
            }
            finally {
                $env:PGPASSWORD = $null
            }

            if (-not (Test-Path $dest)) { throw "pg_dump no genero $dest" }
            Ok ("respaldo -> {0} ({1:N1} MB)" -f $dest, ((Get-Item $dest).Length / 1MB))

            # Rotacion: conserva los $KeepBackups mas recientes de ESTA carpeta.
            Get-ChildItem $BackupDir -Filter 'gti-*.sql' |
                Sort-Object LastWriteTime -Descending |
                Select-Object -Skip $KeepBackups |
                Remove-Item -Force -ErrorAction SilentlyContinue
        }
    }

    # ---------------------------------------------------------------- 3
    Paso 3 'Modo mantenimiento'
    Push-Location $SiteRoot
    Invoke-Externo 'php' @('artisan', 'down', '--retry=60') 'artisan down' | Out-Null
    $enMantenimiento = $true
    Ok 'aplicacion en mantenimiento'

    # ---------------------------------------------------------------- 4
    Paso 4 'Deteniendo servicios de GTI'
    foreach ($s in $Services) {
        if (Get-Service $s -ErrorAction SilentlyContinue) {
            Stop-Service $s -Force -ErrorAction SilentlyContinue
            Ok "$s detenido"
        }
        else { Aviso "$s no existe" }
    }

    # ---------------------------------------------------------------- 5
    Paso 5 "Actualizando el codigo ($Branch)"
    Invoke-Externo 'git' @("--git-dir=$BareRepo", "--work-tree=$SiteRoot", 'checkout', '-f', $Branch) 'git checkout' | Out-Null
    $commit = (Invoke-Externo 'git' @("--git-dir=$BareRepo", 'rev-parse', '--short', $Branch) 'git rev-parse' |
        Select-Object -Last 1).Trim()
    Ok "codigo en $commit"

    # ---------------------------------------------------------------- 6
    Paso 6 'Proteccion de los archivos servidos'
    # En GTI las evidencias, adjuntos y archivos de la base de conocimiento se
    # sirven por MediaFileController, que verifica sesion y permiso sobre el
    # recurso dueno. El enlace public\storage los publicaria como estaticos
    # servidos por IIS, saltandose ese control.
    if (Test-Path "$SiteRoot\public\storage") {
        Remove-Item "$SiteRoot\public\storage" -Force -Recurse -ErrorAction SilentlyContinue
        Aviso 'se elimino public\storage (publicaria las evidencias sin autorizacion)'
    }
    # public\hot hace que el navegador pida los assets al servidor de
    # desarrollo de Vite, que en produccion no existe.
    if (Test-Path "$SiteRoot\public\hot") {
        Remove-Item "$SiteRoot\public\hot" -Force -ErrorAction SilentlyContinue
        Aviso 'se elimino public\hot (apuntaba al servidor de desarrollo de Vite)'
    }
    Ok 'public\ sin enlaces peligrosos'

    # ---------------------------------------------------------------- 7
    Paso 7 'Dependencias PHP'
    Invoke-Externo 'composer' @('install', '--no-dev', '--optimize-autoloader', '--no-interaction') 'composer install' | Out-Null
    Ok 'composer al dia'

    # ---------------------------------------------------------------- 8
    Paso 8 'Migraciones'
    $mig = Invoke-Externo 'php' @('artisan', 'migrate', '--force') 'artisan migrate'
    $aplicadas = @($mig | Select-String -Pattern 'DONE' -SimpleMatch).Count
    Ok "base de datos migrada ($aplicadas migraciones aplicadas)"

    # ---------------------------------------------------------------- 9
    Paso 9 'Regenerando cachees'
    Invoke-Externo 'php' @('artisan', 'config:clear') 'artisan config:clear' | Out-Null
    Invoke-Externo 'php' @('artisan', 'config:cache') 'artisan config:cache' | Out-Null
    Invoke-Externo 'php' @('artisan', 'route:cache')  'artisan route:cache'  | Out-Null
    Invoke-Externo 'php' @('artisan', 'view:cache')   'artisan view:cache'   | Out-Null
    Ok 'config, rutas y vistas cacheadas'

    # --------------------------------------------------------------- 10
    Paso 10 'Levantando servicios'
    foreach ($s in $Services) {
        if (Get-Service $s -ErrorAction SilentlyContinue) {
            Start-Service $s
            Ok "$s iniciado"
        }
    }

    # --------------------------------------------------------------- 11
    Paso 11 "Reciclando el app pool '$AppPool'"
    # NUNCA iisreset: eso tumbaria tambien a SIGC.
    Set-PoolState -Name $AppPool -Target Stopped
    Set-PoolState -Name $AppPool -Target Started
    Ok 'app pool reciclado (SIGC intacto)'

    # --------------------------------------------------------------- 12
    Paso 12 'Saliendo de mantenimiento'
    Invoke-Externo 'php' @('artisan', 'up') 'artisan up' | Out-Null
    $enMantenimiento = $false
    Ok 'aplicacion en linea'

    # --------------------------------------------------------------- 13
    Paso 13 'Prueba de humo'
    $intentos = 0
    $ok = $false
    while ($intentos -lt 6 -and -not $ok) {
        try {
            $r = Invoke-WebRequest $SmokeUrl -UseBasicParsing -TimeoutSec 20
            if ($r.StatusCode -eq 200) {
                $ok = $true
                Ok "$SmokeUrl -> HTTP 200 ($($r.RawContentLength) bytes)"
            }
        }
        catch { Start-Sleep -Seconds 2 }
        $intentos++
    }
    if (-not $ok) { throw "La prueba de humo fallo: $SmokeUrl no devolvio 200." }

    Pop-Location
    Write-Host ("`nDESPLIEGUE OK  -  commit {0}  -  {1:N0} s" -f $commit, ((Get-Date) - $inicio).TotalSeconds) -ForegroundColor Green
    exit 0
}
catch {
    Write-Host "`nDESPLIEGUE FALLIDO" -ForegroundColor Red
    Write-Host "  $($_.Exception.Message)" -ForegroundColor Red
    if ($enMantenimiento) {
        Write-Host "`n  La aplicacion QUEDA EN MANTENIMIENTO a proposito." -ForegroundColor Yellow
        Write-Host "  Volve a ejecutar el despliegue: los pasos son idempotentes y" -ForegroundColor Yellow
        Write-Host "  al terminar levanta los servicios y sale de mantenimiento." -ForegroundColor Yellow
        Write-Host "  Para forzar la salida a mano:  cd $SiteRoot ; php artisan up" -ForegroundColor Yellow
    }
    else {
        Write-Host "`n  Fallo ANTES de entrar en mantenimiento: la aplicacion sigue" -ForegroundColor Yellow
        Write-Host "  en linea y sin cambios. No hay nada que revertir." -ForegroundColor Yellow
    }
    exit 1
}
