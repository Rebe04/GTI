<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Ticket extends Model
{
    use SoftDeletes, LogsActivity;

    // Estados canónicos de un ticket (valor almacenado en BD).
    // OJO: el estado "en curso" es 'En Progreso' — NO 'En Proceso'
    // ('En Proceso' pertenece a Mantenimiento, es otro dominio).
    public const ESTADO_ABIERTO            = 'Abierto';
    public const ESTADO_EN_PROGRESO        = 'En Progreso';
    public const ESTADO_RESUELTO           = 'Resuelto';
    public const ESTADO_CERRADO            = 'Cerrado';
    public const ESTADO_CERRADO_DEFINITIVO = 'Cerrado Definitivamente';

    public const ESTADOS = [
        self::ESTADO_ABIERTO,
        self::ESTADO_EN_PROGRESO,
        self::ESTADO_RESUELTO,
        self::ESTADO_CERRADO,
        self::ESTADO_CERRADO_DEFINITIVO,
    ];

    /** Estados en los que el ticket sigue requiriendo atención (para KPIs / SLA). */
    public const ESTADOS_ACTIVOS = [
        self::ESTADO_ABIERTO,
        self::ESTADO_EN_PROGRESO,
    ];

    protected $fillable = [
        'titulo', 'descripcion', 'estado', 'prioridad', 'requested_by_id', 'created_by_id', 'tecnico_id'
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logFillable();
    }

    public function solicitante()
    {
        return $this->belongsTo(User::class, 'requested_by_id');
    }

    public function registrador()
    {
        return $this->belongsTo(User::class, 'created_by_id');
    }

    public function tecnico()
    {
        return $this->belongsTo(User::class, 'tecnico_id');
    }

    public function comentarios()
    {
        return $this->hasMany(ComentarioTicket::class);
    }

    public function intervenciones()
    {
        return $this->hasMany(Intervencion::class);
    }
}
