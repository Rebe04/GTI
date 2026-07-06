# =============================================================================
# deploy-gti.ps1 — Aplica una actualización de GTI (se ejecuta EN EL SERVIDOR)
#
# Instalación (una sola vez):  copiar este archivo a C:\Sites\deploy-gti.ps1
# Uso:   C:\Sites\deploy-gti.ps1
#        C:\Sites\deploy-gti.ps1 -ZipPath "C:\Temp\gti-update.zip"
#
# Requiere PowerShell como Administrador (controla servicios GTI-Queue/Reverb).
# Si algo falla a mitad de camino, la app QUEDA en mantenimiento a propósito:
# revisa el error, corrígelo y vuelve a ejecutar el script.
# =============================================================================
param(
    [string]$ZipPath = "C:\Temp\gti-update.zip",
    [string]$AppDir  = "C:\Sites\gti"
)

$ErrorActionPreference = "Stop"

function Invoke-Artisan {
    param([string[]]$Args)
    & php "$AppDir\artisan" @Args
    if ($LASTEXITCODE -ne 0) { throw "php artisan $($Args -join ' ') fallo (exit $LASTEXITCODE)." }
}

if (-not (Test-Path $ZipPath)) { throw "No existe el ZIP: $ZipPath" }
if (-not (Test-Path "$AppDir\artisan")) { throw "No parece haber una instalacion de GTI en $AppDir" }

Write-Host "=== Desplegando GTI desde $ZipPath ===" -ForegroundColor Cyan
Set-Location $AppDir

# --- 1. Modo mantenimiento ----------------------------------------------------
Write-Host "`n[1/7] Activando modo mantenimiento..." -ForegroundColor Yellow
Invoke-Artisan @("down")

# --- 2. Detener servicios -----------------------------------------------------
Write-Host "`n[2/7] Deteniendo servicios GTI-Queue y GTI-Reverb..." -ForegroundColor Yellow
foreach ($svc in @("GTI-Queue", "GTI-Reverb")) {
    try { Stop-Service $svc -Force -ErrorAction Stop } catch {
        Write-Host "  (aviso: no se pudo detener '$svc': $($_.Exception.Message))" -ForegroundColor DarkYellow
    }
}

# --- 3. Extraer el nuevo código -----------------------------------------------
# El ZIP viene de scripts\build-update.ps1 y NO incluye storage\ ni .env,
# por lo que la extracción no toca datos ni configuración de producción.
Write-Host "`n[3/7] Extrayendo codigo nuevo..." -ForegroundColor Yellow
Expand-Archive -Path $ZipPath -DestinationPath $AppDir -Force

# --- 4. Seguridad: nunca debe existir el symlink public\storage ni public\hot -
# public\storage serviría las evidencias como estáticos y saltaría la
# autorización de MediaFileController (IDOR). public\hot rompería los assets.
Write-Host "`n[4/7] Verificando public\storage y public\hot..." -ForegroundColor Yellow
foreach ($ruta in @("$AppDir\public\storage", "$AppDir\public\hot")) {
    if (Test-Path $ruta) {
        Remove-Item $ruta -Force -Recurse
        Write-Host "  Eliminado: $ruta" -ForegroundColor DarkYellow
    }
}

# --- 5. Dependencias y migraciones ---------------------------------------------
Write-Host "`n[5/7] composer install + migraciones..." -ForegroundColor Yellow
composer install --no-dev --optimize-autoloader --no-interaction
if ($LASTEXITCODE -ne 0) { throw "composer install fallo (exit $LASTEXITCODE)." }
Invoke-Artisan @("migrate", "--force")

# --- 6. Regenerar cachés (limpiar antes para no arrastrar config vieja) --------
Write-Host "`n[6/7] Regenerando caches..." -ForegroundColor Yellow
Invoke-Artisan @("config:clear")
Invoke-Artisan @("route:clear")
Invoke-Artisan @("view:clear")
Invoke-Artisan @("config:cache")
Invoke-Artisan @("route:cache")
Invoke-Artisan @("view:cache")

# --- 7. Reiniciar servicios y salir de mantenimiento ---------------------------
Write-Host "`n[7/7] Reiniciando servicios y levantando la app..." -ForegroundColor Yellow
Start-Service "GTI-Queue"
Start-Service "GTI-Reverb"
Invoke-Artisan @("up")

# --- Verificación post-deploy ---------------------------------------------------
Write-Host "`n=== Deploy completado ===" -ForegroundColor Green
Get-Service "GTI-Queue", "GTI-Reverb", "W3SVC" | Select-Object Name, Status | Format-Table -AutoSize

if (Test-Path "$AppDir\public\storage") {
    Write-Host "ALERTA: public\storage existe — las evidencias quedarian publicas. Eliminalo." -ForegroundColor Red
}
Write-Host @"
Verifica en el navegador:
  - http://IP_DEL_SERVIDOR            -> la app carga
  - http://IP_DEL_SERVIDOR/.env       -> 403/404
  - http://IP_DEL_SERVIDOR/storage/1/archivo.jpg -> redirige a /login
"@ -ForegroundColor Cyan
