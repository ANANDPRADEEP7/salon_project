<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Barber;
use App\Models\ContactMessage;
use App\Models\GalleryImage;
use App\Models\SalonSetting;
use App\Models\Service;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function overview(): JsonResponse
    {
        $totalAppointments = Appointment::count();
        $pendingAppointments = Appointment::where('status', 'pending')->count();
        $confirmedAppointments = Appointment::where('status', 'confirmed')->count();
        $completedAppointments = Appointment::where('status', 'completed')->count();

        $projectedRevenue = Appointment::query()
            ->whereIn('appointments.status', ['confirmed', 'completed'])
            ->join('services', 'appointments.service_id', '=', 'services.id')
            ->sum('services.price');

        $recentAppointments = Appointment::query()
            ->with(['service', 'barber'])
            ->latest()
            ->limit(6)
            ->get();

        return response()->json([
            'stats' => [
                'total_appointments' => $totalAppointments,
                'pending_appointments' => $pendingAppointments,
                'confirmed_appointments' => $confirmedAppointments,
                'completed_appointments' => $completedAppointments,
                'projected_revenue' => (float) $projectedRevenue,
                'active_services' => Service::where('is_active', true)->count(),
                'active_barbers' => Barber::where('is_active', true)->count(),
                'gallery_count' => GalleryImage::where('is_active', true)->count(),
                'unread_messages' => ContactMessage::where('status', 'unread')->count(),
                'auto_approve_bookings' => SalonSetting::autoApproveBookings(),
            ],
            'recent_appointments' => $recentAppointments,
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'auto_approve_bookings' => ['required', 'boolean'],
        ]);

        $enabled = (bool) $validated['auto_approve_bookings'];
        SalonSetting::setBool('auto_approve_bookings', $enabled);

        $approvedCount = 0;
        if ($enabled) {
            $approvedCount = Appointment::query()
                ->where('status', 'pending')
                ->update(['status' => 'confirmed']);
        }

        return response()->json([
            'auto_approve_bookings' => $enabled,
            'auto_approved_count' => $approvedCount,
            'message' => $enabled
                ? 'Auto-approve enabled for all incoming bookings.'
                : 'Auto-approve disabled; new bookings require manual approval.',
        ]);
    }

    public function approvePendingAppointments(): JsonResponse
    {
        $count = Appointment::query()
            ->where('status', 'pending')
            ->update(['status' => 'confirmed']);

        return response()->json([
            'approved_count' => $count,
            'message' => $count > 0
                ? "{$count} pending booking(s) automatically approved."
                : 'No pending bookings to approve.',
        ]);
    }

    public function services(): JsonResponse
    {
        return response()->json([
            'data' => Service::query()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function storeService(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['required', 'string', 'max:1000'],
            'price' => ['required', 'numeric', 'min:1', 'max:999999'],
            'duration_minutes' => ['required', 'integer', 'min:10', 'max:300'],
            'image' => ['required_without:image_url', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:5120'],
            'image_url' => ['required_without:image', 'nullable', 'string', 'max:500'],
            'category' => ['nullable', 'string', 'max:80'],
            'is_featured' => ['boolean'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        if ($request->hasFile('image')) {
            $validated['image_url'] = $this->storeUploadedImage($request, 'services');
        }
        unset($validated['image']);

        $slugBase = Str::slug($validated['name']);
        $slug = $slugBase;
        $counter = 1;
        while (Service::where('slug', $slug)->exists()) {
            $slug = $slugBase . '-' . $counter++;
        }

        $service = Service::create([
            ...$validated,
            'slug' => $slug,
            'category' => $validated['category'] ?? 'Grooming',
            'is_featured' => $validated['is_featured'] ?? false,
            'is_active' => $validated['is_active'] ?? true,
            'sort_order' => $validated['sort_order'] ?? (Service::max('sort_order') + 1),
        ]);

        return response()->json(['data' => $service, 'message' => 'Service created.'], 201);
    }

    public function updateService(Request $request, Service $service): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'description' => ['sometimes', 'required', 'string', 'max:1000'],
            'price' => ['sometimes', 'required', 'numeric', 'min:1', 'max:999999'],
            'duration_minutes' => ['sometimes', 'required', 'integer', 'min:10', 'max:300'],
            'image' => ['sometimes', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:5120'],
            'image_url' => ['sometimes', 'required', 'string', 'max:500'],
            'category' => ['sometimes', 'nullable', 'string', 'max:80'],
            'is_featured' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        if ($request->hasFile('image')) {
            $this->deleteStoredImageIfLocal($service->image_url);
            $validated['image_url'] = $this->storeUploadedImage($request, 'services');
        }
        unset($validated['image']);

        $service->update($validated);

        return response()->json(['data' => $service->fresh(), 'message' => 'Service updated.']);
    }

    private function storeUploadedImage(Request $request, string $directory): string
    {
        $path = $request->file('image')->store($directory, 'public');
        return rtrim($request->getSchemeAndHttpHost(), '/') . '/storage/' . ltrim($path, '/');
    }

    private function deleteStoredImageIfLocal(?string $imageUrl): void
    {
        if (!$imageUrl) {
            return;
        }
        $parsedPath = parse_url($imageUrl, PHP_URL_PATH);
        if (is_string($parsedPath) && str_starts_with($parsedPath, '/storage/')) {
            $relativePath = substr($parsedPath, strlen('/storage/'));
            if ($relativePath !== '' && Storage::disk('public')->exists($relativePath)) {
                Storage::disk('public')->delete($relativePath);
            }
        }
    }

    public function deleteService(Service $service): JsonResponse
    {
        $this->deleteStoredImageIfLocal($service->image_url);
        $service->delete();

        return response()->json(['message' => 'Service deleted.']);
    }

    public function barbers(): JsonResponse
    {
        return response()->json([
            'data' => Barber::query()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function storeBarber(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'specialization' => ['required', 'string', 'max:150'],
            'bio' => ['required', 'string', 'max:1000'],
            'experience_years' => ['required', 'integer', 'min:1', 'max:60'],
            'avatar_url' => ['required', 'string', 'max:500'],
            'instagram_url' => ['nullable', 'string', 'max:255'],
            'twitter_url' => ['nullable', 'string', 'max:255'],
            'linkedin_url' => ['nullable', 'string', 'max:255'],
            'is_active' => ['boolean'],
        ]);

        $slugBase = Str::slug($validated['name']);
        $slug = $slugBase;
        $counter = 1;
        while (Barber::where('slug', $slug)->exists()) {
            $slug = $slugBase . '-' . $counter++;
        }

        $barber = Barber::create([
            ...$validated,
            'slug' => $slug,
            'is_active' => $validated['is_active'] ?? true,
            'sort_order' => Barber::max('sort_order') + 1,
        ]);

        return response()->json(['data' => $barber, 'message' => 'Barber added.'], 201);
    }

    public function updateBarber(Request $request, Barber $barber): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'specialization' => ['sometimes', 'required', 'string', 'max:150'],
            'bio' => ['sometimes', 'required', 'string', 'max:1000'],
            'experience_years' => ['sometimes', 'required', 'integer', 'min:1', 'max:60'],
            'avatar_url' => ['sometimes', 'required', 'string', 'max:500'],
            'instagram_url' => ['nullable', 'string', 'max:255'],
            'twitter_url' => ['nullable', 'string', 'max:255'],
            'linkedin_url' => ['nullable', 'string', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $barber->update($validated);

        return response()->json(['data' => $barber->fresh(), 'message' => 'Barber updated.']);
    }

    public function deleteBarber(Barber $barber): JsonResponse
    {
        $barber->delete();

        return response()->json(['message' => 'Barber removed.']);
    }

    public function appointments(Request $request): JsonResponse
    {
        $query = Appointment::query()->with(['service', 'barber'])->latest('appointment_date')->latest('appointment_time');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function updateAppointmentStatus(Request $request, Appointment $appointment): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending', 'confirmed', 'completed', 'cancelled', 'rejected'])],
        ]);

        $appointment->update(['status' => $validated['status']]);
        $appointment->load(['service', 'barber']);

        return response()->json([
            'data' => $appointment,
            'message' => 'Appointment status updated to ' . $validated['status'] . '.',
        ]);
    }

    public function deleteAppointment(Appointment $appointment): JsonResponse
    {
        $appointment->delete();

        return response()->json(['message' => 'Appointment deleted.']);
    }

    public function gallery(): JsonResponse
    {
        return response()->json([
            'data' => GalleryImage::query()->orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function storeGalleryImage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:140'],
            'category' => ['required', 'string', 'max:80'],
            'caption' => ['nullable', 'string', 'max:300'],
            'image_url' => ['required', 'string', 'max:500'],
            'is_active' => ['boolean'],
        ]);

        $image = GalleryImage::create([
            ...$validated,
            'is_active' => $validated['is_active'] ?? true,
            'sort_order' => GalleryImage::max('sort_order') + 1,
        ]);

        return response()->json(['data' => $image, 'message' => 'Gallery image added.'], 201);
    }

    public function updateGalleryImage(Request $request, GalleryImage $galleryImage): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:140'],
            'category' => ['sometimes', 'required', 'string', 'max:80'],
            'caption' => ['nullable', 'string', 'max:300'],
            'image_url' => ['sometimes', 'required', 'string', 'max:500'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $galleryImage->update($validated);

        return response()->json(['data' => $galleryImage->fresh(), 'message' => 'Gallery image updated.']);
    }

    public function deleteGalleryImage(GalleryImage $galleryImage): JsonResponse
    {
        $galleryImage->delete();

        return response()->json(['message' => 'Gallery image deleted.']);
    }

    public function messages(): JsonResponse
    {
        return response()->json([
            'data' => ContactMessage::query()->latest()->get(),
        ]);
    }

    public function updateMessageStatus(Request $request, ContactMessage $contactMessage): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['unread', 'read', 'replied'])],
        ]);

        $contactMessage->update(['status' => $validated['status']]);

        return response()->json(['data' => $contactMessage->fresh(), 'message' => 'Message status updated.']);
    }

    public function deleteMessage(ContactMessage $contactMessage): JsonResponse
    {
        $contactMessage->delete();

        return response()->json(['message' => 'Message deleted.']);
    }

    public function appointmentReports(Request $request): JsonResponse
    {
        $report = $this->buildAppointmentReportData($request);

        return response()->json([
            'data' => [
                'period' => $report['period'],
                'period_label' => $report['periodLabel'],
                'start_date' => $report['startDate'],
                'end_date' => $report['endDate'],
                'summary' => $report['summary'],
                'appointments' => $report['appointments'],
            ],
        ]);
    }

    public function downloadAppointmentReportPdf(Request $request): Response
    {
        $report = $this->buildAppointmentReportData($request);

        $logoPath = public_path('images/maraas-logo.jpg');
        $logoDataUri = '';
        if (is_file($logoPath)) {
            $logoDataUri = 'data:image/jpeg;base64,' . base64_encode((string) file_get_contents($logoPath));
        }

        $pdf = Pdf::loadView('reports.appointments-pdf', [
            'brandName' => config('app.name', 'MARAAS MEN SALON'),
            'logoDataUri' => $logoDataUri,
            'periodLabel' => $report['periodLabel'],
            'generatedAt' => now()->format('d M Y, h:i A'),
            'summary' => $report['summary'],
            'appointments' => $report['appointments'],
        ])->setPaper('a4', 'portrait');

        return $pdf->download('maraas-appointments-' . $report['filenameSlug'] . '.pdf');
    }

    private function buildAppointmentReportData(Request $request): array
    {
        $validated = $request->validate([
            'period' => ['nullable', Rule::in(['daily', 'weekly', 'monthly'])],
            'date' => ['nullable', 'date'],
            'week' => ['nullable', 'string', 'max:20'],
            'month' => ['nullable', 'date_format:Y-m'],
        ]);

        $period = $validated['period'] ?? 'daily';

        if ($period === 'weekly') {
            $weekParam = $validated['week'] ?? '';
            if (is_string($weekParam) && preg_match('/^(\d{4})-W(\d{2})$/', $weekParam, $matches)) {
                $anchor = Carbon::now()->setISODate((int) $matches[1], (int) $matches[2]);
            } elseif (!empty($validated['date'])) {
                $anchor = Carbon::parse($validated['date']);
            } else {
                $anchor = Carbon::now();
            }
            $start = $anchor->copy()->startOfWeek(Carbon::MONDAY);
            $end = $anchor->copy()->endOfWeek(Carbon::SUNDAY);
            $periodLabel = 'Weekly Report — ' . $start->format('d M Y') . ' to ' . $end->format('d M Y');
            $filenameSlug = 'weekly-' . $start->format('Y-m-d') . '-to-' . $end->format('Y-m-d');
        } elseif ($period === 'monthly') {
            $monthParam = $validated['month'] ?? now()->format('Y-m');
            $anchor = Carbon::createFromFormat('Y-m', $monthParam)->startOfMonth();
            $start = $anchor->copy()->startOfMonth();
            $end = $anchor->copy()->endOfMonth();
            $periodLabel = 'Monthly Report — ' . $anchor->format('F Y');
            $filenameSlug = 'monthly-' . $anchor->format('Y-m');
        } else {
            $anchor = Carbon::parse($validated['date'] ?? now()->toDateString());
            $start = $anchor->copy();
            $end = $anchor->copy();
            $periodLabel = 'Daily Report — ' . $anchor->format('d M Y');
            $filenameSlug = 'daily-' . $anchor->format('Y-m-d');
        }

        $records = Appointment::query()
            ->with('service')
            ->whereBetween('appointment_date', [$start->toDateString(), $end->toDateString()])
            ->orderBy('appointment_date')
            ->orderBy('appointment_time')
            ->get();

        $totalAppointments = $records->count();
        $completedAppointments = $records->where('status', 'completed')->count();
        $pendingAppointments = $records->where('status', 'pending')->count();
        $confirmedAppointments = $records->where('status', 'confirmed')->count();
        $cancelledAppointments = $records->whereIn('status', ['cancelled', 'rejected'])->count();
        $totalRevenue = (float) $records
            ->whereIn('status', ['confirmed', 'completed'])
            ->sum(fn (Appointment $apt) => (float) ($apt->service?->price ?? 0));

        $appointments = $records->map(fn (Appointment $apt) => [
            'id' => $apt->id,
            'reference_code' => $apt->reference_code,
            'customer_name' => $apt->customer_name,
            'customer_phone' => $apt->customer_phone,
            'service_name' => $apt->service?->name ?? 'N/A',
            'service_price' => (float) ($apt->service?->price ?? 0),
            'appointment_date' => $apt->appointment_date?->format('Y-m-d') ?? (string) $apt->appointment_date,
            'appointment_time' => $apt->appointment_time,
            'status' => $apt->status,
        ])->values()->all();

        return [
            'period' => $period,
            'periodLabel' => $periodLabel,
            'filenameSlug' => $filenameSlug,
            'startDate' => $start->toDateString(),
            'endDate' => $end->toDateString(),
            'summary' => [
                'total_appointments' => $totalAppointments,
                'completed_appointments' => $completedAppointments,
                'pending_appointments' => $pendingAppointments,
                'confirmed_appointments' => $confirmedAppointments,
                'cancelled_appointments' => $cancelledAppointments,
                'total_revenue' => round($totalRevenue, 2),
            ],
            'appointments' => $appointments,
        ];
    }
}

