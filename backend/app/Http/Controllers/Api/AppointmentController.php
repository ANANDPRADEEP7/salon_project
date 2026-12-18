<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\SendAppointmentEmailJob;
use App\Jobs\SendAppointmentWhatsAppJob;
use App\Models\Appointment;
use App\Models\Barber;
use App\Models\SalonSetting;
use App\Models\Service;
use App\Models\User;
use App\Notifications\NewAppointmentNotification;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AppointmentController extends Controller
{
    public function availability(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'barber_id' => ['nullable', 'integer', 'exists:barbers,id'],
            'date' => ['required', 'date', 'after_or_equal:today'],
        ]);

        $barberId = $validated['barber_id']
            ?? Barber::query()->where('is_active', true)->orderBy('sort_order')->value('id');

        if (! $barberId) {
            return response()->json(['message' => 'No active salon chair is available.'], 422);
        }

        $bookedTimes = Appointment::query()
            ->where('barber_id', $barberId)
            ->whereDate('appointment_date', $validated['date'])
            ->whereIn('status', Appointment::ACTIVE_STATUSES)
            ->pluck('appointment_time')
            ->all();

        $isToday = Carbon::parse($validated['date'])->isToday();
        $nowTime = Carbon::now()->format('H:i');

        $slots = collect(Appointment::SLOT_TIMES)
            ->reject(fn (string $time) => $isToday && $time <= $nowTime)
            ->map(function (string $time) use ($bookedTimes) {
                $isBooked = in_array($time, $bookedTimes, true);

                return [
                    'time' => $time,
                    'label' => Carbon::createFromFormat('H:i', $time)->format('g:i A'),
                    'available' => ! $isBooked,
                    'reason' => $isBooked ? 'booked' : null,
                ];
            })
            ->values();

        return response()->json([
            'barber_id' => (int) $barberId,
            'date' => $validated['date'],
            'slots' => $slots,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'service_id' => ['required', 'integer', 'exists:services,id'],
            'barber_id' => ['nullable', 'integer', 'exists:barbers,id'],
            'appointment_date' => ['required', 'date', 'after_or_equal:today'],
            'appointment_time' => ['required', 'string', Rule::in(Appointment::SLOT_TIMES)],
            'customer_name' => ['required', 'string', 'min:2', 'max:120'],
            'customer_phone' => [
                'required',
                'string',
                'regex:/^\+?[0-9\s\-()]{10,20}$/',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    $digits = preg_replace('/\D/', '', (string) $value);
                    if (strlen($digits) < 10 || strlen($digits) > 15 || preg_match('/^(\d)\1+$/', $digits)) {
                        $fail('Please enter a valid 10 to 15 digit phone number.');
                    }
                },
            ],
            'customer_email' => ['nullable', 'email', 'max:160'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $service = Service::query()->where('id', $validated['service_id'])->where('is_active', true)->first();
        if (! $service) {
            return response()->json(['message' => 'The selected service is currently unavailable.'], 422);
        }

        $barber = isset($validated['barber_id'])
            ? Barber::query()->where('id', $validated['barber_id'])->where('is_active', true)->first()
            : Barber::query()->where('is_active', true)->orderBy('sort_order')->first();
        if (! $barber) {
            return response()->json(['message' => 'No active barber is currently available.'], 422);
        }

        if (Carbon::parse($validated['appointment_date'])->isToday() && $validated['appointment_time'] <= Carbon::now()->format('H:i')) {
            return response()->json(['message' => 'Please select a future time slot.'], 422);
        }

        $autoApprove = SalonSetting::autoApproveBookings();
        $barberId = $barber->id;
        $userId = auth('sanctum')->id();
        $customerEmail = ! empty($validated['customer_email'])
            ? strtolower(trim($validated['customer_email']))
            : (auth('sanctum')->user()?->email ?? 'guest@maraasmen.com');

        try {
            $appointment = DB::transaction(function () use ($validated, $autoApprove, $barberId, $userId, $customerEmail) {
                $conflict = Appointment::query()
                    ->where('barber_id', $barberId)
                    ->whereDate('appointment_date', $validated['appointment_date'])
                    ->where('appointment_time', $validated['appointment_time'])
                    ->whereIn('status', Appointment::ACTIVE_STATUSES)
                    ->lockForUpdate()
                    ->exists();

                if ($conflict) {
                    return null;
                }

                return Appointment::create([
                    'user_id' => $userId,
                    'reference_code' => 'REF-' . strtoupper(Str::random(6)),
                    'service_id' => $validated['service_id'],
                    'barber_id' => $barberId,
                    'appointment_date' => $validated['appointment_date'],
                    'appointment_time' => $validated['appointment_time'],
                    'customer_name' => trim($validated['customer_name']),
                    'customer_phone' => trim($validated['customer_phone']),
                    'customer_email' => $customerEmail,
                    'notes' => isset($validated['notes']) ? trim($validated['notes']) : null,
                    'status' => $autoApprove ? 'confirmed' : 'pending',
                    'payment_status' => 'Pay at Salon',
                ]);
            });

            if (! $appointment) {
                return response()->json([
                    'message' => 'This time slot has just been reserved for the selected barber. Please choose another time.',
                ], 409);
            }

            $appointment->load(['service', 'barber']);

            $this->dispatchBookingNotifications($appointment);

            return response()->json([
                'message' => $autoApprove
                    ? 'Your appointment has been automatically confirmed.'
                    : 'Your appointment request has been reserved.',
                'data' => $appointment,
            ], 201);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Unable to process your reservation right now. Please try again.',
            ], 500);
        }
    }

    private function dispatchBookingNotifications(Appointment $appointment): void
    {
        try {
            $settings = SalonSetting::getNotificationSettings();

            if (! empty($settings['notify_dashboard_enabled'])) {
                $admins = User::query()->where('is_admin', true)->get();
                if ($admins->isNotEmpty()) {
                    Notification::send($admins, new NewAppointmentNotification($appointment));
                }
            }

            if (! empty($settings['notify_email_enabled'])) {
                SendAppointmentEmailJob::dispatch($appointment->id);
            }

            if (! empty($settings['notify_whatsapp_enabled'])) {
                SendAppointmentWhatsAppJob::dispatch($appointment->id);
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to dispatch booking notifications: ' . $e->getMessage(), [
                'appointment_id' => $appointment->id,
            ]);
        }
    }
}

