import { ArrowUpRight, Clock, Sparkles } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function ServicesSection({ services = [], loading, error, onRetry, onBookService }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const sectionRef = useRef(null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(services.map((s) => s.category).filter(Boolean)));
    return ['All', ...cats];
  }, [services]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'All') return services;
    return services.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  const groupedServices = useMemo(() => {
    const groups = new Map();
    filteredServices.forEach((svc) => {
      const cat = svc.category || 'Grooming';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(svc);
    });
    return Array.from(groups.entries());
  }, [filteredServices]);

  useScrollReveal(sectionRef, '.svc-reveal', !loading && !error && filteredServices.length > 0);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#7E1025]/10 bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="svc-reveal">
            <p className="text-xs font-bold uppercase tracking-[0.34em] text-[#7E1025]">
              Tailored Grooming Menu
            </p>
            <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-tight text-[#1A1013] sm:text-5xl">
              SIGNATURE <span className="text-gold-gradient">SERVICES</span>
            </h2>
          </div>

          {/* Category Filter */}
          {categories.length > 1 && (
            <div className="svc-reveal flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#7E1025] text-white shadow-md shadow-[#7E1025]/25'
                      : 'border border-[#7E1025]/20 bg-[#FAF7F8] text-[#5B4B50] hover:border-[#7E1025] hover:text-[#7E1025]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[430px] animate-pulse rounded-3xl border border-[#7E1025]/10 bg-[#FAF7F8]"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mt-12 rounded-3xl border border-[#7E1025]/25 bg-[#FDF5F7] p-8 text-center">
            <p className="text-sm text-[#7E1025]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 rounded-full border border-[#7E1025]/40 px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#7E1025] hover:bg-[#7E1025] hover:text-white"
            >
              Retry Loading Services
            </button>
          </div>
        )}

        {/* Grouped Services Grid */}
        {!loading && !error && (
          <div className="mt-12 space-y-14">
            {groupedServices.map(([categoryName, categoryServices]) => (
              <div key={categoryName} className="space-y-6">
                <div className="svc-reveal flex items-center gap-4">
                  <h3 className="font-display text-lg font-extrabold uppercase tracking-[0.26em] text-[#7E1025] sm:text-xl">
                    {categoryName}
                  </h3>
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-[#7E1025]/40 via-[#7E1025]/15 to-transparent" />
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A686E]">
                    {categoryServices.length} {categoryServices.length === 1 ? 'Service' : 'Services'}
                  </span>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryServices.map((service) => (
                    <article
                      key={service.id}
                      className="svc-reveal group flex flex-col overflow-hidden rounded-3xl border border-[#7E1025]/15 bg-white shadow-[0_14px_38px_-22px_rgba(126,16,37,0.18)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#7E1025]/45 hover:shadow-[0_24px_60px_-20px_rgba(126,16,37,0.28)]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EFF1]">
                        <img
                          src={service.image_url}
                          alt={service.name}
                          loading="lazy"
                          className="h-full w-full object-cover object-center luxury-photo-grade group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#24070F]/75 via-transparent to-transparent" />

                        <div className="absolute left-4 top-4 flex items-center gap-2">
                          <span className="rounded-full border border-white/30 bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#7E1025] shadow-sm backdrop-blur-md">
                            {service.category || 'Grooming'}
                          </span>
                          {service.is_featured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#7E1025] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white shadow-sm">
                              <Sparkles className="h-3 w-3" />
                              Signature
                            </span>
                          )}
                        </div>

                        <div className="absolute bottom-4 right-4 rounded-2xl border border-[#7E1025]/25 bg-white/95 px-3.5 py-1.5 shadow-md backdrop-blur-md">
                          <span className="font-display text-lg font-extrabold text-[#7E1025]">
                            ₹{Number(service.price).toFixed(0)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center justify-between gap-3">
                          <h4 className="font-display text-lg font-bold uppercase tracking-wide text-[#1A1013] sm:text-xl">
                            {service.name}
                          </h4>
                        </div>

                        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#7E1025]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{service.duration_minutes} Minutes</span>
                        </div>

                        <p className="mt-3 flex-1 text-sm leading-relaxed text-[#5B4B50]">
                          {service.description}
                        </p>

                        <div className="mt-6 border-t border-[#7E1025]/10 pt-4">
                          <button
                            type="button"
                            onClick={() => onBookService(service.id)}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#7E1025]/35 bg-[#FAF7F8] py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#7E1025] transition-all hover:bg-[#7E1025] hover:text-white"
                          >
                            Book Now
                            <ArrowUpRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
