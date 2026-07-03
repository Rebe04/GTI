# Reporte de Code Review — Arquitectura & Aseguramiento de Calidad (QA)

**Entidad:** Alcaldía de San Martín · **Proyecto:** Gestión de TI (GTI)
**Stack:** Laravel 13 · React 18 · Inertia.js · PostgreSQL
**Fecha:** 2026-07-02
**Enfoque:** Robustez/Privacidad de datos · Rendimiento · Clean Code · UX/UI
**Nota:** Revisión diagnóstica. **No se modificó ningún archivo de la aplicación.** Complementa a `REPORTE_AUDITORIA_DEVSECOPS.md` desde una óptica de arquitectura y calidad de código (evita repetir hallazgos ya documentados salvo referencia cruzada).

---

## 1. Resumen de Calidad

El proyecto está **bien construido a nivel de implementación**: validación de entrada presente en todos los controladores, uso correcto de Eloquent (sin SQL crudo peligroso), *eager loading* aplicado en la mayoría de listados, y formularios React que manejan el estado `processing` para deshabilitar botones durante el envío. La estructura de carpetas es limpia y sigue convenciones de Laravel/Inertia.

Desde la óptica **arquitectónica**, sin embargo, el sistema tiene una **deuda estructural clara en la capa de autorización**: no existe **ni una sola Policy ni Gate**. Toda la lógica de "quién puede ver/editar qué" está **incrustada y duplicada dentro de los controladores** mediante comparaciones de cadenas de rol (`$roles->intersect(['SuperAdmin','Admin','Super-Admin'])`), repetidas más de diez veces con variaciones inconsistentes. Esto es frágil, difícil de auditar y ya produjo bugs reales (registro abierto, IDOR en intervenciones, canal WebSocket abierto). Para una entidad gubernamental, centralizar la autorización es la mejora de mayor impacto.

A esto se suma **un error de ejecución activo** (la vista *show* de equipos está rota por consultar un atributo calculado en un `where`) y una **carencia transversal de UX**: no hay sistema global de notificaciones (toasts) pese a que el backend emite mensajes flash en cada acción.

### Veredicto por área

| Área | Estado | Comentario |
|------|--------|-----------|
| Robustez / Privacidad de datos | 🟠 Mejorable | Autorización sin Policies; registro público abierto; validación OK pero dispersa |
| Rendimiento | 🟡 Aceptable | Eager loading presente; N+1 puntual por `$appends`; React sin memoización |
| Clean Code / Deuda técnica | 🟡 Aceptable | Lógica de roles duplicada; `console.log` y código muerto menores |
| UX / UI | 🟠 Mejorable | Sin toasts de error; sin skeletons; estados `processing` sí presentes |

| Severidad | Cantidad |
|-----------|----------|
| 🔴 Alta | 4 |
| 🟡 Media | 5 |
| 🔵 Baja | 4 |

---

## 2. Oportunidades de Mejora

### 🔴 SEVERIDAD ALTA

