import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Scissors, Shield, Sparkles } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMotionPreferences';

gsap.registerPlugin(ScrollTrigger);

const SignatureToolsScene = lazy(() => import('../three/SignatureToolsScene'));

const PILLARS = [
  {
    icon: Scissors,
    title: 'HAIRCUT',
    subtitle: 'Architectural scissor & taper work calibrated to bone structure.',
  },
  {
    icon: Shield,
    title: 'BEARD SCULPTING',
    subtitle: 'Symmetrical contouring with hot lather and straight-razor precision.',
  },
  {
    icon: Sparkles,
    title: 'PREMIUM STYLING',
    subtitle: 'Botanical infusions, steam facials, and matte editorial finishes.',
  },
];

export default function SignatureToolsSection() {
  const sectionRef = useRef(null);
  const scrollProgressRef = useRef(0.35);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.from('.sig-reveal', {
          y: 28,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToBooking = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="signature"
      ref={sectionRef}
      className="relative overflow-hidden bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="pointer-events-none absolute right-0 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-[#7E1025]/7 blur-[130px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy & 3 Pillars */}
          <div className="min-w-0 lg:col-span-6">
            <p className="sig-reveal text-xs font-bold uppercase tracking-[0.32em] text-[#7E1025]">
              Signature Experience
            </p>
            <h2 className="sig-reveal font-heading mt-3 text-3xl font-bold uppercase leading-[1.06] tracking-[-0.01em] text-[#1A1013] sm:text-5xl">
              SIGNATURE <span className="text-gold-gradient">EXPERIENCE</span>
            </h2>
            <p className="sig-reveal mt-5 max-w-xl text-sm leading-relaxed text-[#5B4B50] sm:text-base">
              Every detail of your ritual is executed with custom-weighted cordless clippers, hand-honed Damascus razors, and apothecary botanicals.
            </p>

            {/* Three Pillars */}
            <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-3">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="sig-reveal group rounded-2xl border border-[#7E1025]/15 bg-[#FAF7F8] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#7E1025]/45 hover:bg-white hover:shadow-[0_18px_40px_-20px_rgba(126,16,37,0.22)]"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#7E1025]/25 bg-[#7E1025]/10 text-[#7E1025]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-xs font-extrabold uppercase tracking-[0.18em] text-[#1A1013]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5B4B50]">{pillar.subtitle}</p>
                  </div>
                );
              })}
            </div>

            <div className="sig-reveal mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={scrollToBooking}
                className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-[0.18em]"
              >
                Book Appointment
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right 3D Floating Clipper & Scissors Stage */}
          <div className="min-w-0 lg:col-span-6">
            <div className="sig-reveal relative h-[300px] w-full touch-pan-y overflow-hidden rounded-3xl border border-[#7E1025]/15 bg-gradient-to-br from-[#23060E] via-[#3A0A17] to-[#170409] shadow-[0_24px_60px_-24px_rgba(126,16,37,0.35)] sm:h-[380px] lg:h-[460px]">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center">
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/25 border-t-[#A31934]" />
                  </div>
                }
              >
                <SignatureToolsScene scrollRef={scrollProgressRef} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
