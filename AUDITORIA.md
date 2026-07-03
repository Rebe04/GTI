# Auditoría de Seguridad y Calidad — Sistema GTI

**Fecha:** 16 de abril de 2026  
**Revisión:** Exhaustiva (backend + frontend + config)

---

## Resumen Ejecutivo

| Categoría                     | Crítico | Alto | Medio | Bajo |
| ----------------------------- | ------- | ---- | ----- | ---- |
| Control de Acceso             | 2       | 3    | 2     | 1    |
| Vulnerabilidades de Seguridad | 1       | 2    | 3     | 2    |
| Errores de Lógica             | 0       | 3    | 4     | 2    |
| Código Redundante             | 0       | 1    | 4     | 2    |
| Optimización / Performance    | 0       | 1    | 3     | 1    |
| Preparación para Producción   | 0       | 5    | 2     | 1    |

> **El sistema NO está listo para producción en su estado actual.**

---

## 🔴 CRÍTICO — Control de Acceso Roto

### C-1: `EquipoController` y `LicenciaController` sin restricción de rol

**Archivos:** `routes/web.php`, `EquipoController.php`, `LicenciaController.php`

Las rutas `equipos` y `licencias` solo tienen el middleware `auth`. Cualquier `Usuario` autenticado puede crear, editar y eliminar equipos y licencias. El sidebar los oculta visualmente pero las rutas están abiertas.

```php
// ❌ Actual
Route::resource('equipos', EquipoController::class);
Route::resource('licencias', \App\Http\Controllers\LicenciaController::class);

// ✅ Corrección — mover al grupo Admin
Route::middleware(\Spatie\Permission\Middleware\RoleMiddleware::class.':Admin|Super-Admin|SuperAdmin')
    ->group(function () {
        Route::resource('equipos', EquipoController::class);
        Route::resource('licencias', \App\Http\Controllers\LicenciaController::class);
    });
```

### C-2: `IntervencionController` sin restricción de rol

**Archivo:** `routes/web.php`

`POST /equipos/{equipo}/intervenciones` y `PUT /intervenciones/{intervencion}` están bajo `auth` sin verificación de rol. Un `Usuario` normal puede registrar intervenciones técnicas en cualquier equipo.

```php
// ❌ Actual
Route::post('equipos/{equipo}/intervenciones', ...);
Route::put('intervenciones/{intervencion}', ...);

// ✅ Corrección — requiere rol Tecnico o superior
Route::middleware(\Spatie\Permission\Middleware\RoleMiddleware::class.':SuperAdmin|Tecnico')
    ->group(function () {
        Route::post('equipos/{equipo}/intervenciones', ...);
        Route::put('intervenciones/{intervencion}', ...);
    });
```

---

## 🔴 ALTO — Vulnerabilidades de Seguridad

### S-1: Path Traversal en ruta de storage

**Archivo:** `routes/web.php`

El patrón `.*` acepta `../` en el path, lo que permite leer archivos fuera de `storage/app/public/`.

```php
// ❌ Actual
Route::get('/storage/{path}', function ($path) {
    $filePath = storage_path('app/public/' . $path);
    if (!file_exists($filePath)) { abort(404); }
    return response()->file($filePath);
})->where('path', '.*');

// ✅ Corrección
Route::get('/storage/{path}', function ($path) {
    $base     = realpath(storage_path('app/public'));
    $filePath = realpath($base . DIRECTORY_SEPARATOR . $path);
    if (!$filePath || !str_starts_with($filePath, $base)) {
        abort(404);
    }
    return response()->file($filePath);
})->where('path', '.*');
```

> Para producción: usar `php artisan storage:link` y eliminar esta ruta.

### S-2: `APP_DEBUG=true` y `APP_ENV=local`

**Archivo:** `.env`

En producción, `APP_DEBUG=true` expone stack traces completos con rutas internas y potencialmente credenciales de base de datos.

```ini
# ✅ Producción
APP_ENV=production
APP_DEBUG=false
```

### S-3: `SESSION_SECURE_COOKIE` no configurado

**Archivo:** `.env`

Sin `SESSION_SECURE_COOKIE=true`, la cookie de sesión puede enviarse sobre HTTP no cifrado.

```ini
# ✅ Producción
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=strict
```

---

## 🟠 ALTO — Errores de Lógica

