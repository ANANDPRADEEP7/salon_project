import { Scissors } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMotionPreferences';

/**
 * Smoothly transforms the cursor (desktop) or displays a matching circular
 * scroll indicator (mobile/touch) with consistent compact sizing while scrolling.
 */
export default function ScrollCursorIndicator() {
  const reducedMotion = usePrefersReducedMotion();
  const indicatorRef = useRef(null);
  const [isScrolling, setIsScrolling] = useState(false);

  const posRef = useRef({
    targetX: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 0,
    targetY: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 0,
    currentX: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 0,
    currentY: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 0,
    hasPointer: false,
  });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;

    let rafId = null;
    let scrollTimeout = null;
    let activeScrolling = false;

    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? true;

    const setScrollState = (next) => {
      if (activeScrolling === next) return;
      activeScrolling = next;
      setIsScrolling(next);
      if (isFinePointer) {
        document.documentElement.classList.toggle('is-scrolling-cursor', next);
      }
    };

    const tick = () => {
      const p = posRef.current;
      p.currentX += (p.targetX - p.currentX) * 0.28;
      p.currentY += (p.targetY - p.currentY) * 0.28;

      if (indicatorRef.current) {
        indicatorRef.current.style.transform = `translate3d(${p.currentX}px, ${p.currentY}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const onPointerMove = (e) => {
      posRef.current.targetX = e.clientX;
      posRef.current.targetY = e.clientY;
      if (!posRef.current.hasPointer) {
        posRef.current.currentX = e.clientX;
        posRef.current.currentY = e.clientY;
        posRef.current.hasPointer = true;
      }
    };

    const onTouchMove = (e) => {
      const touch = e.touches?.[0];
      if (!touch) return;
      posRef.current.targetX = touch.clientX;
      posRef.current.targetY = touch.clientY;
      if (!posRef.current.hasPointer) {
        posRef.current.currentX = touch.clientX;
        posRef.current.currentY = touch.clientY;
        posRef.current.hasPointer = true;
      }
    };

    const onScroll = () => {
      if (!posRef.current.hasPointer) {
        posRef.current.targetX = window.innerWidth - 28;
        posRef.current.targetY = window.innerHeight - 36;
        posRef.current.currentX = posRef.current.targetX;
        posRef.current.currentY = posRef.current.targetY;
      }

      setScrollState(true);
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        setScrollState(false);
      }, 280);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onTouchMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(scrollTimeout);
      document.documentElement.classList.remove('is-scrolling-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      ref={indicatorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70]"
      style={{ willChange: 'transform' }}
    >
      <div
        className={`flex items-center justify-center transition-[opacity,transform] duration-200 ease-out ${
          isScrolling ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}
      >
        <Scissors
          className="h-6 w-6 -rotate-45 text-[#7E1025] drop-shadow-[0_0_4px_rgba(255,255,255,0.95)]"
          strokeWidth={2.2}
        />
      </div>
    </div>
  );
}
