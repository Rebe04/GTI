<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

#[Fillable(['name', 'email', 'password', 'area_id'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, HasRoles, LogsActivity;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->logFillable();
    }

    // ── Helpers de rol (fuente única de verdad; roles reales del seeder:
    //    SuperAdmin, Tecnico, Usuario — 'Admin' se acepta por si se crea a futuro) ──

    public function isSuperAdmin(): bool
    {
        return $this->hasRole('SuperAdmin');
    }

    public function isAdmin(): bool
    {
        return $this->hasRole(['SuperAdmin', 'Admin']);
    }

    public function isTecnico(): bool
    {
        return $this->hasRole('Tecnico');
    }

    public function area()
    {
        return $this->belongsTo(Area::class);
    }

    public function intervenciones()
    {
        return $this->hasMany(Intervencion::class);
    }

    public function tickets()
    {
        return $this->hasMany(Ticket::class, 'requested_by_id');
    }

    public function ticketsAsignados()
    {
        return $this->hasMany(Ticket::class, 'tecnico_id');
    }

    public function proyectos()
    {
        return $this->belongsToMany(Proyecto::class, 'proyecto_user');
    }

    public function tareasProyecto()
    {
        return $this->belongsToMany(TareaProyecto::class, 'tarea_proyecto_user');
    }

    public function equiposResponsable()
    {
        return $this->hasMany(Equipo::class, 'responsable_id');
    }
}
