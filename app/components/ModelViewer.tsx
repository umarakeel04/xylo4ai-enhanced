'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import Image from 'next/image';
import type { ModelSteps } from '../visual-workflows';
import type { createWorkflowRenderer, ModelView } from './models/renderer';
import styles from './ModelViewer.module.css';

type ModelProps = {
  id: string;
  name: string;
  color: string;
  steps: ModelSteps;
  selected: number;
  onSelect?: (index: number) => void;
  compact?: boolean;
};

type Drag = { id: number; x: number; y: number; startX: number; startY: number; moved: boolean };
const initialView = { pitch: -.10, yaw: -.13 };

export default function ModelViewer(props: ModelProps) {
  // A fresh canvas is needed after an earlier WebGL context has been disposed.
  return <Viewer key={props.id} {...props} />;
}

function Viewer({ id, name, color, steps, selected, onSelect, compact }: ModelProps) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<ModelView>({ ...initialView });
  const draw = useRef<(() => void) | null>(null);
  const hit = useRef<NonNullable<ReturnType<typeof createWorkflowRenderer>>['hit'] | null>(null);
  const drag = useRef<Drag | null>(null);
  const activeStep = useRef(selected);
  const instructions = useId();
  const [nearby, setNearby] = useState(false);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const area = stage.current;
    if (!area) return;
    if (!('IntersectionObserver' in window)) {
      setNearby(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        setReady(false);
        setDragging(false);
        drag.current = null;
      }
      setNearby(entry.isIntersecting);
    }, { rootMargin: '160px' });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    activeStep.current = selected;
    draw.current?.();
  }, [selected]);

  useEffect(() => {
    const target = canvas.current;
    if (!target || unavailable) return;

    let stopped = false;
    let dispose: (() => void) | undefined;

    function fallback() {
      if (stopped) return;
      setReady(false);
      setUnavailable(true);
    }

    import('./models/renderer').then(({ createWorkflowRenderer }) => {
      if (stopped) return;
      const renderer = createWorkflowRenderer(target, steps, color);
      if (!renderer) {
        fallback();
        return;
      }

      let frame = 0;
      let painted = false;
      function render() {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          renderer?.draw(view.current, activeStep.current);
          if (!painted) {
            painted = true;
            setReady(true);
          }
        });
      }

      function resize() {
        if (!target || !target.clientWidth || !target.clientHeight) return;
        renderer?.resize(target.clientWidth, target.clientHeight);
        render();
      }

      const observer = new ResizeObserver(resize);
      dispose = () => {
        observer.disconnect();
        target.removeEventListener('webglcontextlost', fallback);
        cancelAnimationFrame(frame);
        draw.current = null;
        hit.current = null;
        renderer.dispose();
      };

      observer.observe(target);
      target.addEventListener('webglcontextlost', fallback);
      draw.current = render;
      hit.current = renderer.hit;
      resize();
    }).catch(fallback);

    return () => {
      stopped = true;
      dispose?.();
    };
  }, [color, nearby, steps, unavailable]);

  function rotate(yaw: number, pitch = 0) {
    view.current.yaw += yaw;
    view.current.pitch = Math.max(-1, Math.min(.9, view.current.pitch + pitch));
    draw.current?.();
  }

  function reset() {
    view.current = { ...initialView };
    draw.current?.();
  }

  function keyboardRotate(event: KeyboardEvent<HTMLCanvasElement>) {
    switch (event.key) {
      case 'ArrowLeft': rotate(-.24); break;
      case 'ArrowRight': rotate(.24); break;
      case 'ArrowUp': rotate(0, -.17); break;
      case 'ArrowDown': rotate(0, .17); break;
      case 'Home': reset(); break;
      default: return;
    }
    event.preventDefault();
  }

  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!ready || !event.isPrimary || event.button !== 0) return;
    const { pointerId: id, clientX: x, clientY: y } = event;
    drag.current = { id, x, y, startX: x, startY: y, moved: false };
    event.currentTarget.setPointerCapture(id);
  }

  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    const { clientX: x, clientY: y } = event;
    if (!gesture.moved) {
      if (Math.hypot(x - gesture.startX, y - gesture.startY) < 5) return;
      gesture.moved = true;
      setDragging(true);
    }
    rotate((x - gesture.x) * .011, (y - gesture.y) * .009);
    gesture.x = x;
    gesture.y = y;
  }

  function pointerEnd(event: PointerEvent<HTMLCanvasElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);

    if (event.type === 'pointerup' && !gesture.moved && onSelect) {
      const rect = event.currentTarget.getBoundingClientRect();
      const step = hit.current?.(event.clientX - rect.left, event.clientY - rect.top);
      if (step !== undefined) onSelect(step);
    }
  }

  return (
    <div
      className={styles.viewer}
      data-compact={compact || undefined}
      data-model={id}
      style={{ '--model-color': color } as CSSProperties}
    >
      <div
        className={styles.stage}
        ref={stage}
        data-state={unavailable ? 'fallback' : ready ? 'ready' : 'poster'}
      >
        <Image className={styles.poster} src={`/models/${id}.webp`} width={720} height={307} alt="" unoptimized />
        {nearby && !unavailable && (
          <canvas
            className={styles.canvas}
            data-dragging={dragging || undefined}
            ref={canvas}
            tabIndex={ready ? 0 : -1}
            aria-label={`${name} 3D model`}
            aria-describedby={instructions}
            aria-hidden={!ready}
            onKeyDown={keyboardRotate}
            onPointerDown={pointerDown}
            onPointerMove={pointerMove}
            onPointerUp={pointerEnd}
            onPointerCancel={pointerEnd}
            onLostPointerCapture={pointerEnd}
          />
        )}
      </div>
      <div className={styles.toolbar}>
        <p id={instructions}>
          {unavailable ? 'Still view · 3D rotation unavailable' : 'Drag or use arrow keys to rotate.'}
          {ready && onSelect && ' Select an object to see its step.'}
        </p>
        {ready && (
          <div className={styles.controls} role="group" aria-label={`Rotate ${name}`}>
            <button type="button" aria-label="Rotate left" onClick={() => rotate(-.34)}>←</button>
            <button type="button" aria-label="Rotate right" onClick={() => rotate(.34)}>→</button>
            <button type="button" onClick={reset}>Reset</button>
          </div>
        )}
      </div>
    </div>
  );
}
