import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect } from 'react';
import { usePrefersReducedMotion } from './useMotionPreferences';

gsap.registerPlugin(ScrollTrigger);

/**
 * Smoothly reveals matching child elements inside a section as it enters the viewport.
 */
export function useScrollReveal(sectionRef, selector = '.reveal-up', enabled = true) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!enabled || reducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      const targets = sectionRef.current.querySelectorAll(selector);
      if (!targets.length) return;

      gsap.from(targets, {
        y: 26,
        scale: 0.985,
        opacity: 0,
        duration: 0.82,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [sectionRef, selector, enabled, reducedMotion]);
}
