import { ShieldCheck } from 'lucide-react';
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

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return undefined;

    const updateHeaderHeight = () => {
      document.documentElement.style.setProperty('--site-header-height', `${header.getBoundingClientRect().height}px`);
    };

    updateHeaderHeight();
    const observer = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updateHeaderHeight)
      : null;
    observer?.observe(header);
    window.addEventListener('resize', updateHeaderHeight);
    window.addEventListener('orientationchange', updateHeaderHeight);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateHeaderHeight);
      window.removeEventListener('orientationchange', updateHeaderHeight);
      document.documentElement.style.removeProperty('--site-header-height');
    };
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

      {/* Note: avoid backdrop-filter on header when drawer is open so iOS Safari renders child blur */}
      <header
        ref={headerRef}
        className={`glass-header fixed inset-x-0 top-0 z-50 border-b py-3 transition-all duration-300 ${
          mobileOpen || scrolled
            ? 'border-[#7E1025]/15 shadow-[0_10px_35px_-16px_rgba(126,16,37,0.22)]'
            : 'border-[#7E1025]/10 sm:py-4'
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

          {/* Right Actions with Liquid Glass */}
          <div className="hidden items-center gap-3 lg:flex">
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
            className="hamburger-glass btn-glass inline-flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-full lg:hidden"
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

      {/* Sibling Liquid Glass Mobile/Tablet Drawer (outside <header> so iOS Safari backdrop-filter works reliably) */}
      <div
        ref={drawerRef}
        className={`glass-drawer fixed inset-x-0 top-[68px] z-40 overflow-hidden transition-all duration-300 ease-out sm:top-[72px] lg:hidden ${
          mobileOpen
            ? 'max-h-[calc(100dvh-var(--site-header-height,68px))] border-b border-[#7E1025]/15 opacity-100 shadow-[0_24px_50px_-16px_rgba(126,16,37,0.28)]'
            : 'pointer-events-none max-h-0 opacity-0'
        }`}
      >
        <div className="max-h-[calc(100dvh-var(--site-header-height,68px))] overflow-y-auto px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item, idx) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToSection(item.id, item.path)}
                    style={{ transitionDelay: mobileOpen ? `${idx * 35}ms` : '0ms' }}
                    className={`flex min-h-[46px] items-center justify-between border-b border-[#7E1025]/10 py-3 text-left text-sm font-semibold uppercase tracking-[0.2em] transition-all duration-300 active:scale-[0.99] ${
                      mobileOpen ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
                    } ${isActive ? 'text-[#7E1025]' : 'text-[#1A1013] hover:text-[#7E1025]'}`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="h-2 w-2 rounded-full bg-[#7E1025]" />}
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
