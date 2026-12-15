'use client';

import { Children, useEffect, useRef } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import styles from './IllustratedCards.module.css';

const REVEAL_THRESHOLD = .12;
const TILT_MEDIA = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const clampRatio = (value: number) => Math.max(0, Math.min(1, value));

export default function ScrollCardGrid({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const canTilt = useRef(false);
  const pointer = useRef<{ slot: HTMLDivElement; x: number; y: number } | null>(null);
  const frame = useRef(0);

  function resetTilt() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    pointer.current?.slot.removeAttribute('data-card-tilt');
    pointer.current = null;
  }

  useEffect(() => {
    const media = window.matchMedia(TILT_MEDIA);
    function sync() {
      canTilt.current = media.matches;
      if (!media.matches) resetTilt();
    }

    sync();
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      resetTilt();
    };
  }, []);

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

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (!canTilt.current || event.pointerType !== 'mouse' || event.buttons !== 0) return;
    const slot = event.currentTarget;
    if (pointer.current?.slot !== slot) resetTilt();
    pointer.current = { slot, x: event.clientX, y: event.clientY };

    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const position = pointer.current;
      if (!position || position.slot.hasAttribute('data-card-offscreen')) return;

      // Measure the stationary slot, so tilting the card never moves the input axes.
      const bounds = position.slot.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = clampRatio((position.x - bounds.left) / bounds.width);
      const y = clampRatio((position.y - bounds.top) / bounds.height);
      position.slot.style.setProperty('--tilt-x', `${(y - .5) * 14}deg`);
      position.slot.style.setProperty('--tilt-y', `${(.5 - x) * 18}deg`);
      position.slot.style.setProperty('--light-x', `${x * 100}%`);
      position.slot.style.setProperty('--light-y', `${y * 100}%`);
      position.slot.setAttribute('data-card-tilt', '');
    });
  }

  return (
    <div ref={grid} className={`${styles.grid} ${className}`.trimEnd()}>
      {Children.map(children, (card) => (
        <div className={styles.motionSlot} onPointerMove={tilt} onPointerLeave={resetTilt} onPointerCancel={resetTilt}>
          {card}
        </div>
      ))}
    </div>
  );
}
