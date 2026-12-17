import { Award, Droplets, ShieldCheck, Sparkles } from 'lucide-react';
import { useRef } from 'react';
import { BRAND } from '../../config/brand';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const HIGHLIGHTS = [
  {
    icon: Award,
    title: 'Master Craftsmanship',
    text: 'Every barber brings years of tailored scissor architecture and straight-razor mastery.',
  },
  {
    icon: Droplets,
    title: 'Apothecary Botanicals',
    text: 'Cold-pressed cedarwood oils, Japanese charcoal cleansers, and matte styling clays crafted without sulfates.',
  },
  {
    icon: ShieldCheck,
    title: 'Unhurried Club Atmosphere',
    text: 'Private halo-lit chairs, acoustic calm, warm towel rituals, and attentive hospitality.',
  },
];

export default function AboutSection() {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef, '.reveal-up');

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#7E1025]/10 bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Architectural Sanctuary Photo */}
          <div className="reveal-up relative min-w-0 lg:col-span-6">
            <div className="absolute -inset-4 rounded-3xl bg-[#7E1025]/8 blur-3xl" />
            <div className="relative overflow-hidden rounded-3xl border border-[#7E1025]/20 bg-white shadow-[0_24px_60px_-24px_rgba(126,16,37,0.22)]">
              <img
                src="/images/gallery/gallery-1.jpg"
                alt={`${BRAND.name} luxury barbershop interior`}
                loading="lazy"
                className="aspect-[4/5] max-h-[560px] w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#23060E]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 rounded-2xl border border-white/20 bg-white/95 p-4 shadow-lg backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6 sm:p-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#7E1025]">
                    {BRAND.name} {BRAND.subName}
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[#1A1013] sm:text-lg">
                    Designed for Discerning Gentlemen
                  </p>
                </div>
                <Sparkles className="h-6 w-6 shrink-0 text-[#7E1025]" />
              </div>
            </div>
          </div>

          {/* Right Brand Story */}
          <div className="min-w-0 lg:col-span-6">
            <p className="reveal-up text-xs font-bold uppercase tracking-[0.34em] text-[#7E1025]">
              Our Philosophy
            </p>
            <h2 className="reveal-up font-heading mt-3 text-3xl font-bold uppercase leading-[1.08] tracking-[-0.01em] text-[#1A1013] sm:text-5xl">
              MORE THAN A HAIRCUT.{' '}
              <span className="text-gold-gradient">IT&apos;S AN EXPERIENCE.</span>
            </h2>
            <p className="reveal-up mt-5 text-sm leading-relaxed text-[#5B4B50] sm:mt-6 sm:text-base">
              Founded as an antidote to rushed walk-in shops, {BRAND.name} blends bespoke tailoring sensibility with timeless grooming rituals. Every appointment begins with a consultation tailored to hair density, facial structure, and personal style.
            </p>

            <div className="mt-8 space-y-4 sm:mt-9 sm:space-y-5">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="reveal-up flex items-start gap-4 rounded-2xl border border-[#7E1025]/15 bg-[#FAF7F8] p-5 transition-all duration-300 hover:border-[#7E1025]/45 hover:bg-white hover:shadow-md"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#7E1025]/25 bg-[#7E1025]/10 text-[#7E1025]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-[#1A1013]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#5B4B50]">{item.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
