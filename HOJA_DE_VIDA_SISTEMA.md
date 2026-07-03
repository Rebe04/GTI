# Hoja de Vida del Sistema GTI

## 1. Propósito del sistema

Este proyecto es una aplicación web de gestión de TI para la Alcaldía de San Martín, construida con Laravel 13 + Inertia.js + React + Vite y PostgreSQL. Su objetivo es centralizar:

- atención y seguimiento de tickets de soporte,
- inventario de equipos y licencias,
- mantenimiento preventivo y proyectos TI,
- base de conocimiento,
- reportes y configuración del sistema.

La aplicación está diseñada para operar tanto en desarrollo local como en producción Windows Server con IIS, PHP 8.3, PostgreSQL 16, Reverb y workers de cola.

---

## 2. Stack tecnológico real

### Backend

- PHP 8.3 (NTS)
- Laravel Framework 13
- Inertia.js Laravel 2
- Spatie Permission
- Spatie Activitylog
- Spatie Media Library
- Laravel Reverb
- Laravel Queue
- Laravel Sanctum
- Dompdf
- Maatwebsite Excel

### Frontend

- React 18
- Vite 8
- Tailwind CSS 3
- Inertia React adapter
- Recharts
- Headless UI
- Lucide icons

### Base de datos

- PostgreSQL 16
- Migraciones Laravel
- Seeders para datos iniciales

### Servicios de producción

- IIS + FastCGI + URL Rewrite
- NSSM para servicios Windows
- Windows Task Scheduler para artisan schedule:run

---

## 3. Arquitectura general

### Patrón de funcionamiento

1. El navegador solicita una ruta con Inertia.
2. Laravel resuelve la ruta en un controlador.
3. El controlador obtiene datos desde modelos/Eloquent.
4. Laravel devuelve una vista Inertia, que renderiza un componente React.
5. El frontend consume los props y renderiza la interfaz con Tailwind.

### Estructura principal del proyecto

- app/Http/Controllers: lógica de negocio y endpoints HTTP.
- app/Models: entidades de dominio, relaciones y acceso a datos.
- resources/js/Pages: páginas Inertia/React.
- resources/js/Components y resources/js/Layouts: UI compartida.
- routes/web.php: rutas principales del sistema.
- database/migrations: esquema de la base de datos.
- config/: configuración de app, queue, broadcasting, reverb, permisos.

### Punto de entrada de la UI

- resources/js/app.jsx: inicializa Inertia con Vite.
- resources/css/app.css: estilos globales y Tailwind.
- resources/views/app.blade.php: plantilla raíz para Inertia.

---

## 4. Rutas clave del sistema

El archivo principal de rutas es routes/web.php.

### Ruta raíz

- /: redirige a dashboard.

### Dashboard y perfil

- /dashboard
- /profile

### Tickets

- /tickets
- /tickets/{ticket}
- /tickets/{ticket}/comentarios
- /tickets/{ticket}/close

### Reportes

- /reportes
- /reportes/pdf
- /reportes/excel
- /reportes/validar/{hash?}

### Administración técnica

- /equipos
- /licencias
- /mantenimientos
- /proyectos
- /intervenciones

### Base de conocimiento

- /conocimiento
- /conocimiento/{articulo}
- /conocimiento/buscar

### Configuración

- /configuracion
- /configuracion/areas
- /configuracion/marcas
- /configuracion/categorias-conocimiento
- /configuracion/cache-clear
- /configuracion/optimize

### Usuarios y roles

- /users

### Archivos privados

- /storage/{path}: acceso controlado a archivos almacenados en storage/app/public.

---

## 5. Componentes clave del backend

### Controladores principales

- DashboardController: métricas, panel principal, contadores y gráficos.
- TicketController: gestión de tickets, cambios de estado, asignación y cierre.
- ComentarioTicketController: comentarios en tickets.
- EquipoController: inventario de equipos.
- LicenciaController: licencias y asignaciones.
- MantenimientoController: mantenimiento preventivo.
- ProyectoController: gestión de proyectos TI, tareas, checklist, adjuntos y columnas Kanban.
- ConocimientoController: artículos de base de conocimiento.
- ReporteController: exportación PDF/Excel y validación de reportes.
- ConfiguracionController: parámetros globales, áreas, marcas y mantenimiento del sistema.
- UserController: administración de usuarios y permisos.

### Middleware importante

- HandleInertiaRequests: comparte auth y notificaciones con la UI.
- RoleMiddleware (Spatie Permission): controla acceso por roles como SuperAdmin, Admin, Tecnico.

---

## 6. Modelos del dominio

### Modelos de negocio centrales

- User: usuarios, roles, área, tickets asignados, proyectos y equipos responsables.
- Ticket: tickets de soporte, prioridad, estado, técnico asignado, solicitante y comentarios.
- Equipo: inventario de hardware y activos.
- Licencia: licencias de software, vigencia y asignaciones.
- Intervencion: registros de intervención técnica sobre equipos.
- Mantenimiento: tareas de mantenimiento preventivo.
- Proyecto: proyectos TI con tareas y columnas Kanban.
- TareaProyecto: tareas dentro del flujo de proyectos.
- ArticuloConocimiento / CategoriaConocimiento: base de conocimiento.
- Configuracion: parámetros de negocio del sistema.
- Area / Marca: catálogos y clasificación.

### Convenciones importantes

- La mayoría de los modelos usan Eloquent y relaciones bien definidas.
- Los cambios sensibles están acompañados por activity logging (Spatie Activitylog).
- Los permisos se manejan con Spatie Permission.

