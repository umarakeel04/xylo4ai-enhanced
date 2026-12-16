'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { SceneId } from './three/scenes';
import type { Handle } from './three/runtime';
import styles from './Scene3D.module.css';

type Props = {
  scene: SceneId;
  accent: string;
  /** Rendered underneath until WebGL is ready (and kept if WebGL is unavailable). */
  fallback?: ReactNode;
  className?: string;
  /** Pushes the object into its "working" animation, e.g. while an agent is replying. */
  busy?: boolean;
};

/**
 * A lazily-loaded WebGL viewport. Three.js is only downloaded once a viewport is
 * near the screen, objects are created when they scroll into view and disposed when
 * they leave, so the page never holds more than a handful of GL contexts at once.
 * Hover/focus on the nearest [data-scene-host] drives the object; drag rotates it.
 */
export default function Scene3D({ scene, accent, fallback, className = '', busy = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<Handle | null>(null);
  const [ready, setReady] = useState(false);
  const busyRef = useRef(busy);

  useEffect(() => {
    busyRef.current = busy;
    handle.current?.setBusy(busy);
  }, [busy]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled = false;
    let loading = false;

    async function create() {
      if (handle.current || loading || !el) return;
      loading = true;
      try {
        const runtime = await import('./three/runtime');
        if (cancelled || handle.current || !runtime.webglAvailable()) return;
        handle.current = runtime.mount(el, {
          scene, accent, animate: !media.matches,
          host: (el.closest('[data-scene-host]') as HTMLElement | null) ?? el,
          onReady: () => setReady(true),
        });
        handle.current.setBusy(busyRef.current);
      } catch {
        // WebGL failed (old GPU, blocked context): the fallback illustration stays visible.
      } finally { loading = false; }
    }
    function destroy() { handle.current?.dispose(); handle.current = null; setReady(false); }

    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) void create(); else destroy(); }, { rootMargin: '240px 0px' });
    io.observe(el);
    const onMotion = () => handle.current?.setAnimate(!media.matches);
    media.addEventListener('change', onMotion);
    return () => { cancelled = true; io.disconnect(); media.removeEventListener('change', onMotion); destroy(); };
  }, [scene, accent]);

  return (
    <div className={`${styles.root} ${className}`.trim()} data-ready={ready ? 'true' : 'false'}>
      <div className={styles.fallback}>{fallback}</div>
      <div className={styles.stage} ref={box} />
    </div>
  );
}
