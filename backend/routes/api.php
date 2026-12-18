<?php

use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AdminNotificationController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\ContactMessageController;
use App\Http\Controllers\Api\CustomerAuthController;
use App\Http\Controllers\Api\PublicContentController;
use Illuminate\Support\Facades\Route;

// Public API
Route::get('/health', [PublicContentController::class, 'health']);
Route::get('/services', [PublicContentController::class, 'services']);
Route::get('/barbers', [PublicContentController::class, 'barbers']);
Route::get('/gallery', [PublicContentController::class, 'gallery']);
Route::get('/testimonials', [PublicContentController::class, 'testimonials']);

Route::get('/appointments/availability', [AppointmentController::class, 'availability']);
Route::post('/appointments', [AppointmentController::class, 'store']);
Route::post('/contact', [ContactMessageController::class, 'store']);

// Customer Auth & My Bookings
Route::post('/customer/register', [CustomerAuthController::class, 'register']);
Route::post('/customer/login', [CustomerAuthController::class, 'login']);
Route::middleware('auth:sanctum')->prefix('customer')->group(function () {
    Route::get('/me', [CustomerAuthController::class, 'me']);
    Route::post('/logout', [CustomerAuthController::class, 'logout']);
    Route::get('/bookings', [CustomerAuthController::class, 'bookings']);
});

// Admin Auth
Route::post('/admin/login', [AdminAuthController::class, 'login']);

// Protected Admin Dashboard API
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('/me', [AdminAuthController::class, 'me']);
    Route::post('/logout', [AdminAuthController::class, 'logout']);

    Route::get('/overview', [AdminController::class, 'overview']);
    Route::patch('/settings', [AdminController::class, 'updateSettings']);

    // Admin Notifications & Configuration
    Route::get('/notifications', [AdminNotificationController::class, 'index']);
    Route::patch('/notifications/{id}/read', [AdminNotificationController::class, 'markAsRead']);
    Route::post('/notifications/mark-all-read', [AdminNotificationController::class, 'markAllAsRead']);
    Route::get('/notifications/delivery-logs', [AdminNotificationController::class, 'deliveryLogs']);
    Route::post('/notifications/delivery-logs/{log}/retry', [AdminNotificationController::class, 'retryDelivery']);
    Route::get('/notification-settings', [AdminNotificationController::class, 'getSettings']);
    Route::patch('/notification-settings', [AdminNotificationController::class, 'updateSettings']);

    Route::get('/services', [AdminController::class, 'services']);
    Route::post('/services', [AdminController::class, 'storeService']);
    Route::put('/services/{service}', [AdminController::class, 'updateService']);
    Route::delete('/services/{service}', [AdminController::class, 'deleteService']);

    Route::get('/barbers', [AdminController::class, 'barbers']);
    Route::post('/barbers', [AdminController::class, 'storeBarber']);
    Route::put('/barbers/{barber}', [AdminController::class, 'updateBarber']);
    Route::delete('/barbers/{barber}', [AdminController::class, 'deleteBarber']);

    Route::get('/appointments', [AdminController::class, 'appointments']);
    Route::get('/reports/appointments', [AdminController::class, 'appointmentReports']);
    Route::get('/reports/appointments/pdf', [AdminController::class, 'downloadAppointmentReportPdf']);
    Route::post('/appointments/approve-pending', [AdminController::class, 'approvePendingAppointments']);
    Route::patch('/appointments/{appointment}/status', [AdminController::class, 'updateAppointmentStatus']);
    Route::delete('/appointments/{appointment}', [AdminController::class, 'deleteAppointment']);

    Route::get('/gallery', [AdminController::class, 'gallery']);
    Route::post('/gallery', [AdminController::class, 'storeGalleryImage']);
    Route::put('/gallery/{galleryImage}', [AdminController::class, 'updateGalleryImage']);
    Route::delete('/gallery/{galleryImage}', [AdminController::class, 'deleteGalleryImage']);

    Route::get('/messages', [AdminController::class, 'messages']);
    Route::patch('/messages/{contactMessage}/status', [AdminController::class, 'updateMessageStatus']);
    Route::delete('/messages/{contactMessage}', [AdminController::class, 'deleteMessage']);
});
