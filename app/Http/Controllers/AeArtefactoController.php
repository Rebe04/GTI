<?php

namespace App\Http\Controllers;

use App\Models\AeArtefacto;
use App\Models\AeCategoria;
use App\Models\AeEtiqueta;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AeArtefactoController extends Controller
{
    private function isAdmin(): bool
    {
        return auth()->user()->hasRole(['SuperAdmin', 'Admin']);
    }

    // ── Index ─────────────────────────────────────────────────────────────────

    public function index()
    {
        $categorias = AeCategoria::with([
            'artefactos' => fn ($q) => $q->with('etiquetas')->orderBy('titulo'),
        ])->orderBy('nombre')->get();

        // Inyectar información del archivo adjunto en cada artefacto
        $categorias->each(function ($cat) {
            $cat->artefactos->each(function ($art) {
                $media = $art->getFirstMedia('archivo');
                $art->archivo = $media ? [
                    'url'    => $media->getUrl(),
                    'nombre' => $media->file_name,
                    'mime'   => $media->mime_type,
                    'tamano' => $media->human_readable_size,
                ] : null;
                // Evitar serializar la relación media completa al frontend
                unset($art->media);
            });
        });

        return Inertia::render('Arquitectura/Index', [
            'categorias' => $categorias,
            'etiquetas'  => AeEtiqueta::orderBy('nombre')->get(),
            'isAdmin'    => $this->isAdmin(),
        ]);
    }

    // ── Artefactos CRUD ───────────────────────────────────────────────────────

    public function store(Request $request)
    {
        abort_if(!$this->isAdmin(), 403);

        $validated = $request->validate([
            'titulo'          => 'required|string|max:255',
            'descripcion'     => 'nullable|string',
            'ae_categoria_id' => 'required|exists:ae_categorias,id',
            'version'         => 'nullable|string|max:50',
            'estado'          => 'required|in:Borrador,Publicado,Archivado',
            'etiquetas'       => 'nullable|array',
            'etiquetas.*'     => 'integer|exists:ae_etiquetas,id',
            'archivo'         => 'nullable|file|max:20480',
        ]);

        $artefacto = AeArtefacto::create([
            'titulo'          => $validated['titulo'],
            'descripcion'     => $validated['descripcion'] ?? null,
            'ae_categoria_id' => $validated['ae_categoria_id'],
            'version'         => $validated['version'] ?? null,
            'estado'          => $validated['estado'],
        ]);

        if (!empty($validated['etiquetas'])) {
            $artefacto->etiquetas()->sync($validated['etiquetas']);
        }

        if ($request->hasFile('archivo')) {
            $artefacto->addMediaFromRequest('archivo')
                      ->toMediaCollection('archivo');
        }

        return back()->with('success', 'Artefacto registrado correctamente.');
    }

    public function update(Request $request, AeArtefacto $artefacto)
    {
        abort_if(!$this->isAdmin(), 403);

        $validated = $request->validate([
            'titulo'          => 'required|string|max:255',
            'descripcion'     => 'nullable|string',
            'ae_categoria_id' => 'required|exists:ae_categorias,id',
            'version'         => 'nullable|string|max:50',
            'estado'          => 'required|in:Borrador,Publicado,Archivado',
            'etiquetas'       => 'nullable|array',
            'etiquetas.*'     => 'integer|exists:ae_etiquetas,id',
            'archivo'         => 'nullable|file|max:20480',
        ]);

        $artefacto->update([
            'titulo'          => $validated['titulo'],
            'descripcion'     => $validated['descripcion'] ?? null,
            'ae_categoria_id' => $validated['ae_categoria_id'],
            'version'         => $validated['version'] ?? null,
            'estado'          => $validated['estado'],
        ]);

        $artefacto->etiquetas()->sync($validated['etiquetas'] ?? []);

        // singleFile() reemplaza el archivo anterior automáticamente
        if ($request->hasFile('archivo')) {
            $artefacto->addMediaFromRequest('archivo')
                      ->toMediaCollection('archivo');
        }

        return back()->with('success', 'Artefacto actualizado correctamente.');
    }

    public function destroy(AeArtefacto $artefacto)
    {
        abort_if(!$this->isAdmin(), 403);

        $artefacto->clearMediaCollection('archivo');
        $artefacto->delete();

        return back()->with('success', 'Artefacto eliminado correctamente.');
    }

    // ── Categorías CRUD ───────────────────────────────────────────────────────

    public function storeCategoria(Request $request)
    {
        abort_if(!$this->isAdmin(), 403);

        $request->validate([
            'nombre'      => 'required|string|max:100|unique:ae_categorias,nombre',
            'descripcion' => 'nullable|string|max:500',
            'icono'       => 'nullable|string|max:100',
        ]);

        AeCategoria::create($request->only(['nombre', 'descripcion', 'icono']));

        return back()->with('success', 'Categoría creada.');
    }

    public function updateCategoria(Request $request, AeCategoria $categoria)
    {
        abort_if(!$this->isAdmin(), 403);

        $request->validate([
            'nombre'      => ['required', 'string', 'max:100',
                              Rule::unique('ae_categorias', 'nombre')->ignore($categoria->id)],
            'descripcion' => 'nullable|string|max:500',
            'icono'       => 'nullable|string|max:100',
        ]);

        $categoria->update($request->only(['nombre', 'descripcion', 'icono']));

        return back()->with('success', 'Categoría actualizada.');
    }

    public function destroyCategoria(AeCategoria $categoria)
    {
        abort_if(!$this->isAdmin(), 403);

        // El cascade en la FK elimina artefactos y pivotes asociados
        $categoria->delete();

        return back()->with('success', 'Categoría eliminada.');
    }

    // ── Etiquetas CRUD ────────────────────────────────────────────────────────

    public function storeEtiqueta(Request $request)
    {
        abort_if(!$this->isAdmin(), 403);

        $request->validate([
            'nombre' => 'required|string|max:100|unique:ae_etiquetas,nombre',
            'color'  => 'required|string|max:20',
        ]);

        AeEtiqueta::create($request->only(['nombre', 'color']));

        return back()->with('success', 'Etiqueta creada.');
    }

    public function updateEtiqueta(Request $request, AeEtiqueta $etiqueta)
    {
        abort_if(!$this->isAdmin(), 403);

        $request->validate([
            'nombre' => ['required', 'string', 'max:100',
                         Rule::unique('ae_etiquetas', 'nombre')->ignore($etiqueta->id)],
            'color'  => 'required|string|max:20',
        ]);

        $etiqueta->update($request->only(['nombre', 'color']));

        return back()->with('success', 'Etiqueta actualizada.');
    }

    public function destroyEtiqueta(AeEtiqueta $etiqueta)
    {
        abort_if(!$this->isAdmin(), 403);

        $etiqueta->delete();

        return back()->with('success', 'Etiqueta eliminada.');
    }
}
