<?php

namespace Tests\Feature;

use App\Models\Barber;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SalonApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_catalog_endpoints_return_seeded_data(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/health')
            ->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('brand', 'MARAAS MEN SALON');
        $this->getJson('/api/services')->assertOk()->assertJsonCount(15, 'data');
        $this->getJson('/api/barbers')->assertOk()->assertJsonCount(4, 'data');
        $this->getJson('/api/gallery')->assertOk()->assertJsonCount(6, 'data');
        $this->getJson('/api/testimonials')->assertOk()->assertJsonCount(3, 'data');
    }

    public function test_appointment_booking_prevents_double_booking(): void
    {
        $this->seed(DatabaseSeeder::class);

        $service = Service::firstOrFail();
        $barber = Barber::firstOrFail();
        $date = Carbon::now()->addDays(3)->format('Y-m-d');

        $payload = [
            'service_id' => $service->id,
            'barber_id' => $barber->id,
            'appointment_date' => $date,
            'appointment_time' => '14:00',
            'customer_name' => 'James Bond',
            'customer_phone' => '+1 212 555 0007',
            'customer_email' => 'james@mi6.co.uk',
            'notes' => 'Classic trim',
        ];

        $this->postJson('/api/appointments', $payload)
            ->assertCreated()
            ->assertJsonPath('data.status', 'confirmed');

        // Availability now marks 14:00 as unavailable
        $avail = $this->getJson("/api/appointments/availability?barber_id={$barber->id}&date={$date}")
            ->assertOk();

        $slot14 = collect($avail->json('slots'))->firstWhere('time', '14:00');
        $this->assertFalse($slot14['available']);
        $this->assertSame('booked', $slot14['reason']);

        // Second booking at same barber/date/time must fail with 409 Conflict
        $this->postJson('/api/appointments', $payload)->assertStatus(409);
    }

    public function test_contact_message_submission(): void
    {
        $this->postJson('/api/contact', [
            'name' => 'Thomas Crown',
            'email' => 'thomas@crown.com',
            'phone' => '+1 212 555 9000',
            'subject' => 'Private Booking',
            'message' => 'Looking to reserve the lounge for four guests.',
        ])->assertCreated()->assertJsonPath('data.status', 'unread');
    }

    public function test_non_admin_user_is_forbidden_from_admin_routes(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/admin/overview')->assertUnauthorized();

        $regularUser = User::create([
            'name' => 'Regular User',
            'email' => 'client@example.com',
            'password' => Hash::make('password123'),
            'is_admin' => false,
        ]);
        $clientToken = $regularUser->createToken('test')->plainTextToken;

        $this->withHeader('Authorization', "Bearer {$clientToken}")
            ->getJson('/api/admin/overview')
            ->assertForbidden();
    }

    public function test_admin_routes_are_protected_and_functional(): void
    {
        $this->seed(DatabaseSeeder::class);

        $login = $this->postJson('/api/admin/login', [
            'email' => 'admin@maraasmen.com',
            'password' => 'RefineryAdmin@2026',
        ])->assertOk();

        $token = $login->json('token');
        $this->assertNotEmpty($token);

        $authHeaders = ['Authorization' => "Bearer {$token}"];

        $this->withHeaders($authHeaders)
            ->getJson('/api/admin/overview')
            ->assertOk()
            ->assertJsonStructure(['stats', 'recent_appointments']);

        $service = Service::firstOrFail();
        $this->withHeaders($authHeaders)
            ->putJson("/api/admin/services/{$service->id}", ['price' => 70])
            ->assertOk()
            ->assertJsonPath('data.price', 70);

        // Admin can toggle auto-approve off (new bookings become pending), then back on (auto-approves pending)
        $this->withHeaders($authHeaders)
            ->patchJson('/api/admin/settings', ['auto_approve_bookings' => false])
            ->assertOk()
            ->assertJsonPath('auto_approve_bookings', false);

        $date = Carbon::now()->addDays(4)->format('Y-m-d');
        $this->postJson('/api/appointments', [
            'service_id' => $service->id,
            'barber_id' => Barber::firstOrFail()->id,
            'appointment_date' => $date,
            'appointment_time' => '16:00',
            'customer_name' => 'Manual Queue Client',
            'customer_phone' => '+1 212 555 0111',
            'customer_email' => 'manual@client.com',
        ])->assertCreated()->assertJsonPath('data.status', 'pending');

        $this->withHeaders($authHeaders)
            ->patchJson('/api/admin/settings', ['auto_approve_bookings' => true])
            ->assertOk()
            ->assertJsonPath('auto_approve_bookings', true)
            ->assertJsonPath('auto_approved_count', 1);

        $this->withHeaders($authHeaders)
            ->postJson('/api/admin/logout')
            ->assertOk();
    }
}
