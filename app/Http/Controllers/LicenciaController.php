<?php

namespace App\Http\Controllers;

use App\Models\Licencia;
use Illuminate\Http\Request;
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
            'cupos_totales' => 'required|integer|min:1',
            'fecha_vencimiento' => 'nullable|date',
            'duracion_meses' => 'nullable|integer|min:1',
        ]);

        Licencia::create($validated);

        return redirect()->route('licencias.index')->with('success', 'Licencia registrada con éxito.');
    }

    public function update(Request $request, Licencia $licencia)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'tipo' => 'required|string|max:255',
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
