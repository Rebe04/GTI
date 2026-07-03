<?php

namespace App\Http\Controllers;

use App\Models\ArticuloConocimiento;
use App\Models\Intervencion;
use App\Models\TareaProyecto;
use App\Models\User;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

/**
 * Sirve archivos de storage/app/public con autorización por recurso propietario.
 * Reemplaza el closure /storage/{path} que solo exigía autenticación (IDOR).
 */
class MediaFileController extends Controller
{
    /** Extensiones seguras para mostrar inline; el resto se fuerza como descarga. */
    private const EXTENSIONES_INLINE = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf'];

    public function show(string $path)
    {
        // Protección contra Path Traversal (se conserva del closure original)
        $base     = realpath(storage_path('app/public'));
        $filePath = realpath($base . DIRECTORY_SEPARATOR . $path);

        if (! $filePath || ! str_starts_with($filePath, $base)) {
            abort(404);
        }

        $this->autorizar($path);

        $extension = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));

        if (in_array($extension, self::EXTENSIONES_INLINE, true)) {
            return response()->file($filePath);
        }

        // HTML/SVG/otros nunca se renderizan en el navegador (XSS almacenado)
        return response()->download($filePath);
    }

    private function autorizar(string $path): void
    {
        /** @var User $user */
        $user    = auth()->user();
        $isAdmin = $user->hasRole(['SuperAdmin', 'Admin']);

        // Media Library guarda bajo {media_id}/archivo y {media_id}/conversions/...
        $primerSegmento = explode('/', str_replace('\\', '/', $path))[0];

        if (! ctype_digit($primerSegmento)) {
            // Archivo fuera de Media Library: solo administradores
            abort_if(! $isAdmin, 403);

            return;
        }

        $media = Media::find((int) $primerSegmento);
        abort_if(! $media, 404);

        $modelo = $media->model;
        abort_if(! $modelo, 404);

        $permitido = match (true) {
            $isAdmin                                => true,
            $modelo instanceof Intervencion         => $this->puedeVerIntervencion($user, $modelo),
            $modelo instanceof TareaProyecto        => $this->puedeVerTarea($user, $modelo),
            $modelo instanceof ArticuloConocimiento => $this->puedeVerArticulo($user, $modelo),
            default                                 => false,
        };

        abort_if(! $permitido, 403, 'No tienes permiso para ver este archivo.');
    }

    private function puedeVerIntervencion(User $user, Intervencion $intervencion): bool
    {
        if ($intervencion->user_id === $user->id) {
            return true;
        }

        // Participantes del ticket asociado (misma regla que TicketController@show)
        $ticket = $intervencion->ticket;

        return $ticket !== null && (
            $ticket->requested_by_id === $user->id
            || $ticket->created_by_id === $user->id
            || $ticket->tecnico_id === $user->id
        );
    }

    private function puedeVerTarea(User $user, TareaProyecto $tarea): bool
    {
        return $tarea->proyecto !== null
            && $tarea->proyecto->colaboradores()->where('users.id', $user->id)->exists();
    }

    private function puedeVerArticulo(User $user, ArticuloConocimiento $articulo): bool
    {
        return $articulo->es_publico || $user->hasRole(['SuperAdmin', 'Tecnico']);
    }
}
