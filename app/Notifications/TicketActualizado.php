<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use App\Models\Ticket;

class TicketActualizado extends Notification
{
    use Queueable;

    private $ticket;
    private $mensaje;

    public function __construct(Ticket $ticket, $mensaje = null)
    {
        $this->ticket = $ticket;
        $this->mensaje = $mensaje ?: 'Hubo una actualización en tu ticket: ' . $this->ticket->titulo;
    }

    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'ticket_id' => $this->ticket->id,
            'titulo' => $this->ticket->titulo,
            'mensaje' => $this->mensaje,
            'url' => route('tickets.show', $this->ticket->id)
        ];
    }

    public function toBroadcast(object $notifiable): \Illuminate\Notifications\Messages\BroadcastMessage
    {
        return new \Illuminate\Notifications\Messages\BroadcastMessage($this->toArray($notifiable));
    }
}
