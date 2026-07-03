<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Misma regla de acceso que TicketController@show: admin ve todo;
// solicitante, registrador o técnico asignado solo el propio.
Broadcast::channel('ticket.{ticket_id}', function ($user, $ticket_id) {
    $ticket = \App\Models\Ticket::find($ticket_id);

    if (! $ticket) {
        return false;
    }

    if ($user->hasRole(['SuperAdmin', 'Admin'])) {
        return true;
    }

    return $ticket->requested_by_id === $user->id
        || $ticket->created_by_id === $user->id
        || $ticket->tecnico_id === $user->id;
});
