<?php

namespace App\Notifications;

use App\Models\Proyecto;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

class ColaboradorAgregado extends Notification
{
    use Queueable;

    public function __construct(private Proyecto $proyecto) {}

    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'proyecto_id' => $this->proyecto->id,
            'titulo'      => $this->proyecto->nombre,
            'mensaje'     => 'Has sido agregado como colaborador al proyecto: ' . $this->proyecto->nombre,
            'url'         => route('proyectos.show', $this->proyecto->id),
        ];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toArray($notifiable));
    }
}
