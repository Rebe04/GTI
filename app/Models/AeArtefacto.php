<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class AeArtefacto extends Model implements HasMedia
{
    use SoftDeletes, LogsActivity, InteractsWithMedia;

    protected $table = 'ae_artefactos';

    protected $fillable = ['ae_categoria_id', 'titulo', 'descripcion', 'version', 'estado'];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logFillable();
    }

    public function registerMediaCollections(): void
    {
        // singleFile() reemplaza automáticamente el archivo anterior al subir uno nuevo
        $this->addMediaCollection('archivo')
             ->useDisk('public')
             ->singleFile();
    }

    public function categoria()
    {
        return $this->belongsTo(AeCategoria::class, 'ae_categoria_id');
    }

    public function etiquetas()
    {
        return $this->belongsToMany(AeEtiqueta::class, 'ae_artefacto_etiqueta');
    }
}