#### ALTA-1 · Ausencia total de Policies/Gates — autorización dispersa y duplicada
- **Evidencia:** No existe el directorio `app/Policies/`. La autorización vive inline en cada controlador:
  - `TicketController::show` ([app/Http/Controllers/TicketController.php:96-125](app/Http/Controllers/TicketController.php#L96-L125)) reconstruye a mano quién puede ver un ticket.
  - El mismo patrón `$roles->intersect(['SuperAdmin','Admin','Super-Admin'])` se repite en `TicketController`, `ReporteController`, `DashboardController`, con **listas de roles inconsistentes** entre sí.
  - `ProyectoController`, `MantenimientoController`, `ConocimientoController`, `AeArtefactoController` cada uno define su propio helper privado `isAdmin()`/`assertSuperAdmin()` — misma idea, cuatro implementaciones distintas.
- **Por qué es un problema (arquitectura):** La regla de negocio de acceso está fragmentada en decenas de sitios. Es imposible auditarla de un vistazo, es fácil olvidarla (ya pasó: ver ALTA-2 e IDOR en intervenciones del otro reporte), y cualquier cambio de política obliga a tocar N archivos. Es la causa raíz de la mayoría de fallas de acceso del sistema.
- **Recomendación arquitectónica:** Introducir **Policies de Laravel** (`TicketPolicy`, `ProyectoPolicy`, `MantenimientoPolicy`, `IntervencionPolicy`, `EquipoPolicy`) con métodos `view/update/delete`, y aplicarlas con `$this->authorize('view', $ticket)` en controladores y `can()` en el frontend vía props. Centralizar la matriz de roles en un **enum `RolSistema`** (elimina las cadenas mágicas y el fantasma `Super-Admin`). Esto convierte la autorización en una única fuente de verdad testeable.

#### ALTA-2 · Registro público de usuarios habilitado en un sistema gubernamental
- **Archivos:** [routes/auth.php:14-23](routes/auth.php#L14-L23) · [app/Http/Controllers/Auth/RegisteredUserController.php:32-51](app/Http/Controllers/Auth/RegisteredUserController.php#L32-L51)
- **Problema:** La ruta `POST /register` está activa (scaffolding de Breeze). **Cualquier persona en Internet puede crear una cuenta**, e inicia sesión automáticamente (`Auth::login($user)`). El usuario nuevo no recibe rol asignado, por lo que cae como `Usuario` por el *fallback* del Dashboard — es decir, un desconocido obtiene acceso autenticado al sistema interno de la alcaldía, incluido (hoy) el canal WebSocket abierto y la ruta de archivos.
- **Recomendación:** Deshabilitar el registro público (quitar las rutas `register` o protegerlas tras rol Admin). El alta de usuarios ya existe de forma controlada en `UserController` (solo Admin/SuperAdmin). El registro autoservicio debe eliminarse o convertirse en un flujo de solicitud con aprobación.

#### ALTA-3 · Error de ejecución activo — la vista *show* de equipos está rota
- **Archivo:** [app/Http/Controllers/EquipoController.php:81](app/Http/Controllers/EquipoController.php#L81)
- **Problema:** `Licencia::where('cupos_disponibles', '>', 0)->get()` filtra por `cupos_disponibles`, que **no es una columna** sino un *accessor* calculado (`getCuposDisponiblesAttribute`, declarado en `$appends` — [app/Models/Licencia.php:18-23](app/Models/Licencia.php#L18-L23)). PostgreSQL responde `SQLSTATE[42703]: column "cupos_disponibles" does not exist` y la vista se cae. Un atributo calculado nunca puede usarse en un `where()` (el filtro ocurre en la BD, no en PHP).
- **Recomendación:** Calcular la disponibilidad de forma que la BD la entienda:
  ```php
  'licencias' => \App\Models\Licencia::withCount('equipos')
      ->get()
      ->filter(fn ($l) => $l->cupos_totales > $l->equipos_count)
      ->values(),
  ```
  (o una subconsulta `whereRaw` contra `equipo_licencia` si se prefiere resolver todo en SQL).

#### ALTA-4 · Validación duplicada e inconsistente — sin Form Requests en controladores de negocio
- **Evidencia:** Solo existen 2 Form Requests, ambos del scaffolding de Breeze (`Auth/LoginRequest`, `ProfileUpdateRequest`). Todos los controladores de negocio usan `$request->validate([...])` inline. Los arrays de reglas de `EquipoController::store` y `::update` son **idénticos y están copiados** ([EquipoController.php:31-41](app/Http/Controllers/EquipoController.php#L31-L41) y [97-110](app/Http/Controllers/EquipoController.php#L97-L110)); lo mismo ocurre en `Intervencion`, `Mantenimiento`, `Licencia`, `Proyecto`.
- **Por qué importa:** La regla de validación de un recurso vive en dos sitios; si cambia una y no la otra, se abre un hueco. También mezcla validación con lógica de controlador, dificultando pruebas.
- **Recomendación:** Extraer a **Form Requests** por recurso (`StoreEquipoRequest`/`UpdateEquipoRequest` o uno compartido), que además pueden alojar la autorización (`authorize()`) integrándose con las Policies de ALTA-1.

---

### 🟡 SEVERIDAD MEDIA

#### MEDIA-1 · N+1 provocado por `$appends = ['cupos_disponibles']`
- **Archivo:** [app/Models/Licencia.php:18-23](app/Models/Licencia.php#L18-L23)
- **Problema:** El accessor se ejecuta en **cada serialización** de una `Licencia` a JSON y corre `$this->equipos()->count()` por fila. En `LicenciaController::index` (listado completo) esto genera una consulta por licencia (N+1). Aunque `index` ya hace `withCount('equipos')`, el accessor **ignora** ese conteo precargado y vuelve a consultar.
- **Recomendación:** Reescribir el accessor para usar `$this->equipos_count ?? $this->equipos()->count()`, de modo que aproveche el `withCount` cuando esté disponible.

#### MEDIA-2 · React sin memoización en listas grandes — re-renders innecesarios
- **Evidencia:** Solo 5 usos de `useMemo/useCallback/memo` en toda la app (2 archivos). Las vistas de listado con filtros/búsqueda en cliente (`Tickets/Index`, `Equipos/Index`, `Mantenimiento`, `Arquitectura/Index`) recalculan y re-renderizan el listado completo en cada pulsación de tecla o cambio de estado, sin `useMemo` para los datos derivados ni `useCallback` para *handlers* pasados a hijos.
- **Recomendación:** Memoizar arrays filtrados/ordenados con `useMemo`, envolver *handlers* con `useCallback`, y considerar `React.memo` en filas de tabla. Impacto notable en tablas con cientos de registros.

#### MEDIA-3 · Sin sistema global de notificaciones (toasts) — errores invisibles para el usuario
- **Evidencia:** ~40 respuestas `->with('success'/'error')` en el backend; solo `Configuracion/Index.jsx` lee `flash`. No hay `<Toaster>` global ni manejo de `onError` en los formularios Inertia.
- **Por qué importa (UX pública):** El usuario ejecuta una acción y no recibe confirmación; si el servidor falla, no ve mensaje alguno. Crítico para software usado por personal no técnico.
- **Recomendación:** Montar un `<Toaster>` en `DashboardLayout` que consuma `usePage().props.flash` en un `useEffect`, y añadir callbacks `onError` a los `useForm`. *(Coincide con M-3 del reporte DevSecOps.)*

#### MEDIA-4 · Props de Inertia sobredimensionadas y notificaciones en cada request
- **Archivo:** [app/Http/Middleware/HandleInertiaRequests.php:35-39](app/Http/Middleware/HandleInertiaRequests.php#L35-L39)
- **Problema:** Se comparte `$request->user()->toArray()` completo + consulta de 20 notificaciones **en cada navegación**. Añade dos consultas y peso innecesario a cada visita.
- **Recomendación:** Compartir solo `id, name, email, roles` y cargar notificaciones como *lazy prop* de Inertia (solo cuando se necesiten).

#### MEDIA-5 · Índices de BD faltantes para filtros del Dashboard
- **Evidencia:** `tickets.estado`, `tickets.prioridad`, `mantenimientos.estado/fecha_programada` sin índice; el Dashboard los filtra en cada carga.
- **Recomendación:** Migración **aditiva** (no destructiva) con índices compuestos. *(Coincide con M-1 del reporte DevSecOps.)*

---

### 🔵 SEVERIDAD BAJA

#### BAJA-1 · Bug de datos: `"En Proceso"` vs `"En Progreso"`
- `TicketController` valida y guarda `"En Progreso"` ([TicketController.php:141](app/Http/Controllers/TicketController.php#L141)) pero el Dashboard cuenta `"En Proceso"` ([DashboardController.php:55](app/Http/Controllers/DashboardController.php#L55)). Las métricas no cuadran con los datos reales. Unificar el vocabulario en un enum.

#### BAJA-2 · `console.log` de depuración en producción
- 8 ocurrencias en `DashboardLayout.jsx`, `Configuracion/Index.jsx`, `Welcome.jsx`. Eliminar y configurar `esbuild.drop:['console']` en el build de producción.

#### BAJA-3 · Código muerto y migraciones redundantes
- `resources/js/Pages/Welcome.jsx` (scaffolding sin uso; `/` redirige a dashboard). Migraciones que añaden y luego eliminan la misma columna (`descripcion_mejora`). `react-is` como dependencia directa a verificar. Limpieza de bajo riesgo.

#### BAJA-4 · Helpers de rol repetidos entre controladores
- `isAdmin()`/`assertSuperAdmin()` reimplementados en 4 controladores. Consolidar en un *trait* o en el enum de roles una vez introducidas las Policies (ALTA-1).

---

## 3. Plan de Acción

Principio: **cambios pequeños, verificables y no destructivos**, en rama aparte, probados en esta copia local antes de desplegar a producción en ventana de mantenimiento. Dado que el código local es idéntico al de producción, cada paso lleva su verificación explícita.

### Fase 0 — Preparación
1. Rama `qa/mejoras-arquitectura`.
2. Respaldo de BD y `storage/` de producción.
3. Definir la **matriz de permisos oficial** (rol × recurso × acción) con el área funcional — es el insumo para las Policies.

### Fase 1 — Correcciones bloqueantes (Alta)
| Paso | Mejora | Acción | Verificación |
|------|--------|--------|--------------|
| 1.1 | ALTA-3 | Corregir `where('cupos_disponibles')` con `withCount+filter` | Abrir *show* de un equipo → carga sin error |
| 1.2 | ALTA-2 | Deshabilitar/proteger registro público | `GET/POST /register` responde 404/403 a invitado |
| 1.3 | ALTA-1 | Enum `RolSistema` + primeras Policies (`Ticket`, `Intervencion`, `Proyecto`) | Pruebas por rol: matriz 200/403 correcta |
| 1.4 | ALTA-4 | Extraer validación a Form Requests (empezar por Equipo, Mantenimiento) | Store y update comparten una sola fuente de reglas |

### Fase 2 — Rendimiento (Media)
| Paso | Mejora | Acción |
|------|--------|--------|
| 2.1 | MEDIA-1 | Accessor `cupos_disponibles` que reutiliza `equipos_count` |
| 2.2 | MEDIA-5 | Migración aditiva de índices |
| 2.3 | MEDIA-4 | Adelgazar props de Inertia + notificaciones *lazy* |
| 2.4 | MEDIA-2 | `useMemo`/`useCallback`/`React.memo` en listados grandes |

### Fase 3 — UX/UI (Media)
| Paso | Mejora | Acción |
|------|--------|--------|
| 3.1 | MEDIA-3 | `<Toaster>` global + `onError` en formularios |
| 3.2 | — | Skeletons/estados de carga en listados pesados y consistencia de Tailwind |

### Fase 4 — Limpieza (Baja)
| Paso | Mejora | Acción |
|------|--------|--------|
| 4.1 | BAJA-1 | Unificar estados de ticket (enum) + migración de datos |
| 4.2 | BAJA-2/3 | Quitar `console.log`, `Welcome.jsx`, migraciones redundantes, `react-is` |
| 4.3 | BAJA-4 | Consolidar helpers de rol en el enum/Policies |

---

## 4. Evidencia revisada
- **Autorización/rutas:** `routes/web.php`, `routes/auth.php`, `routes/channels.php`, `bootstrap/app.php`; ausencia de `app/Policies/`.
- **Controladores:** los 14 de negocio + `Auth/RegisteredUserController`.
- **Modelos/DB:** `Licencia`, `Equipo`, `User`; migraciones de `licencias`, `tickets`, `equipo_licencia`.
- **Form Requests:** `Auth/LoginRequest`, `ProfileUpdateRequest` (únicos existentes).
- **Frontend:** `HandleInertiaRequests`, `Login.jsx`, `Conocimiento/Show.jsx`, `DashboardLayout.jsx`; *grep* transversal de `useMemo/useCallback/memo`, `Skeleton/animate-pulse/processing`, `console.*`, `flash/Toast`.

## 5. Evidencia pendiente (elevaría la confianza)
- **Recorrido funcional en navegador** con cada rol — es la única forma de cazar errores de ejecución como ALTA-3 (un análisis estático no ejecuta la app). Recomendado antes de dar por cerrado el review.
- Definición de conversiones de Media Library (impacto real de imágenes pesadas).
- Matriz de permisos oficial de la entidad para dimensionar correctamente las Policies.

---

**Próxima acción recomendada:** aprobar este reporte y autorizar la **Fase 1**. Sugiero empezar por **ALTA-3** (un cambio de una línea que desbloquea la vista de equipos ya rota en producción) y **ALTA-2** (cerrar el registro público), por ser los de mayor riesgo/menor esfuerzo. Aplicaré cada mejora con su verificación, sin desplegar hasta tu visto bueno.
