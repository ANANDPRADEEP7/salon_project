import { Menu, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import BrandCrest from '../common/BrandCrest';

const NAV_LINKS = [
  { label: 'Home', id: 'hero', path: '/' },
  { label: 'Services', id: 'services', path: '/services' },
  { label: 'Craft', id: 'craft', path: '/craft' },
  { label: 'Gallery', id: 'gallery', path: '/gallery' },
  { label: 'About', id: 'about', path: '/about' },
  { label: 'Contact', id: 'contact', path: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('hero');
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);

      const offset = window.scrollY + 180;
      for (let i = NAV_LINKS.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(NAV_LINKS[i].id);
        if (el && el.offsetTop <= offset) {
          setActiveId(NAV_LINKS[i].id);
          break;
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigateToSection = (sectionId, path) => {
    setMobileOpen(false);
    setActiveId(sectionId);
    navigate(path, { replace: false });
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-[#7E1025]/15 bg-white/95 py-3 shadow-[0_8px_30px_-15px_rgba(126,16,37,0.18)] backdrop-blur-xl'
          : 'border-b border-[#7E1025]/10 bg-white/90 py-3.5 backdrop-blur-lg sm:py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* MARAAS MEN SALON Brand Logo Lockup */}
        <button
          type="button"
          onClick={() => navigateToSection('hero', '/')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <BrandCrest className="h-9 w-11 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-12" />
          <div>
            <span className="block font-display text-sm font-extrabold tracking-[0.28em] text-[#1A1013] sm:text-base">
              {BRAND.name}
            </span>
            <span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.26em] text-[#5B4B50]">
              <span className="inline-block h-[1.5px] w-2.5 bg-[#7E1025]" />
              {BRAND.subName}
              <span className="inline-block h-[1.5px] w-2.5 bg-[#7E1025]" />
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToSection(item.id, item.path)}
                className={`group relative py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors xl:text-xs xl:tracking-[0.18em] ${
                  isActive ? 'text-[#7E1025]' : 'text-[#3B262D] hover:text-[#7E1025]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#5C0A1A] via-[#7E1025] to-[#A31934] transition-all duration-300 ${
                    isActive ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3B262D] transition-colors hover:border-[#7E1025] hover:text-[#7E1025]"
            title="Admin Portal"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#7E1025]" />
            Admin
          </Link>
          <button
            type="button"
            onClick={() => navigateToSection('booking', '/booking')}
            className="btn-gold rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em]"
          >
            Book Appointment
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#7E1025]/25 bg-[#FAF7F8] text-[#7E1025] transition-all duration-200 hover:bg-[#7E1025] hover:text-white active:scale-95 lg:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Smooth Animated Mobile Drawer */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-out lg:hidden ${
          mobileOpen
            ? 'max-h-[calc(100vh-4.25rem)] border-t border-[#7E1025]/15 bg-white/98 opacity-100 backdrop-blur-2xl'
            : 'pointer-events-none max-h-0 opacity-0'
        }`}
      >
        <div className="max-h-[calc(100vh-4.25rem)] overflow-y-auto px-6 pb-8 pt-4">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToSection(item.id, item.path)}
                  className={`flex min-h-[44px] items-center justify-between border-b border-[#7E1025]/10 py-3 text-left text-sm font-semibold uppercase tracking-[0.2em] transition-colors ${
                    isActive ? 'text-[#7E1025]' : 'text-[#1A1013] hover:text-[#7E1025]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#7E1025]" />}
                </button>
              );
            })}
          </nav>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => navigateToSection('booking', '/booking')}
              className="btn-gold min-h-[46px] w-full rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.18em]"
            >
              Book Appointment
            </button>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#7E1025]/25 bg-[#FAF7F8] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#7E1025]"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Dashboard
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
