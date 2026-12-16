<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Barber;
use App\Models\GalleryImage;
use App\Models\Service;
use App\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PublicContentController extends Controller
{
    public function health(): JsonResponse
    {
        try {
            DB::connection()->getPdo();
            return response()->json([
                'status' => 'ok',
                'brand' => config('app.name', 'MARAAS MEN SALON'),
                'database' => 'connected',
                'timestamp' => now()->toIso8601String(),
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'status' => 'error',
                'database' => 'disconnected',
                'message' => 'Database connection failed.',
            ], 500);
        }
    }

    public function services(): JsonResponse
    {
        $services = Service::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json(['data' => $services]);
    }

    public function barbers(): JsonResponse
    {
        $barbers = Barber::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json(['data' => $barbers]);
    }

    public function gallery(): JsonResponse
    {
        $images = GalleryImage::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json(['data' => $images]);
    }

    public function testimonials(): JsonResponse
    {
        $testimonials = Testimonial::query()
            ->where('is_featured', true)
            ->orderBy('id')
            ->get();

        return response()->json(['data' => $testimonials]);
    }
}

