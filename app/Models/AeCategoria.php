<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AeCategoria extends Model
{
    protected $table = 'ae_categorias';

    protected $fillable = ['nombre', 'descripcion', 'icono'];

    public function artefactos()
    {
        return $this->hasMany(AeArtefacto::class);
    }
}
