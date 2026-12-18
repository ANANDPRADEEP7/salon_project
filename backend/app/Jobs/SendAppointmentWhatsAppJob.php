<?php

namespace App\Jobs;

use App\Models\Appointment;
use App\Models\NotificationDeliveryLog;
use App\Models\SalonSetting;
use App\Services\WhatsAppService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class SendAppointmentWhatsAppJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;
    public array $backoff = [15, 60, 180];
    public bool $afterCommit = true;

    public function __construct(public int $appointmentId, public bool $forceRetry = false)
    {
    }

    public function handle(WhatsAppService $whatsAppService): void
    {
        $appointment = Appointment::query()->with('service')->find($this->appointmentId);
        if (! $appointment) {
            return;
        }

        $settings = SalonSetting::getNotificationSettings();
        $recipient = trim((string) ($settings['admin_whatsapp_number'] ?? config('services.whatsapp.admin_phone', '')));

        $log = NotificationDeliveryLog::firstOrCreate(
            [
                'appointment_id' => $appointment->id,
                'channel' => 'whatsapp',
            ],
            [
                'recipient' => $recipient !== '' ? $recipient : 'not-configured',
                'status' => 'pending',
                'attempts' => 0,
            ]
        );

        // Prevent duplicate WhatsApp delivery
        if ($log->status === 'sent' && ! $this->forceRetry) {
            return;
        }

        if ($recipient === '') {
            $log->update([
                'status' => 'failed',
                'attempts' => $log->attempts + 1,
                'error_message' => 'Admin WhatsApp phone number is not configured.',
            ]);
            return;
        }

        $log->update([
            'recipient' => $recipient,
            'status' => 'pending',
            'attempts' => $log->attempts + 1,
            'error_message' => null,
        ]);

        try {
            $result = $whatsAppService->sendNewAppointmentAlert($appointment, $recipient);

            $log->update([
                'status' => 'sent',
                'provider_message_id' => $result['message_id'] ?? null,
                'error_message' => null,
                'payload' => $result['payload'] ?? null,
                'sent_at' => now(),
            ]);
        } catch (\Throwable $e) {
            $log->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }
    }
}
