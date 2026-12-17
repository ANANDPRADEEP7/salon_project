import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function GallerySection({ images = [], loading }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const sectionRef = useRef(null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(images.map((img) => img.category).filter(Boolean)));
    return ['All', ...cats];
  }, [images]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return images;
    return images.filter((img) => img.category === selectedCategory);
  }, [images, selectedCategory]);

  useScrollReveal(sectionRef, '.gal-reveal', !loading && filtered.length > 0);

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % filtered.length);
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filtered.length]);

  const activeImage = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#7E1025]/10 bg-[#FAF7F8] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="gal-reveal">
            <p className="text-xs font-bold uppercase tracking-[0.34em] text-[#7E1025]">
              Visual Portfolio
            </p>
            <h2 className="font-heading mt-3 text-3xl font-bold uppercase tracking-[-0.01em] text-[#1A1013] sm:text-5xl">
              THE <span className="text-gold-gradient">GALLERY</span>
            </h2>
          </div>

          {categories.length > 1 && (
            <div className="gal-reveal flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#7E1025] text-white shadow-md shadow-[#7E1025]/25'
                      : 'border border-[#7E1025]/20 bg-white text-[#5B4B50] hover:border-[#7E1025] hover:text-[#7E1025]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-3xl bg-white" />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="gal-reveal group relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-[#7E1025]/15 bg-white text-left shadow-[0_14px_38px_-22px_rgba(126,16,37,0.18)] transition-all duration-500 hover:-translate-y-1 hover:border-[#7E1025]/50 focus:outline-none"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-top luxury-photo-grade group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#24060D]/90 via-[#24060D]/25 to-transparent opacity-85 transition-opacity group-hover:opacity-95" />

                <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-white/95 text-[#7E1025] opacity-0 shadow-md backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-6">
                  <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#FFD7DF]">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold uppercase tracking-wide text-white">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-white/80">{item.caption}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18050A]/92 p-4 backdrop-blur-xl"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#7E1025]/35 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#7E1025]/25 bg-white/95 text-[#7E1025] shadow-md transition-colors hover:bg-[#7E1025] hover:text-white"
              aria-label="Close image preview"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[72vh] items-center justify-center bg-[#18050A]">
              <img
                src={activeImage.image_url}
                alt={activeImage.title}
                className="max-h-[72vh] w-full object-contain"
              />

              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-white/90 p-2.5 text-[#7E1025] shadow-md hover:bg-[#7E1025] hover:text-white"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((prev) => (prev + 1) % filtered.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-white/90 p-2.5 text-[#7E1025] shadow-md hover:bg-[#7E1025] hover:text-white"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col justify-between gap-2 border-t border-[#7E1025]/10 bg-white p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#7E1025]">
                  {activeImage.category}
                </p>
                <h3 className="font-heading mt-1 text-xl font-bold text-[#1A1013]">
                  {activeImage.title}
                </h3>
                {activeImage.caption && (
                  <p className="mt-1 text-sm text-[#5B4B50]">{activeImage.caption}</p>
                )}
              </div>
              <span className="text-xs font-semibold tracking-widest text-[#7A686E]">
                {lightboxIndex + 1} / {filtered.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
