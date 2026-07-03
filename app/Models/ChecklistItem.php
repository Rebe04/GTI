<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ChecklistItem extends Model
{
    protected $fillable = ['tarea_proyecto_id', 'contenido', 'completado', 'orden'];

    protected function casts(): array
    {
        return ['completado' => 'boolean'];
    }

    public function tarea()
    {
        return $this->belongsTo(TareaProyecto::class, 'tarea_proyecto_id');
    }
}
