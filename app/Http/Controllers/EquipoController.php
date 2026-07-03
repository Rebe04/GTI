<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Equipo;
use App\Models\Area;
use App\Models\User;
use Inertia\Inertia;

class EquipoController extends Controller
{
    public function index()
    {
        $equipos = Equipo::with(['area', 'responsable'])->latest()->get();
        return Inertia::render('Equipos/Index', ['equipos' => $equipos]);
    }

    public function create()
    {
        return Inertia::render('Equipos/Create', [
            'areas'    => Area::latest()->get(),
            'usuarios' => User::orderBy('name')->get(['id', 'name', 'email']),
            'tipos'    => Equipo::TIPOS,
        ]);
    }

    public function store(Request $request)
    {
        $tiposValidos = implode(',', Equipo::tiposList());
        $validated = $request->validate([
            'tipo'          => 'required|string|in:' . $tiposValidos,
            'marca'         => 'required|string|max:255',
            'modelo'        => 'required|string|max:255',
            'ip_address'    => 'nullable|string|max:45',
            'mac_address'   => 'nullable|string|max:20',
            'estado'        => 'required|string|max:50',
            'area_id'       => 'nullable|exists:areas,id',
            'responsable_id'=> 'nullable|exists:users,id',
            'especificaciones' => 'nullable|array',
        ]);

        // Los activos TIC no tienen responsable personal
        if (Equipo::isTipoTic($validated['tipo'])) {
            $validated['responsable_id'] = null;
        }

        Equipo::create($validated);

        return redirect()->route('equipos.index')->with('success', 'Equipo registrado con éxito.');
    }

    public function show(Equipo $equipo)
    {
        // 'intervenciones.media' evita N+1 al resolver getMedia('evidencias') por intervención
        $equipo->load(['area', 'responsable', 'intervenciones.user', 'intervenciones.ticket', 'intervenciones.media']);

        // Transformar las intervenciones para incluir las URLs de las imágenes
        $intervenciones = $equipo->intervenciones->map(function($intervencion) {
            return [
                'id' => $intervencion->id,
                'descripcion' => $intervencion->descripcion,
                'tipo_intervencion' => $intervencion->tipo_intervencion,
                'created_at' => $intervencion->created_at,
                'user' => $intervencion->user,
                'ticket' => $intervencion->ticket,
                'evidencias' => $intervencion->getMedia('evidencias')->map(function($media) {
                    return [
                        'id' => $media->id,
                        'url' => $media->getUrl(),
                        'thumb' => $media->hasGeneratedConversion('thumb') ? $media->getUrl('thumb') : $media->getUrl(),
                        'name' => $media->file_name
                    ];
                })->toArray()
            ];
        });

        return Inertia::render('Equipos/Show', [
            'equipo' => array_merge($equipo->toArray(), [
                'intervenciones' => $intervenciones
            ]),
            'licencias' => \App\Models\Licencia::withCount('equipos')->get()
                ->filter(fn ($licencia) => $licencia->cupos_disponibles > 0)
                ->values(),
            'usuarios' => User::orderBy('name')->get(['id', 'name', 'email']),
            'tipos'    => Equipo::TIPOS,
        ]);
    }

    public function edit(Equipo $equipo)
    {
        return Inertia::render('Equipos/Edit', [
            'equipo'   => $equipo->load('responsable'),
            'areas'    => Area::latest()->get(),
            'usuarios' => User::orderBy('name')->get(['id', 'name', 'email']),
            'tipos'    => Equipo::TIPOS,
        ]);
    }

    public function update(Request $request, Equipo $equipo)
    {
        $tiposValidos = implode(',', Equipo::tiposList());
        $validated = $request->validate([
            'tipo'          => 'required|string|in:' . $tiposValidos,
            'marca'         => 'required|string|max:255',
            'modelo'        => 'required|string|max:255',
            'ip_address'    => 'nullable|string|max:45',
            'mac_address'   => 'nullable|string|max:20',
            'estado'        => 'required|string|max:50',
            'area_id'       => 'nullable|exists:areas,id',
            'responsable_id'=> 'nullable|exists:users,id',
            'especificaciones' => 'nullable|array',
        ]);

        if (Equipo::isTipoTic($validated['tipo'])) {
            $validated['responsable_id'] = null;
        }

        $equipo->update($validated);

        return redirect()->route('equipos.index')->with('success', 'Equipo actualizado con éxito.');
    }

    public function destroy(Equipo $equipo)
    {
        $equipo->delete();

        return redirect()->route('equipos.index')->with('success', 'Equipo eliminado con éxito.');
    }
}
