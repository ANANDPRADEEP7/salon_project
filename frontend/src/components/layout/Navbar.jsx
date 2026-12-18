import { CalendarCheck, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
  const headerRef = useRef(null);
  const drawerRef = useRef(null);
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

  // Lock background scroll & close on Escape or outside click while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };

    const onPointerDown = (e) => {
      const clickedHeader = headerRef.current?.contains(e.target);
      const clickedDrawer = drawerRef.current?.contains(e.target);
      if (!clickedHeader && !clickedDrawer) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileOpen]);

  const navigateToSection = (sectionId, path) => {
    setMobileOpen(false);
    setActiveId(sectionId);
    navigate(path, { replace: false });
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <>
      {/* Backdrop overlay for outside-click closing on mobile/tablet */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-30 bg-[#1A050B]/25 transition-opacity duration-300 lg:hidden ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Floating iOS Liquid Glass Capsule Navigation Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-4">
        <header
          ref={headerRef}
          className={`glass-header pointer-events-auto mx-auto max-w-7xl rounded-full transition-all duration-300 ${
            scrolled || mobileOpen ? 'py-2.5' : 'py-2.5 sm:py-3'
          }`}
        >
          <div className="flex items-center justify-between px-3.5 sm:px-6">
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

            {/* Desktop Nav Links inside subtle glass pills */}
            <nav className="hidden items-center gap-1.5 lg:flex xl:gap-2" aria-label="Primary navigation">
              {NAV_LINKS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToSection(item.id, item.path)}
                    className={`relative rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-all duration-300 xl:px-4 xl:text-xs xl:tracking-[0.16em] ${
                      isActive
                        ? 'glass-surface text-[#7E1025] shadow-sm'
                        : 'text-[#3B262D] hover:bg-white/60 hover:text-[#7E1025]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Actions with Liquid Glass */}
            <div className="hidden items-center gap-2.5 lg:flex">
              <Link
                to="/my-bookings"
                className="btn-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]"
                title="My Bookings"
              >
                <CalendarCheck className="h-3.5 w-3.5 text-[#7E1025]" />
                My Bookings
              </Link>
              <Link
                to="/admin"
                className="btn-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]"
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

            {/* Animated 3-Line Liquid Glass Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="btn-glass inline-flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-full lg:hidden"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              <span
                className={`block h-[2px] w-5 rounded-full bg-[#7E1025] transition-all duration-300 ease-out ${
                  mobileOpen ? 'translate-y-[7px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-[2px] w-5 rounded-full bg-[#7E1025] transition-all duration-200 ease-out ${
                  mobileOpen ? 'scale-x-0 opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`block h-[2px] w-5 rounded-full bg-[#7E1025] transition-all duration-300 ease-out ${
                  mobileOpen ? '-translate-y-[7px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </header>
      </div>

      {/* Floating iOS Liquid Glass Sheet Drawer (sibling to <header> for iOS Safari backdrop-filter) */}
      <div
        ref={drawerRef}
        className={`glass-drawer fixed inset-x-3 top-[78px] z-40 overflow-hidden rounded-3xl transition-all duration-300 ease-out sm:inset-x-6 sm:top-[84px] lg:hidden ${
          mobileOpen
            ? 'max-h-[calc(100dvh-5.5rem)] opacity-100'
            : 'pointer-events-none max-h-0 border-transparent opacity-0 shadow-none'
        }`}
      >
        <div className="max-h-[calc(100dvh-6rem)] overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
            {NAV_LINKS.map((item, idx) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToSection(item.id, item.path)}
                  style={{ transitionDelay: mobileOpen ? `${idx * 35}ms` : '0ms' }}
                  className={`flex min-h-[46px] items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-semibold uppercase tracking-[0.18em] transition-all duration-300 active:scale-[0.98] ${
                    mobileOpen ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
                  } ${
                    isActive
                      ? 'glass-surface text-[#7E1025]'
                      : 'text-[#1A1013] hover:bg-white/60 hover:text-[#7E1025]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="h-2 w-2 rounded-full bg-[#7E1025]" />}
                </button>
              );
            })}
          </nav>
          <div className="mt-5 flex flex-col gap-3 border-t border-[#7E1025]/10 pt-5">
            <button
              type="button"
              onClick={() => navigateToSection('booking', '/booking')}
              className="btn-gold min-h-[46px] w-full rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.18em]"
            >
              Book Appointment
            </button>
            <Link
              to="/my-bookings"
              onClick={() => setMobileOpen(false)}
              className="btn-glass flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold uppercase tracking-[0.18em]"
            >
              <CalendarCheck className="h-4 w-4 text-[#7E1025]" />
              My Bookings
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="btn-glass flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold uppercase tracking-[0.18em]"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Dashboard
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
