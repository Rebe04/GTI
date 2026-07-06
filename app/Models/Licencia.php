<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Licencia extends Model
{
    use LogsActivity;

    protected $fillable = [
        'nombre', 'tipo', 'numero_licencia', 'cupos_totales', 'fecha_vencimiento', 'duracion_meses', 'fecha_activacion'
    ];

    protected $appends = ['cupos_disponibles'];

    public function getCuposDisponiblesAttribute()
    {
        // Evita N+1: usa el conteo precargado (withCount) o la relación ya
        // cargada (with('equipos')); solo consulta la BD como último recurso.
        $usados = $this->equipos_count
            ?? ($this->relationLoaded('equipos') ? $this->equipos->count() : $this->equipos()->count());

        return $this->cupos_totales - $usados;
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logFillable();
    }

    public function equipos()
    {
        return $this->belongsToMany(Equipo::class, 'equipo_licencia')
            ->withPivot('fecha_instalacion', 'fecha_activacion', 'fecha_vencimiento')
            ->withTimestamps();
    }
}
