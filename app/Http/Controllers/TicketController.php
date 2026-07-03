<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\User;
use App\Models\Equipo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Notification;

class TicketController extends Controller
{
    public function index()
    {
        $user = auth()->user();
        $query = Ticket::with(['solicitante', 'registrador', 'tecnico'])->latest();

        $isAdmin   = $user->isAdmin();
        $isTecnico = $user->isTecnico();

        if (!$isAdmin) {
            $query->where(function ($q) use ($user, $isTecnico) {
                // Todos ven sus propios tickets (los que solicitaron)
                $q->where('requested_by_id', $user->id);
                // Los técnicos también ven los que les han sido asignados
                if ($isTecnico) {
                    $q->orWhere('tecnico_id', $user->id);
                }
            });
        }

        return Inertia::render('Tickets/Index', [
            'tickets' => $query->get(),
            'users' => User::all(),
            'tecnicos' => User::whereHas('roles', function($q) {
                $q->whereIn('name', ['Tecnico', 'SuperAdmin']);
            })->get(),
            'isAdmin' => $isAdmin
        ]);
    }

    public function store(Request $request)
    {
        $user    = auth()->user();
        $isAdmin = $user->isAdmin();

        $validated = $request->validate([
            'titulo' => 'required|string|max:255',
            'descripcion' => 'required|string',
            'prioridad' => 'required|in:Baja,Media,Alta,Crítica',
            'requested_by_id' => 'nullable|exists:users,id',
            'tecnico_id' => 'nullable|exists:users,id',
        ]);

        $ticket = Ticket::create([
            'titulo' => $validated['titulo'],
            'descripcion' => $validated['descripcion'],
            'prioridad' => $validated['prioridad'],
            'estado' => 'Abierto',
            'created_by_id' => $user->id,
            'requested_by_id' => ($isAdmin && !empty($validated['requested_by_id'])) ? $validated['requested_by_id'] : $user->id,
            'tecnico_id' => ($isAdmin && !empty($validated['tecnico_id'])) ? $validated['tecnico_id'] : null,
        ]);

        $ticket->load(['solicitante', 'tecnico']);

        // 1. Notificar a todos los admins
        $admins = User::whereHas('roles', function($q) {
            $q->whereIn('name', ['SuperAdmin']);
        })->get();
        Notification::send($admins, new \App\Notifications\NuevoTicketBroadcast($ticket));

        // 2. Notificar al solicitante si es diferente del creador (ticket creado "en nombre de")
        if ($ticket->requested_by_id && $ticket->requested_by_id !== $user->id) {
            $ticket->solicitante?->notify(
                new \App\Notifications\TicketActualizado($ticket, 'Se ha registrado un ticket en tu nombre: ' . $ticket->titulo)
            );
            // Broadcast para actualización en tiempo real del listado
            broadcast(new \App\Events\TicketCreado($ticket, $ticket->requested_by_id));
        }

        // 3. Notificar al técnico si fue asignado al momento de la creación
        if ($ticket->tecnico_id) {
            $ticket->tecnico?->notify(
                new \App\Notifications\TicketActualizado($ticket, 'Se te ha asignado un nuevo ticket: ' . $ticket->titulo)
            );
            // Broadcast para actualización en tiempo real del listado
            broadcast(new \App\Events\TicketCreado($ticket, $ticket->tecnico_id));
        }

        return redirect()->route('tickets.index')->with('success', 'Ticket creado exitosamente.');
    }

