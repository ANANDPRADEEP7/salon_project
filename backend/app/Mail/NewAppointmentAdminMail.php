<?php

namespace App\Mail;

use App\Models\Appointment;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewAppointmentAdminMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $formattedTime;
    public string $formattedDate;
    public string $adminDashboardUrl;

    public function __construct(public Appointment $appointment)
    {
        $this->appointment->loadMissing(['service', 'barber']);
        $this->formattedTime = Carbon::parse($this->appointment->appointment_time)->format('g:i A');
        $this->formattedDate = $this->appointment->appointment_date
            ? Carbon::parse($this->appointment->appointment_date)->format('d M Y')
            : (string) $this->appointment->appointment_date;
        $this->adminDashboardUrl = rtrim((string) config('services.salon.frontend_url', 'http://localhost:5173'), '/') . '/admin';
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'New Appointment Booking – MARAAS Men Salon',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.new-appointment-admin',
        );
    }
}
