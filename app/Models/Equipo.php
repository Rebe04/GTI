<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Equipo extends Model
{
    use SoftDeletes, LogsActivity;

    /**
     * Tipos de equipo disponibles.
     * Los marcados como 'tipo_tic' son activos de red que no tienen responsable personal.
     */
    public const TIPOS = [
        // Equipos de usuario
        ['value' => 'PC Desktop',           'label' => 'PC Desktop',           'tipo_tic' => false],
        ['value' => 'PC Todo en Uno',        'label' => 'PC Todo en Uno',        'tipo_tic' => false],
        ['value' => 'Computador Portátil',   'label' => 'Computador Portátil',   'tipo_tic' => false],
        ['value' => 'Impresora',             'label' => 'Impresora',             'tipo_tic' => false],
        ['value' => 'Scanner',               'label' => 'Scanner',               'tipo_tic' => false],
        ['value' => 'Monitor',               'label' => 'Monitor',               'tipo_tic' => false],
        ['value' => 'Teléfono IP',           'label' => 'Teléfono IP',           'tipo_tic' => false],
        // Activos TIC (sin responsable individual)
        ['value' => 'Switch',                'label' => 'Switch (Activo TIC)',   'tipo_tic' => true],
        ['value' => 'Router',                'label' => 'Router (Activo TIC)',   'tipo_tic' => true],
        ['value' => 'Hub',                   'label' => 'Hub (Activo TIC)',      'tipo_tic' => true],
        ['value' => 'Access Point',          'label' => 'Access Point (TIC)',    'tipo_tic' => true],
        ['value' => 'Servidor',              'label' => 'Servidor (Activo TIC)', 'tipo_tic' => true],
        ['value' => 'UPS',                   'label' => 'UPS',                   'tipo_tic' => false],
        ['value' => 'Otro',                  'label' => 'Otro',                  'tipo_tic' => false],
    ];

    public static function tiposList(): array
    {
        return array_column(self::TIPOS, 'value');
    }

    public static function isTipoTic(string $tipo): bool
    {
        foreach (self::TIPOS as $t) {
            if ($t['value'] === $tipo) return $t['tipo_tic'];
        }
        return false;
    }

    protected $fillable = [
        'tipo', 'marca', 'modelo', 'mac_address', 'ip_address',
        'estado', 'area_id', 'responsable_id', 'especificaciones',
    ];

    protected function casts(): array
    {
        return [
            'especificaciones' => 'array',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logFillable();
    }

    public function area()
    {
        return $this->belongsTo(Area::class);
    }

    public function responsable()
    {
        return $this->belongsTo(User::class, 'responsable_id');
    }

    public function licencias()
    {
        return $this->belongsToMany(Licencia::class, 'equipo_licencia')
            ->withPivot('fecha_instalacion')
            ->withTimestamps();
    }

    public function intervenciones()
    {
        return $this->hasMany(Intervencion::class);
    }

    public function mantenimientos()
    {
        return $this->hasMany(Mantenimiento::class);
    }
}