    public function show(Ticket $ticket)
    {
        $user         = auth()->user();
        $isAdmin      = $user->isAdmin();
        $isSuperAdmin = $user->isSuperAdmin();
        $isTecnico    = $user->isTecnico();

        // Verificar acceso: admin ve todo, técnico ve sus asignados, usuario solo los suyos
        if (!$isAdmin) {
            $canView = $ticket->requested_by_id === $user->id
                || $ticket->created_by_id === $user->id
                || ($isTecnico && $ticket->tecnico_id === $user->id);

            if (!$canView) {
                abort(403, 'No tienes permiso para ver este ticket.');
            }
        }

        return Inertia::render('Tickets/Show', [
            'ticket'       => $ticket->load(['solicitante', 'registrador', 'tecnico', 'comentarios.user']),
            'tecnicos'     => User::whereHas('roles', function($q) {
                $q->whereIn('name', ['Tecnico', 'SuperAdmin']);
            })->get(),
            'equipos'      => Equipo::select('id', 'tipo', 'marca', 'modelo', 'area_id')->with('area:id,nombre')->orderBy('tipo')->get(),
            'isAdmin'      => $isAdmin,
            'isTecnico'    => $isTecnico,
            'isSuperAdmin' => $isSuperAdmin,
        ]);
    }

    public function update(Request $request, Ticket $ticket)
    {
        $user         = auth()->user();
        $isAdmin      = $user->isAdmin();
        $isSuperAdmin = $user->isSuperAdmin();
        $isTecnico    = $user->isTecnico();

        // Bloquear cualquier cambio si el ticket está Cerrado Definitivamente
        if ($ticket->estado === 'Cerrado Definitivamente' && !$isSuperAdmin) {
            return back()->withErrors(['estado' => 'Este ticket ha sido cerrado definitivamente y no puede modificarse.']);
        }

        $validated = $request->validate([
            'estado'     => 'nullable|string|in:Abierto,En Progreso,Resuelto,Cerrado,Cerrado Definitivamente',
            'tecnico_id' => 'nullable|exists:users,id'
        ]);

        $nuevoEstado = $validated['estado'] ?? $ticket->estado;

        // --- Reglas de transición por rol ---

        // Usuario normal solo puede reabrir su propio ticket cerrado
        if (!$isAdmin && !$isTecnico) {
            if ($nuevoEstado !== 'Abierto' || $ticket->estado !== 'Cerrado') {
                return back()->withErrors(['estado' => 'Solo puedes reabrir un ticket cerrado.']);
            }
        }

        // Técnico solo puede cerrar (o mover a Resuelto), no asignar ni cerrar definitivamente
        if ($isTecnico && !$isAdmin) {
            $transicionesPermitidas = ['En Progreso', 'Resuelto', 'Cerrado'];
            if (!in_array($nuevoEstado, $transicionesPermitidas)) {
                return back()->withErrors(['estado' => 'No tienes permiso para cambiar a ese estado.']);
            }
        }

        // Solo SuperAdmin puede cerrar definitivamente
        if ($nuevoEstado === 'Cerrado Definitivamente' && !$isSuperAdmin) {
            return back()->withErrors(['estado' => 'Solo un SuperAdmin puede cerrar definitivamente un ticket.']);
        }

        $oldEstado    = $ticket->estado;
        $oldTecnicoId = $ticket->tecnico_id;

        $ticket->update([
            'estado'     => $nuevoEstado,
            'tecnico_id' => ($isAdmin && array_key_exists('tecnico_id', $validated))
                            ? $validated['tecnico_id']
                            : $ticket->tecnico_id
        ]);

        // Notificar al técnico si fue asignado
        if ($oldTecnicoId !== $ticket->tecnico_id && $ticket->tecnico_id) {
            $ticket->fresh()->tecnico?->notify(
                new \App\Notifications\TicketActualizado($ticket, 'Se te ha asignado el ticket: ' . $ticket->titulo)
            );
        }

        // Notificar al solicitante si el estado cambió
        if ($oldEstado !== $ticket->estado) {
            $ticket->solicitante?->notify(
                new \App\Notifications\TicketActualizado($ticket, 'El estado de tu ticket cambió a: ' . $ticket->estado)
            );
        }

        return back()->with('success', 'Ticket actualizado exitosamente.');
    }

