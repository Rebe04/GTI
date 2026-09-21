# Guía de Despliegue — GTI en HP ProLiant MicroServer Gen8 (Windows Server)

> **Leer esto primero.** Las FASES 1 a 7 documentan la **instalación desde cero**
> (útil para un servidor nuevo). Para el día a día andá directo a
> [Flujo de actualización](#flujo-de-actualización-de-ahora-en-adelante): hoy
> alcanza con `npm run deploy`.
>
> Si en el servidor GTI **convive con otros sistemas** (p. ej. SIGC), nada de
> `iisreset` ni de tocar sus carpetas compartidas: reciclá únicamente el app
> pool `gti`.

## Arquitectura objetivo

```
Windows Server
├── IIS (puerto 80/443)  →  C:\Sites\gti\public\   ← única carpeta web-accesible
├── PHP 8.3 FastCGI (NTS)
├── PostgreSQL 16
├── Servicio "GTI-Queue"    (NSSM → php artisan queue:work)
├── Servicio "GTI-Reverb"   (NSSM → php artisan reverb:start)
└── Task Scheduler          (php artisan schedule:run — cada 1 minuto)
```

> **Protección del código fuente:** IIS solo expone `public\`. Todo el resto
> (`app\`, `routes\`, `resources\`, `.env`, etc.) queda fuera del web root y
> no es accesible desde el navegador. OPcache compila PHP en memoria.

---

## FASE 1 — Preparar el paquete en tu PC local ✅ COMPLETADA

> Ejecutada el 16/04/2026 — `public/build/` generado (3322 módulos).
> ZIP disponible en `C:\Temp\gti-deploy\gti-deploy.zip` (39.6 MB — incluye `vendor/`).

### 1.1 Compilar los assets del frontend ✅

```powershell
cd "<ruta-local-del-proyecto>"
npm run build
```

Genera `public/build/` con todos los JS/CSS minificados y hasheados.

### 1.2 Crear el ZIP de despliegue ✅

Comprime la carpeta del proyecto completa (incluyendo `public/build/`).
Excluye: `.git\`, `node_modules\`.

```powershell
$source = "<ruta-local-del-proyecto>"
$dest   = "C:\Temp\gti-deploy\gti-deploy.zip"
$items  = Get-ChildItem -Path $source -Force |
    Where-Object { $_.Name -notin @('.git', 'node_modules') }
Compress-Archive -Path ($items.FullName) -DestinationPath $dest -Force
```

---

## FASE 2 — Instalar prerequisitos en Windows Server

> Conéctate al servidor por RDP y ejecuta todo como **Administrador**.

### 2.1 Instalar IIS con CGI

```powershell
Install-WindowsFeature -Name Web-Server, Web-CGI, Web-Url-Auth, Web-Windows-Auth `
    -IncludeManagementTools
```

### 2.2 Instalar PHP 8.3 NTS x64

1. Descarga **PHP 8.3 NTS x64** desde https://windows.php.net/download
   — el ZIP `php-8.3.x-nts-Win32-vs16-x64.zip`
2. Extrae en `C:\PHP83\`
3. Copia `php.ini-production` → `php.ini`
4. Edita `C:\PHP83\php.ini` y ajusta lo siguiente:

```ini
; Extensiones — quitar el ";" de cada línea:
extension=bz2
extension=curl
extension=fileinfo
extension=gd
extension=intl
extension=mbstring
extension=exif
extension=openssl
extension=pdo_pgsql
extension=pgsql
extension=sodium
extension=zip

; Configuración de producción
error_reporting = E_ALL & ~E_DEPRECATED & ~E_STRICT
display_errors = Off
log_errors = On
error_log = C:\Sites\gti\storage\logs\php_errors.log
upload_max_filesize = 20M
post_max_size = 25M
; Opcional pero recomendado: sin esto el temporal cae en C:\Windows\Temp, donde
; el app pool puede crear archivos pero no listar la carpeta y realpath()
; devuelve false (cualquier código que use storeAs()/getRealPath() falla con
; "Path cannot be empty"). La app ya evita esa dependencia, pero un temporal
; propio con permisos completos para IIS AppPool\gti evita sorpresas:
;   mkdir C:\Sites\gti\storage\tmp ; icacls C:\Sites\gti\storage\tmp /grant "IIS AppPool\gti:(OI)(CI)M"
upload_tmp_dir = C:\Sites\gti\storage\tmp
max_execution_time = 120
date.timezone = America/El_Salvador

; OPcache — mejora rendimiento y oculta código fuente en memoria
opcache.enable = 1
opcache.memory_consumption = 128
opcache.interned_strings_buffer = 8
opcache.max_accelerated_files = 10000
opcache.revalidate_freq = 60
opcache.validate_timestamps = 0
```

5. Agregar PHP al PATH del sistema:

```powershell
$path = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
[System.Environment]::SetEnvironmentVariable("Path", $path + ";C:\PHP83", "Machine")
# Verificar en una nueva terminal:
php -v
```

### 2.3 Instalar PostgreSQL 16

1. Descarga el instalador desde https://www.enterprisedb.com/downloads/postgres-postgresql-downloads
2. Instala con usuario `postgres` — **anota la contraseña**
3. Crea la base de datos:

```powershell
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres
```

```sql
CREATE DATABASE gestion_ti;
CREATE USER gti_user WITH ENCRYPTED PASSWORD 'TuPasswordSegura123!';
GRANT ALL PRIVILEGES ON DATABASE gestion_ti TO gti_user;
\q
```

### 2.4 Instalar Composer

```powershell
Invoke-WebRequest -Uri "https://getcomposer.org/Composer-Setup.exe" -OutFile "C:\Temp\ComposerSetup.exe"
Start-Process "C:\Temp\ComposerSetup.exe" -Wait
# El instalador detecta PHP automáticamente
composer --version
```

### 2.5 Instalar NSSM (gestor de servicios de Windows)

```powershell
Invoke-WebRequest -Uri "https://nssm.cc/release/nssm-2.24.zip" -OutFile "C:\Temp\nssm.zip"
Expand-Archive "C:\Temp\nssm.zip" -DestinationPath "C:\Temp\nssm"
Copy-Item "C:\Temp\nssm\nssm-2.24\win64\nssm.exe" -Destination "C:\Windows\System32\nssm.exe"
nssm version
```

### 2.6 Instalar URL Rewrite Module para IIS

```powershell
Invoke-WebRequest `
  -Uri "https://download.microsoft.com/download/1/2/8/128E2E22-C1B9-44A4-BE2A-5859ED1D4592/rewrite_amd64_en-US.msi" `
  -OutFile "C:\Temp\rewrite.msi"
Start-Process msiexec.exe -ArgumentList "/i C:\Temp\rewrite.msi /quiet" -Wait
```

---

## FASE 3 — Desplegar el código fuente

### 3.1 Copiar y extraer el paquete

```powershell
New-Item -ItemType Directory -Force -Path "C:\Sites\gti"
Expand-Archive -Path "C:\Temp\gti-deploy.zip" -DestinationPath "C:\Sites\gti" -Force
```

### 3.2 Instalar dependencias PHP (sin paquetes de desarrollo)

```powershell
cd C:\Sites\gti
composer install --no-dev --optimize-autoloader
```

### 3.3 Configurar el .env de producción

```powershell
Copy-Item ".env.production.example" -Destination ".env"
notepad .env
```

Valores mínimos a completar:

```env
APP_NAME="GTI - Gestión de TI"
APP_ENV=production
APP_KEY=                            # se genera en el paso 3.4
APP_DEBUG=false
APP_URL=http://IP_DEL_SERVIDOR      # o https://tudominio si tienes SSL

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=gestion_ti
DB_USERNAME=gti_user
DB_PASSWORD=TuPasswordSegura123!

SESSION_SECURE_COOKIE=false         # cambiar a true cuando tengas HTTPS

REVERB_HOST=IP_DEL_SERVIDOR
REVERB_PORT=8080
REVERB_SCHEME=http                  # cambiar a https cuando tengas SSL
REVERB_SERVER_HOST=0.0.0.0
REVERB_SERVER_PORT=8080

VITE_REVERB_HOST=IP_DEL_SERVIDOR
VITE_REVERB_PORT=8080
VITE_REVERB_SCHEME=http
```

### 3.4 Generar key, migrar y optimizar

```powershell
cd C:\Sites\gti

php artisan key:generate
php artisan migrate --force

# ⛔ NO ejecutar `php artisan storage:link`.
# Los archivos de evidencia/adjuntos se sirven con autorización a través de
# MediaFileController (ruta /storage/{path}), que verifica sesión y permiso
# sobre el recurso dueño del archivo. El symlink public\storage publicaría esos
# archivos como estáticos servidos por IIS, saltándose ese control → IDOR:
# cualquiera con la URL descargaría evidencias sin iniciar sesión.

php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize
```

> **Si en un despliegue anterior ya ejecutaste `storage:link`**, elimina el enlace:
>
> ```powershell
> if (Test-Path "C:\Sites\gti\public\storage") { Remove-Item "C:\Sites\gti\public\storage" -Force }
> ```
>
> Los archivos NO se pierden: siguen en `storage\app\public\`. Solo se elimina el
> atajo público. Verifica con: `http://IP/storage/1/archivo.jpg` debe redirigir a `/login`.

### 3.5 Permisos de carpetas (NTFS)

```powershell
# El App Pool de IIS necesita escribir en storage y bootstrap/cache
$pool = "IIS AppPool\gti"
icacls "C:\Sites\gti\storage"           /grant "${pool}:(OI)(CI)M" /T
icacls "C:\Sites\gti\bootstrap\cache"   /grant "${pool}:(OI)(CI)M" /T

# Bloquear lectura del .env al app pool (doble protección)
icacls "C:\Sites\gti\.env"              /deny  "${pool}:R"
```

---

## FASE 4 — Configurar IIS

### 4.1 Registrar PHP como FastCGI

Abre **IIS Manager** → servidor raíz → **Handler Mappings** → **Add Module Mapping**:

| Campo        | Valor                  |
| ------------ | ---------------------- |
| Request path | `*.php`                |
| Module       | `FastCgiModule`        |
| Executable   | `C:\PHP83\php-cgi.exe` |
| Name         | `PHP_via_FastCGI`      |

### 4.2 Crear el Application Pool y el sitio web

```powershell
Import-Module WebAdministration

# App Pool sin runtime .NET gestionado
New-WebAppPool -Name "gti"
Set-ItemProperty "IIS:\AppPools\gti" -Name "managedRuntimeVersion" -Value ""

# Sitio — web root apunta SOLO a public\
New-Website -Name "GTI" -Port 80 -PhysicalPath "C:\Sites\gti\public" -ApplicationPool "gti"
```

### 4.3 Crear public\web.config

> Este archivo **no esta versionado**: vive solo en el servidor, asi que el
> despliegue no lo actualiza. Si lo cambias aca, aplicalo tambien a mano en
> `C:\Sites\gti\public\web.config` y recicla el app pool.

```powershell
$webConfig = @'
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <!-- IIS no trae index.php en su lista por defecto. Sin esto la raiz "/"
         devuelve 403.14: la regla de reescritura no se evalua para directorios
         porque su condicion IsDirectory negate="true" no se cumple. -->
    <defaultDocument>
      <files>
        <clear />
        <add value="index.php" />
      </files>
    </defaultDocument>

    <rewrite>
      <rules>
        <rule name="Laravel Front Controller" stopProcessing="true">
          <match url="^(.*)$" ignoreCase="false" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="index.php" appendQueryString="true" />
        </rule>
      </rules>
    </rewrite>
    <security>
      <requestFiltering>
        <requestLimits maxAllowedContentLength="31457280" />
        <hiddenSegments>
          <add segment=".env" />
          <add segment=".git" />
        </hiddenSegments>
        <fileExtensions>
          <add fileExtension=".env" allowed="false" />
          <add fileExtension=".ini" allowed="false" />
        </fileExtensions>
      </requestFiltering>
    </security>

    <!-- Deja pasar las paginas de error de Laravel en vez de las de IIS -->
    <httpErrors existingResponse="PassThrough" />

    <!-- NO agregar <staticContent> con un mimeMap de .woff/.woff2: este IIS ya
         los declara a nivel de servidor. Redeclararlos produce
         "Cannot add duplicate collection entry of type 'mimeMap'" (500.19), que
         invalida la seccion entera y devuelve 500 en TODO archivo estatico
         -assets de Vite incluidos- aunque PHP siga respondiendo bien. -->

  </system.webServer>
</configuration>
'@
$webConfig | Out-File -FilePath "C:\Sites\gti\public\web.config" -Encoding UTF8
```

---

## FASE 5 — Servicios persistentes con NSSM

### 5.1 Queue Worker

```powershell
nssm install "GTI-Queue" "C:\PHP83\php.exe"
nssm set "GTI-Queue" AppParameters "C:\Sites\gti\artisan queue:work --sleep=3 --tries=3 --max-time=3600"
nssm set "GTI-Queue" AppDirectory "C:\Sites\gti"
nssm set "GTI-Queue" DisplayName "GTI - Laravel Queue Worker"
nssm set "GTI-Queue" Description "Procesa jobs de notificaciones, emails y eventos"
nssm set "GTI-Queue" Start SERVICE_AUTO_START
nssm set "GTI-Queue" AppStdout "C:\Sites\gti\storage\logs\queue.log"
nssm set "GTI-Queue" AppStderr "C:\Sites\gti\storage\logs\queue-error.log"
nssm set "GTI-Queue" AppRotateFiles 1
nssm set "GTI-Queue" AppRotateBytes 5242880

Start-Service "GTI-Queue"
Get-Service  "GTI-Queue"
```

### 5.2 Reverb WebSocket Server

```powershell
nssm install "GTI-Reverb" "C:\PHP83\php.exe"
nssm set "GTI-Reverb" AppParameters "C:\Sites\gti\artisan reverb:start --host=0.0.0.0 --port=8080"
nssm set "GTI-Reverb" AppDirectory "C:\Sites\gti"
nssm set "GTI-Reverb" DisplayName "GTI - Laravel Reverb WebSocket"
nssm set "GTI-Reverb" Description "Servidor WebSocket para notificaciones en tiempo real"
nssm set "GTI-Reverb" Start SERVICE_AUTO_START
nssm set "GTI-Reverb" AppStdout "C:\Sites\gti\storage\logs\reverb.log"
nssm set "GTI-Reverb" AppStderr "C:\Sites\gti\storage\logs\reverb-error.log"
nssm set "GTI-Reverb" AppRotateFiles 1
nssm set "GTI-Reverb" AppRotateBytes 5242880

Start-Service "GTI-Reverb"
Get-Service  "GTI-Reverb"
```

### 5.3 Abrir puerto 8080 en el Firewall (para Reverb)

```powershell
New-NetFirewallRule -DisplayName "GTI Reverb WebSocket" `
    -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow
```

### 5.4 Scheduler con Task Scheduler

```powershell
$action  = New-ScheduledTaskAction `
               -Execute "C:\PHP83\php.exe" `
               -Argument "C:\Sites\gti\artisan schedule:run" `
               -WorkingDirectory "C:\Sites\gti"

$trigger = New-ScheduledTaskTrigger `
               -RepetitionInterval (New-TimeSpan -Minutes 1) `
               -Once -At (Get-Date)

$settings = New-ScheduledTaskSettingsSet `
                -ExecutionTimeLimit (New-TimeSpan -Minutes 1) `
                -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskName "GTI-Scheduler" `
    -Action $action -Trigger $trigger -Settings $settings `
    -RunLevel Highest -User "SYSTEM" -Force
```

---

## FASE 6 — Datos iniciales

```powershell
cd C:\Sites\gti
php artisan db:seed
```

> Si tienes seeders separados por clase:
>
> ```powershell
> php artisan db:seed --class=RoleSeeder
> php artisan db:seed --class=AdminUserSeeder
> ```

---

## FASE 7 — Verificación final

```powershell
# Estado de todos los servicios
Get-Service "GTI-Queue", "GTI-Reverb", "W3SVC" | Select-Object Name, Status

# Rutas Laravel
php artisan route:list | Select-Object -First 20

# Test conexión DB
php artisan tinker --execute="DB::connection()->getPdo(); echo 'DB OK';"

# Últimas líneas del log
Get-Content "C:\Sites\gti\storage\logs\laravel.log" -Tail 30

# Verificar que .env NO es accesible desde el navegador:
# http://IP_DEL_SERVIDOR/.env   → debe devolver 404 o 403
```

Abre el navegador: `http://IP_DEL_SERVIDOR` — debe cargar la app.

---

## Flujo de actualización (de ahora en adelante)

Desde el 11/09/2026 las actualizaciones **no usan ZIP ni USB**. El código viaja
por `git push` a un repositorio bare del servidor y el despliegue se dispara
solo, por WinRM. Desde tu PC de desarrollo:

```powershell
cd "<ruta-local-del-proyecto>"
git add .
git commit -m "lo que cambiaste"
npm run deploy
```

`npm run deploy` es solo un atajo de `.\scripts\deploy.ps1`; los dos hacen lo
mismo. Opciones útiles:

| Comando | Para qué |
| --- | --- |
| `npm run deploy` | despliegue normal |
| `npm run deploy:setup` | **la primera vez**: pide el servidor destino (queda en `scripts\deploy.config.json`, no versionado), configura WinRM y guarda las credenciales |
| `npm run deploy -- -SinBuild` | no recompilar assets (solo cambió PHP) |
| `npm run deploy -- -SinRespaldo` | saltar el `pg_dump` previo |

### Paso 1 — `scripts\deploy.ps1`, en TU PC

0. Resuelve el servidor destino: parámetros `-Server`/`-ServerFQDN` o, si no,
   `scripts\deploy.config.json` (plantilla: `deploy.config.example.json`).
1. Exige estar en `main` y sin cambios sin commitear.
2. `npm run build` con `.env.production.local`, y **verifica** que el bundle no
   haya quedado con `wsHost: "localhost"` — si eso pasa, las notificaciones en
   vivo fallan en silencio en los navegadores de los funcionarios.
3. `git push prod main` al repo bare `C:\Sites\repos\gti.git` (por SMB).
4. `robocopy /MIR` de `public\build` — git ignora esa carpeta, no viaja en el push.
5. Copia `scripts\deploy-gti.ps1` a `C:\Sites\deploy-gti.ps1`, que vive fuera del
   web root y por eso no lo actualiza el checkout.
6. Ejecuta ese script **en el servidor** por WinRM (puerto 5985, ya abierto).

> **Por qué WinRM y no un hook `post-receive`:** con un remoto UNC, git corre
> `receive-pack` en TU máquina, no en el servidor. Un hook `post-receive` se
> ejecutaría acá, donde no hay ni PHP ni los servicios.

### Paso 2 — `C:\Sites\deploy-gti.ps1`, en el servidor

Corre solo; no hay que tocar nada por RDP. Sus 13 pasos:

| # | Paso |
| --- | --- |
| 1 | Comprobaciones previas |
| 2 | Respaldo de la base con `pg_dump` (guarda los últimos 10) |
| 3 | `artisan down` |
| 4 | Detiene `GTI-Queue` y `GTI-Reverb` (si no, el worker sigue con el código viejo en memoria) |
| 5 | `git --git-dir=...\gti.git --work-tree=C:\Sites\gti checkout -f main` |
| 6 | Borra `public\storage` y `public\hot` si reaparecieron |
| 7 | `composer install --no-dev` |
| 8 | `migrate --force` |
| 9 | Regenera las cachés de `config`, `route` y `view` |
| 10 | Levanta los servicios |
| 11 | Recicla **solo** el app pool `gti` — **nunca `iisreset`**, eso tumbaría también a SIGC |
| 12 | `artisan up` |
| 13 | Prueba de humo contra `http://localhost/` |

Si algo falla a mitad, la app **queda en mantenimiento a propósito**: corregí y
volvé a ejecutar `npm run deploy`.

### El paso 6 no es cosmético

`public\storage` publicaría las evidencias como archivos estáticos servidos por
IIS, salteándose `MediaFileController`, que es quien verifica sesión y permiso.
Por eso el script lo borra en cada despliegue, en vez de confiar en que nadie
ejecute `php artisan storage:link`.

### El flujo viejo por ZIP

`scripts\build-update.ps1` sigue en el repo y genera el ZIP como antes. Quedó
como respaldo por si el servidor no está accesible por red; en uso normal no
hace falta.

---

## Resumen del orden de ejecución

| #   | Fase                                                     | Tiempo estimado |
| --- | -------------------------------------------------------- | --------------- |
| 1   | ~~Compilar assets en tu PC (`npm run build` + ZIP)~~ ✅  | ~~5 min~~       |
| 2   | Instalar IIS, PHP 8.3, PostgreSQL, NSSM en el servidor   | 30–45 min       |
| 3   | Extraer código, `composer install`, configurar `.env`    | 10 min          |
| 4   | Configurar IIS (app pool, sitio, web.config)             | 10 min          |
| 5   | Crear servicios Queue y Reverb con NSSM + Task Scheduler | 10 min          |
| 6   | Seeders + verificación                                   | 5 min           |

---

## Notas para cuando tengas HTTPS / SSL

Cuando instales un certificado SSL (Let's Encrypt con win-acme, o certificado corporativo):

1. En `.env` cambiar:
    ```env
    APP_URL=https://tudominio
    SESSION_SECURE_COOKIE=true
    REVERB_SCHEME=https
    REVERB_PORT=443
    VITE_REVERB_SCHEME=https
    VITE_REVERB_PORT=443
    ```
2. Recompilar y desplegar desde tu PC con `npm run deploy` (compila con
   `.env.production.local` y actualiza el servidor en un solo paso)
3. Reverb en producción con HTTPS: IIS actúa como proxy inverso en el puerto 443
   hacia Reverb en `127.0.0.1:8080` mediante una regla de URL Rewrite adicional.

---

## Checklist rápido pre-deploy

- [ ] Cambios commiteados en `main` — el despliegue exige el árbol limpio
- [ ] `.env.production.local` existe, con `VITE_REVERB_HOST` y `VITE_REVERB_SCHEME` **vacías**
- [ ] `.env` del servidor tiene `APP_DEBUG=false` y `APP_ENV=production`
- [ ] `APP_KEY` generada con `php artisan key:generate`
- [ ] `DB_PASSWORD` segura (no vacía)
- [ ] Servicios GTI-Queue y GTI-Reverb corriendo
- [ ] Task Scheduler registrado
- [ ] `http://IP/.env` devuelve 403/404 (verificar siempre)
- [ ] **`public\storage` NO existe** — `http://IP/storage/1/archivo.jpg` redirige a `/login` (protección de evidencias activa)
