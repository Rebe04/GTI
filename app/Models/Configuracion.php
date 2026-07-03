<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Configuracion extends Model
{
    protected $table = 'configuraciones';

    protected $fillable = ['clave', 'valor', 'tipo'];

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
}
