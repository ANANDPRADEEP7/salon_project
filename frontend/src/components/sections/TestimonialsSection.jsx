import { ArrowUpRight, Quote, Star } from 'lucide-react';
import { lazy, Suspense, useRef } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const HaloChairScene = lazy(() => import('../three/HaloChairScene'));

export default function TestimonialsSection({ testimonials = [], loading }) {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef, '.test-reveal', !loading && testimonials.length > 0);

  const scrollToBooking = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#7E1025]/10 bg-[#FAF7F8] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="test-reveal text-center">
          <p className="text-xs font-bold uppercase tracking-[0.34em] text-[#7E1025]">
            Client Chronicles
          </p>
          <h2 className="font-heading mt-3 text-3xl font-bold uppercase tracking-[-0.01em] text-[#1A1013] sm:text-5xl">
            WORDS FROM <span className="text-gold-gradient">GENTLEMEN</span>
          </h2>
        </div>

        {loading ? (
          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-3xl bg-white" />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {testimonials.map((item) => (
              <article
                key={item.id}
                className="test-reveal relative flex flex-col justify-between rounded-3xl border border-[#7E1025]/15 bg-white p-7 shadow-[0_14px_38px_-22px_rgba(126,16,37,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-[#7E1025]/45"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: item.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-[#7E1025] text-[#7E1025]" />
                      ))}
                    </div>
                    <Quote className="h-6 w-6 text-[#7E1025]/25" />
                  </div>

                  <p className="font-serif-accent mt-6 text-lg italic leading-relaxed text-[#2B1A20]">
                    &ldquo;{item.review}&rdquo;
                  </p>
                </div>

                <div className="mt-8 flex items-center gap-3.5 border-t border-[#7E1025]/10 pt-5">
                  <img
                    src={item.avatar_url}
                    alt={item.customer_name}
                    loading="lazy"
                    className="h-12 w-12 rounded-full border border-[#7E1025]/35 object-cover"
                  />
                  <div>
                    <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#1A1013]">
                      {item.customer_name}
                    </h3>
                    {item.customer_role && (
                      <p className="text-xs text-[#5B4B50]">{item.customer_role}</p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Cinematic 3D Halo Chair CTA Banner */}
        <div className="test-reveal relative mt-14 overflow-hidden rounded-3xl border border-[#7E1025]/30 bg-gradient-to-r from-[#2D0711] via-[#560C1F] to-[#24060D] p-6 shadow-[0_24px_60px_-20px_rgba(126,16,37,0.4)] sm:mt-20 sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute right-10 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-[#A31934]/25 blur-[120px]" />

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="relative z-10 min-w-0 lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.34em] text-[#FFD7DF]">
                Private Membership &amp; Reservations
              </p>
              <h3 className="font-heading mt-3 text-3xl font-bold uppercase leading-[1.06] text-white sm:text-5xl">
                YOUR NEXT LOOK <span className="text-hero-burgundy">STARTS HERE.</span>
              </h3>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F5EAED]/85 sm:text-base">
                Leave generic walk-ins behind. Step into an atmosphere built around precision tailoring, refined rituals, and quiet confidence.
              </p>
              <button
                type="button"
                onClick={scrollToBooking}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#7E1025] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#FAF7F8]"
              >
                Book Appointment
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            <div className="relative h-[280px] w-full touch-pan-y sm:h-[360px] lg:col-span-6 lg:h-[380px]">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/25 border-t-[#A31934]" />
                  </div>
                }
              >
                <HaloChairScene />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
