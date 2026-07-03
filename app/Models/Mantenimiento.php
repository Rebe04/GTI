<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Mantenimiento extends Model
{
    use LogsActivity;

    protected $fillable = [
        'titulo',
        'descripcion',
        'equipo_id',
        'area_id',
        'tecnico_id',
        'fecha_programada',
        'prioridad',
        'estado',
        'es_recurrente',
        'frecuencia_dias',
    ];

    protected function casts(): array
    {
        return [
            'fecha_programada' => 'date',
            'es_recurrente'    => 'boolean',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logFillable();
    }

    public function equipo()
    {
        return $this->belongsTo(Equipo::class);
    }

    public function area()
    {
        return $this->belongsTo(Area::class);
    }

    public function tecnico()
    {
        return $this->belongsTo(User::class, 'tecnico_id');
    }
}
