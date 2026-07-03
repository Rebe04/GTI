<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Equipo;
use App\Models\Intervencion;
use App\Models\Mantenimiento;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MantenimientoController extends Controller
{
    public function index()
    {
        $user    = auth()->user();
        $isAdmin = $user->hasRole(['SuperAdmin', 'Admin']);
        $isTecnico = $user->hasRole('Tecnico');

        $query = Mantenimiento::with(['equipo.area', 'area', 'tecnico:id,name']);

        // Los técnicos solo ven sus propias tareas
        if ($isTecnico && !$isAdmin) {
            $query->where('tecnico_id', $user->id);
        }

        $mantenimientos = $query->orderBy('fecha_programada')->get()
            ->map(fn ($m) => array_merge($m->toArray(), [
                'fecha_programada' => $m->fecha_programada->toDateString(),
            ]));

        return Inertia::render('Mantenimiento/Index', [
            'mantenimientos' => $mantenimientos,
            'tecnicos'       => $isAdmin
                ? User::role(['Tecnico', 'SuperAdmin'])->select('id', 'name')->orderBy('name')->get()
                : collect(),
            'areas'          => Area::orderBy('nombre')->get(['id', 'nombre']),
            'equipos'        => Equipo::with('area:id,nombre')
                ->whereNull('deleted_at')
                ->orderBy('tipo')
                ->get(['id', 'tipo', 'marca', 'modelo', 'area_id']),
            'isAdmin'        => $isAdmin,
            'isTecnico'      => $isTecnico,
        ]);
    }

    public function store(Request $request)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Admin']), 403);

        $validated = $request->validate([
            'titulo'          => 'required|string|max:255',
            'descripcion'     => 'nullable|string',
            'equipo_id'       => 'nullable|integer|exists:equipos,id',
            'area_id'         => 'nullable|integer|exists:areas,id',
            'tecnico_id'      => 'nullable|integer|exists:users,id',
            'fecha_programada'=> 'required|date',
            'prioridad'       => 'required|in:Baja,Media,Alta,Urgente',
            'estado'          => 'nullable|in:Pendiente,En Proceso,Completado,Cancelado',
            'es_recurrente'   => 'boolean',
            'frecuencia_dias' => 'nullable|integer|min:1',
        ]);

        Mantenimiento::create($validated);

        return back()->with('success', 'Mantenimiento programado correctamente.');
    }

    public function update(Request $request, Mantenimiento $mantenimiento)
    {
        $user = auth()->user();
        if (
            !$user->hasRole('SuperAdmin') &&
            $mantenimiento->tecnico_id !== $user->id
        ) {
            abort(403, 'No tienes permiso para modificar este mantenimiento.');
        }

        $validated = $request->validate([
            'titulo'          => 'sometimes|string|max:255',
            'descripcion'     => 'nullable|string',
            'equipo_id'       => 'nullable|integer|exists:equipos,id',
            'area_id'         => 'nullable|integer|exists:areas,id',
            'tecnico_id'      => 'nullable|integer|exists:users,id',
            'fecha_programada'=> 'sometimes|date',
            'prioridad'       => 'sometimes|in:Baja,Media,Alta,Urgente',
            'estado'          => 'sometimes|in:Pendiente,En Proceso,Completado,Cancelado',
            'es_recurrente'   => 'boolean',
            'frecuencia_dias' => 'nullable|integer|min:1',
        ]);

        $estadoAnterior = $mantenimiento->estado;
        $mantenimiento->update($validated);

        // Al completarse: crear intervención para trazabilidad en hoja de vida del equipo
        if (
            isset($validated['estado']) &&
            $validated['estado'] === 'Completado' &&
            $estadoAnterior !== 'Completado' &&
            $mantenimiento->equipo_id
        ) {
            Intervencion::create([
                'equipo_id'         => $mantenimiento->equipo_id,
                'user_id'           => $mantenimiento->tecnico_id ?? auth()->id(),
                'descripcion'       => '[Mantenimiento Preventivo] ' . $mantenimiento->titulo .
                    ($mantenimiento->descripcion ? "\n" . $mantenimiento->descripcion : ''),
                'tipo_intervencion' => [
                    'tipo_hardware'     => true,
                    'tipo_software'     => false,
                    'tipo_licencia'     => false,
                    'oportunidad_mejora'=> false,
                    'detalles_mejora'   => null,
                    'licencia_id'       => null,
                    'origen'            => 'mantenimiento_preventivo',
                    'mantenimiento_id'  => $mantenimiento->id,
                ],
            ]);
        }

        // Si era recurrente y se completó, programar la siguiente ocurrencia
        if (
            isset($validated['estado']) &&
            $validated['estado'] === 'Completado' &&
            $estadoAnterior !== 'Completado' &&
            $mantenimiento->es_recurrente &&
            $mantenimiento->frecuencia_dias
        ) {
            Mantenimiento::create([
                'titulo'          => $mantenimiento->titulo,
                'descripcion'     => $mantenimiento->descripcion,
                'equipo_id'       => $mantenimiento->equipo_id,
                'area_id'         => $mantenimiento->area_id,
                'tecnico_id'      => $mantenimiento->tecnico_id,
                'fecha_programada'=> $mantenimiento->fecha_programada
                    ->addDays($mantenimiento->frecuencia_dias),
                'prioridad'       => $mantenimiento->prioridad,
                'estado'          => 'Pendiente',
                'es_recurrente'   => true,
                'frecuencia_dias' => $mantenimiento->frecuencia_dias,
            ]);
        }

        return back()->with('success', 'Mantenimiento actualizado.');
    }

    public function destroy(Mantenimiento $mantenimiento)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Admin']), 403);

        $mantenimiento->delete();

        return back()->with('success', 'Mantenimiento eliminado.');
    }
}
