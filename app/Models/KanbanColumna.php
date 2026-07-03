<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KanbanColumna extends Model
{
    protected $fillable = ['proyecto_id', 'nombre', 'orden'];

    public function proyecto()
    {
        return $this->belongsTo(Proyecto::class);
    }
}
