# =============================================================================
# build-update.ps1 — Empaqueta la actualización de GTI (se ejecuta en el PC dev)
#
# Uso:   .\scripts\build-update.ps1
# Salida: C:\Temp\gti-deploy\gti-update.zip  → copiar al servidor y ejecutar
#         allá C:\Sites\deploy-gti.ps1 (ver scripts\deploy-gti.ps1)
#
# El ZIP NUNCA incluye: .git, node_modules, storage (pisaría evidencias/logs
# de producción), .env (pisaría la config de producción), public\hot (rompería
# los assets: producción intentaría cargar el dev server de Vite) ni
# bootstrap\cache (contiene rutas absolutas del PC dev).
# =============================================================================
param(
    [string]$StageDir = "C:\Temp\gti-stage",
    [string]$ZipPath  = "C:\Temp\gti-deploy\gti-update.zip"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot

Write-Host "=== GTI: empaquetando actualizacion ===" -ForegroundColor Cyan
Write-Host "Proyecto: $ProjectRoot"

# --- 1. Compilar assets del frontend -----------------------------------------
Write-Host "`n[1/4] npm run build..." -ForegroundColor Yellow
Push-Location $ProjectRoot
try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build fallo (exit $LASTEXITCODE). Abortando." }
} finally {
    Pop-Location
}
if (-not (Test-Path (Join-Path $ProjectRoot "public\build\manifest.json"))) {
    throw "No existe public\build\manifest.json tras el build. Abortando."
}

# --- 2. Copiar a staging (evita bloqueos de archivos por el dev server) ------
Write-Host "`n[2/4] Copiando a staging $StageDir..." -ForegroundColor Yellow
if (Test-Path $StageDir) { Remove-Item $StageDir -Recurse -Force }

# robocopy: exit codes 0-7 = OK, >=8 = error
robocopy $ProjectRoot $StageDir /E /NFL /NDL /NJH /NP `
    /XD "$ProjectRoot\.git" "$ProjectRoot\node_modules" "$ProjectRoot\storage" `
        "$ProjectRoot\bootstrap\cache" "$ProjectRoot\docs" "$ProjectRoot\.claude" `
    /XF ".env" ".env.backup" "hot"
if ($LASTEXITCODE -ge 8) { throw "robocopy fallo (exit $LASTEXITCODE). Abortando." }

# Cinturón y tirantes: verificar exclusiones críticas
foreach ($peligroso in @("storage", "public\hot", ".env")) {
    if (Test-Path (Join-Path $StageDir $peligroso)) {
        throw "PELIGRO: '$peligroso' quedo en el staging. Abortando para no pisar produccion."
    }
}

# --- 3. Comprimir -------------------------------------------------------------
Write-Host "`n[3/4] Creando ZIP $ZipPath..." -ForegroundColor Yellow
$zipDir = Split-Path -Parent $ZipPath
if (-not (Test-Path $zipDir)) { New-Item -ItemType Directory -Force -Path $zipDir | Out-Null }
if (Test-Path $ZipPath) { Remove-Item $ZipPath -Force }
Compress-Archive -Path "$StageDir\*" -DestinationPath $ZipPath -Force

# --- 4. Resumen ---------------------------------------------------------------
$sizeMB = [math]::Round((Get-Item $ZipPath).Length / 1MB, 1)
Write-Host "`n[4/4] Listo: $ZipPath ($sizeMB MB)" -ForegroundColor Green
Write-Host @"

Siguientes pasos:
  1. Copia el ZIP al servidor (RDP o red):  C:\Temp\gti-update.zip
  2. En el servidor (PowerShell como Administrador):
       C:\Sites\deploy-gti.ps1
     (o con ruta explicita:  C:\Sites\deploy-gti.ps1 -ZipPath "C:\Temp\gti-update.zip")
"@ -ForegroundColor Cyan

# robocopy deja $LASTEXITCODE=1 (exito) y contaminaria el exit code del script
exit 0