### L-1: Rol `Admin` ignorado en `TicketController`

**Archivo:** `TicketController.php`

`isAdmin` se evalúa solo como `contains('SuperAdmin')`, ignorando el rol `Admin`. Los administradores ven únicamente sus propios tickets como un usuario normal.

```php
// ❌ Actual
$isAdmin = $roles->contains('SuperAdmin');

// ✅ Corrección
$isAdmin = $roles->intersect(['SuperAdmin', 'Admin', 'Super-Admin'])->isNotEmpty();
```

### L-2: Variable `$isSuperAdmin` duplicada en `TicketController`

**Archivo:** `TicketController.php` (métodos `show()` y `update()`)

```php
// ❌ Ambas son idénticas — $isSuperAdmin nunca agrega valor
$isAdmin      = $roles->contains('SuperAdmin');
$isSuperAdmin = $roles->contains('SuperAdmin');
```

### L-3: SLA hardcodeado — ignora la Configuración Global

**Archivo:** `DashboardController.php` — `contarSlaVencidos()`

El dashboard usa valores fijos en vez de leer desde la tabla `configuraciones`.

```php
// ❌ Actual
$horas = ['Urgente' => 8, 'Alta' => 24, 'Media' => 72, 'Baja' => 168];

// ✅ Corrección
$horas = [
    'Alta'    => (int) \App\Models\Configuracion::get('sla_horas_alta',  4),
    'Media'   => (int) \App\Models\Configuracion::get('sla_horas_media', 24),
    'Baja'    => (int) \App\Models\Configuracion::get('sla_horas_baja',  72),
    'Urgente' => (int) \App\Models\Configuracion::get('sla_horas_alta',  4),
];
```

---

## 🟠 ALTO — Incoherencias de Datos

### D-1: Mojibake UTF-8 en validaciones y notificaciones

**Archivos:** `TicketController.php`, `MantenimientoController.php`, notifications

El archivo tiene corrupción de encoding: `'CrÃtica'` en vez de `'Crítica'`. La validación rechazará cualquier ticket con prioridad `Crítica` y los correos se enviarán con texto corrupto.

```php
// ❌ Validación con mojibake
'prioridad' => 'required|in:Baja,Media,Alta,CrÃtica',

// ✅ Corrección
'prioridad' => 'required|in:Baja,Media,Alta,Crítica',
```

### D-2: Inconsistencia en valores de prioridad entre módulos

**Archivos:** `TicketController.php` vs `DashboardController.php`

El dashboard cuenta `['Alta', 'Urgente']` pero el formulario solo acepta `Baja, Media, Alta, Crítica`. Los valores no son coherentes.

**Definición canónica propuesta:** `Baja | Media | Alta | Crítica`

---

## 🟡 MEDIO — Errores de Autorización

### A-1: `MantenimientoController::update()` sin verificación de propietario

**Archivo:** `MantenimientoController.php`

Un técnico puede modificar mantenimientos asignados a otros técnicos.

```php
// ✅ Agregar al inicio de update()
if (!auth()->user()->hasRole(['SuperAdmin', 'Admin'])) {
    abort_if($mantenimiento->tecnico_id !== auth()->id(), 403);
}
```

### A-2: `ConfiguracionController` tiene doble verificación redundante

**Archivo:** `ConfiguracionController.php`

El middleware de ruta ya verifica `RoleMiddleware:SuperAdmin` pero `assertSuperAdmin()` repite la verificación en cada método. No es un riesgo pero añade complejidad innecesaria.

### A-3: `DashboardController` ignora rol `Admin`

**Archivo:** `DashboardController.php`

Un `Admin` cae en `default` y ve el dashboard de `Usuario` en vez del de administración.

---

## 🟡 MEDIO — Problemas de Lógica

### L-4: `updateGlobal()` usa `update()` sin `updateOrCreate()`

**Archivo:** `ConfiguracionController.php`

Si una clave no existe en la tabla, el cambio se pierde silenciosamente.

```php
// ❌ Actual
Configuracion::where('clave', $clave)->update(['valor' => $strValue]);

// ✅ Corrección
Configuracion::updateOrCreate(['clave' => $clave], ['valor' => $strValue]);
```

### L-5: `User::tickets()` usa FK incorrecta `user_id`

**Archivo:** `app/Models/User.php`

