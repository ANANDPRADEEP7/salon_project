<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Barber;
use App\Models\ContactMessage;
use App\Models\GalleryImage;
use App\Models\SalonSetting;
use App\Models\Service;
use App\Models\Testimonial;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        SalonSetting::setBool('auto_approve_bookings', true);

        User::updateOrCreate(
            ['email' => 'admin@maraasmen.com'],
            [
                'name' => 'MARAAS Concierge',
                'password' => Hash::make('RefineryAdmin@2026'),
                'is_admin' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'admin@therefinery.com'],
            [
                'name' => 'MARAAS Legacy Admin',
                'password' => Hash::make('RefineryAdmin@2026'),
                'is_admin' => true,
            ]
        );

        $services = [
            [
                'name' => 'Hair Cutting',
                'slug' => 'hair-cutting',
                'description' => 'Precision scissor and clipper haircut tailored to your natural hair texture and head shape, finished with crisp neck detailing.',
                'price' => 130.00,
                'duration_minutes' => 30,
                'image_url' => '/images/services/classic-haircut.jpg',
                'category' => 'Hair',
                'is_featured' => true,
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Beard Cutting',
                'slug' => 'beard-cutting',
                'description' => 'Clean beard trim, symmetrical shaping, and sharp cheek and jawline alignment for a refined finish.',
                'price' => 100.00,
                'duration_minutes' => 20,
                'image_url' => '/images/services/beard-styling.jpg',
                'category' => 'Hair',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'Customized Hair Cutting',
                'slug' => 'customized-hair-cutting',
                'description' => 'Bespoke designer haircut or fade consultation customized to your facial structure, lifestyle, and styling preference.',
                'price' => 150.00,
                'duration_minutes' => 40,
                'image_url' => '/images/services/skin-fade.jpg',
                'category' => 'Hair',
                'is_featured' => true,
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'name' => 'Cleanup',
                'slug' => 'cleanup-facial',
                'description' => 'Deep pore cleansing ritual with gentle exfoliation, steam extraction, and soothing hydration mask to refresh tired skin.',
                'price' => 700.00,
                'duration_minutes' => 35,
                'image_url' => '/images/services/cleanup-facial.jpg',
                'category' => 'Facials',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 4,
            ],
            [
                'name' => 'Papaya Facial',
                'slug' => 'papaya-facial',
                'description' => 'Natural papaya enzyme facial therapy that gently removes dead skin cells, reduces blemishes, and restores even radiance.',
                'price' => 1000.00,
                'duration_minutes' => 45,
                'image_url' => '/images/services/hair-treatment.jpg',
                'category' => 'Facials',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 5,
            ],
            [
                'name' => 'Gold Facial',
                'slug' => 'gold-facial',
                'description' => '24K gold-infused luxury facial treatment that revitalizes dull complexion, boosts natural luminosity, and improves skin firmness.',
                'price' => 2000.00,
                'duration_minutes' => 60,
                'image_url' => '/images/services/gold-facial.avif',
                'category' => 'Facials',
                'is_featured' => true,
                'is_active' => true,
                'sort_order' => 6,
            ],
            [
                'name' => 'O3+ Advance Facial',
                'slug' => 'o3-plus-advance-facial',
                'description' => 'Dermatologist-grade O3+ brightening and skin-renewal facial engineered for instant clarity, hydration, and oil balance.',
                'price' => 2500.00,
                'duration_minutes' => 60,
                'image_url' => '/images/services/o3-advance-facial.jpg',
                'category' => 'Facials',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 7,
            ],
            [
                'name' => 'Hydra Facial',
                'slug' => 'hydra-facial',
                'description' => 'Advanced multi-step hydro-dermabrasion infusion combining vortex cleansing, painless extraction, and intense antioxidant hydration.',
                'price' => 3500.00,
                'duration_minutes' => 60,
                'image_url' => '/images/services/hydra-facial.jpg',
                'category' => 'Facials',
                'is_featured' => true,
                'is_active' => true,
                'sort_order' => 8,
            ],
            [
                'name' => 'Detan (Face & Neck)',
                'slug' => 'detan-face-neck',
                'description' => 'Targeted tan-removal pack for face and neck that lifts sun pigmentation and restores smooth, refreshed skin tone.',
                'price' => 500.00,
                'duration_minutes' => 30,
                'image_url' => '/images/gallery/gallery-2.jpg',
                'category' => 'Detan',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 9,
            ],
            [
                'name' => 'Basic Groom Makeup',
                'slug' => 'basic-groom-makeup',
                'description' => 'Natural camera-ready groom styling featuring skin prep, subtle tone correction, beard detailing, and polished hair setting.',
                'price' => 4999.00,
                'duration_minutes' => 75,
                'image_url' => '/images/services/basic-groom-makeup.jpg',
                'category' => 'Makeup & Wedding',
                'is_featured' => true,
                'is_active' => true,
                'sort_order' => 10,
            ],
            [
                'name' => 'Wedding Package',
                'slug' => 'wedding-package',
                'description' => 'Complete royal groom wedding ritual including Customized Hair Cutting, Beard Cutting, Hydra Facial, Face & Neck Detan, and Groom Makeup.',
                'price' => 10000.00,
                'duration_minutes' => 150,
                'image_url' => '/images/services/grooming-package.jpg',
                'category' => 'Makeup & Wedding',
                'is_featured' => true,
                'is_active' => true,
                'sort_order' => 11,
            ],
            [
                'name' => 'Hair Curling',
                'slug' => 'hair-curling',
                'description' => 'Defined, long-lasting natural curls and textured waves styled with heat protection and lightweight hold.',
                'price' => 500.00,
                'duration_minutes' => 45,
                'image_url' => '/images/services/skin-fade.jpg',
                'category' => 'Hair',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 12,
            ],
            [
                'name' => 'Hair Straightening',
                'slug' => 'hair-straightening',
                'description' => 'Sleek, frizz-free hair straightening and smoothing ritual for polished, manageable volume and shine.',
                'price' => 1500.00,
                'duration_minutes' => 75,
                'image_url' => '/images/services/classic-haircut.jpg',
                'category' => 'Hair',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 13,
            ],
            [
                'name' => 'Anti Dandruff Spa',
                'slug' => 'anti-dandruff-spa',
                'description' => 'Soothing therapeutic scalp detox that clears flakes, calms irritation, and restores healthy scalp hydration.',
                'price' => 800.00,
                'duration_minutes' => 45,
                'image_url' => '/images/services/hair-treatment.jpg',
                'category' => 'Hair',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 14,
            ],
            [
                'name' => 'Hot Oil',
                'slug' => 'hot-oil',
                'description' => 'Warm nourishing botanical oil head massage to relieve tension, strengthen roots, and condition dry hair.',
                'price' => 300.00,
                'duration_minutes' => 30,
                'image_url' => '/images/services/hair-wash.jpg',
                'category' => 'Hair',
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 15,
            ],
        ];

        $serviceSlugs = array_column($services, 'slug');
        Service::whereNotIn('slug', $serviceSlugs)->delete();

        foreach ($services as $service) {
            Service::updateOrCreate(['slug' => $service['slug']], $service);
        }

        $barbers = [
            [
                'name' => 'Marcus Vance',
                'slug' => 'marcus-vance',
                'specialization' => 'Master Barber & Executive Scissor Cut',
                'bio' => 'Trained in London and Milan, Marcus brings 14 years of bespoke tailoring philosophy to classic men\'s hair architecture.',
                'experience_years' => 14,
                'avatar_url' => '/images/barbers/barber-1.jpg',
                'instagram_url' => 'https://instagram.com',
                'twitter_url' => 'https://x.com',
                'linkedin_url' => 'https://linkedin.com',
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Julian Reyes',
                'slug' => 'julian-reyes',
                'specialization' => 'Senior Skin Fade & Texture Specialist',
                'bio' => 'Renowned for razor-sharp seamless gradients and editorial crops, Julian crafts modern silhouettes with millimeter precision.',
                'experience_years' => 9,
                'avatar_url' => '/images/barbers/barber-2.jpg',
                'instagram_url' => 'https://instagram.com',
                'twitter_url' => 'https://x.com',
                'linkedin_url' => null,
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'Elias Thorne',
                'slug' => 'elias-thorne',
                'specialization' => 'Straight-Razor & Beard Sculpt Master',
                'bio' => 'Specializing in traditional hot-towel straight-razor shaves and symmetrical beard geometry for distinguished gentlemen.',
                'experience_years' => 12,
                'avatar_url' => '/images/barbers/barber-3.jpg',
                'instagram_url' => 'https://instagram.com',
                'twitter_url' => null,
                'linkedin_url' => 'https://linkedin.com',
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'name' => 'Matteo Rossi',
                'slug' => 'matteo-rossi',
                'specialization' => 'Creative Director & Scalp Ritualist',
                'bio' => 'Combines Italian salon heritage with restorative botanical treatments and effortless long-layer movement.',
                'experience_years' => 11,
                'avatar_url' => '/images/barbers/barber-4.jpg',
                'instagram_url' => 'https://instagram.com',
                'twitter_url' => 'https://x.com',
                'linkedin_url' => 'https://linkedin.com',
                'is_active' => true,
                'sort_order' => 4,
            ],
        ];

        foreach ($barbers as $barber) {
            Barber::updateOrCreate(['slug' => $barber['slug']], $barber);
        }

        $gallery = [
            [
                'title' => 'Royal Wedding Couple',
                'category' => 'Wedding Styling',
                'caption' => 'Signature wedding day groom and bridal styling crafted for timeless ceremony moments.',
                'image_url' => '/images/gallery/maraas-1.jpg',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'title' => 'Grooming & Makeup Artistry',
                'category' => 'Groom Makeup',
                'caption' => 'Detail-focused groom skin prep, contour balancing, and studio-ready finishing.',
                'image_url' => '/images/gallery/maraas-2.png',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'title' => 'Groom by MARAAS',
                'category' => 'Wedding Styling',
                'caption' => 'Traditional Kerala wedding groom silhouette with tailored beard line and crisp volume.',
                'image_url' => '/images/gallery/maraas-3.png',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'title' => 'Signature Hair Finishing',
                'category' => 'Hair Styling',
                'caption' => 'On-location hair setting and hold spray detailing before the wedding entrance.',
                'image_url' => '/images/gallery/maraas-4.png',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'title' => 'Ivory Sherwani Groom Look',
                'category' => 'Editorial Groom',
                'caption' => 'Polished hair architecture and natural complexion finish paired with traditional attire.',
                'image_url' => '/images/gallery/maraas-5.png',
                'sort_order' => 5,
                'is_active' => true,
            ],
            [
                'title' => 'Classic Tuxedo Reception Look',
                'category' => 'Editorial Groom',
                'caption' => 'Clean sculpted pomp and groomed beard for black-tie reception evenings.',
                'image_url' => '/images/gallery/maraas-6.png',
                'sort_order' => 6,
                'is_active' => true,
            ],
        ];

        $galleryUrls = array_column($gallery, 'image_url');
        GalleryImage::whereNotIn('image_url', $galleryUrls)->delete();

        foreach ($gallery as $item) {
            GalleryImage::updateOrCreate(['image_url' => $item['image_url']], $item);
        }

        $testimonials = [
            [
                'customer_name' => 'Alexander Sterling',
                'customer_role' => 'Managing Partner, Sterling Capital',
                'review' => 'Every visit to MARAAS Men Salon feels like stepping into a private tailoring house. Marcus understands proportion better than any barber I have visited in London or New York.',
                'rating' => 5,
                'avatar_url' => '/images/testimonials/client-1.jpg',
                'is_featured' => true,
            ],
            [
                'customer_name' => 'Devon Mercer',
                'customer_role' => 'Creative Architect',
                'review' => 'The skin fade and hot-towel beard ritual are unmatched. Zero rush, immaculate studio lighting, and a finish that still holds shape three weeks later.',
                'rating' => 5,
                'avatar_url' => '/images/testimonials/client-2.jpg',
                'is_featured' => true,
            ],
            [
                'customer_name' => 'Henrik Lindqvist',
                'customer_role' => 'Private Collector',
                'review' => 'From the warm espresso at arrival to the straight-razor finish, MARAAS Men Salon has elevated men\'s grooming into genuine craftsmanship.',
                'rating' => 5,
                'avatar_url' => '/images/testimonials/client-3.jpg',
                'is_featured' => true,
            ],
        ];

        foreach ($testimonials as $testimonial) {
            Testimonial::updateOrCreate(['customer_name' => $testimonial['customer_name']], $testimonial);
        }

        $firstService = Service::where('slug', 'wedding-package')->first();
        $secondService = Service::where('slug', 'customized-hair-cutting')->first();
        $thirdService = Service::where('slug', 'beard-cutting')->first();

        $marcus = Barber::where('slug', 'marcus-vance')->first();
        $julian = Barber::where('slug', 'julian-reyes')->first();
        $elias = Barber::where('slug', 'elias-thorne')->first();

        $tomorrow = Carbon::tomorrow()->format('Y-m-d');
        $dayAfter = Carbon::tomorrow()->addDay()->format('Y-m-d');

        if ($firstService && $marcus) {
            Appointment::updateOrCreate(
                ['reference_code' => 'REF-1001A'],
                [
                    'service_id' => $firstService->id,
                    'barber_id' => $marcus->id,
                    'appointment_date' => $tomorrow,
                    'appointment_time' => '11:00',
                    'customer_name' => 'Oliver Kensington',
                    'customer_phone' => '+1 (212) 555-0142',
                    'customer_email' => 'oliver@kensington.co',
                    'notes' => 'Prefer matte clay finish and light taper around temples.',
                    'status' => 'confirmed',
                ]
            );
        }

        if ($secondService && $julian) {
            Appointment::updateOrCreate(
                ['reference_code' => 'REF-1002B'],
                [
                    'service_id' => $secondService->id,
                    'barber_id' => $julian->id,
                    'appointment_date' => $tomorrow,
                    'appointment_time' => '15:00',
                    'customer_name' => 'Lucas Moretti',
                    'customer_phone' => '+1 (212) 555-0188',
                    'customer_email' => 'lucas.moretti@atelier.io',
                    'notes' => 'Mid skin fade with textured crop on top.',
                    'status' => 'confirmed',
                ]
            );
        }

        if ($thirdService && $elias) {
            Appointment::updateOrCreate(
                ['reference_code' => 'REF-1003C'],
                [
                    'service_id' => $thirdService->id,
                    'barber_id' => $elias->id,
                    'appointment_date' => $dayAfter,
                    'appointment_time' => '17:00',
                    'customer_name' => 'Adrian Brooks',
                    'customer_phone' => '+1 (212) 555-0194',
                    'customer_email' => 'adrian@brooksstudio.com',
                    'notes' => 'Sensitive skin, please use unscented balm.',
                    'status' => 'confirmed',
                ]
            );
        }

        ContactMessage::updateOrCreate(
            ['email' => 'concierge.vip@luxevents.com'],
            [
                'name' => 'Sebastian Shaw',
                'phone' => '+1 (212) 555-0177',
                'subject' => 'Private Grooming Suite Booking',
                'message' => 'Inquiring about booking three master barbers for a private wedding morning grooming session next month.',
                'status' => 'unread',
            ]
        );
    }
}
