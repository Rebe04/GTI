# GTI — Sistema de Gestión de Tecnologías de la Información

Sistema web integral, reutilizable por cualquier entidad (el nombre, el área de TI y el escudo se configuran desde Configuración > General), para la gestión del área de Tecnologías de la Información: mesa de ayuda (tickets), inventario de equipos y licencias, mantenimiento preventivo, gestión de proyectos TI, base de conocimiento, repositorio de arquitectura empresarial, reportería verificable y administración de usuarios con control de acceso por roles.

---

## Índice

1. [Visión general](#1-visión-general)
2. [Stack tecnológico](#2-stack-tecnológico)
3. [Arquitectura](#3-arquitectura)
4. [Roles y control de acceso](#4-roles-y-control-de-acceso)
5. [Módulos del sistema](#5-módulos-del-sistema)
6. [Flujos principales](#6-flujos-principales)
7. [Modelo de datos](#7-modelo-de-datos)
8. [Características transversales](#8-características-transversales)
9. [Seguridad](#9-seguridad)
10. [Despliegue y operaciones](#10-despliegue-y-operaciones)
11. [Estructura del proyecto](#11-estructura-del-proyecto)

---

## 1. Visión general

GTI centraliza en una sola aplicación todas las operaciones del área de TI municipal:

- **Soporte a usuarios**: cualquier funcionario autenticado puede levantar tickets de soporte; los técnicos los atienden, documentan intervenciones sobre los equipos y cierran el ciclo con trazabilidad completa.
- **Inventario**: registro de equipos de cómputo (con especificaciones flexibles en JSON), licencias de software con control de cupos y vencimientos, y su relación (qué licencia está instalada en qué equipo y desde cuándo).
- **Prevención**: calendario de mantenimientos preventivos, con soporte de tareas recurrentes.
- **Gestión**: proyectos TI con tableros Kanban personalizables, tareas, checklists, adjuntos y colaboradores.
- **Conocimiento**: base de conocimiento con editor de texto enriquecido, categorías y buscador, más un repositorio de artefactos de arquitectura empresarial versionados.
- **Rendición de cuentas**: reportes en PDF y Excel con hash de verificación de autenticidad, y bitácora de actividad (activity log) sobre casi todos los modelos.

La interfaz es una SPA (single-page application) en React servida vía Inertia.js, con modo oscuro, notificaciones en tiempo real por WebSockets y un design system propio con el color institucional esmeralda (`#10b981`).

---

## 2. Stack tecnológico

### Backend

| Componente | Tecnología | Versión |
|---|---|---|
| Lenguaje | PHP | ^8.3 |
| Framework | Laravel | ^13.0 |
| Base de datos | PostgreSQL | 16 |
| Puente SPA | Inertia.js (inertia-laravel) | ^2.0 |
| Roles y permisos | spatie/laravel-permission | ^7.3 |
| Bitácora de actividad | spatie/laravel-activitylog | ^4.12 |
| Gestión de archivos/media | spatie/laravel-medialibrary | ^11.21 |
| WebSockets (tiempo real) | laravel/reverb | ^1.10 |
| Autenticación API/SPA | laravel/sanctum | ^4.0 |
| Generación de PDF | barryvdh/laravel-dompdf | ^3.1 |
| Exportación Excel | maatwebsite/excel | ^3.1 |
| Rutas nombradas en JS | tightenco/ziggy | ^2.0 |
| Scaffolding auth | laravel/breeze (dev) | ^2.4 |
| Colas | Laravel Queue (`queue:listen`) | — |

### Frontend

| Componente | Tecnología | Versión |
|---|---|---|
| Librería UI | React | ^18.2 |
| Bundler | Vite | ^8.0 |
| Estilos | Tailwind CSS (dark mode por clase) | ^3.2 |
| Cliente Inertia | @inertiajs/react | ^2.0 |
| Gráficas | Recharts | ^3.8 |
| Editor de texto enriquecido | TipTap (StarterKit + Placeholder) | ^3.22 |
| Iconos | lucide-react | ^1.7 |
| Tiempo real (cliente) | laravel-echo + pusher-js | ^2.3 / ^8.5 |
| Componentes accesibles | @headlessui/react | ^2.0 |
| Utilidades CSS | clsx, tailwind-merge | — |

### Herramientas de desarrollo

- **`composer run dev`**: levanta en paralelo servidor PHP, worker de colas, logs en vivo (Pail) y Vite dev server (vía `concurrently`).
- **`composer run test`**: limpia config y ejecuta la suite PHPUnit (^12.5).
- **Laravel Pint**: formateo de código PHP.
- **`composer run setup`**: instalación desde cero (deps, `.env`, key, migraciones, build).

---

## 3. Arquitectura

### Patrón general

Aplicación **monolítica con SPA embebida** usando el patrón Inertia:

```
Ruta (routes/web.php)
  → Controlador (app/Http/Controllers)
    → Inertia::render('Módulo/Página', [props])
      → Componente React (resources/js/Pages/Módulo/Página.jsx)
        → recibe props y renderiza dentro de DashboardLayout
```

No existe una API REST separada: los controladores devuelven páginas Inertia y los formularios usan `useForm` de `@inertiajs/react`, que envía peticiones XHR con los mismos endpoints web (protegidos por sesión y CSRF).

```mermaid
flowchart LR
    B[Navegador\nReact + Inertia] -->|XHR / visitas Inertia| L[Laravel 13\nControladores]
    L --> P[(PostgreSQL 16)]
    L --> M[Spatie MediaLibrary\nstorage/app/public]
    L -->|jobs| Q[Cola de trabajos\nnotificaciones / correo]
    L -->|broadcast| R[Laravel Reverb\nWebSockets]
    R -->|laravel-echo| B
```

### Props compartidos

`HandleInertiaRequests` inyecta en **todas** las páginas:

- `auth.user`: DTO explícito con `id`, `name`, `email` y `roles` (nunca el modelo completo serializado — decisión de seguridad).
- `auth.unread_notifications`: notificaciones no leídas para la campana del layout.

### Tiempo real

- **Laravel Reverb** actúa como servidor WebSocket propio (sin servicios externos).
- El cliente se suscribe con **laravel-echo** (protocolo pusher-js).
- Canal privado `ticket.{id}`: autorizado con la misma regla de acceso que `TicketController@show` (solo participantes del ticket).

### Procesamiento asíncrono

Un worker de colas (`queue:listen` en dev, servicio NSSM en producción) procesa notificaciones y correos fuera del ciclo de request.

---

## 4. Roles y control de acceso

Gestión con **Spatie Permission**. Cuatro roles (el seeder crea SuperAdmin, Tecnico y Usuario; Admin está contemplado en middleware y helpers):

| Rol | Alcance |
|---|---|
| **SuperAdmin** | Acceso total: inventario, usuarios, configuración global, todos los proyectos, reportes completos, cierre definitivo de tickets. |
| **Admin** | Igual que SuperAdmin **excepto** Configuración Global del sistema. |
| **Tecnico** | Tickets asignados, intervenciones, mantenimientos, proyectos donde es colaborador, escritura en base de conocimiento, reportes propios. |
| **Usuario** | Sus propios tickets, ver sus equipos asignados, lectura de la base de conocimiento y del repositorio de arquitectura. |

### Capas de autorización

1. **Middleware por grupo de rutas** (`routes/web.php`):
   - `auth` — todos los autenticados: dashboard, tickets, reportes, KB lectura, arquitectura lectura, perfil.
   - `role:SuperAdmin|Tecnico` — intervenciones, mantenimientos, proyectos, KB escritura.
   - `role:SuperAdmin|Admin` — equipos, licencias, usuarios, categorías KB, escritura de arquitectura.
   - `role:SuperAdmin` — configuración global, áreas, marcas, mantenimiento del sistema (caché/optimize).
2. **Helpers en el modelo `User`** como fuente única de verdad: `isSuperAdmin()`, `isAdmin()`, `isTecnico()` — usados con `abort_if(!..., 403)` dentro de los controladores.
3. **Checks espejo en React** (`DashboardLayout`): el sidebar solo muestra los módulos permitidos según `auth.user.roles`.
4. **Anti-escalada de privilegios** (`UserController::assertPuedeGestionarRol()`): un no-SuperAdmin no puede otorgar el rol SuperAdmin ni editar/eliminar cuentas SuperAdmin.

El **registro público está deshabilitado**: no existen rutas `register`; los usuarios solo los crea un administrador desde el módulo de Usuarios.

---

## 5. Módulos del sistema

### 5.1 Dashboard (`/dashboard`) — todos los roles

Panel de indicadores con KPIs y gráficas (Recharts): tickets activos (estados `Abierto` y `En Progreso`), cumplimiento de SLA por prioridad (umbrales configurables en horas), distribución de equipos, mantenimientos próximos. El contenido se adapta al rol del usuario.

### 5.2 Tickets / Mesa de ayuda (`/tickets`) — todos los roles

- CRUD completo de tickets con **título, descripción, prioridad y estado**.
- Tres actores por ticket: **solicitante** (`requested_by`), **registrador** (`created_by`, permite que un técnico registre a nombre de otro funcionario) y **técnico asignado**.
- **Estados canónicos**: `Abierto` → `En Progreso` → `Resuelto` → `Cerrado` → `Cerrado Definitivamente` (este último reservado a administradores).
- **Comentarios** por ticket (solo participantes) con actualización en tiempo real vía canal privado `ticket.{id}`.
- **Cierre controlado** (`tickets/{id}/close` + modal): el técnico debe tener el ticket asignado; el cierre definitivo está restringido.
- SLA calculado contra los umbrales de configuración (`sla_horas_alta/media/baja`).
- Los usuarios finales solo ven sus propios tickets; técnicos y administradores según su ámbito.

### 5.3 Equipos / Inventario (`/equipos`) — Admin y SuperAdmin

- CRUD de equipos: tipo, marca, modelo, dirección MAC, dirección IP, estado, **área** a la que pertenece y **responsable** (usuario).
- **Especificaciones técnicas flexibles** en campo JSONB (RAM, disco, procesador, etc. sin esquema rígido).
- Borrado suave (soft deletes) para conservar historial.
- Desde la ficha del equipo se ven sus **licencias instaladas** (con fecha de instalación) y su **historial de intervenciones técnicas** con evidencias fotográficas (MediaLibrary).

### 5.4 Licencias (`/licencias`) — Admin y SuperAdmin

- CRUD de licencias de software: nombre, tipo, **número de licencia** (único; se muestra **enmascarado** en la interfaz con toggle de ojo — componente `MaskedValue`), cupos totales, fecha de activación, duración en meses y fecha de vencimiento.
- **Control de cupos**: `cupos_disponibles` se calcula como cupos totales menos equipos asignados (accessor optimizado con `withCount`).
- Vista de detalle con los **equipos que tienen asignada la licencia**.
- Asignación equipo↔licencia mediante tabla pivote con `fecha_instalacion`.

### 5.5 Intervenciones técnicas — Técnico y SuperAdmin

Registro de trabajos realizados sobre un equipo (opcionalmente vinculados a un ticket o mantenimiento):

- **Tipo de intervención** en JSONB con banderas: hardware, software, licencia, oportunidad de mejora (con detalle textual).
- **Evidencias**: fotos/archivos adjuntos vía MediaLibrary (colección `evidencias`), servidos únicamente a usuarios autorizados.
- Edición restringida al autor o a un administrador.

### 5.6 Mantenimiento preventivo (`/mantenimientos`) — Técnico, Admin y SuperAdmin

- Programación de mantenimientos con título, descripción, equipo o área objetivo, técnico responsable, fecha programada, prioridad y estado (dominio propio, incluye `En Proceso`).
- **Recurrencia**: bandera `es_recurrente` + `frecuencia_dias` para regenerar tareas periódicas.
- **Tres vistas intercambiables**: Lista, Kanban y **Calendario**.

### 5.7 Proyectos TI (`/proyectos`) — Técnico, Admin y SuperAdmin

Gestión ágil de proyectos internos del área:

- Proyectos con nombre, descripción, estado y **equipo de colaboradores** (pivote `proyecto_user`). Los técnicos solo ven proyectos donde colaboran; los administradores ven todos.
- **Tablero Kanban por proyecto** con columnas personalizables: crear, renombrar, eliminar y **reordenar** columnas.
- **Tareas**: título, descripción, columna Kanban, orden, fecha de vencimiento y **múltiples asignados** (pivote `tarea_proyecto_user`).
- **Checklist** por tarea (ítems con toggle de completado y orden).
- **Adjuntos** por tarea (MediaLibrary, con whitelist de tipos MIME).

### 5.8 Base de Conocimiento (`/conocimiento`) — lectura todos, escritura Técnico/Admin/SuperAdmin

- Artículos con **editor de texto enriquecido TipTap**; el HTML se **sanitiza en servidor** (allowlist estricta, `App\Support\HtmlSanitizer`) tanto al guardar como al mostrar.
- **Categorías con icono** (administradas en `/configuracion/categorias-conocimiento` por Admin+).
- **Buscador** (`/conocimiento/buscar`), contador de vistas y bandera de artículo público.
- Adjuntos por artículo (MediaLibrary).

### 5.9 Repositorio de Arquitectura Empresarial (`/arquitectura`) — lectura todos, escritura Admin/SuperAdmin

Repositorio documental de artefactos de arquitectura institucional:

- **Artefactos** con título, descripción, **versión**, estado (`Borrador` / `Publicado` / `Archivado`) y **un archivo adjunto** (hasta 20 MB, MediaLibrary).
- Organización por **categorías** y **etiquetas** (ambas administrables), con relación muchos-a-muchos artefacto↔etiqueta.
- La vista agrupa artefactos por categoría e incluye metadatos del archivo (nombre, tipo, tamaño).

### 5.10 Reportes (`/reportes`) — todos los roles (alcance según rol)

- Generación de reportes filtrables (por módulo, estado, rango de fechas) exportables a **PDF (Dompdf)** y **Excel (Maatwebsite/Excel)**.
- Cada reporte generado se registra en `reportes_generados` con **hash de verificación**, usuario emisor, filtros aplicados (JSONB) y total de registros.
- **Validación de autenticidad** (`/reportes/validar/{hash}`): cualquier receptor de un PDF puede comprobar que fue emitido por el sistema y no fue alterado.

### 5.11 Usuarios (`/users`) — Admin y SuperAdmin

- CRUD de usuarios: nombre, email, contraseña, **área** de adscripción y **rol**.
- Protecciones anti-escalada (ver [Seguridad](#9-seguridad)).
- Única vía de alta de usuarios (no hay auto-registro).

### 5.12 Configuración (`/configuracion`) — solo SuperAdmin

- **Parámetros globales** (tabla clave/valor tipada `configuraciones`): nombre de la institución, correo de soporte, umbrales de SLA por prioridad (horas), activación de notificaciones por email. Acceso vía helper `Configuracion::get('clave', default)`.
- **Catálogos**: áreas organizacionales y marcas de equipos (CRUD).
- **Mantenimiento del sistema**: limpiar caché y optimizar la aplicación desde la UI.

### 5.13 Notificaciones y perfil — todos los roles

- **Notificaciones** Laravel (base de datos + broadcast): campana en el layout con contador de no leídas y acción de marcar como leída; push en tiempo real vía Reverb.
- **Perfil** (`/profile`): edición de datos personales y cambio de contraseña (Breeze).

---

## 6. Flujos principales

### 6.1 Ciclo de vida de un ticket

```mermaid
flowchart LR
    A[Usuario crea ticket\no técnico lo registra] --> B[Abierto]
    B -->|se asigna técnico| C[En Progreso]
    C -->|técnico documenta\nintervenciones + evidencias| C
    C --> D[Resuelto]
    D -->|conformidad| E[Cerrado]
    E -->|solo Admin/SuperAdmin| F[Cerrado Definitivamente]
```

1. Un funcionario crea el ticket (o un técnico lo registra a su nombre — por eso existen `requested_by` y `created_by`).
2. Se asigna un técnico; el estado pasa a `En Progreso`. El SLA corre según la prioridad.
3. El técnico trabaja, comenta (los participantes ven los comentarios llegar en tiempo real) y registra **intervenciones** sobre los equipos implicados, con evidencias.
4. Al resolver, el ticket pasa a `Resuelto` y luego a `Cerrado` mediante el flujo de cierre (validado: solo el técnico asignado puede cerrar; el cierre definitivo es de administradores).
5. Todo queda en la bitácora (`activity_log`).

### 6.2 Inventario y licenciamiento

1. SuperAdmin configura catálogos (áreas, marcas).
2. Admin registra equipos con especificaciones JSONB, área y responsable.
3. Admin registra licencias con cupos y vencimiento; asigna licencias a equipos (pivote con fecha de instalación).
4. El sistema descuenta cupos automáticamente y expone vencimientos para seguimiento.

### 6.3 Mantenimiento preventivo

1. Técnico/Admin programa el mantenimiento (equipo o área, fecha, prioridad, recurrencia opcional).
2. Se visualiza y gestiona desde Lista, Kanban o Calendario.
3. Al ejecutarlo, el técnico puede registrar la intervención asociada sobre el equipo.

### 6.4 Proyecto TI con Kanban

1. Admin/Técnico crea el proyecto y agrega colaboradores.
2. Se configuran las columnas del tablero (orden libre).
3. Se crean tareas con asignados, vencimiento, checklist y adjuntos; se mueven entre columnas hasta completarse.

### 6.5 Reporte verificable

1. El usuario aplica filtros y exporta a PDF o Excel.
2. El sistema persiste el reporte generado con un **hash de verificación** único.
3. El PDF incluye el hash; un tercero valida su autenticidad en `/reportes/validar/{hash}` sin necesidad de cuenta con privilegios.

### 6.6 Acceso a archivos (media)

Toda descarga pasa por `GET /storage/{path}` → `MediaFileController@show`, que:
1. Resuelve el media solicitado y su **recurso propietario** (Intervención, TareaProyecto o ArtículoConocimiento).
2. Autoriza según las reglas de acceso de ese recurso (anti-IDOR) y bloquea path traversal.
3. Sirve inline solo tipos seguros; fuerza descarga del resto.

---

## 7. Modelo de datos

Base de datos **PostgreSQL 16**. Tablas principales:

| Tabla | Propósito / columnas clave |
|---|---|
| `users` | Usuarios: name, email, password, `area_id`. Helpers de rol. |
| `areas` | Catálogo de áreas organizacionales. |
| `marcas` | Catálogo de marcas de equipos. |
| `equipos` | tipo, marca, modelo, mac_address, ip_address, estado, `area_id`, `responsable_id`, `especificaciones` (JSONB), soft deletes. |
| `licencias` | nombre, tipo, `numero_licencia` (única), cupos_totales, fecha_activacion, duracion_meses, fecha_vencimiento. |
| `equipo_licencia` | Pivote equipo↔licencia + `fecha_instalacion`. |
| `tickets` | titulo, descripcion, estado, prioridad, `requested_by_id`, `created_by_id`, `tecnico_id`, soft deletes. |
| `comentario_tickets` | Comentarios de ticket (`ticket_id`, `user_id`, contenido). |
| `intervencions` | `ticket_id`, `equipo_id`, `user_id`, `tipo_intervencion` (JSONB: hardware/software/licencia/mejora), descripcion. |
| `mantenimientos` | titulo, `equipo_id`/`area_id`, `tecnico_id`, fecha_programada, prioridad, estado, es_recurrente, frecuencia_dias. |
| `proyectos` + `proyecto_user` | Proyectos y sus colaboradores. |
| `kanban_columnas` | Columnas del tablero por proyecto (nombre, orden). |
| `tarea_proyectos` + `tarea_proyecto_user` | Tareas Kanban (estado, orden, vencimiento) y sus asignados. |
| `checklist_items` | Ítems de checklist por tarea (contenido, completado, orden). |
| `articulos_conocimiento` | Artículos KB: titulo, contenido (HTML sanitizado), `categoria_id`, `autor_id`, vistas, es_publico. |
| `categoria_conocimientos` | Categorías KB con icono. |
| `ae_artefactos` | Artefactos de arquitectura: titulo, descripcion, version, estado, `ae_categoria_id`. |
| `ae_categorias` / `ae_etiquetas` / `ae_artefacto_etiqueta` | Taxonomía del repositorio de arquitectura. |
| `configuraciones` | Clave/valor tipado (string/boolean/number) para parámetros globales. |
| `reportes_generados` | `user_id`, `hash_verificacion`, tipo, nombre_archivo, `filtros` (JSONB), rango de fechas, total_registros. |
| `media` | Archivos (Spatie MediaLibrary). |
| `activity_log` | Bitácora de cambios (Spatie Activitylog). |
| `notifications` | Notificaciones Laravel. |
| `jobs` / `cache` | Infraestructura de colas y caché. |

Decisiones de diseño destacadas:

- **JSONB** para datos de esquema variable: especificaciones de equipos, tipo de intervención, filtros de reportes.
- **Soft deletes** en tickets y equipos (trazabilidad ante auditorías).
- **Accessors calculados** (p. ej. `Licencia::cupos_disponibles`) optimizados con `withCount` para evitar N+1.
- **Constantes de dominio** en los modelos (p. ej. `Ticket::ESTADOS`, `Ticket::ESTADOS_ACTIVOS`) como fuente única de verdad para KPIs y SLA.

---

## 8. Características transversales

- **Bitácora completa**: la mayoría de los modelos usan `LogsActivity` (Spatie) — cada creación/edición queda registrada con autor y cambios.
- **Modo oscuro** en toda la UI (estrategia `class` de Tailwind).
- **Design system** consistente: color de marca esmeralda `#10b981` (`bg-brand`, `text-brand`), tarjetas `rounded-2xl` con borde sutil, botones e inputs `rounded-xl`, tablas con hover, modales y form-helpers reutilizables (`Modal`, `InputLabel`, `TextInput`, `InputError`, `PrimaryButton`, `SecondaryButton`).
- **Layout único autenticado** (`DashboardLayout`): sidebar colapsable con grupos, filtrado por rol, campana de notificaciones y menú de usuario.
- **Rutas nombradas en el frontend** vía Ziggy (`route('tickets.show', id)` disponible en JS).
- **Notificaciones en tiempo real** (Reverb + Echo) además de persistidas en BD.
- **Exportación institucional**: PDF con Dompdf y Excel con Maatwebsite, ambos con registro y hash verificable.
- **Enmascaramiento de datos sensibles** en UI (números de licencia con toggle de visibilidad).

---

## 9. Seguridad

El sistema pasó una auditoría pre-producción (2026-07) con tres fases de endurecimiento aplicadas:

### Autenticación y cuentas
- **Sin registro público**: rutas `register` eliminadas; el alta de usuarios es exclusiva de administradores.
- Autenticación de sesión con Breeze/Sanctum, verificación de email y recuperación de contraseña.
- **Anti-escalada de privilegios**: un no-SuperAdmin no puede otorgar el rol SuperAdmin ni gestionar cuentas SuperAdmin.

### Autorización
- Defensa en capas: middleware de rol por grupo de rutas + `abort_if` con helpers `isSuperAdmin()/isAdmin()/isTecnico()` en controladores + ocultamiento en UI.
- Correcciones **anti-IDOR**: comentar un ticket exige ser participante; cerrar un ticket exige ser el técnico asignado; editar una intervención exige ser el autor o admin.
- El canal de broadcasting `ticket.{id}` aplica la misma regla de autorización que la vista del ticket.

### Archivos
- **Todo `/storage/*` pasa por `MediaFileController`**, que autoriza por recurso propietario y previene path traversal. El servido directo del framework está deshabilitado (`'serve' => false` en el disco local) y **no existe el symlink `public/storage`** (recrearlo puentearía la autorización — nunca ejecutar `storage:link` en producción).
- Whitelist de tipos MIME en adjuntos; los no-inline se fuerzan como descarga.

### Datos y contenido
- **Sanitización de HTML en servidor** (`App\Support\HtmlSanitizer`, DOMDocument con allowlist estricta, sin dependencias externas) para el contenido TipTap de la base de conocimiento, aplicada al guardar y al servir (defensa en profundidad). Neutraliza `script`, `iframe`, `svg`, handlers `on*` y URLs `javascript:`.
- **DTO explícito de usuario** en los props compartidos de Inertia (solo id, name, email, roles) — nunca se serializa el modelo completo al frontend.
- Validación de formularios en servidor en todos los endpoints de escritura.

### Trazabilidad
- Activity log en modelos críticos; reportes con hash de verificación pública.

---

## 10. Despliegue y operaciones

### Entorno de producción

| Componente | Detalle |
|---|---|
| Servidor | HP ProLiant Gen8, Windows Server |
| Web server | IIS + PHP FastCGI + URL Rewrite |
| Base de datos | PostgreSQL 16 |
| Servicios Windows | NSSM: `GTI-Queue` (worker de colas) y `GTI-Reverb` (WebSockets) |
| Tareas programadas | Windows Task Scheduler ejecuta `php artisan schedule:run` (cron del sistema) |

La aplicación se sirve siempre desde la carpeta `public/` compilada por Vite — nunca desde el dev server.

### Flujo de actualización (documentado en `DEPLOY.md`)

1. **En la PC de desarrollo** — `scripts/build-update.ps1`: compila assets, copia a staging vía robocopy con exclusiones verificadas (`storage\`, `.env`, `public\hot` — incluirlos rompería producción) y genera el ZIP de actualización.
2. **En el servidor** — `scripts/deploy-gti.ps1` (instalado como `C:\Sites\deploy-gti.ps1`): despliega el ZIP, ejecuta migraciones, limpia cachés y reinicia servicios.
3. Nunca armar ZIPs a mano ni ejecutar `storage:link` en producción.

### Verificación post-despliegue

1. Comprobar que IIS sirva la aplicación.
2. Validar la conexión a la base de datos.
3. Comprobar que los servicios `GTI-Queue` y `GTI-Reverb` estén corriendo.
4. Eliminar `public/hot` si existe (**regla de oro**: ese archivo obliga al navegador a cargar assets del dev server de Vite y rompe la UI en producción).
5. Validar que los assets carguen desde el build de producción.

### Lecciones operativas del despliegue en IIS

- El *app pool* de IIS debe existir **antes** de asignar permisos NTFS.
- El usuario de PostgreSQL debe tener permisos correctos sobre el esquema `public`.
- La base de datos debe contener las tablas requeridas por `cache` y `queue` (migraciones base).
- Los servicios NSSM deben reinstalarse si quedaron en estado inconsistente.

### Desarrollo local

```bash
composer run setup   # instalación inicial completa
composer run dev     # server + queue + logs + vite en paralelo
composer run test    # suite de pruebas
```

---

## 11. Estructura del proyecto

```
gestion-ti/
├── app/
│   ├── Http/Controllers/        # 18 controladores (uno por módulo + soporte)
│   ├── Http/Middleware/         # HandleInertiaRequests (shared props)
│   ├── Models/                  # 20 modelos Eloquent
│   └── Support/                 # HtmlSanitizer y utilidades
├── database/
│   ├── migrations/              # 40+ migraciones (2026-04 → 2026-07)
│   └── seeders/                 # Roles y datos base
├── resources/
│   ├── js/
│   │   ├── app.jsx              # Punto de entrada de la SPA (Inertia + Vite)
│   │   ├── Components/          # Modal, MaskedValue, form-helpers, etc.
│   │   ├── Layouts/DashboardLayout.jsx   # Layout autenticado + sidebar por rol
│   │   └── Pages/               # Páginas Inertia por módulo:
│   │       ├── Dashboard.jsx
│   │       ├── Tickets/  Equipos/  Licencias/  Mantenimiento/
│   │       ├── Proyectos/  Conocimiento/  Arquitectura/
│   │       ├── Reportes/  Users/  Configuracion/  Profile/  Auth/
│   ├── css/app.css              # Estilos globales + Tailwind
│   └── views/app.blade.php      # Plantilla raíz que monta la SPA
├── routes/
│   ├── web.php                  # Rutas por grupo de rol
│   ├── auth.php                 # Login/recuperación (sin registro)
│   └── channels.php             # Canales de broadcasting autorizados
├── scripts/                     # build-update.ps1 / deploy-gti.ps1
└── DEPLOY.md                    # Procedimiento de despliegue
```

### Convención para módulos nuevos

```
app/Http/Controllers/NuevoController.php
app/Models/NuevoModelo.php
database/migrations/YYYY_MM_DD_HHMMSS_create_nuevos_table.php
resources/js/Pages/Nuevo/Index.jsx (+ Show.jsx si aplica)
```
Registrar la ruta en `routes/web.php` dentro del grupo de middleware correcto y agregar la entrada al array `navItems` de `DashboardLayout.jsx`.

### Guía para continuar el desarrollo de forma segura

Al modificar el sistema, seguir este orden:

1. Identificar el módulo afectado (tickets, equipos, proyectos, etc.).
2. Revisar el controlador y el modelo correspondiente.
3. Verificar rutas y permisos (middleware de rol + checks en controlador).
4. Actualizar la UI React/Inertia si corresponde.
5. Ejecutar migraciones y pruebas (`composer run test`).
6. Validar en producción con los servicios queue/reverb activos.

**Puntos de entrada recomendados para nuevos desarrolladores:**

- `routes/web.php` — mapa completo de acceso y permisos.
- `app/Http/Controllers/` — lógica de negocio.
- `app/Models/` — modelo de datos y relaciones.
- `resources/js/Pages/` — interfaz de usuario.
- `database/migrations/` — cambios estructurales.

---

*Documento generado el 2026-07-16 a partir del código fuente del repositorio. Consolida y reemplaza la antigua `HOJA_DE_VIDA_SISTEMA.md`.*
