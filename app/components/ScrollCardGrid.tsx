'use client';

import { Children, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import styles from './IllustratedCards.module.css';

const REVEAL_THRESHOLD = .12;

export default function ScrollCardGrid({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!grid.current || !('IntersectionObserver' in window)) return;

    // Observe the stationary slots so a card's slide can't change its own visibility.
    const observer = new IntersectionObserver((entries) => {
      let stagger = 0;
      for (const entry of entries) {
        const slot = entry.target as HTMLElement;
        if (entry.intersectionRatio >= REVEAL_THRESHOLD) {
          slot.style.setProperty('--reveal-delay', `${Math.min(stagger, 2) * 65}ms`);
          slot.removeAttribute('data-card-offscreen');
          stagger += 1;
        } else {
          slot.setAttribute('data-card-offscreen', '');
        }
      }
    }, { rootMargin: '-76px 0px -36px 0px', threshold: REVEAL_THRESHOLD });

    for (const slot of grid.current.children) observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={grid} className={`${styles.grid} ${className}`.trimEnd()}>
      {Children.map(children, (card) => <div className={styles.motionSlot}>{card}</div>)}
    </div>
  );
}
