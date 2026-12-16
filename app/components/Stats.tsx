'use client';

import { useEffect, useRef, useState } from 'react';

type Stat = { value: number; label: string; suffix?: string };

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value); // server and no-JS render the real number

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    setShown(0);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now(), dur = 1100;
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / dur);
        setShown(Math.round(value * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: .6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);

  return <span ref={ref}>{shown}{suffix}</span>;
}

export default function Stats({ items }: { items: Stat[] }) {
  return (
    <dl className="stats">
      {items.map(({ value, label, suffix }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd><CountUp value={value} suffix={suffix} /></dd>
        </div>
      ))}
    </dl>
  );
}
