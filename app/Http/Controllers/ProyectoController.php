<?php

namespace App\Http\Controllers;

use App\Models\ChecklistItem;
use App\Models\KanbanColumna;
use App\Models\Proyecto;
use App\Models\TareaProyecto;
use App\Models\User;
use App\Notifications\ColaboradorAgregado;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProyectoController extends Controller
{
    private function isAdmin(): bool
    {
        return auth()->user()->hasRole(['SuperAdmin', 'Admin']);
    }

    public function index()
    {
        $user    = auth()->user();
        $isAdmin = $this->isAdmin();

        $query = Proyecto::withCount('tareas')
            ->orderByRaw("CASE estado WHEN 'Activo' THEN 0 WHEN 'Pausado' THEN 1 WHEN 'Completado' THEN 2 ELSE 3 END")
            ->orderBy('created_at', 'desc');

        // Técnicos solo ven proyectos donde son colaboradores
        if (!$isAdmin) {
            $query->whereHas('colaboradores', fn ($q) => $q->where('users.id', $user->id));
        }

        return Inertia::render('Proyectos/Index', [
            'proyectos' => $query->with('colaboradores:id,name')->get(),
            'tecnicos'  => $isAdmin
                ? User::role(['Tecnico', 'SuperAdmin'])->select('id', 'name')->orderBy('name')->get()
                : collect(),
            'isAdmin'   => $isAdmin,
            'authId'    => $user->id,
        ]);
    }

    public function store(Request $request)
    {
        abort_if(!$this->isAdmin(), 403);

        $validated = $request->validate([
            'nombre'          => 'required|string|max:255',
            'descripcion'     => 'nullable|string',
            'estado'          => 'nullable|string|in:Activo,Pausado,Completado,Cancelado',
            'colaboradores'   => 'nullable|array',
            'colaboradores.*' => 'integer|exists:users,id',
        ]);

        $proyecto = Proyecto::create([
            'nombre'      => $validated['nombre'],
            'descripcion' => $validated['descripcion'] ?? null,
            'estado'      => $validated['estado'] ?? 'Activo',
        ]);

        // Columnas por defecto
        foreach (['Por Hacer', 'En Progreso', 'En Revisión', 'Completado'] as $orden => $nombre) {
            $proyecto->columnas()->create(['nombre' => $nombre, 'orden' => $orden]);
        }

        if (!empty($validated['colaboradores'])) {
            $proyecto->colaboradores()->sync($validated['colaboradores']);
            foreach ($validated['colaboradores'] as $userId) {
                User::find($userId)?->notify(new ColaboradorAgregado($proyecto->fresh()));
            }
        }

        return back();
    }

    public function show(Proyecto $proyecto)
    {
        $user    = auth()->user();
        $isAdmin = $this->isAdmin();

        // Técnicos solo pueden ver proyectos donde son colaboradores
        if (!$isAdmin) {
            abort_if(
                !$proyecto->colaboradores()->where('users.id', $user->id)->exists(),
                403,
            );
        }

        $proyecto->load([
            'tareas'             => fn ($q) => $q->orderBy('orden')->orderBy('created_at'),
            'tareas.asignados:users.id,users.name',
            'tareas.checklists',
            'tareas.media',
            'colaboradores:id,name',
            'columnas',
        ]);

        // Add adjuntos as plain arrays for each tarea
        $proyecto->tareas->each(function ($tarea) {
            $tarea->adjuntos = $tarea->getMedia('adjuntos_tarea')->map(fn ($m) => [
                'id'       => $m->id,
                'nombre'   => $m->file_name,
                'url'      => $m->getUrl(),
                'mime'     => $m->mime_type,
                'tamanio'  => $m->human_readable_size,
            ])->values();
        });

        // All colaboradores can manage tasks (non-admin sees their own project)
        $colaboradores = User::role(['Tecnico', 'SuperAdmin'])->select('id', 'name')->orderBy('name')->get();

        return Inertia::render('Proyectos/Show', [
            'proyecto' => $proyecto,
            'tecnicos' => $isAdmin ? $colaboradores : $proyecto->colaboradores,
            'isAdmin'  => $isAdmin,
            'authId'   => $user->id,
        ]);
    }

    public function update(Request $request, Proyecto $proyecto)
    {
        abort_if(!$this->isAdmin(), 403);

        $validated = $request->validate([
            'nombre'          => 'sometimes|required|string|max:255',
            'descripcion'     => 'nullable|string',
            'estado'          => 'nullable|string|in:Activo,Pausado,Completado,Cancelado',
            'colaboradores'   => 'nullable|array',
            'colaboradores.*' => 'integer|exists:users,id',
        ]);

        $proyecto->update(array_intersect_key($validated, array_flip(['nombre', 'descripcion', 'estado'])));

        if (array_key_exists('colaboradores', $validated)) {
            $oldIds = $proyecto->colaboradores()->pluck('users.id')->toArray();
            $newIds = $validated['colaboradores'] ?? [];
            $proyecto->colaboradores()->sync($newIds);

            // Notificar a los nuevos colaboradores
            foreach (array_diff($newIds, $oldIds) as $userId) {
                User::find($userId)?->notify(new ColaboradorAgregado($proyecto->fresh()));
            }
        }

        return back();
    }

    public function destroy(Proyecto $proyecto)
    {
        abort_if(!$this->isAdmin(), 403);

        $proyecto->delete();

        return redirect()->route('proyectos.index');
    }

    // ── Columnas Kanban ───────────────────────────────────────────────────────

    public function reorderColumnas(Request $request, Proyecto $proyecto)
    {
        abort_if(!$this->isAdmin(), 403);

        $validated = $request->validate([
            'orden'   => 'required|array',
            'orden.*' => 'integer|exists:kanban_columnas,id',
        ]);

        foreach ($validated['orden'] as $position => $columnaId) {
            $proyecto->columnas()->where('id', $columnaId)->update(['orden' => $position]);
        }

        return back();
    }

    public function storeColumna(Request $request, Proyecto $proyecto)
    {
        abort_if(!$this->isAdmin(), 403);

        $validated = $request->validate(['nombre' => 'required|string|max:100']);

        $maxOrden = $proyecto->columnas()->max('orden') ?? -1;
        $proyecto->columnas()->create(['nombre' => $validated['nombre'], 'orden' => $maxOrden + 1]);

        return back();
    }

    public function updateColumna(Request $request, Proyecto $proyecto, KanbanColumna $columna)
    {
        abort_if(!$this->isAdmin(), 403);
        abort_if($columna->proyecto_id !== $proyecto->id, 404);

        $validated = $request->validate(['nombre' => 'required|string|max:100']);

        $oldNombre = $columna->nombre;
        $columna->update($validated);
        // Keep tasks in sync with column rename
        $proyecto->tareas()->where('estado_kanban', $oldNombre)->update(['estado_kanban' => $validated['nombre']]);

        return back();
    }

    public function destroyColumna(Proyecto $proyecto, KanbanColumna $columna)
    {
        abort_if(!$this->isAdmin(), 403);
        abort_if($columna->proyecto_id !== $proyecto->id, 404);

        // Move tasks to the first other column; delete tasks if no columns remain
        $firstOther = $proyecto->columnas()->where('id', '!=', $columna->id)->orderBy('orden')->first();
        if ($firstOther) {
            $proyecto->tareas()->where('estado_kanban', $columna->nombre)->update(['estado_kanban' => $firstOther->nombre]);
        } else {
            $proyecto->tareas()->where('estado_kanban', $columna->nombre)->delete();
        }

        $columna->delete();
        return back();
    }

    // ── Tareas ────────────────────────────────────────────────────────────────

    public function storeTarea(Request $request, Proyecto $proyecto)
    {
        $validated = $request->validate([
            'titulo'            => 'required|string|max:255',
            'descripcion'       => 'nullable|string',
            'estado_kanban'     => 'nullable|string|max:100',
            'asignado_a'        => 'nullable|integer|exists:users,id',
            'asignados'         => 'nullable|array',
            'asignados.*'       => 'integer|exists:users,id',
            'fecha_vencimiento' => 'nullable|date',
        ]);

        $defaultCol = $proyecto->columnas()->orderBy('orden')->value('nombre') ?? 'Por Hacer';

        $tarea = $proyecto->tareas()->create(array_merge(
            ['estado_kanban' => $defaultCol],
            array_diff_key($validated, array_flip(['asignados'])),
        ));

        if (!empty($validated['asignados'])) {
            $tarea->asignados()->sync($validated['asignados']);
        }

        return back();
    }

    public function updateTarea(Request $request, Proyecto $proyecto, TareaProyecto $tarea)
    {
        abort_if($tarea->proyecto_id !== $proyecto->id, 404);

        $validated = $request->validate([
            'titulo'            => 'sometimes|required|string|max:255',
            'descripcion'       => 'nullable|string',
            'estado_kanban'     => 'nullable|string|max:100',
            'asignado_a'        => 'nullable|integer|exists:users,id',
            'asignados'         => 'nullable|array',
            'asignados.*'       => 'integer|exists:users,id',
            'fecha_vencimiento' => 'nullable|date',
        ]);

        $tarea->update(array_diff_key($validated, array_flip(['asignados'])));

        if (array_key_exists('asignados', $validated)) {
            $tarea->asignados()->sync($validated['asignados'] ?? []);
        }

        return back();
    }

    public function destroyTarea(Proyecto $proyecto, TareaProyecto $tarea)
    {
        abort_if($tarea->proyecto_id !== $proyecto->id, 404);

        $tarea->delete();

        return back();
    }

    // ── Checklist ─────────────────────────────────────────────────────────────

    public function storeChecklist(Request $request, Proyecto $proyecto, TareaProyecto $tarea)
    {
        abort_if($tarea->proyecto_id !== $proyecto->id, 404);

        $validated = $request->validate(['contenido' => 'required|string|max:500']);

        $orden = $tarea->checklists()->max('orden') ?? -1;
        $tarea->checklists()->create([
            'contenido'  => $validated['contenido'],
            'completado' => false,
            'orden'      => $orden + 1,
        ]);

        return back();
    }

    public function toggleChecklist(Proyecto $proyecto, TareaProyecto $tarea, ChecklistItem $item)
    {
        abort_if($tarea->proyecto_id !== $proyecto->id, 404);
        abort_if($item->tarea_proyecto_id !== $tarea->id, 404);

        $item->update(['completado' => !$item->completado]);

        return back();
    }

    public function destroyChecklist(Proyecto $proyecto, TareaProyecto $tarea, ChecklistItem $item)
    {
        abort_if($tarea->proyecto_id !== $proyecto->id, 404);
        abort_if($item->tarea_proyecto_id !== $tarea->id, 404);

        $item->delete();

        return back();
    }

    // ── Adjuntos (Spatie Media Library) ───────────────────────────────────────

    public function storeAdjunto(Request $request, Proyecto $proyecto, TareaProyecto $tarea)
    {
        abort_if($tarea->proyecto_id !== $proyecto->id, 404);

        $request->validate([
            // 10 MB max; sin ejecutables ni HTML/SVG (XSS almacenado)
            'archivo' => 'required|file|max:10240|mimes:pdf,jpg,jpeg,png,gif,webp,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip',
        ]);

        $tarea->addMediaFromRequest('archivo')
            ->toMediaCollection('adjuntos_tarea');

        return back();
    }

    public function destroyAdjunto(Proyecto $proyecto, TareaProyecto $tarea, int $mediaId)
    {
        abort_if($tarea->proyecto_id !== $proyecto->id, 404);

        $media = $tarea->getMedia('adjuntos_tarea')->firstWhere('id', $mediaId);
        abort_if(!$media, 404);
        $media->delete();

        return back();
    }
}