    /**
     * Cierra el ticket registrando las intervenciones realizadas con fotos opcionales.
     * Disparado cuando el técnico completa el wizard al marcar como "Resuelto".
     */
    public function close(Request $request, Ticket $ticket)
    {
        $user      = auth()->user();
        $isAdmin   = $user->isAdmin();
        $isTecnico = $user->isTecnico();

        if (!$isAdmin && !$isTecnico) {
            abort(403, 'Solo técnicos o administradores pueden cerrar tickets.');
        }

        // Un técnico solo puede cerrar tickets que tiene asignados (anti-IDOR)
        if ($isTecnico && !$isAdmin && $ticket->tecnico_id !== $user->id) {
            abort(403, 'Solo puedes cerrar tickets asignados a ti.');
        }

        // Un ticket cerrado definitivamente es inmutable salvo para SuperAdmin
        if ($ticket->estado === Ticket::ESTADO_CERRADO_DEFINITIVO && !$user->isSuperAdmin()) {
            abort(403, 'Este ticket fue cerrado definitivamente y no puede modificarse.');
        }

        $request->validate([
            'intervenciones'                 => 'required|array|min:1',
            'intervenciones.*.equipo_id'     => 'required|exists:equipos,id',
            'intervenciones.*.descripcion'   => 'required|string|max:2000',
            'intervenciones.*.tipo_hardware' => 'boolean',
            'intervenciones.*.tipo_software' => 'boolean',
            'intervenciones.*.tipo_licencia' => 'boolean',
            'intervenciones.*.oportunidad_mejora' => 'boolean',
            'intervenciones.*.detalles_mejora' => 'nullable|string|max:2000',
            'intervenciones.*.fotos'         => 'nullable|array',
            'intervenciones.*.fotos.*'       => 'file|mimes:jpg,jpeg,png,webp|max:10240',
        ]);

        // Validación adicional: si oportunidad_mejora es true, detalles_mejora es requerida
        foreach ($request->intervenciones as $index => $interv) {
            if (!empty($interv['oportunidad_mejora']) && empty($interv['detalles_mejora'])) {
                return back()->withErrors([
                    "intervenciones.{$index}.detalles_mejora" => 'La descripción de la mejora es requerida cuando se marca como oportunidad de mejora.'
                ]);
            }
        }

        // Cambiar estado del ticket a Cerrado
        $ticket->update(['estado' => 'Cerrado']);

        foreach ($request->intervenciones as $index => $intervencionData) {
            $intervencion = \App\Models\Intervencion::create([
                'ticket_id'        => $ticket->id,
                'equipo_id'        => $intervencionData['equipo_id'],
                'user_id'          => $user->id,
                'descripcion'      => $intervencionData['descripcion'],
                'tipo_intervencion' => [
                    'tipo_hardware'      => (bool)($intervencionData['tipo_hardware'] ?? false),
                    'tipo_software'      => (bool)($intervencionData['tipo_software'] ?? false),
                    'tipo_licencia'      => (bool)($intervencionData['tipo_licencia'] ?? false),
                    'oportunidad_mejora' => (bool)($intervencionData['oportunidad_mejora'] ?? false),
                    'detalles_mejora'    => $intervencionData['detalles_mejora'] ?? null,
                ],
            ]);

            // Adjuntar fotos a la colección de evidencias
            if ($request->hasFile("intervenciones.{$index}.fotos")) {
                foreach ($request->file("intervenciones.{$index}.fotos") as $foto) {
                    $intervencion->addMedia($foto)
                                 ->toMediaCollection('evidencias');
                }
            }
        }

        // Notificar al solicitante
        $ticket->solicitante?->notify(
            new \App\Notifications\TicketActualizado($ticket, 'Tu ticket ha sido resuelto y cerrado por el técnico.')
        );

        return redirect()->route('tickets.show', $ticket->id)
                         ->with('success', 'Ticket cerrado y ' . count($request->intervenciones) . ' intervención(es) registradas.');
    }
}
