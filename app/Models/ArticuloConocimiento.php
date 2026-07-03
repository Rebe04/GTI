<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class ArticuloConocimiento extends Model implements HasMedia
{
    use SoftDeletes, InteractsWithMedia, LogsActivity;

    protected $table = 'articulos_conocimiento';

    protected $fillable = [
        'titulo',
        'contenido',
        'categoria_id',
        'autor_id',
        'vistas',
        'es_publico',
    ];

    protected function casts(): array
    {
        return [
            'es_publico' => 'boolean',
            'vistas'     => 'integer',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logFillable();
    }

    public function autor()
    {
        return $this->belongsTo(User::class, 'autor_id');
    }

    public function categoria()
    {
        return $this->belongsTo(CategoriaConocimiento::class, 'categoria_id');
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('adjuntos')
            ->acceptsMimeTypes([
                'application/pdf',
                'image/jpeg',
                'image/png',
                'image/gif',
                'image/webp',
            ]);
    }
}
