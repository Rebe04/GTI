<?php

namespace App\Http\Middleware;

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
        $user = $request->user();

        return [
            ...parent::share($request),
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
