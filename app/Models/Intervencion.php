<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class Intervencion extends Model implements HasMedia
{
    use LogsActivity, InteractsWithMedia;

    // La tabla real en BD es 'intervencions' (pluralización en inglés por Eloquent)
    protected $table = 'intervencions';

    protected $fillable = [
        'ticket_id', 'equipo_id', 'user_id', 'tipo_intervencion', 'descripcion'
    ];

    protected function casts(): array
    {
        return [
            'tipo_intervencion' => 'array',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logFillable();
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('evidencias')
             ->useDisk('public')
             ->acceptsMimeTypes(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
             ->registerMediaConversions(function () {
                 $this->addMediaConversion('thumb')
                      ->width(200)
                      ->height(200)
                      ->sharpen(10)
                      ->nonQueued();
             });
    }

    public function equipo()
    {
        return $this->belongsTo(Equipo::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function ticket()
    {
        return $this->belongsTo(Ticket::class);
    }
}
