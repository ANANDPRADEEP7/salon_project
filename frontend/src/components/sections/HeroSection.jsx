import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef } from 'react';
import { BRAND } from '../../config/brand';
import { usePrefersReducedMotion } from '../../hooks/useMotionPreferences';

gsap.registerPlugin(ScrollTrigger);

const HeroBarberChairCanvas = lazy(() => import('../three/HeroBarberChairCanvas'));

export default function HeroSection() {
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.hero-fade', {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.15,
        clearProps: 'transform,opacity',
      });

      if (bgRef.current && window.innerWidth >= 1024) {
        gsap.to(bgRef.current, {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[calc(100vh-1rem)] items-center overflow-hidden bg-white pt-24 pb-12 sm:pt-28 lg:pt-28 lg:pb-16"
    >
      {/* White-Marble, Burgundy & Gold Salon Background Image */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-cover bg-[68%_center] bg-no-repeat md:bg-[62%_center] lg:bg-center"
        style={{
          backgroundImage: "url('/images/hero-barbershop.jpg')",
        }}
      />

      {/* Responsive Light Scrim for Left Typography Readability While Preserving Right-Side Salon Interior */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-b from-white/92 via-white/75 to-white/25 lg:bg-gradient-to-r lg:from-white/95 lg:via-white/72 lg:to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[7] h-24 bg-gradient-to-t from-white via-white/60 to-transparent"
      />

      {/* Responsive 12-Column Hero Grid */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Brand Pill, Fluid Headline, CTAs & Stats */}
          <div className="min-w-0 lg:col-span-6">
            <div className="hero-fade inline-flex max-w-full items-center gap-2 rounded-full border border-[#7E1025]/25 bg-white/95 px-4 py-1.5 shadow-sm backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#7E1025]" />
              <span className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-[#7E1025] sm:text-[11px] sm:tracking-[0.26em]">
                {BRAND.heroEyebrow}
              </span>
            </div>

            <h1 className="hero-fade font-heading mt-5 text-[clamp(2.15rem,7.2vw,4.55rem)] font-bold uppercase leading-[1.02] tracking-[-0.01em] text-[#1A1013] break-words sm:mt-6">
              {BRAND.heroTitleLine1}
              <span className="mt-1 block text-gold-gradient">{BRAND.heroTitleLine2}</span>
            </h1>

            <p className="hero-fade mt-4 max-w-lg text-sm leading-relaxed text-[#3B262D] sm:mt-6 sm:text-base lg:text-lg">
              {BRAND.heroDescription}
            </p>

            <div className="hero-fade mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={() => scrollTo('booking')}
                className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] sm:w-auto sm:px-7 sm:tracking-[0.18em]"
              >
                Book Appointment
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTo('services')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#7E1025]/35 bg-white/95 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#7E1025] shadow-sm backdrop-blur-md transition-all hover:border-[#7E1025] hover:bg-[#7E1025] hover:text-white sm:w-auto sm:px-7 sm:tracking-[0.18em]"
              >
                Explore Services
              </button>
            </div>

            {/* Heritage & Client Rating Statistics */}
            <div className="hero-fade mt-8 flex flex-wrap items-center gap-5 border-t border-[#7E1025]/20 pt-5 sm:mt-10 sm:gap-8 sm:pt-6">
              <div>
                <p className="font-display text-xl font-extrabold text-[#7E1025] sm:text-2xl">14+</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5B4B50] sm:text-[11px]">
                  Years Heritage
                </p>
              </div>
              <div className="h-7 w-px bg-[#7E1025]/20 sm:h-8" />
              <div>
                <p className="font-display text-xl font-extrabold text-[#1A1013] sm:text-2xl">4.98</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5B4B50] sm:text-[11px]">
                  Client Rating
                </p>
              </div>
              <div className="hidden h-8 w-px bg-[#7E1025]/20 lg:block" />
              <p className="hidden text-xs font-semibold uppercase tracking-[0.22em] text-[#7E1025] lg:block">
                3D Rotating Chair · Drag to Inspect
              </p>
            </div>
          </div>

          {/* Right Column (or Bottom Stacked on Mobile/Tablet): Real 3D Rotating Chair */}
          <div className="min-w-0 lg:col-span-6">
            <div className="relative h-[300px] w-full touch-pan-y sm:h-[400px] lg:h-[550px] xl:h-[600px]">
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#7E1025]/20 border-t-[#7E1025]" />
                  </div>
                }
              >
                <HeroBarberChairCanvas />
              </Suspense>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Cue */}
      <button
        type="button"
        onClick={() => scrollTo('signature')}
        className="hero-fade absolute bottom-7 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-[#7E1025]/25 bg-white/95 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#7E1025] shadow-md transition-colors hover:bg-[#7E1025] hover:text-white lg:flex"
      >
        <span>Scroll to Explore</span>
        <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
      </button>
    </section>
  );
}
