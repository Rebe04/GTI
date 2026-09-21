<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class Configuracion extends Model
{
    protected $table = 'configuraciones';

    protected $fillable = ['clave', 'valor', 'tipo'];

    /** Disco (privado) y carpeta donde se guarda el escudo de la entidad. */
    public const ESCUDO_DISCO   = 'local';
    public const ESCUDO_CARPETA = 'branding';

    private const BRANDING_CACHE_KEY = 'configuracion.branding';

    /**
     * Get a config value by key with optional default.
     */
    public static function get(string $clave, mixed $default = null): mixed
    {
        $record = static::where('clave', $clave)->first();

        if (! $record) {
            return $default;
        }

        return match ($record->tipo) {
            'boolean' => $record->valor === 'true',
            'number'  => is_numeric($record->valor) ? (float) $record->valor : $default,
            default   => $record->valor,
        };
    }

    /**
     * Identidad de la entidad que opera el sistema (nombre, área de TI y escudo).
     * Se cachea porque se comparte en cada respuesta Inertia.
     *
     * @return array{nombre: string, area_ti: string, escudo_path: ?string, escudo_url: ?string}
     */
    public static function branding(): array
    {
        return Cache::rememberForever(self::BRANDING_CACHE_KEY, function () {
            $valores = static::whereIn('clave', ['nombre_institucion', 'nombre_area_ti', 'escudo_path'])
                ->pluck('valor', 'clave')
                ->all();

            $disco  = Storage::disk(self::ESCUDO_DISCO);
            $escudo = $valores['escudo_path'] ?? null;
            $escudo = $escudo && $disco->exists($escudo) ? $escudo : null;

            return [
                'nombre'      => ($valores['nombre_institucion'] ?? null) ?: config('app.name'),
                'area_ti'     => ($valores['nombre_area_ti'] ?? null) ?: 'Área de Tecnologías de la Información',
                'escudo_path' => $escudo,
                'escudo_url'  => $escudo
                    ? route('branding.escudo', ['v' => $disco->lastModified($escudo)])
                    : null,
            ];
        });
    }

    public static function olvidarBranding(): void
    {
        Cache::forget(self::BRANDING_CACHE_KEY);
    }

    /**
     * Escudo como data URI, para incrustarlo en PDFs (DomPDF no resuelve rutas HTTP).
     */
    public static function escudoDataUri(): ?string
    {
        $path = static::branding()['escudo_path'];

        if (! $path) {
            return null;
        }

        /** @var \Illuminate\Filesystem\FilesystemAdapter $disco */
        $disco = Storage::disk(self::ESCUDO_DISCO);

        return 'data:' . $disco->mimeType($path) . ';base64,' . base64_encode($disco->get($path));
    }
}
