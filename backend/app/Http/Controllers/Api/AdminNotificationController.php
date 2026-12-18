<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\SendAppointmentEmailJob;
use App\Jobs\SendAppointmentWhatsAppJob;
use App\Models\NotificationDeliveryLog;
use App\Models\SalonSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminNotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $onlyUnread = filter_var($request->query('unread', false), FILTER_VALIDATE_BOOLEAN);

        $query = $user->notifications()->latest();
        if ($onlyUnread) {
            $query->whereNull('read_at');
        }

        $notifications = $query->limit(50)->get()->map(fn ($notification) => [
            'id' => $notification->id,
            'type' => $notification->type,
            'data' => $notification->data,
            'read_at' => $notification->read_at?->toIso8601String(),
            'created_at' => $notification->created_at?->toIso8601String(),
        ]);

        return response()->json([
            'data' => [
                'notifications' => $notifications,
                'unread_count' => $user->unreadNotifications()->count(),
            ],
        ]);
    }

    public function markAsRead(Request $request, string $id): JsonResponse
    {
        $user = $request->user();
        $notification = $user->notifications()->where('id', $id)->firstOrFail();
        $notification->markAsRead();

        return response()->json([
            'message' => 'Notification marked as read.',
            'unread_count' => $user->unreadNotifications()->count(),
        ]);
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->unreadNotifications->markAsRead();

        return response()->json([
            'message' => 'All notifications marked as read.',
            'unread_count' => 0,
        ]);
    }

    public function deliveryLogs(): JsonResponse
    {
        $logs = NotificationDeliveryLog::query()
            ->with(['appointment.service'])
            ->latest()
            ->limit(60)
            ->get();

        return response()->json([
            'data' => $logs,
        ]);
    }

    public function retryDelivery(NotificationDeliveryLog $log): JsonResponse
    {
        $log->update([
            'status' => 'pending',
            'error_message' => null,
        ]);

        if ($log->channel === 'email') {
            SendAppointmentEmailJob::dispatch($log->appointment_id, true);
        } elseif ($log->channel === 'whatsapp') {
            SendAppointmentWhatsAppJob::dispatch($log->appointment_id, true);
        } else {
            return response()->json(['message' => 'Unsupported notification channel.'], 422);
        }

        return response()->json([
            'message' => ucfirst($log->channel) . ' notification queued for retry.',
            'data' => $log->fresh(['appointment.service']),
        ]);
    }

    public function getSettings(): JsonResponse
    {
        $settings = SalonSetting::getNotificationSettings();

        return response()->json([
            'data' => [
                'settings' => $settings,
                'env_status' => [
                    'whatsapp_token_configured' => ! empty(config('services.whatsapp.access_token')),
                    'whatsapp_phone_id_configured' => ! empty(config('services.whatsapp.phone_number_id')),
                    'whatsapp_business_account_configured' => ! empty(config('services.whatsapp.business_account_id')),
                    'mail_configured' => config('mail.default') !== 'log' && ! empty(config('mail.mailers.smtp.host')),
                    'reverb_configured' => config('broadcasting.default') === 'reverb' && ! empty(config('broadcasting.connections.reverb.key')),
                ],
            ],
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'admin_notification_email' => ['nullable', 'email', 'max:160'],
            'admin_whatsapp_number' => ['nullable', 'string', 'max:30', 'regex:/^(\+?[0-9\s\-()]{10,20})?$/'],
            'notify_dashboard_enabled' => ['sometimes', 'boolean'],
            'notify_email_enabled' => ['sometimes', 'boolean'],
            'notify_whatsapp_enabled' => ['sometimes', 'boolean'],
            'whatsapp_use_template' => ['sometimes', 'boolean'],
            'whatsapp_template_name' => ['nullable', 'string', 'max:120'],
            'whatsapp_template_lang' => ['nullable', 'string', 'max:20'],
        ]);

        if (array_key_exists('admin_notification_email', $validated)) {
            SalonSetting::setString('admin_notification_email', $validated['admin_notification_email']);
        }
        if (array_key_exists('admin_whatsapp_number', $validated)) {
            SalonSetting::setString('admin_whatsapp_number', $validated['admin_whatsapp_number']);
        }
        if (array_key_exists('whatsapp_template_name', $validated)) {
            SalonSetting::setString('whatsapp_template_name', $validated['whatsapp_template_name']);
        }
        if (array_key_exists('whatsapp_template_lang', $validated)) {
            SalonSetting::setString('whatsapp_template_lang', $validated['whatsapp_template_lang']);
        }

        foreach (['notify_dashboard_enabled', 'notify_email_enabled', 'notify_whatsapp_enabled', 'whatsapp_use_template'] as $boolKey) {
            if (array_key_exists($boolKey, $validated)) {
                SalonSetting::setBool($boolKey, (bool) $validated[$boolKey]);
            }
        }

        return response()->json([
            'message' => 'Notification settings updated.',
            'data' => SalonSetting::getNotificationSettings(),
        ]);
    }
}
