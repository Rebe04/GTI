<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Proyecto extends Model
{
    protected $fillable = [
        'nombre',
        'descripcion',
        'estado',
    ];

    public function tareas()
    {
        return $this->hasMany(TareaProyecto::class);
    }

    public function colaboradores()
    {
        return $this->belongsToMany(User::class, 'proyecto_user');
    }

    public function columnas()
    {
        return $this->hasMany(KanbanColumna::class)->orderBy('orden');
    }
}
