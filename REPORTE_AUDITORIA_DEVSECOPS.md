# Reporte de Auditoría DevSecOps, UX/UI y Rendimiento — Sistema GTI

**Entidad:** Alcaldía de San Martín · **Proyecto:** Gestión de TI (GTI)
**Stack:** Laravel 13 · React 18 · Inertia.js · PostgreSQL · Reverb (WebSockets)
**Fecha del escaneo:** 2026-07-02
**Alcance:** Código fuente completo (controladores, modelos, rutas, migraciones, vistas React, configuración).
**Nota:** Reporte diagnóstico. **No se ha modificado ningún archivo de la aplicación.** Este documento es un entregable nuevo.

---

## 1. Resumen Ejecutivo

El sistema tiene una **base arquitectónica sólida y madura** para una entidad pública: separación clara de roles por middleware, validación de entrada consistente en casi todos los controladores, protección contra path traversal en la ruta de archivos, ORM Eloquent (que neutraliza SQLi por defecto), y una plantilla `.env.production.example` bien documentada con los controles correctos (`APP_DEBUG=false`, cookies seguras, `SESSION_ENCRYPT`, HTTPS/WSS).

Sin embargo, la auditoría identificó **una vulnerabilidad crítica de confidencialidad en el canal de WebSockets** y **dos fallas de control de acceso (IDOR/RBAC)** que, dado el carácter público de la entidad y la naturaleza de los datos (tickets, equipos, usuarios), deben corregirse **antes del próximo despliegue**. También hay deuda técnica de rendimiento (índices faltantes, patrones N+1 puntuales) y una carencia transversal de UX: **no existe un sistema global de notificaciones (toasts)** pese a que todo el backend emite mensajes flash de éxito/error que el usuario nunca ve.

### Puntuación de preparación para producción

> **Production audit: 62/100 — "Riesgo" (Risky).** El sistema es funcional y bien construido, pero el canal de broadcast abierto (`return true`) expone datos de tickets entre usuarios y limita la puntuación. Con los 3 hallazgos críticos/altos resueltos, el proyecto sube con facilidad a la banda 80+.

| Severidad | Cantidad | Estado |
|-----------|----------|--------|
| 🔴 Crítico | 1 | Requiere corrección inmediata |
| 🟠 Alto | 4 | Corregir antes del próximo deploy |
| 🟡 Medio | 6 | Planificar en el siguiente sprint |
| 🔵 Bajo | 5 | Mejora continua / deuda técnica |

### Fortalezas confirmadas (no requieren acción)
- **SQLi:** No se detectó concatenación de SQL. Todo pasa por Eloquent / *bindings* parametrizados (incluidos los `whereRaw('LOWER(titulo) LIKE ?', [$like])` en la búsqueda de conocimiento — correctamente parametrizados).
- **Fugas de `.env` al frontend:** El modelo `User` oculta `password` y `remember_token` con `#[Hidden]`. No se exponen secretos en props de Inertia. Solo se comparten variables `VITE_*` (diseñadas para ser públicas).
- **Path traversal:** La ruta `/storage/{path}` valida con `realpath()` + `str_starts_with($base)`. Correcto.
- **Contraseñas:** `bcrypt` con `BCRYPT_ROUNDS=12`, cast `hashed`. Correcto.

---

## 2. Hallazgos Clasificados

### 🔴 CRÍTICO

