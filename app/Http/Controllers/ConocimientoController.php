<?php

namespace App\Http\Controllers;

use App\Models\ArticuloConocimiento;
use App\Models\CategoriaConocimiento;
use App\Support\HtmlSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ConocimientoController extends Controller
{
    private function categoriasForFrontend(): array
    {
        return CategoriaConocimiento::orderBy('nombre')
            ->get(['id', 'nombre', 'icono'])
            ->toArray();
    }

    private function formatArticulo(ArticuloConocimiento $a): array
    {
        return [
            'id'           => $a->id,
            'titulo'       => $a->titulo,
            'contenido'    => $a->contenido,
            'categoria_id' => $a->categoria_id,
            'categoria'    => $a->categoria
                ? ['id' => $a->categoria->id, 'nombre' => $a->categoria->nombre, 'icono' => $a->categoria->icono]
                : null,
            'vistas'       => $a->vistas,
            'es_publico'   => $a->es_publico,
            'autor'        => $a->autor?->name,
            'created_at'   => $a->created_at->toDateString(),
        ];
    }

    public function index()
    {
        $user   = auth()->user();
        $isPriv = $user->hasRole(['SuperAdmin', 'Tecnico']);

        $articulos = ArticuloConocimiento::with(['autor:id,name', 'categoria'])
            ->when(!$isPriv, fn ($q) => $q->where('es_publico', true))
            ->latest()
            ->get()
            ->map(fn ($a) => $this->formatArticulo($a));

        return Inertia::render('Conocimiento/Index', [
            'articulos'  => $articulos,
            'categorias' => $this->categoriasForFrontend(),
            'isPriv'     => $isPriv,
        ]);
    }

    public function store(Request $request)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Tecnico']), 403);

        $validated = $request->validate([
            'titulo'       => 'required|string|max:255',
            'contenido'    => 'required|string',
            'categoria_id' => 'required|exists:categoria_conocimientos,id',
            'es_publico'   => 'boolean',
        ]);

        $validated['contenido'] = HtmlSanitizer::clean($validated['contenido']);

        $articulo = ArticuloConocimiento::create([
            ...$validated,
            'autor_id' => auth()->id(),
        ]);

        return redirect()->route('conocimiento.show', $articulo)
            ->with('success', 'Artículo creado. Ahora puedes adjuntar archivos.');
    }

    public function show(ArticuloConocimiento $articulo)
    {
        $user   = auth()->user();
        $isPriv = $user->hasRole(['SuperAdmin', 'Tecnico']);

        if (!$isPriv && !$articulo->es_publico) {
            abort(403, 'Este artículo no está disponible públicamente.');
        }

        $articulo->increment('vistas');
        $articulo->load(['autor', 'categoria']);

        $adjuntos = $articulo->getMedia('adjuntos')->map(fn ($m) => [
            'id'     => $m->id,
            'nombre' => $m->file_name,
            'mime'   => $m->mime_type,
            'url'    => $m->getUrl(),
            'tamano' => round($m->size / 1024, 1) . ' KB',
        ]);

        return Inertia::render('Conocimiento/Show', [
            'articulo' => [
                'id'           => $articulo->id,
                'titulo'       => $articulo->titulo,
                // Defensa en profundidad: cubre filas creadas antes de sanitizar en escritura
                'contenido'    => HtmlSanitizer::clean($articulo->contenido),
                'categoria_id' => $articulo->categoria_id,
                'categoria'    => $articulo->categoria
                    ? ['id' => $articulo->categoria->id, 'nombre' => $articulo->categoria->nombre, 'icono' => $articulo->categoria->icono]
                    : null,
                'vistas'       => $articulo->vistas,
                'es_publico'   => $articulo->es_publico,
                'autor'        => $articulo->autor?->name,
                'created_at'   => $articulo->created_at->format('d/m/Y'),
            ],
            'adjuntos'   => $adjuntos,
            'categorias' => $this->categoriasForFrontend(),
            'isPriv'     => $isPriv,
        ]);
    }

    public function update(Request $request, ArticuloConocimiento $articulo)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Tecnico']), 403);

        $validated = $request->validate([
            'titulo'       => 'sometimes|string|max:255',
            'contenido'    => 'sometimes|string',
            'categoria_id' => 'sometimes|exists:categoria_conocimientos,id',
            'es_publico'   => 'boolean',
        ]);

        if (array_key_exists('contenido', $validated)) {
            $validated['contenido'] = HtmlSanitizer::clean($validated['contenido']);
        }

        $articulo->update($validated);

        return back()->with('success', 'Artículo actualizado correctamente.');
    }

    public function destroy(ArticuloConocimiento $articulo)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Tecnico']), 403);

        $articulo->delete();

        return redirect()->route('conocimiento.index')->with('success', 'Artículo eliminado.');
    }

    /**
     * Búsqueda pública — retorna JSON para el autocompletado desde el formulario de tickets.
     */
    public function buscar(Request $request): JsonResponse
    {
        $q = trim($request->get('q', ''));

        if (strlen($q) < 3) {
            return response()->json([]);
        }

        $like = '%' . strtolower($q) . '%';

        $articulos = ArticuloConocimiento::with('categoria:id,nombre,icono')
            ->where('es_publico', true)
            ->where(function ($query) use ($like) {
                $query->whereRaw('LOWER(titulo) LIKE ?', [$like])
                      ->orWhereRaw('LOWER(contenido) LIKE ?', [$like]);
            })
            ->select('id', 'titulo', 'categoria_id')
            ->limit(5)
            ->get()
            ->map(fn ($a) => [
                'id'       => $a->id,
                'titulo'   => $a->titulo,
                'categoria' => $a->categoria?->nombre,
            ]);

        return response()->json($articulos);
    }

    public function storeAdjunto(Request $request, ArticuloConocimiento $articulo)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Tecnico']), 403);

        $request->validate([
            'archivo' => 'required|file|mimes:pdf,jpg,jpeg,png,gif,webp|max:10240',
        ]);

        $articulo->addMediaFromRequest('archivo')
            ->toMediaCollection('adjuntos');

        return back()->with('success', 'Adjunto subido correctamente.');
    }

    public function destroyAdjunto(ArticuloConocimiento $articulo, int $mediaId)
    {
        abort_if(!auth()->user()->hasRole(['SuperAdmin', 'Tecnico']), 403);

        $media = $articulo->getMedia('adjuntos')->firstWhere('id', $mediaId);
        abort_if(!$media, 404);
        $media->delete();

        return back()->with('success', 'Adjunto eliminado.');
    }
}
