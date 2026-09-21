<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Configuracion;
use App\Models\Marca;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ConfiguracionController extends Controller
{
    private function assertSuperAdmin(): void
    {
        abort_if(! auth()->user()->hasRole('SuperAdmin'), 403);
    }

    public function index()
    {
        $this->assertSuperAdmin();

        $configuraciones = Configuracion::all()
            ->pluck('valor', 'clave')
            ->toArray();

        $areas = Area::withCount('users')
            ->orderBy('nombre')
            ->get(['id', 'nombre']);

        $marcas = Marca::orderBy('nombre')
            ->get(['id', 'nombre']);

        return Inertia::render('Configuracion/Index', compact(
            'configuraciones',
            'areas',
            'marcas',
        ));
    }

    // ── Parámetros Globales ───────────────────────────────────────────────

    public function updateGlobal(Request $request)
    {
        $this->assertSuperAdmin();

        $validated = $request->validate([
            'nombre_institucion'   => 'nullable|string|max:255',
            'nombre_area_ti'       => 'nullable|string|max:255',
            'correo_soporte'       => 'nullable|email|max:255',
            'correo_notificaciones'=> 'nullable|email|max:255',
            'sla_horas_alta'       => 'nullable|integer|min:1|max:9999',
            'sla_horas_media'      => 'nullable|integer|min:1|max:9999',
            'sla_horas_baja'       => 'nullable|integer|min:1|max:9999',
            'notificaciones_email' => 'nullable|boolean',
        ]);

        foreach ($validated as $clave => $valor) {
            if ($valor === null) continue;
            $strValue = is_bool($valor) ? ($valor ? 'true' : 'false') : (string) $valor;
            Configuracion::updateOrCreate(['clave' => $clave], ['valor' => $strValue]);
        }

        Configuracion::olvidarBranding();

        return back()->with('success', 'Configuración guardada correctamente.');
    }

    // ── Escudo de la entidad ──────────────────────────────────────────────

    public function storeEscudo(Request $request)
    {
        $this->assertSuperAdmin();

        // Solo bitmaps: un SVG se serviría inline desde una ruta pública (XSS).
        $request->validate([
            'escudo' => 'required|image|mimes:png,jpg,jpeg,webp|max:2048',
        ]);

        $disco = Storage::disk(Configuracion::ESCUDO_DISCO);
        $this->borrarArchivoEscudo($disco);

        $archivo = $request->file('escudo');
        // extension() sale del MIME real del archivo, no del nombre que envió el cliente
        $path    = Configuracion::ESCUDO_CARPETA . '/escudo.' . $archivo->extension();

        // No usar storeAs(): abre el temporal por getRealPath(), y en IIS el
        // temporal cae en C:\Windows\Temp, donde el app pool puede crear
        // archivos pero no listar la carpeta => realpath() devuelve false y
        // fopen('') revienta ("Path cannot be empty"). Leer por getPathname()
        // funciona en cualquier entorno (es lo que hace Media Library).
        $stream   = fopen($archivo->getPathname(), 'r');
        $guardado = $disco->put($path, $stream);
        if (is_resource($stream)) {
            fclose($stream);
        }

        if (! $guardado) {
            return back()->withErrors(['escudo' => 'No se pudo guardar el archivo en el servidor.']);
        }

        Configuracion::updateOrCreate(['clave' => 'escudo_path'], ['valor' => $path, 'tipo' => 'string']);
        Configuracion::olvidarBranding();

        return back()->with('success', 'Escudo actualizado.');
    }

    public function destroyEscudo()
    {
        $this->assertSuperAdmin();

        $this->borrarArchivoEscudo(Storage::disk(Configuracion::ESCUDO_DISCO));
        Configuracion::where('clave', 'escudo_path')->delete();
        Configuracion::olvidarBranding();

        return back()->with('success', 'Escudo eliminado.');
    }

    private function borrarArchivoEscudo(Filesystem $disco): void
    {
        $anterior = Configuracion::get('escudo_path');

        if ($anterior && $disco->exists($anterior)) {
            $disco->delete($anterior);
        }
    }

    // ── Áreas CRUD ────────────────────────────────────────────────────────

    public function storeArea(Request $request)
    {
        $this->assertSuperAdmin();

        $request->validate([
            'nombre' => 'required|string|max:100|unique:areas,nombre',
        ]);

        Area::create(['nombre' => $request->nombre]);

        return back()->with('success', 'Área creada.');
    }

    public function updateArea(Request $request, Area $area)
    {
        $this->assertSuperAdmin();

        $request->validate([
            'nombre' => ['required', 'string', 'max:100', Rule::unique('areas', 'nombre')->ignore($area->id)],
        ]);

        $area->update(['nombre' => $request->nombre]);

        return back()->with('success', 'Área actualizada.');
    }

    public function destroyArea(Area $area)
    {
        $this->assertSuperAdmin();

        // Users/Equipos/Mantenimientos with this area will be set to NULL (cascadeSetNull)
        $area->delete();

        return back()->with('success', 'Área eliminada.');
    }

    // ── Marcas CRUD ───────────────────────────────────────────────────────

    public function storeMarca(Request $request)
    {
        $this->assertSuperAdmin();

        $request->validate([
            'nombre' => 'required|string|max:100|unique:marcas,nombre',
        ]);

        Marca::create(['nombre' => $request->nombre]);

        return back()->with('success', 'Marca creada.');
    }

    public function updateMarca(Request $request, Marca $marca)
    {
        $this->assertSuperAdmin();

        $request->validate([
            'nombre' => ['required', 'string', 'max:100', Rule::unique('marcas', 'nombre')->ignore($marca->id)],
        ]);

        $marca->update(['nombre' => $request->nombre]);

        return back()->with('success', 'Marca actualizada.');
    }

    public function destroyMarca(Marca $marca)
    {
        $this->assertSuperAdmin();

        $marca->delete();

        return back()->with('success', 'Marca eliminada.');
    }

    // ── Mantenimiento del Sistema ─────────────────────────────────────────

    public function clearCache()
    {
        $this->assertSuperAdmin();

        Artisan::call('cache:clear');
        Artisan::call('config:clear');
        Artisan::call('view:clear');
        Artisan::call('event:clear');
        Artisan::call('route:clear');

        return back()->with('success', 'Caché del sistema limpiada correctamente.');
    }

    public function optimize()
    {
        $this->assertSuperAdmin();

        Artisan::call('optimize');

        return back()->with('success', 'Sistema optimizado correctamente.');
    }
}
