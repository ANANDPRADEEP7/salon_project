<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\SalonSetting;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;

class WhatsAppService
{
    public function sendNewAppointmentAlert(Appointment $appointment, string $recipientPhone): array
    {
        $accessToken = config('services.whatsapp.access_token');
        $phoneNumberId = config('services.whatsapp.phone_number_id');
        $apiVersion = config('services.whatsapp.api_version', 'v21.0');

        if (empty($accessToken) || empty($phoneNumberId)) {
            throw new \RuntimeException('WhatsApp Cloud API credentials (WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID) are not configured.');
        }

        $to = $this->normalizePhone($recipientPhone);
        if ($to === '') {
            throw new \RuntimeException('Admin WhatsApp recipient phone number is missing or invalid.');
        }

        $appointment->loadMissing('service');
        $formattedDate = $appointment->appointment_date
            ? Carbon::parse($appointment->appointment_date)->format('d M Y')
            : (string) $appointment->appointment_date;
        $formattedTime = Carbon::parse($appointment->appointment_time)->format('g:i A');
        $serviceName = $appointment->service?->name ?? 'Salon Service';

        $settings = SalonSetting::getNotificationSettings();
        $useTemplate = (bool) ($settings['whatsapp_use_template'] ?? false);
        $templateName = trim((string) ($settings['whatsapp_template_name'] ?? ''));
        $templateLang = trim((string) ($settings['whatsapp_template_lang'] ?? 'en_US')) ?: 'en_US';

        if ($useTemplate && $templateName !== '') {
            $payload = [
                'messaging_product' => 'whatsapp',
                'to' => $to,
                'type' => 'template',
                'template' => [
                    'name' => $templateName,
                    'language' => [
                        'code' => $templateLang,
                    ],
                    'components' => [
                        [
                            'type' => 'body',
                            'parameters' => [
                                ['type' => 'text', 'text' => (string) $appointment->id],
                                ['type' => 'text', 'text' => $appointment->customer_name],
                                ['type' => 'text', 'text' => $appointment->customer_phone],
                                ['type' => 'text', 'text' => $serviceName],
                                ['type' => 'text', 'text' => $formattedDate],
                                ['type' => 'text', 'text' => $formattedTime],
                            ],
                        ],
                    ],
                ],
            ];
        } else {
            $messageText = implode("\n", [
                "New Appointment Received - " . config('app.name', 'MARAAS MEN SALON'),
                "Booking ID: #{$appointment->id} ({$appointment->reference_code})",
                "Customer: {$appointment->customer_name}",
                "Phone: {$appointment->customer_phone}",
                "Service: {$serviceName}",
                "Date: {$formattedDate}",
                "Time: {$formattedTime}",
                "Status: " . ucfirst($appointment->status),
            ]);

            $payload = [
                'messaging_product' => 'whatsapp',
                'recipient_type' => 'individual',
                'to' => $to,
                'type' => 'text',
                'text' => [
                    'preview_url' => false,
                    'body' => $messageText,
                ],
            ];
        }

        $endpoint = "https://graph.facebook.com/{$apiVersion}/{$phoneNumberId}/messages";

        $response = Http::withToken($accessToken)
            ->acceptJson()
            ->timeout(15)
            ->post($endpoint, $payload);

        if (! $response->successful()) {
            $errorBody = $response->json('error.message') ?? $response->body();
            throw new \RuntimeException("WhatsApp Cloud API error ({$response->status()}): {$errorBody}");
        }

        return [
            'message_id' => $response->json('messages.0.id'),
            'payload' => $payload,
        ];
    }

    private function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D/', '', $phone) ?? '';
        if (strlen($digits) === 10) {
            return '91' . $digits;
        }
        return $digits;
    }
}
