<?php

namespace App\Http\Controllers;

use App\Models\Licencia;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class LicenciaController extends Controller
{
    public function index()
    {
        return Inertia::render('Licencias/Index', [
            'licencias' => Licencia::withCount('equipos')->latest()->get()
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'tipo' => 'required|string|max:255',
            'numero_licencia' => 'required|string|max:255|unique:licencias,numero_licencia',
            'cupos_totales' => 'required|integer|min:1',
            'fecha_vencimiento' => 'nullable|date',
            'duracion_meses' => 'nullable|integer|min:1',
        ]);

        Licencia::create($validated);

        return redirect()->route('licencias.index')->with('success', 'Licencia registrada con éxito.');
    }

    public function show(Licencia $licencia)
    {
        $licencia->load(['equipos' => function ($query) {
            $query->with(['area:id,nombre', 'responsable:id,name,email'])
                ->orderByPivot('fecha_instalacion', 'desc');
        }]);

        return Inertia::render('Licencias/Show', [
            'licencia' => $licencia,
        ]);
    }

    public function update(Request $request, Licencia $licencia)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'tipo' => 'required|string|max:255',
            'numero_licencia' => [
                'required', 'string', 'max:255',
                Rule::unique('licencias', 'numero_licencia')->ignore($licencia->id),
            ],
            'cupos_totales' => 'required|integer|min:1',
            'fecha_vencimiento' => 'nullable|date',
            'duracion_meses' => 'nullable|integer|min:1',
        ]);

        $licencia->update($validated);

        return redirect()->route('licencias.index')->with('success', 'Licencia actualizada con éxito.');
    }

    public function destroy(Licencia $licencia)
    {
        $licencia->delete();

        return redirect()->route('licencias.index')->with('success', 'Licencia eliminada con éxito.');
    }
}
