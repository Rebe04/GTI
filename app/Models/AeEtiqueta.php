<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AeEtiqueta extends Model
{
    protected $table = 'ae_etiquetas';

    protected $fillable = ['nombre', 'color'];

    public function artefactos()
    {
        return $this->belongsToMany(AeArtefacto::class, 'ae_artefacto_etiqueta');
    }
}
