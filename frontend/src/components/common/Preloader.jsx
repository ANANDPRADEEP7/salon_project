import { useEffect, useState } from 'react';
import { BRAND } from '../../config/brand';
import BrandCrest from './BrandCrest';

export default function Preloader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 600);
    const hideTimer = setTimeout(() => setVisible(false), 1050);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center text-center">
        <div className="absolute -inset-10 rounded-full bg-[#7E1025]/10 blur-2xl" />
        <BrandCrest className="relative h-16 w-20 animate-pulse" />
        <p className="relative mt-4 font-display text-2xl font-bold tracking-[0.38em] text-[#1A1013]">
          {BRAND.name}
        </p>
        <div className="relative mt-1.5 flex items-center gap-3">
          <span className="h-[1.5px] w-7 bg-[#7E1025]" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#1A1013]/85">
            {BRAND.subName}
          </span>
          <span className="h-[1.5px] w-7 bg-[#7E1025]" />
        </div>
        <p className="relative mt-1 text-[9px] font-medium uppercase tracking-[0.28em] text-[#7E1025]">
          {BRAND.tagline}
        </p>
        <div className="relative mt-5 h-[2px] w-44 overflow-hidden rounded-full bg-[#7E1025]/15">
          <div className="h-full w-full origin-left animate-[pulse_1s_ease-in-out_infinite] bg-gradient-to-r from-[#5C0A1A] via-[#A31934] to-[#7E1025]" />
        </div>
      </div>
    </div>
  );
}
