<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReporteGenerado extends Model
{
    protected $table = 'reportes_generados';

    protected $fillable = [
        'user_id',
        'hash_verificacion',
        'tipo',
        'nombre_archivo',
        'filtros',
        'descripcion',
        'fecha_inicio',
        'fecha_fin',
        'total_registros',
    ];

    protected function casts(): array
    {
        return [
            'filtros' => 'array',
            'fecha_inicio' => 'datetime',
            'fecha_fin' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Genera un hash único para el reporte basado en datos del usuario y fecha.
     */
    public static function generarHash($userId, $timestamp = null)
    {
        $timestamp = $timestamp ?? now()->timestamp;
        $salt = config('app.key');
        $data = $userId . '|' . $timestamp . '|' . $salt . '|' . uniqid();
        return hash('sha256', $data);
    }
}