#### C-1 · Canal de WebSocket sin autorización — fuga de datos de tickets entre usuarios
- **Archivo:** [routes/channels.php:9-11](routes/channels.php#L9-L11)
- **Problema:** El canal `ticket.{ticket_id}` autoriza con `return true;`. Cualquier usuario autenticado (incluido un `Usuario` sin privilegios) puede suscribirse al canal de **cualquier** ticket y recibir en tiempo real todos los comentarios y actualizaciones que se emiten vía `broadcast(new ComentarioCreado(...))` y `broadcast(new TicketCreado(...))`. El propio comentario del código lo admite: *"Por ahora permitimos acceso a internos"*.
- **Impacto:** Un ciudadano/funcionario con la cuenta más básica puede espiar la mesa de ayuda completa iterando IDs (`ticket.1`, `ticket.2`, …). En una entidad pública esto es una **brecha de confidencialidad de datos** y potencialmente de datos personales.
- **Corrección propuesta:** Replicar la lógica de autorización de `TicketController::show` dentro del *callback* del canal:
  ```php
  Broadcast::channel('ticket.{ticket}', function ($user, Ticket $ticket) {
      $roles = $user->getRoleNames();
      if ($roles->intersect(['SuperAdmin','Admin'])->isNotEmpty()) return true;
      return $ticket->requested_by_id === $user->id
          || $ticket->created_by_id === $user->id
          || ($roles->contains('Tecnico') && $ticket->tecnico_id === $user->id);
  });
  ```
  (Usar *model binding* en el canal; devolver `false` en vez de `true`.)

---

### 🟠 ALTO

#### A-1 · IDOR — un técnico puede editar la intervención de otro técnico
- **Archivo:** [app/Http/Controllers/IntervencionController.php:80-103](app/Http/Controllers/IntervencionController.php#L80-L103) · Ruta: [routes/web.php:44](routes/web.php#L44)
- **Problema:** `update(Intervencion $intervencion)` valida los datos pero **no verifica que `$intervencion->user_id === auth()->id()`**. La ruta solo exige el rol `SuperAdmin|Tecnico`, de modo que cualquier técnico puede manipular el ID en `PUT /intervenciones/{id}` y sobrescribir la bitácora de un colega. Esto compromete la **integridad y trazabilidad** de la hoja de vida de los equipos (dato sensible para auditoría gubernamental).
- **Corrección:** añadir al inicio del método:
  ```php
  abort_if(
      !auth()->user()->hasRole('SuperAdmin') && $intervencion->user_id !== auth()->id(),
      403
  );
  ```

#### A-2 · RBAC roto — el rol `Admin` se referencia en 30+ lugares pero nunca se crea
- **Archivos:** [database/seeders/RoleSeeder.php:19-21](database/seeders/RoleSeeder.php#L19-L21) vs. [routes/web.php:103](routes/web.php#L103), [routes/web.php:154](routes/web.php#L154) y múltiples controladores.
- **Problema:** El *seeder* solo crea `SuperAdmin`, `Tecnico`, `Usuario`. Sin embargo rutas y controladores comprueban `Admin` y `Super-Admin` (con guion) que **no existen**. Consecuencias:
  - Toda la sección de **inventario, licencias y gestión de usuarios** (`Admin|Super-Admin|SuperAdmin`) es en la práctica accesible **solo por SuperAdmin**. Si el diseño esperaba delegar en un "Admin", esa funcionalidad está inoperante.
  - Chequeos inconsistentes: unos usan `['SuperAdmin','Admin']`, otros `['SuperAdmin','Admin','Super-Admin']`, otros solo `'SuperAdmin'`. Es una bomba de tiempo: el día que alguien cree el rol `Admin` manualmente, heredará permisos no auditados.
- **Riesgo:** Actualmente *falla cerrado* (seguro), pero es una falla de gobernanza de permisos grave y confusa. **Debe unificarse la nomenclatura de roles en una sola constante/enum** y decidir explícitamente qué puede hacer `Admin`.
- **Corrección:** definir un catálogo único de roles (p. ej. enum `RolSistema`), sembrar `Admin` si se necesita, y reemplazar todas las cadenas mágicas. Eliminar el fantasma `Super-Admin`.

#### A-3 · XSS almacenado en artículos de la Base de Conocimiento
- **Archivo (render):** [resources/js/Pages/Conocimiento/Show.jsx:176](resources/js/Pages/Conocimiento/Show.jsx#L176) · **Archivo (persistencia):** [app/Http/Controllers/ConocimientoController.php:55-73](app/Http/Controllers/ConocimientoController.php#L55-L73)
- **Problema:** El contenido del editor TipTap se guarda como HTML crudo (`'contenido' => 'required|string'`, sin saneamiento) y se pinta con `dangerouslySetInnerHTML`. Un autor con rol `Tecnico`/`SuperAdmin` podría inyectar `<img src=x onerror=...>` o `<script>` que se ejecutaría en el navegador de **todos** los lectores (incluidos SuperAdmins). Es XSS almacenado *privilegiado*, pero en una entidad pública el modelo de amenaza incluye cuentas técnicas comprometidas.
- **Corrección:** sanear el HTML en el servidor antes de guardar (p. ej. `mews/purifier` o `HTMLPurifier`) con una lista blanca de etiquetas, o sanear en cliente con DOMPurify antes del render. Preferible en servidor.

#### A-4 · La ruta de archivos sirve todo `storage/app/public` a cualquier autenticado
- **Archivo:** [routes/web.php:93-100](routes/web.php#L93-L100)
- **Problema:** Aunque protege contra path traversal, `/storage/{path}` no aplica **ninguna autorización por rol o pertenencia**. Un `Usuario` que conozca/adivine la ruta puede descargar evidencias fotográficas de intervenciones, adjuntos de proyectos o documentos de arquitectura empresarial de otras áreas. La ofuscación de Media Library (carpetas por ID) mitiga parcialmente, pero no es un control de acceso.
- **Corrección:** en producción usar `php artisan storage:link` + disco `public` para activos realmente públicos, y servir los **adjuntos sensibles a través de controladores** que verifiquen pertenencia (como ya se hace parcialmente al listar media). Como mínimo, documentar qué colecciones son públicas y cuáles no.

---

### 🟡 MEDIO

#### M-1 · Índices faltantes en columnas de filtrado frecuente
- **Archivos:** [database/migrations/...create_tickets_table.php](database/migrations/2026_04_08_215353_create_tickets_table.php), migraciones de `mantenimientos`, `intervencions`.
- **Problema:** Las FK generan índice automático, pero `tickets.estado`, `tickets.prioridad`, `mantenimientos.estado`, `mantenimientos.fecha_programada` **no están indexadas** y el Dashboard las filtra en cada carga (`whereIn('estado', ...)`, `where('prioridad', ...)`, rangos de fecha). Con volumen creciente, el Dashboard (la vista más visitada) degradará.
- **Corrección:** migración aditiva (segura, no destructiva) con índices compuestos, p. ej. `tickets(estado, prioridad)` y `mantenimientos(estado, fecha_programada)`.

#### M-2 · Cálculo de SLA en memoria (N+1 lógico / no escalable)
- **Archivo:** [app/Http/Controllers/DashboardController.php:219-235](app/Http/Controllers/DashboardController.php#L219-L235)
- **Problema:** `contarSlaVencidos()` trae **todos** los tickets abiertos con `->get()` y los filtra en PHP con `diffInHours`. Además llama a `Configuracion::get()` 3-4 veces por invocación (sin caché) y se ejecuta varias veces por carga de dashboard. Es O(n) en memoria y crecerá sin límite.
- **Corrección:** cachear los umbrales de SLA (`Configuracion` en caché) y trasladar el cálculo a SQL con condiciones por prioridad, o precalcular con un job.

#### M-3 · Ausencia total de feedback visual (toasts) pese a mensajes flash del backend
- **Archivos:** ~40 respuestas `->with('success', ...)` / `withErrors(...)` en controladores; solo [resources/js/Pages/Configuracion/Index.jsx](resources/js/Pages/Configuracion/Index.jsx) consume `flash`.
- **Problema:** El backend emite mensajes de éxito/error consistentes, pero **el frontend no tiene un sistema global de notificaciones**. El usuario ejecuta acciones (crear ticket, cerrar, asignar) y no recibe confirmación clara; ante un error del servidor solo ve… nada, o la página recargada. Grave para software público donde la mayoría de usuarios no son técnicos.
- **Corrección:** montar un componente `<Toaster />` global en `DashboardLayout` que lea `usePage().props.flash` en un `useEffect` y muestre el toast. Añadir manejo de `onError` en los formularios Inertia.

#### M-4 · Compartición del objeto `User` completo en cada request
- **Archivo:** [app/Http/Middleware/HandleInertiaRequests.php:35-39](app/Http/Middleware/HandleInertiaRequests.php#L35-L39)
- **Problema:** Se hace `$request->user()->toArray()` y además se consultan las 20 notificaciones no leídas **en cada navegación de Inertia** (incluye una consulta a `roles` y otra a `unreadNotifications`). Aunque `password`/`remember_token` están ocultos, se envían campos innecesarios (`email_verified_at`, `area_id`, timestamps) y se añade latencia a cada request.
- **Corrección:** compartir solo `id, name, email, roles` con un DTO/`only()`, y cargar notificaciones de forma diferida (*lazy prop* de Inertia) para que no viajen en cada visita.

#### M-5 · Conversiones de imágenes (thumbnails) posiblemente no optimizadas
- **Archivo:** [app/Http/Controllers/EquipoController.php:66-71](app/Http/Controllers/EquipoController.php#L66-L71)
- **Problema:** Se comprueba `hasGeneratedConversion('thumb')` con *fallback* a la imagen original a tamaño completo. Si las conversiones de Media Library no se generan en cola (queue), las fotos de evidencia (hasta 10 MB c/u) se sirven completas, penalizando la carga de la hoja de vida del equipo. Depende de la config de `medialibrary` y de que el *queue worker* esté activo (punto 5.6 del checklist de despliegue).
- **Corrección:** confirmar que existe la conversión `thumb` definida en el modelo con `->nonQueued()` o worker activo, y que se sirven WebP/tamaños reducidos en listados.

#### M-6 · `Configuracion::get()` sin caché — golpea la BD en cada lectura de parámetro
- **Archivos:** DashboardController, y cualquier lectura de SLA/parámetros globales.
- **Problema:** Los parámetros globales (institución, SLA, correos) se leen de la tabla `configuraciones` en cada request sin capa de caché.
- **Corrección:** cachear el mapa `clave => valor` con `Cache::rememberForever` e invalidar en `ConfiguracionController::updateGlobal`.

---

### 🔵 BAJO / Deuda Técnica

#### B-1 · `console.log` de depuración olvidados
- **Archivos:** [resources/js/Layouts/DashboardLayout.jsx](resources/js/Layouts/DashboardLayout.jsx) (1), [resources/js/Pages/Configuracion/Index.jsx](resources/js/Pages/Configuracion/Index.jsx) (3), [resources/js/Pages/Welcome.jsx](resources/js/Pages/Welcome.jsx) (4). Total: 8 ocurrencias.
- **Corrección:** eliminarlos o envolver en `import.meta.env.DEV`. Configurar `esbuild.drop: ['console']` en build de producción.

#### B-2 · `Welcome.jsx` — página de bienvenida de Laravel/Breeze sin uso
- **Archivo:** [resources/js/Pages/Welcome.jsx](resources/js/Pages/Welcome.jsx)
- **Problema:** La raíz `/` redirige a `dashboard`; `Welcome` es resto del *scaffolding* de Breeze y contiene los `console.log` de B-1. Candidato a eliminación (código muerto).

#### B-3 · Dependencias a verificar
- **`package.json`:** `pusher-js` + `laravel-echo` están presentes porque Reverb usa el protocolo Pusher (correcto, **no** es dependencia muerta). Revisar si `@tailwindcss/typography` se usa (sí, en el `prose` de Conocimiento/Show — OK). `react-is` como dependencia directa es inusual; verificar si Recharts lo requiere o si puede quitarse.
- **`composer.json`:** `laravel/reverb`, `dompdf`, `maatwebsite/excel`, `spatie/*` todos en uso confirmado. Sin dependencias PHP muertas evidentes.

#### B-4 · Migraciones de "ida y vuelta" que ensucian el historial
- **Archivos:** `..._add_descripcion_mejora_to_intervencions_table.php` seguida de `..._remove_descripcion_mejora_...`. Añade y quita la misma columna. Inofensivo pero indica refactor no consolidado. En un *squash* futuro de migraciones se puede limpiar.

#### B-5 · Inconsistencia de nombres de estado (`En Proceso` vs `En Progreso`)
- **Archivos:** `TicketController` valida `estado in:...,En Progreso,...` ([TicketController.php:141](app/Http/Controllers/TicketController.php#L141)) pero el Dashboard filtra por `'En Proceso'` ([DashboardController.php:55](app/Http/Controllers/DashboardController.php#L55), y varios `whereIn('estado', ['Abierto','En Proceso'])`). Los tickets guardados como "En Progreso" **no serán contados** por las métricas que buscan "En Proceso". Es un bug funcional latente de datos, no de seguridad, pero afecta la fiabilidad de los reportes del dashboard.
- **Corrección:** unificar el vocabulario de estados en una sola fuente (enum) y migrar datos existentes.

---

## 3. Plan de Acción (hoja de ruta segura para producción)

Principio rector: **cada cambio va acompañado de su verificación y ninguna migración es destructiva.** Trabajar en rama aparte, probar en local (esta copia) y desplegar en ventana de mantenimiento.

### Fase 0 — Preparación (sin tocar código de la app)
1. Crear rama `hardening/auditoria-2026`.
2. Confirmar que existe respaldo de la BD de producción y del `storage/`.
3. Verificar que el `.env` de producción real cumple el checklist de `.env.production.example` (especialmente `APP_DEBUG=false`, `SESSION_SECURE_COOKIE=true`, queue worker activo).

### Fase 1 — Críticos y Altos de seguridad (bloqueantes del deploy)
| Paso | Hallazgo | Acción | Verificación |
|------|----------|--------|--------------|
| 1.1 | C-1 | Autorizar canal `ticket.{ticket}` en `channels.php` | Con cuenta `Usuario`, intentar `Echo.private('ticket.X')` de un ticket ajeno → debe fallar (403) |
| 1.2 | A-1 | `abort_if` de pertenencia en `IntervencionController::update` | Técnico B intenta `PUT /intervenciones/{id de A}` → 403 |
| 1.3 | A-2 | Unificar catálogo de roles (enum) + decidir/sembrar `Admin`; reemplazar cadenas mágicas | Suite de pruebas por rol: cada ruta responde 200/403 según matriz de permisos |
| 1.4 | A-3 | Sanear HTML de artículos KB (servidor) | Guardar artículo con `<script>` → se almacena neutralizado |
| 1.5 | A-4 | Servir adjuntos sensibles vía controlador con chequeo de pertenencia; `storage:link` para públicos | `Usuario` no puede descargar evidencia de área ajena |

### Fase 2 — Rendimiento (no bloqueante, alto valor)
| Paso | Hallazgo | Acción |
|------|----------|--------|
| 2.1 | M-1 | Migración aditiva de índices (`tickets`, `mantenimientos`) |
| 2.2 | M-6 / M-2 | Cachear `Configuracion` e invalidar al actualizar; mover SLA a SQL |
| 2.3 | M-4 | Adelgazar props compartidas de Inertia; notificaciones como *lazy prop* |
| 2.4 | M-5 | Confirmar conversiones `thumb` en cola / servir imágenes optimizadas |

### Fase 3 — UX/UI y fiabilidad
| Paso | Hallazgo | Acción |
|------|----------|--------|
| 3.1 | M-3 | `<Toaster />` global leyendo `flash` + `onError` en formularios |
| 3.2 | B-5 | Unificar vocabulario de estados (`En Proceso`/`En Progreso`) y migrar datos |
| 3.3 | — | Auditoría de contraste y estados de carga (skeletons) en listados pesados |

### Fase 4 — Limpieza de deuda técnica
| Paso | Hallazgo | Acción |
|------|----------|--------|
| 4.1 | B-1 | Quitar `console.log`; `esbuild.drop:['console']` en build prod |
| 4.2 | B-2 | Eliminar `Welcome.jsx` si no se usa |
| 4.3 | B-3/B-4 | Depurar `react-is` si sobra; consolidar migraciones en próximo squash |

---

## 4. Evidencia revisada
- **Rutas/middleware:** `routes/web.php`, `routes/channels.php`, `bootstrap/app.php`.
- **Controladores:** Ticket, ComentarioTicket, Notification, Dashboard, Reporte, Equipo, Proyecto, Conocimiento, Intervencion, Licencia, Mantenimiento, AeArtefacto, Configuracion, User.
- **Modelos/DB:** `User.php`, 41 migraciones (foco: tickets, intervencions), `DatabaseSeeder`, `RoleSeeder`.
- **Frontend:** `HandleInertiaRequests`, `bootstrap.js`, `echo.js`, `Login.jsx`, `Conocimiento/Show.jsx`, `DashboardLayout.jsx`; *grep* transversal de `dangerouslySetInnerHTML`, `console.*`, `flash/Toast/Echo`.
- **Config/deploy:** `composer.json`, `package.json`, `.env.production.example`.

## 5. Evidencia pendiente (mejoraría la confianza del diagnóstico)
- Definición de conversiones de Media Library en los modelos (`registerMediaConversions`) y config de `medialibrary.php` — para confirmar M-5.
- Contenido de `UserSeeder` completo y estado real de roles en la BD de producción — para dimensionar A-2.
- Los componentes `Events/*` y `Notifications/*` (canales de broadcast concretos) — para confirmar el alcance exacto de C-1.
- Un recorrido en el navegador de producción (Lighthouse/contraste) para cuantificar accesibilidad y Core Web Vitals.

---

**Próxima acción recomendada:** aprobar este reporte y autorizar la **Fase 1** (los 5 hallazgos de seguridad). Al recibir tu orden, aplicaré las correcciones una por una en la rama de *hardening*, cada una con su verificación, sin desplegar hasta tu visto bueno.
