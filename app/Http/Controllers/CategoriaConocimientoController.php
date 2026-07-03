<?php

namespace App\Http\Controllers;

use App\Models\CategoriaConocimiento;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CategoriaConocimientoController extends Controller
{
    public function index()
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Admin']), 403);

        return Inertia::render('Configuracion/CategoriasKB', [
            'categorias' => CategoriaConocimiento::withCount('articulos')
                ->orderBy('nombre')
                ->get(),
        ]);
    }

    public function store(Request $request)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Admin']), 403);

        $validated = $request->validate([
            'nombre' => 'required|string|max:100|unique:categoria_conocimientos,nombre',
            'icono'  => 'nullable|string|max:50',
        ]);

        CategoriaConocimiento::create([
            'nombre' => $validated['nombre'],
            'icono'  => $validated['icono'] ?? 'BookOpen',
        ]);

        return back()->with('success', 'Categoría creada.');
    }

    public function update(Request $request, CategoriaConocimiento $categoriaConocimiento)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Admin']), 403);

        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100',
                Rule::unique('categoria_conocimientos', 'nombre')->ignore($categoriaConocimiento->id)],
            'icono'  => 'nullable|string|max:50',
        ]);

        $categoriaConocimiento->update([
            'nombre' => $validated['nombre'],
            'icono'  => $validated['icono'] ?? 'BookOpen',
        ]);

        return back()->with('success', 'Categoría actualizada.');
    }

    public function destroy(CategoriaConocimiento $categoriaConocimiento)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Admin']), 403);

        // Articles with this category will have categoria_id set to NULL (cascadeOnDelete would delete them —
        // we use nullOnDelete so articles are preserved without a category).
        $categoriaConocimiento->delete();

        return back()->with('success', 'Categoría eliminada.');
    }
}
