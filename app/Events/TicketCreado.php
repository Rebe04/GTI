<?php

namespace App\Events;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TicketCreado implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $ticket;
    public $userId;

    /**
     * @param Ticket $ticket  El ticket recién creado (con relaciones cargadas)
     * @param int    $userId  El ID del usuario cuyo canal privado recibirá el evento
     */
    public function __construct(Ticket $ticket, int $userId)
    {
        $this->ticket = $ticket;
        $this->userId = $userId;
    }

    public function broadcastOn(): array
    {
        // Lo transmitimos al canal privado del usuario destinatario
        return [
            new PrivateChannel('App.Models.User.' . $this->userId),
        ];
    }

    public function broadcastAs(): string
    {
        return 'TicketCreado';
    }
}
