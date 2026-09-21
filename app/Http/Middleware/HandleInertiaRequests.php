<?php

namespace App\Http\Middleware;

use App\Models\Configuracion;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user     = $request->user();
        $branding = Configuracion::branding();

        return [
            ...parent::share($request),
            // Identidad de la entidad (nombre, área TI, escudo); la ruta interna
            // del archivo no se expone.
            'branding' => [
                'nombre'     => $branding['nombre'],
                'area_ti'    => $branding['area_ti'],
                'escudo_url' => $branding['escudo_url'],
            ],
            'auth' => [
                // DTO explícito: nunca exponer el modelo completo (area_id,
                // timestamps, email_verified_at, etc.) al cliente.
                'user' => $user ? [
                    'id'    => $user->id,
                    'name'  => $user->name,
                    'email' => $user->email,
                    'roles' => $user->roles->map(fn ($r) => ['name' => $r->name])->values(),
                ] : null,
                'unread_notifications' => $user
                    ? $user->unreadNotifications()->latest()->take(20)->get()
                    : [],
            ],
        ];
    }
}
