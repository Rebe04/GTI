<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\ComentarioTicket;
use Illuminate\Http\Request;

class ComentarioTicketController extends Controller
{
    public function store(Request $request, Ticket $ticket)
    {
        // Solo participantes del ticket pueden comentar (misma regla que TicketController@show)
        $user = auth()->user();
        $puedeComentar = $user->isAdmin()
            || $ticket->requested_by_id === $user->id
            || $ticket->created_by_id === $user->id
            || ($user->isTecnico() && $ticket->tecnico_id === $user->id);

        abort_if(! $puedeComentar, 403, 'No tienes permiso para comentar en este ticket.');

        $validated = $request->validate([
            'mensaje' => 'required|string|max:2000'
        ]);

        $comentario = $ticket->comentarios()->create([
            'user_id' => auth()->id(),
            'mensaje' => $validated['mensaje']
        ]);

        broadcast(new \App\Events\ComentarioCreado($comentario->load('user')));

        if ($ticket->requested_by_id !== auth()->id()) {
            if ($ticket->solicitante) {
                $ticket->solicitante->notify(new \App\Notifications\TicketActualizado($ticket, 'Hay un nuevo comentario en tu ticket: ' . $ticket->titulo));
            }
        }

        return back()->with('success', 'Comentario agregado.');
    }
}
