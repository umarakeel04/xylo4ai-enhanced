'use client';

import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { solutions } from '../solutions';
import { createCanvasNetwork } from './network/canvas-network';
import type { NetworkRenderer, NetworkView } from './network/types';

type ViewMode = 'network' | 'core';
type ViewStatus = 'loading' | 'ready' | 'unavailable';
type Drag = { id: number; x: number; y: number; startX: number; startY: number; moved: boolean };
type ViewControls = { draw: () => void; update: () => void; hitTest: NetworkRenderer['hitTest'] };

const INITIAL_VIEW: NetworkView = { pitch: -.19, yaw: .28, time: 0 };
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const limitPitch = (pitch: number) => Math.max(-1.4, Math.min(1.4, pitch));

export default function AINetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scene = useRef({ ...INITIAL_VIEW });
  const drag = useRef<Drag | null>(null);
  const settings = useRef({ active: 0, motion: false });
  const controls = useRef<ViewControls | null>(null);
  const [view, setView] = useState<ViewMode>('network');
  const [status, setStatus] = useState<ViewStatus>('loading');
  const [coreUnavailable, setCoreUnavailable] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION);
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    settings.current = { active, motion: !paused && !reduced && !window.matchMedia(REDUCED_MOTION).matches };
    controls.current?.update();
  }, [active, paused, reduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;

    function unavailable() {
      if (cancelled) return;
      if (view === 'core') {
        drag.current = null;
        setDragging(false);
        setCoreUnavailable(true);
        setStatus('loading');
        setView('network');
      } else {
        setStatus('unavailable');
      }
    }

    function attach(candidate: NetworkRenderer | null) {
      if (!candidate || !canvas || !stage) {
        unavailable();
        return;
      }

      const renderer = candidate;
      const target = canvas;
      let frame = 0;
      let last = 0;
      let visible = false;

      function draw() {
        renderer.draw(scene.current, settings.current.active);
      }

      function resize() {
        const { clientWidth, clientHeight } = target;
        renderer.resize(clientWidth, clientHeight, Math.min(window.devicePixelRatio || 1, 2));
        draw();
      }

      const canAnimate = () => visible && settings.current.motion && !document.hidden;

      function stop() {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }

      function tick(now: number) {
        frame = 0;
        if (!canAnimate()) {
          last = 0;
          return;
        }

        const elapsed = last ? Math.min((now - last) / 1000, .05) : 0;
        last = now;
        if (!drag.current) scene.current.yaw += elapsed * .22;
        scene.current.time += elapsed;
        draw();
        frame = requestAnimationFrame(tick);
      }

      function update() {
        draw();
        if (canAnimate()) {
          if (!frame) frame = requestAnimationFrame(tick);
        } else {
          stop();
        }
      }

      function contextLost(event: Event) {
        event.preventDefault();
        stop();
        unavailable();
      }

      controls.current = { draw, update, hitTest: renderer.hitTest };
      const resizeObserver = new ResizeObserver(resize);
      const intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      });

      dispose = () => {
        stop();
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        document.removeEventListener('visibilitychange', update);
        canvas.removeEventListener('webglcontextlost', contextLost);
        controls.current = null;
        renderer.dispose?.();
      };

      resizeObserver.observe(canvas);
      intersectionObserver.observe(stage);
      document.addEventListener('visibilitychange', update);
      if (view === 'core') canvas.addEventListener('webglcontextlost', contextLost);
      resize();
      setStatus('ready');
    }

    if (view === 'network') {
      attach(createCanvasNetwork(canvas));
    } else {
      // Three.js only downloads when the processor view is selected.
      void import('./network/core-network').then(({ createCoreNetwork }) => {
        if (!cancelled) attach(createCoreNetwork(canvas));
      }).catch(unavailable);
    }

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [view]);

  function selectView(next: ViewMode) {
    if (next === view) return;
    drag.current = null;
    setDragging(false);
    setCoreUnavailable(false);
    setStatus('loading');
    setView(next);
  }

  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (status !== 'ready' || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
    setDragging(true);
  }

  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const previous = drag.current;
    if (!previous || previous.id !== event.pointerId) return;
    scene.current.yaw += (event.clientX - previous.x) * .012;
    scene.current.pitch = limitPitch(scene.current.pitch + (event.clientY - previous.y) * .012);
    drag.current = {
      ...previous,
      x: event.clientX,
      y: event.clientY,
      moved: previous.moved || Math.hypot(event.clientX - previous.startX, event.clientY - previous.startY) > 6,
    };
    controls.current?.draw();
  }

  function pointerEnd(event: PointerEvent<HTMLCanvasElement>) {
    const previous = drag.current;
    if (!previous || previous.id !== event.pointerId) return;
    if (event.type === 'pointerup' && !previous.moved && Math.hypot(event.clientX - previous.startX, event.clientY - previous.startY) <= 6) {
      const bounds = event.currentTarget.getBoundingClientRect();
      const hit = controls.current?.hitTest(event.clientX - bounds.left, event.clientY - bounds.top);
      if (hit !== undefined) setActive(hit);
    }
    drag.current = null;
    setDragging(false);
  }

  function keyboardRotate(event: KeyboardEvent<HTMLCanvasElement>) {
    switch (event.key) {
      case 'ArrowLeft': scene.current.yaw -= .22; break;
      case 'ArrowRight': scene.current.yaw += .22; break;
      case 'ArrowUp': scene.current.pitch = limitPitch(scene.current.pitch - .18); break;
      case 'ArrowDown': scene.current.pitch = limitPitch(scene.current.pitch + .18); break;
      default: return;
    }
    event.preventDefault();
    controls.current?.draw();
  }

  function reset() {
    scene.current = { ...INITIAL_VIEW };
    controls.current?.draw();
  }

  return (
    <section className="visual ai-visual" aria-label="Interactive AI solution network">
      <div className="visual-top">
        <span><span className="network-live-dot" aria-hidden="true" /> AI SOLUTION NETWORK</span>
        <div className="network-controls network-modes" role="group" aria-label="3D view">
          <button type="button" aria-pressed={view === 'network'} onClick={() => selectView('network')}>Network</button>
          <button type="button" aria-pressed={view === 'core'} onClick={() => selectView('core')}>3D core</button>
        </div>
      </div>
      <div className="network-stage" ref={stageRef}>
        <div className="network-crosshair" aria-hidden="true" />
        {status !== 'unavailable' ? (
          <canvas key={view} ref={canvasRef} className={`network-canvas${dragging ? ' is-dragging' : ''}`} width={440} height={330}
            tabIndex={status === 'ready' ? 0 : -1}
            aria-label={view === 'core' ? 'Rotating 3D AI processor' : 'Rotating 3D AI network'}
            aria-describedby="network-instructions"
            onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
            onLostPointerCapture={pointerEnd} onKeyDown={keyboardRotate}>
            An AI core connected to four business agents.
          </canvas>
        ) : <div className="network-fallback" aria-hidden="true">AI</div>}
        {view === 'core' && status === 'loading' && (
          <div className="network-stage-status" role="status">Loading 3D core…</div>
        )}
      </div>
      {coreUnavailable && <p className="network-error" role="status">The 3D core couldn’t load on this device.</p>}
      <div className="network-toolbar">
        <span id="network-instructions">Drag or use arrow keys to rotate. Select an agent.</span>
        <div className="network-controls">
          <button type="button" onClick={reset} disabled={status !== 'ready'} aria-label="Reset 3D view">Reset</button>
          <button type="button" onClick={() => setPaused(p => !p)} disabled={reduced || status !== 'ready'} aria-label={reduced ? 'Animation disabled by reduced motion preference' : paused ? 'Play animation' : 'Pause animation'}>{reduced ? 'Motion off' : paused ? '▶ Play' : 'Ⅱ Pause'}</button>
        </div>
      </div>
      <div className="agent-switcher" aria-label="Choose an AI solution">
        {solutions.map((agent, i) => (
          <button type="button" key={agent.id} className={i === active ? 'agent-choice selected' : 'agent-choice'} aria-pressed={i === active} onClick={() => setActive(i)}>
            <span aria-hidden="true" style={{ color: agent.color }}>{agent.symbol}</span>{agent.shortName}
          </button>
        ))}
      </div>
      <div className="agent-detail" aria-live="polite">
        <span className="agent-detail-dot" style={{ background: solutions[active].color }} aria-hidden="true" />
        <p><strong>{solutions[active].shortName}</strong> — {solutions[active].networkDescription}</p>
      </div>
    </section>
  );
}
