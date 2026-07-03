<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CategoriaConocimiento extends Model
{
    protected $table = 'categoria_conocimientos';

    protected $fillable = ['nombre', 'icono'];

    public function articulos()
    {
        return $this->hasMany(ArticuloConocimiento::class, 'categoria_id');
    }
}
