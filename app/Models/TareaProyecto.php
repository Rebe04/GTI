<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class TareaProyecto extends Model implements HasMedia
{
    use InteractsWithMedia;

    protected $fillable = [
        'proyecto_id',
        'titulo',
        'descripcion',
        'estado_kanban',
        'asignado_a',
        'orden',
        'fecha_vencimiento',
    ];

    protected function casts(): array
    {
        return [
            'fecha_vencimiento' => 'date',
        ];
    }

    public function proyecto()
    {
        return $this->belongsTo(Proyecto::class);
    }

    /** @deprecated Use asignados() for multi-user support */
    public function asignado()
    {
        return $this->belongsTo(User::class, 'asignado_a');
    }

    public function asignados()
    {
        return $this->belongsToMany(User::class, 'tarea_proyecto_user')
            ->select('users.id', 'users.name');
    }

    public function checklists()
    {
        return $this->hasMany(ChecklistItem::class)->orderBy('orden')->orderBy('id');
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('adjuntos_tarea');
    }
}
