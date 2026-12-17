import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMotionPreferences';

gsap.registerPlugin(ScrollTrigger);

const CraftScissorsScene = lazy(() => import('../three/CraftScissorsScene'));

export default function CraftSection() {
  const sectionRef = useRef(null);
  const scrollProgressRef = useRef(0.3);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.from('.craft-reveal', {
          y: 30,
          opacity: 0,
          duration: 0.82,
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
      id="craft"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#7E1025]/10 bg-[#FAF7F8] py-16 sm:py-24 lg:py-28"
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7E1025]/6 blur-[140px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Narrative */}
          <div className="min-w-0 lg:col-span-5">
            <p className="craft-reveal text-xs font-bold uppercase tracking-[0.34em] text-[#7E1025]">
              The Craft
            </p>
            <h2 className="craft-reveal font-heading mt-3 text-4xl font-bold uppercase leading-[1.04] tracking-[-0.01em] text-[#1A1013] sm:text-6xl">
              THE <span className="text-gold-gradient">CRAFT</span>
            </h2>
            <p className="craft-reveal mt-6 text-base leading-relaxed text-[#5B4B50] sm:text-lg">
              Every detail matters. Our expert barbers combine precision, creativity and experience to create your signature look.
            </p>

            <div className="craft-reveal glass-panel mt-8 space-y-4 rounded-2xl border-l-4 border-l-[#7E1025] p-5">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-[#7E1025]">
                  Hand-Honed Japanese Cobalt Steel
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5B4B50]">
                  Balanced convex-edge shears slice cleanly without split ends, preserving natural movement and clean silhouettes.
                </p>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-[#7E1025]">
                  Scroll-Driven 3D Precision
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5B4B50]">
                  Scroll down or move your cursor to inspect the articulated blades and sculptural tension pivot.
                </p>
              </div>
            </div>

            <div className="craft-reveal mt-9">
              <button
                type="button"
                onClick={scrollToBooking}
                className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em]"
              >
                Reserve Your Session
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Large 3D Barber Scissors Visual */}
          <div className="min-w-0 lg:col-span-7">
            <div className="craft-reveal relative h-[300px] w-full touch-pan-y overflow-hidden rounded-3xl border border-[#7E1025]/15 bg-gradient-to-br from-[#23060E] via-[#3B0B18] to-[#160409] shadow-[0_24px_60px_-24px_rgba(126,16,37,0.35)] sm:h-[420px] lg:h-[500px]">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/25 border-t-[#A31934]" />
                  </div>
                }
              >
                <CraftScissorsScene scrollRef={scrollProgressRef} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