La migración renombró la columna a `requested_by_id`. La relación está rota.

```php
// ❌ FK ya no existe
public function tickets() {
    return $this->hasMany(Ticket::class, 'user_id');
}

// ✅ Corrección
public function tickets() {
    return $this->hasMany(Ticket::class, 'requested_by_id');
}
```

### L-6: `EquipoController::show()` filtra licencias en PHP en vez de SQL

**Archivo:** `EquipoController.php`

```php
// ❌ Carga TODAS las licencias en memoria
\App\Models\Licencia::all()->filter(fn($l) => $l->cupos_disponibles > 0)->values()

// ✅ Delegar al query (si cupos_disponibles es columna real)
\App\Models\Licencia::where('cupos_disponibles', '>', 0)->get()
```

---

## 🟡 MEDIO — Performance / N+1

### P-1: Dashboard ejecuta 12 queries para gráficas de 6 meses

**Archivo:** `DashboardController.php`

Cada mes hace 2 queries separadas. Debería ser 1 query agrupada por mes.

### P-2: Notificaciones no leídas cargadas en cada request

**Archivo:** `HandleInertiaRequests.php`

```php
// ❌ Sin límite — puede devolver cientos de registros por request
'unread_notifications' => $request->user()->unreadNotifications

// ✅ Limitar
'unread_notifications' => $request->user()->unreadNotifications()->latest()->take(20)->get()
```

### P-3: `MantenimientoController::index()` carga inventario completo sin paginar

**Archivo:** `MantenimientoController.php`

---

## 🟡 MEDIO — Código Redundante

### R-1: Lógica de rol duplicada en 6+ controladores

No existe helper centralizado. `getRoleNames()->contains('SuperAdmin')` se repite en múltiples controladores.

### R-2: Dos grupos `SuperAdmin|Tecnico` separados en rutas (mantenimientos y proyectos)

Se pueden combinar en uno solo.

### R-3: `buildReportData()` — switch de 200+ líneas

Cada `case` debería ser un método privado separado.

---

## 🔵 BAJO — Otros Hallazgos

### B-1: `ComentarioTicketController` sin validación de longitud máxima

```php
'mensaje' => 'required|string'      // ❌
'mensaje' => 'required|string|max:2000'  // ✅
```

### B-2: `contarSlaVencidos()` filtra en PHP en vez de SQL

Hace `->get()` sobre todos los tickets activos y filtra en memoria.

### B-3: `routes/web.php` — imports `Inertia` y `Application` sin usar

### B-4: Mojibake en mensajes de notificación (`tÃ©cnico`, `cambiÃ³`)

Genera correos con texto corrupto al usuario final.

---

---

# Plan de Implementación de Correcciones

> **Estado:** En progreso  
> ✅ = Completado | 🔄 = En progreso | ⬜ = Pendiente

---

## Fase 1 — Seguridad Crítica 🚫

_Bloqueante. El sistema NO debe desplegarse sin completar estos puntos._

| #   | Estado | Hallazgo                                                               | Archivos                  |
| --- | ------ | ---------------------------------------------------------------------- | ------------------------- |
| 1.1 | ✅     | Mover `equipos` y `licencias` al grupo `Admin` en rutas                | `routes/web.php`          |
| 1.2 | ✅     | Mover `intervenciones` al grupo `Tecnico` en rutas                     | `routes/web.php`          |
| 1.3 | ✅     | Corregir Path Traversal en ruta `/storage/{path}`                      | `routes/web.php`          |
| 1.4 | ✅     | Configurar `.env` producción (`APP_DEBUG=false`, `APP_ENV=production`) | `.env.production.example` |
| 1.5 | ✅     | Habilitar `SESSION_SECURE_COOKIE=true` + HTTPS                         | `.env.production.example` |

---

## Fase 2 — Errores de Lógica ⚠️

