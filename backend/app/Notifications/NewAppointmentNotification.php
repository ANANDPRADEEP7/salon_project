<?php

namespace App\Notifications;

use App\Models\Appointment;
use Carbon\Carbon;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

class NewAppointmentNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public bool $afterCommit = true;

    public function __construct(public Appointment $appointment)
    {
        $this->appointment->loadMissing('service');
    }

    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('admin.notifications'),
            new PrivateChannel('App.Models.User.' . $this->appointment->barber_id),
        ];
    }

    public function broadcastType(): string
    {
        return 'appointment.created';
    }

    public function toArray(object $notifiable): array
    {
        $formattedTime = Carbon::parse($this->appointment->appointment_time)->format('g:i A');
        $date = $this->appointment->appointment_date?->format('Y-m-d') ?? (string) $this->appointment->appointment_date;
        $serviceName = $this->appointment->service?->name ?? 'Salon Service';

        return [
            'appointment_id' => $this->appointment->id,
            'reference_code' => $this->appointment->reference_code,
            'customer_name' => $this->appointment->customer_name,
            'customer_phone' => $this->appointment->customer_phone,
            'service_name' => $serviceName,
            'service_price' => (float) ($this->appointment->service?->price ?? 0),
            'appointment_date' => $date,
            'appointment_time' => $this->appointment->appointment_time,
            'appointment_time_formatted' => $formattedTime,
            'status' => $this->appointment->status,
            'title' => 'New Appointment Booked',
            'message' => sprintf(
                '%s booked %s for %s at %s.',
                $this->appointment->customer_name,
                $serviceName,
                $date,
                $formattedTime
            ),
            'created_at' => now()->toIso8601String(),
        ];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toArray($notifiable));
    }
}