---

## 7. Base de datos y migraciones

La carpeta database/migrations contiene el esquema base de la aplicación, incluyendo:

- users, sessions, cache, jobs
- areas, equipos, licencias
- tickets, comentarios, intervenciones
- proyectos, tareas, columnas Kanban
- conocimiento, categorías de conocimiento
- reportes generados
- media / attachments
- configuración y permisos

### Recomendación de mantenimiento

Cuando se agregue o modifique una entidad de negocio:

1. crear una migración nueva,
2. actualizar el modelo relacionado,
3. actualizar los controladores y páginas si corresponde,
4. ejecutar migrations y verificar permisos/seeders.

---

## 8. Estructura de la interfaz UI

La interfaz está organizada como una aplicación Inertia/React.

### Carpetas principales de UI

- resources/js/Pages/Dashboard.jsx
- resources/js/Pages/Tickets/
- resources/js/Pages/Equipos/
- resources/js/Pages/Licencias/
- resources/js/Pages/Mantenimiento/
- resources/js/Pages/Proyectos/
- resources/js/Pages/Conocimiento/
- resources/js/Pages/Reportes/
- resources/js/Pages/Configuracion/
- resources/js/Pages/Users/

### Convenciones visuales

- Tailwind CSS para layout, espaciado, colores y componentes.
- Inertia para navegación sin recarga completa.
- React para los módulos dinámicos y tablas, formularios, filtros y gráficos.

### Nota importante para producción

La aplicación usa Vite para construir assets. En producción no debe existir el archivo public/hot, porque ese archivo obliga al navegador a usar el servidor de desarrollo de Vite en vez de los assets compilados.

---

## 9. Flujos de negocio principales

### 1) Gestión de tickets

- Un usuario crea un ticket.
- El sistema lo asocia a un área y a un técnico si corresponde.
- Los comentarios se registran en la tabla de comentarios.
- El técnico puede cerrar o actualizar el estado.
- Las notificaciones se disparan a través de Laravel notifications y broadcasting.

### 2) Inventario y licencias

- Se registran equipos, responsables, marcas y licencias.
- Las licencias tienen vigencia, tipo y asignación.
- La UI permite consultar y administrar inventario y software instalado.

### 3) Proyectos y mantenimiento

- Los proyectos usan un esquema tipo Kanban con tareas, checklist y adjuntos.
- El mantenimiento preventivo se gestiona como parte de la misma lógica operativa.

### 4) Base de conocimiento

- Los artículos se publican y consultan desde la sección de conocimiento.
- Se pueden adjuntar archivos, categorizar y administrar.

### 5) Reportes

- Se generan reportes en PDF/Excel desde la capa de controladores y modelos.
- Los reportes pueden validar un hash para acceso controlado.

---

## 10. Servicios y procesos en producción

El sistema en producción utiliza varios procesos persistentes:

- Queue worker: procesa jobs en segundo plano.
- Reverb: WebSockets / broadcasting en tiempo real.
- Scheduler: ejecuciones periódicas con artisan schedule:run.

### Herramientas usadas en Windows

- NSSM para instalar servicios Windows de queue y reverb.
- Task Scheduler para el cron del sistema.

### Recomendación de verificación

Después de un deploy:

1. comprobar que IIS sirva la app,
2. validar DB connection,
3. comprobar queue worker y reverb,
4. eliminar public/hot si existe,
5. validar que los assets carguen desde production build.

---

## 11. Notas operativas de despliegue

Durante el despliegue en IIS se encontraron y resolvieron los siguientes puntos críticos:

- El app pool de IIS debe existir antes de asignar permisos NTFS.
- El usuario de PostgreSQL debe tener permisos correctos sobre el esquema public.
- La base de datos debe contener las tablas requeridas por cache/queue.
- Los servicios NSSM deben reinstalarse si quedaron en estado inconsistente.
- La app debe servir desde la carpeta public y no desde Vite dev server.

### Regla de oro para producción

Nunca dejar public/hot en el entorno de producción. Ese archivo hace que la app cargue assets de desarrollo y rompe la experiencia en navegador.

---

## 12. Cómo continuar el desarrollo de forma segura

Al modificar el sistema, conviene seguir este orden:

1. identificar el módulo afectado (tickets, equipos, proyectos, etc.),
2. revisar el controlador y el modelo correspondiente,
3. verificar rutas y permisos,
4. actualizar la UI React/Inertia si es necesario,
5. ejecutar migraciones y pruebas,
6. validar en producción con los servicios queue/reverb activos.

### Puntos de entrada recomendados para nuevos desarrolladores

- routes/web.php para entender el mapa de acceso.
- app/Http/Controllers para la lógica de negocio.
- app/Models para el modelo de datos.
- resources/js/Pages para la UI.
- database/migrations para cambios estructurales.

---

## 13. Resumen ejecutivo para IA / mantenimiento futuro

Este sistema es una aplicación Laravel 13 con frontend React/Inertia, base de datos PostgreSQL y servicios de producción Windows. La arquitectura está bien separada entre:

- rutas y controladores (HTTP + negocio),
- modelos Eloquent (datos y relaciones),
- páginas React (interfaz),
- servicios de cola y broadcasting (realtime y jobs).

Si se necesita continuar el desarrollo, esta hoja de vida sirve como guía central para localizar módulos, entender permisos, deployment y el flujo real de funcionamiento del sistema.
