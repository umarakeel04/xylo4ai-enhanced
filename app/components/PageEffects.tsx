'use client';

import { useEffect, useState } from 'react';

/**
 * Page-wide polish that needs a little JavaScript:
 *  - scroll-reveal for [data-reveal] blocks (only those that start below the fold are hidden first, so nothing flashes)
 *  - a soft cursor spotlight on [data-spotlight] cards
 *  - a floating back-to-top button
 * All of it is skipped for people who prefer reduced motion, and everything stays visible without JavaScript.
 */
export default function PageEffects() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cleanups: Array<() => void> = [];

    if (!reduce) {
      const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { (e.target as HTMLElement).classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
      items.forEach((el, i) => {
        if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave visible
        el.style.setProperty('--rv-delay', `${(Number(el.dataset.revealDelay) || (i % 4) * 70)}ms`);
        el.classList.add('rv');
        io.observe(el);
      });
      cleanups.push(() => io.disconnect());

      const onMove = (e: PointerEvent) => {
        const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-spotlight]');
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      cleanups.push(() => window.removeEventListener('pointermove', onMove));
    }

    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 1.2);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', onScroll));
    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <a className="to-top" href="#top" data-visible={showTop ? 'true' : 'false'} aria-label="Back to top" tabIndex={showTop ? 0 : -1}>
      <span className="to-top-arrow" aria-hidden="true" />
    </a>
  );
}
