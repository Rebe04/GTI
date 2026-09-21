<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\EquipoController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ReporteController;
use App\Http\Controllers\MantenimientoController;
use App\Http\Controllers\ProyectoController;
use App\Http\Controllers\ConocimientoController;
use App\Http\Controllers\CategoriaConocimientoController;
use App\Http\Controllers\ConfiguracionController;
use App\Http\Controllers\AeArtefactoController;
use App\Http\Controllers\BrandingController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('dashboard');
});

// Escudo de la entidad — público: se muestra en el login y como favicon
Route::get('/branding/escudo', [BrandingController::class, 'escudo'])->name('branding.escudo');

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');

    // Tickets — todos los autenticados
    Route::resource('tickets', \App\Http\Controllers\TicketController::class);
    Route::post('tickets/{ticket}/comentarios', [\App\Http\Controllers\ComentarioTicketController::class, 'store'])->name('tickets.comentarios.store');
    Route::post('tickets/{ticket}/close', [\App\Http\Controllers\TicketController::class, 'close'])->name('tickets.close');
    Route::post('notificaciones/{id}/leer', [\App\Http\Controllers\NotificationController::class, 'markAsRead'])->name('notifications.read');

    // Rutas de reportes
    Route::get('reportes', [ReporteController::class, 'index'])->name('reportes.index');
    Route::get('reportes/pdf', [ReporteController::class, 'generarPDF'])->name('reportes.pdf');
    Route::get('reportes/excel', [ReporteController::class, 'generarExcel'])->name('reportes.excel');
    Route::get('reportes/validar/{hash?}', [ReporteController::class, 'validar'])->name('reportes.validar');

    // SuperAdmin + Técnico — intervenciones, mantenimiento, proyectos, KB escritura
    Route::middleware(\Spatie\Permission\Middleware\RoleMiddleware::class . ':SuperAdmin|Tecnico')
        ->group(function () {
            // Intervenciones técnicas en equipos
            Route::post('equipos/{equipo}/intervenciones', [\App\Http\Controllers\IntervencionController::class, 'store'])->name('equipos.intervenciones.store');
            Route::put('intervenciones/{intervencion}', [\App\Http\Controllers\IntervencionController::class, 'update'])->name('intervenciones.update');

            // Mantenimiento preventivo
            Route::resource('mantenimientos', MantenimientoController::class)
                ->except(['create', 'edit', 'show']);

            // Proyectos TI
            Route::resource('proyectos', ProyectoController::class)
                ->except(['create', 'edit']);
            Route::post('proyectos/{proyecto}/tareas', [ProyectoController::class, 'storeTarea'])
                ->name('proyectos.tareas.store');
            Route::patch('proyectos/{proyecto}/tareas/{tarea}', [ProyectoController::class, 'updateTarea'])
                ->name('proyectos.tareas.update');
            Route::delete('proyectos/{proyecto}/tareas/{tarea}', [ProyectoController::class, 'destroyTarea'])
                ->name('proyectos.tareas.destroy');

            // Checklist
            Route::post('proyectos/{proyecto}/tareas/{tarea}/checklist', [ProyectoController::class, 'storeChecklist'])
                ->name('proyectos.tareas.checklist.store');
            Route::patch('proyectos/{proyecto}/tareas/{tarea}/checklist/{item}/toggle', [ProyectoController::class, 'toggleChecklist'])
                ->name('proyectos.tareas.checklist.toggle');
            Route::delete('proyectos/{proyecto}/tareas/{tarea}/checklist/{item}', [ProyectoController::class, 'destroyChecklist'])
                ->name('proyectos.tareas.checklist.destroy');

            // Adjuntos de tareas
            Route::post('proyectos/{proyecto}/tareas/{tarea}/adjuntos', [ProyectoController::class, 'storeAdjunto'])
                ->name('proyectos.tareas.adjuntos.store');
            Route::delete('proyectos/{proyecto}/tareas/{tarea}/adjuntos/{mediaId}', [ProyectoController::class, 'destroyAdjunto'])
                ->name('proyectos.tareas.adjuntos.destroy');

            // Columnas Kanban
            Route::post('proyectos/{proyecto}/columnas/reorder', [ProyectoController::class, 'reorderColumnas'])
                ->name('proyectos.columnas.reorder');
            Route::post('proyectos/{proyecto}/columnas', [ProyectoController::class, 'storeColumna'])
                ->name('proyectos.columnas.store');
            Route::patch('proyectos/{proyecto}/columnas/{columna}', [ProyectoController::class, 'updateColumna'])
                ->name('proyectos.columnas.update');
            Route::delete('proyectos/{proyecto}/columnas/{columna}', [ProyectoController::class, 'destroyColumna'])
                ->name('proyectos.columnas.destroy');

            // Base de Conocimiento — escritura
            Route::post('conocimiento', [ConocimientoController::class, 'store'])->name('conocimiento.store');
            Route::patch('conocimiento/{articulo}', [ConocimientoController::class, 'update'])->name('conocimiento.update');
            Route::delete('conocimiento/{articulo}', [ConocimientoController::class, 'destroy'])->name('conocimiento.destroy');
            Route::post('conocimiento/{articulo}/adjuntos', [ConocimientoController::class, 'storeAdjunto'])->name('conocimiento.adjuntos.store');
            Route::delete('conocimiento/{articulo}/adjuntos/{mediaId}', [ConocimientoController::class, 'destroyAdjunto'])->name('conocimiento.adjuntos.destroy');
        });

    // Storage — acceso a archivos con autorización por recurso propietario
    // (anti Path Traversal + anti IDOR; ver MediaFileController)
    Route::get('/storage/{path}', [\App\Http\Controllers\MediaFileController::class, 'show'])
        ->where('path', '.*')->name('storage.file');

    // Admin + SuperAdmin — inventario, usuarios, configuración de catálogos
    Route::middleware([\Spatie\Permission\Middleware\RoleMiddleware::class . ':SuperAdmin|Admin'])->group(function () {
        // Inventario
        Route::resource('equipos', EquipoController::class);
        Route::resource('licencias', \App\Http\Controllers\LicenciaController::class);

        // Gestión de usuarios
        Route::resource('users', \App\Http\Controllers\UserController::class);

        // Configuración: Categorías de la Base de Conocimiento
        Route::get('configuracion/categorias-conocimiento', [CategoriaConocimientoController::class, 'index'])
            ->name('categorias-conocimiento.index');
        Route::post('configuracion/categorias-conocimiento', [CategoriaConocimientoController::class, 'store'])
            ->name('categorias-conocimiento.store');
        Route::patch('configuracion/categorias-conocimiento/{categoriaConocimiento}', [CategoriaConocimientoController::class, 'update'])
            ->name('categorias-conocimiento.update');
        Route::delete('configuracion/categorias-conocimiento/{categoriaConocimiento}', [CategoriaConocimientoController::class, 'destroy'])
            ->name('categorias-conocimiento.destroy');
    });

    // Configuración Global — solo SuperAdmin
    Route::middleware(\Spatie\Permission\Middleware\RoleMiddleware::class . ':SuperAdmin')
        ->group(function () {
            Route::get('configuracion', [ConfiguracionController::class, 'index'])->name('configuracion.index');
            Route::post('configuracion/global', [ConfiguracionController::class, 'updateGlobal'])->name('configuracion.update-global');
            Route::post('configuracion/escudo', [ConfiguracionController::class, 'storeEscudo'])->name('configuracion.escudo.store');
            Route::delete('configuracion/escudo', [ConfiguracionController::class, 'destroyEscudo'])->name('configuracion.escudo.destroy');

            // Áreas
            Route::post('configuracion/areas', [ConfiguracionController::class, 'storeArea'])->name('configuracion.areas.store');
            Route::patch('configuracion/areas/{area}', [ConfiguracionController::class, 'updateArea'])->name('configuracion.areas.update');
            Route::delete('configuracion/areas/{area}', [ConfiguracionController::class, 'destroyArea'])->name('configuracion.areas.destroy');

            // Marcas
            Route::post('configuracion/marcas', [ConfiguracionController::class, 'storeMarca'])->name('configuracion.marcas.store');
            Route::patch('configuracion/marcas/{marca}', [ConfiguracionController::class, 'updateMarca'])->name('configuracion.marcas.update');
            Route::delete('configuracion/marcas/{marca}', [ConfiguracionController::class, 'destroyMarca'])->name('configuracion.marcas.destroy');

            // Mantenimiento del sistema
            Route::post('configuracion/cache-clear', [ConfiguracionController::class, 'clearCache'])->name('configuracion.cache-clear');
            Route::post('configuracion/optimize', [ConfiguracionController::class, 'optimize'])->name('configuracion.optimize');
        });

    // Base de Conocimiento — lectura para todos los autenticados
    Route::get('conocimiento/buscar', [ConocimientoController::class, 'buscar'])->name('conocimiento.buscar');
    Route::get('conocimiento', [ConocimientoController::class, 'index'])->name('conocimiento.index');
    Route::get('conocimiento/{articulo}', [ConocimientoController::class, 'show'])->name('conocimiento.show');

    // ── Repositorio de Arquitectura Empresarial ───────────────────────────────

    // Lectura: todos los autenticados
    Route::get('arquitectura', [AeArtefactoController::class, 'index'])->name('arquitectura.index');

    // Escritura: solo Admin / SuperAdmin
    Route::middleware(\Spatie\Permission\Middleware\RoleMiddleware::class . ':SuperAdmin|Admin')
        ->group(function () {
            // Artefactos
            Route::post('arquitectura/artefactos', [AeArtefactoController::class, 'store'])
                ->name('arquitectura.artefactos.store');
            Route::patch('arquitectura/artefactos/{artefacto}', [AeArtefactoController::class, 'update'])
                ->name('arquitectura.artefactos.update');
            Route::delete('arquitectura/artefactos/{artefacto}', [AeArtefactoController::class, 'destroy'])
                ->name('arquitectura.artefactos.destroy');

            // Categorías
            Route::post('arquitectura/categorias', [AeArtefactoController::class, 'storeCategoria'])
                ->name('arquitectura.categorias.store');
            Route::patch('arquitectura/categorias/{categoria}', [AeArtefactoController::class, 'updateCategoria'])
                ->name('arquitectura.categorias.update');
            Route::delete('arquitectura/categorias/{categoria}', [AeArtefactoController::class, 'destroyCategoria'])
                ->name('arquitectura.categorias.destroy');

            // Etiquetas
            Route::post('arquitectura/etiquetas', [AeArtefactoController::class, 'storeEtiqueta'])
                ->name('arquitectura.etiquetas.store');
            Route::patch('arquitectura/etiquetas/{etiqueta}', [AeArtefactoController::class, 'updateEtiqueta'])
                ->name('arquitectura.etiquetas.update');
            Route::delete('arquitectura/etiquetas/{etiqueta}', [AeArtefactoController::class, 'destroyEtiqueta'])
                ->name('arquitectura.etiquetas.destroy');
        });
});

require __DIR__.'/auth.php';
