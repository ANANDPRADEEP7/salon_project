<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\SendAppointmentEmailJob;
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
            ->where('channel', 'email')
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
        if ($log->channel !== 'email') {
            return response()->json(['message' => 'Only email delivery retries are enabled.'], 422);
        }

        $log->update([
            'status' => 'pending',
            'error_message' => null,
        ]);

        SendAppointmentEmailJob::dispatch($log->appointment_id, true);

        return response()->json([
            'message' => 'Email notification queued for retry.',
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
            'notify_dashboard_enabled' => ['sometimes', 'boolean'],
            'notify_email_enabled' => ['sometimes', 'boolean'],
            'notify_sound_enabled' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('admin_notification_email', $validated)) {
            SalonSetting::setString('admin_notification_email', $validated['admin_notification_email']);
        }

        foreach (['notify_dashboard_enabled', 'notify_email_enabled', 'notify_sound_enabled'] as $boolKey) {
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