| #   | Estado | Hallazgo                                                          | Archivos                              |
| --- | ------ | ----------------------------------------------------------------- | ------------------------------------- |
| 2.1 | ✅     | Corregir `isAdmin` en `TicketController` para incluir rol `Admin` | `TicketController.php`                |
| 2.2 | ✅     | Eliminar `$isSuperAdmin` duplicado en `TicketController`          | `TicketController.php`                |
| 2.3 | ✅     | Corregir mojibake UTF-8 en validaciones y notificaciones          | `TicketController.php`, notifications |
| 2.4 | ✅     | Conectar SLA del Dashboard con `Configuracion::get()`             | `DashboardController.php`             |
| 2.5 | ✅     | Corregir `User::tickets()` con FK correcta `requested_by_id`      | `User.php`                            |
| 2.6 | ✅     | Cambiar `update()` por `updateOrCreate()` en `updateGlobal()`     | `ConfiguracionController.php`         |
| 2.7 | ✅     | Unificar valores de prioridad (`Baja\|Media\|Alta\|Crítica`)      | Múltiples controladores               |

---

## Fase 3 — Autorización ⚠️

| #   | Estado | Hallazgo                                                             | Archivos                      |
| --- | ------ | -------------------------------------------------------------------- | ----------------------------- |
| 3.1 | ✅     | Verificación de propietario en `MantenimientoController::update()`   | `MantenimientoController.php` |
| 3.2 | ✅     | `DashboardController` — `Admin` debe ver dashboard de administración | `DashboardController.php`     |

---

## Fase 4 — Optimización 📈

| #   | Estado | Hallazgo                                                     | Archivos                         |
| --- | ------ | ------------------------------------------------------------ | -------------------------------- |
| 4.1 | ✅     | Limitar `unreadNotifications` a 20 en Inertia middleware     | `HandleInertiaRequests.php`      |
| 4.2 | ✅     | Refactorizar charts del Dashboard a queries únicas por rango | `DashboardController.php`        |
| 4.3 | ✅     | Reemplazar `Licencia::all()->filter()` por query SQL         | `EquipoController.php`           |
| 4.4 | ✅     | Agregar `max:2000` a validación de comentarios               | `ComentarioTicketController.php` |
| 4.5 | ✅     | Eliminar imports sin usar en `routes/web.php`                | `routes/web.php`                 |
| 4.6 | ✅     | Combinar grupos de rutas `SuperAdmin\|Tecnico` duplicados    | `routes/web.php`                 |

---

## Fase 5 — Deploy / Producción 🚀

| #    | Estado | Tarea                                                                              |
| ---- | ------ | ---------------------------------------------------------------------------------- |
| 5.1  | ✅     | `MAIL_MAILER` configurado con SMTP real (no `log`)                                 |
| 5.2  | ✅     | `php artisan storage:link` + eliminar ruta `/storage/{path}` de desarrollo         |
| 5.3  | ✅     | `REVERB_SCHEME=https` + host real con WSS                                          |
| 5.4  | ✅     | `php artisan optimize` después de `composer install --no-dev`                      |
| 5.5  | ✅     | Configurar CRON para `php artisan schedule:run`                                    |
| 5.6  | ✅     | Queue worker persistente con Supervisor (`QUEUE_CONNECTION=database`)              |
| 5.7  | ✅     | `php artisan key:generate` en servidor de producción (nunca reutilizar key de dev) |
| 5.8  | ✅     | Migrar de SQLite a MySQL/PostgreSQL para concurrencia                              |
| 5.9  | ✅     | Verificar que `.env` no está bajo control de versiones (`.gitignore`)              |
| 5.10 | ✅     | Configurar `APP_URL` al dominio real                                               |

> Todos los puntos de Fase 5 están documentados en `.env.production.example` con instrucciones de cada paso.

---

## ✅ Punto de "Listo para Producción"

El sistema puede considerarse **apto para producción** cuando:

- **Fase 1 completa** (5/5) — sin esto hay vulnerabilidades explotables
- **Fase 2 completa** (7/7) — sin esto hay datos corruptos en notificaciones
- **Fase 3 completa** (2/2) — inconsistencias de negocio resueltas
- **Fase 5, puntos 5.1–5.4 y 5.9** — infraestructura mínima configurada

Las fases 4 y el resto de la 5 son mejoras de calidad recomendadas pero no bloqueantes.

---

## Hallazgos Positivos

La arquitectura general es sólida. Inertia + Spatie Permission + SoftDeletes + Activity Log son elecciones adecuadas. La separación de responsabilidades en controladores es correcta. Los módulos de KB, Mantenimiento y Configuración están bien diseñados. El problema central es que los módulos más antiguos (Equipos, Licencias, Tickets) no recibieron el mismo nivel de hardening que los nuevos.
