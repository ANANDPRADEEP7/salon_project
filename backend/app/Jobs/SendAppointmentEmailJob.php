<?php

namespace App\Jobs;

use App\Mail\NewAppointmentAdminMail;
use App\Models\Appointment;
use App\Models\NotificationDeliveryLog;
use App\Models\SalonSetting;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendAppointmentEmailJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;
    public array $backoff = [15, 60, 180];

    public function __construct(public int $appointmentId, public bool $forceRetry = false)
    {
        $this->afterCommit();
    }

    public function handle(): void
    {
        $appointment = Appointment::query()->with('service')->find($this->appointmentId);
        if (! $appointment) {
            return;
        }

        $settings = SalonSetting::getNotificationSettings();
        $recipient = trim((string) ($settings['admin_notification_email'] ?? config('services.salon.admin_email', '')));

        $log = NotificationDeliveryLog::firstOrCreate(
            [
                'appointment_id' => $appointment->id,
                'channel' => 'email',
            ],
            [
                'recipient' => $recipient !== '' ? $recipient : 'not-configured',
                'status' => 'pending',
                'attempts' => 0,
            ]
        );

        // Prevent duplicate email delivery unless explicitly retried when failed
        if ($log->status === 'sent' && ! $this->forceRetry) {
            return;
        }

        if ($recipient === '') {
            $log->update([
                'status' => 'failed',
                'attempts' => $log->attempts + 1,
                'error_message' => 'Admin notification email address is not configured.',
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
            Mail::to($recipient)->send(new NewAppointmentAdminMail($appointment));

            $log->update([
                'status' => 'sent',
                'error_message' => null,
                'sent_at' => now(),
                'payload' => [
                    'subject' => 'New Appointment Booking – MARAAS Men Salon',
                    'service' => $appointment->service?->name,
                ],
            ]);
        } catch (\Throwable $e) {
            $log->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);

            \Illuminate\Support\Facades\Log::error('Appointment email notification failed: ' . $e->getMessage(), [
                'appointment_id' => $appointment->id,
                'recipient' => $recipient,
            ]);
        }
    }
}
