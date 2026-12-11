'use client';

import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

// All coordinates are in a small virtual 3D world, not screen pixels.
type Vec3 = [number, number, number];
type ScreenPoint = { x: number; y: number; z: number; scale: number };
const TAU = Math.PI * 2;
const agents = [
  { name: 'Analytics', symbol: '▥', color: '#c8f47a', description: 'Turn business data into conversational insights.' },
  { name: 'Social media', symbol: '✳', color: '#82e8cc', description: 'Simplify content creation and scheduling.' },
  { name: 'Website chat', symbol: '◎', color: '#9fc7ff', description: 'Help website visitors find answers.' },
  { name: 'E-commerce', symbol: '◇', color: '#e2c4ff', description: 'Guide shoppers and answer product questions.' },
];

function rotate([x, y, z]: Vec3, pitch: number, yaw: number): Vec3 {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const rx = x * cy + z * sy;
  const rz = -x * sy + z * cy;
  return [rx, y * cp - rz * sp, y * sp + rz * cp];
}

function sphere(lat: number, lon: number, radius: number): Vec3 {
  return [radius * Math.cos(lat) * Math.cos(lon), radius * Math.sin(lat), radius * Math.cos(lat) * Math.sin(lon)];
}

function orbit(index: number, angle: number): Vec3 {
  const radius = 1.38 + index * .12;
  return rotate([Math.cos(angle) * radius, 0, Math.sin(angle) * radius], .55 + index * .65, index * .9);
}

// Generate the neural mesh once, rather than allocating it on every frame.
const mesh: Vec3[] = Array.from({ length: 82 }, (_, i) => {
  const y = 1 - 2 * (i + .5) / 82;
  const a = i * Math.PI * (3 - Math.sqrt(5));
  const r = Math.sqrt(1 - y * y);
  return [r * Math.cos(a), y, r * Math.sin(a)];
});
const edges: [number, number][] = [];
for (let i = 0; i < mesh.length; i++) {
  for (let j = i + 1; j < mesh.length; j++) {
    const a = mesh[i], b = mesh[j];
    if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .49) edges.push([i, j]);
  }
}
const grid: Vec3[][] = [
  ...[-.95, -.47, 0, .47, .95].map(lat => Array.from({length: 65}, (_, i) => sphere(lat, i / 64 * TAU, 1.02))),
  ...Array.from({length: 8}, (_, n) => Array.from({length: 65}, (_, i) => sphere(i / 64 * TAU, n * Math.PI / 8, 1.02))),
];
const rings = agents.map((_, n) => Array.from({length: 97}, (_, i) => orbit(n, i / 96 * TAU)));

export default function AINetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scene = useRef({ pitch: -.19, yaw: .28, time: 0 });
  const drag = useRef<{ id: number; x: number; y: number; startX: number; startY: number; moved: boolean } | null>(null);
  const hitTargets = useRef<{ index: number; x: number; y: number; radius: number }[]>([]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [available, setAvailable] = useState(true);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) { setAvailable(false); return; }
    const context = ctx;
    let width = 0, height = 0, frame = 0, last = 0;
    let visible = true;
    const color = agents[active].color;
    const motion = !paused && !reduced && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function draw() {
      if (!width || !height) return;
      const {pitch, yaw, time} = scene.current;
      const size = Math.min(width, height) * .252;
      const cx = width / 2, cy = height / 2;
      context.clearRect(0, 0, width, height);
      function project(point: Vec3): ScreenPoint {
        const [x, y, z] = rotate(point, pitch, yaw);
        const scale = 4.5 / (4.5 - z);
        return { x: cx + x * size * scale, y: cy + y * size * scale, z, scale };
      }
      function line(a: ScreenPoint, b: ScreenPoint, stroke: string, alpha: number, weight = 1) {
        context.globalAlpha = alpha;
        context.strokeStyle = stroke;
        context.lineWidth = weight;
        context.beginPath(); context.moveTo(a.x, a.y); context.lineTo(b.x, b.y); context.stroke();
      }
      function dot(p: ScreenPoint, radius: number, fill: string, alpha: number) {
        context.globalAlpha = alpha;
        context.fillStyle = fill;
        context.beginPath(); context.arc(p.x, p.y, radius, 0, TAU); context.fill();
      }
      const projectedRings = rings.map(path => path.map(project));
      function drawRings(front: boolean) {
        projectedRings.forEach((path, n) => {
          for (let i = 1; i < path.length; i++) {
            const a = path[i - 1], b = path[i];
            if (((a.z + b.z) / 2 >= 0) !== front) continue;
            line(a, b, agents[n].color, n === active ? (front ? .68 : .22) : (front ? .23 : .10), n === active ? 1.45 : .8);
          }
        });
      }
      drawRings(false);
      const glow = context.createRadialGradient(cx, cy, 0, cx, cy, size * 1.47);
      glow.addColorStop(0, `${color}30`); glow.addColorStop(.62, `${color}0d`); glow.addColorStop(1, `${color}00`);
      context.globalAlpha = 1; context.fillStyle = glow;
      context.fillRect(cx - size * 1.5, cy - size * 1.5, size * 3, size * 3);
      grid.forEach(path => {
        const points = path.map(project);
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1], b = points[i];
          line(a, b, color, (a.z + b.z) / 2 > 0 ? .17 : .055, .65);
        }
      });
      const points = mesh.map(project);
      edges.forEach(([i,j]) => {
        const a = points[i], b = points[j];
        line(a, b, color, (a.z + b.z) / 2 > 0 ? .40 : .10, .85);
      });
      [...points].sort((a,b) => a.z - b.z).forEach(p => {
        dot(p, Math.max(1, 1.75 * p.scale), color, p.z > 0 ? .88 : .28);
      });
      // A luminous central chip anchors the four agent orbits.
      const core = project([0,0,0]);
      context.globalAlpha = 1;
      context.save();
      context.shadowBlur = 20; context.shadowColor = color;
      dot(core, size * .23, color, .97);
      context.restore();
      context.globalAlpha = 1; context.fillStyle = '#10211c';
      context.font = `800 ${Math.max(12, size * .17)}px Arial, sans-serif`;
      context.textAlign = 'center'; context.textBaseline = 'middle';
      context.fillText('AI', core.x, core.y + 1);
      drawRings(true);
      hitTargets.current = [];
      agents.map((_, n) => ({ n, p: project(orbit(n, n * 1.68 + time * (.65 + n * .09))) }))
        .sort((a,b) => a.p.z - b.p.z).forEach(({n,p}) => {
          const isActive = n === active;
          const agent = agents[n];
          const r = (isActive ? 13 : 10) * p.scale;
          hitTargets.current.push({ index: n, x: p.x, y: p.y, radius: Math.max(18, r + 5) });
          context.save();
          if (isActive) { context.shadowBlur = 18; context.shadowColor = agent.color; }
          dot(p, r, '#142928', .98);
          context.globalAlpha = isActive ? 1 : .65;
          context.strokeStyle = agent.color; context.lineWidth = isActive ? 1.8 : 1;
          context.beginPath(); context.arc(p.x,p.y,r,0,TAU); context.stroke();
          context.restore();
          context.globalAlpha = isActive ? 1 : .8; context.fillStyle = agent.color;
          context.font = `700 ${Math.max(11, r * 1.12)}px Arial, sans-serif`;
          context.textAlign = 'center'; context.textBaseline = 'middle';
          context.fillText(agent.symbol, p.x, p.y + .4);
        });
      context.globalAlpha = 1;
    }
    redraw.current = draw;
    function resize() {
      if (!canvas) return;
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width; height = bounds.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    }
    function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; }
    function tick(now: number) {
      frame = 0;
      if (!visible || document.hidden || !motion) { last = 0; return; }
      const dt = last ? Math.min((now - last) / 1000, .05) : 0;
      last = now;
      if (!drag.current) scene.current.yaw += dt * .22;
      scene.current.time += dt;
      draw();
      frame = requestAnimationFrame(tick);
    }
    function start() { if (motion && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick); }
    function visibility() { if (document.hidden) stop(); else start(); }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    });
    intersection.observe(stage);
    document.addEventListener('visibilitychange', visibility);
    resize(); start();
    return () => {
      stop(); resizeObserver.disconnect(); intersection.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      redraw.current = () => {};
    };
  }, [active, paused, reduced]);

  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
    setDragging(true);
  }
  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const previous = drag.current;
    if (!previous || previous.id !== event.pointerId) return;
    scene.current.yaw += (event.clientX - previous.x) * .012;
    scene.current.pitch = Math.max(-1.4, Math.min(1.4, scene.current.pitch + (event.clientY - previous.y) * .012));
    drag.current = { ...previous, x: event.clientX, y: event.clientY, moved: previous.moved || Math.hypot(event.clientX - previous.startX, event.clientY - previous.startY) > 6 };
    redraw.current();
  }
  function pointerEnd(event: PointerEvent<HTMLCanvasElement>) {
    const previous = drag.current;
    if (!previous || previous.id !== event.pointerId) return;
    if (event.type === "pointerup" && !previous.moved && Math.hypot(event.clientX - previous.startX, event.clientY - previous.startY) <= 6) {
      const bounds = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - bounds.left, y = event.clientY - bounds.top;
      const hit = [...hitTargets.current].reverse().find(p => Math.hypot(p.x - x, p.y - y) <= p.radius);
      if (hit) setActive(hit.index);
    }
    drag.current = null;
    setDragging(false);
  }
  function keyboardRotate(event: KeyboardEvent<HTMLCanvasElement>) {
    switch (event.key) {
      case 'ArrowLeft': scene.current.yaw -= .22; break;
      case 'ArrowRight': scene.current.yaw += .22; break;
      case 'ArrowUp': scene.current.pitch = Math.max(-1.4, scene.current.pitch - .18); break;
      case 'ArrowDown': scene.current.pitch = Math.min(1.4, scene.current.pitch + .18); break;
      default: return;
    }
    event.preventDefault(); redraw.current();
  }
  function reset() {
    scene.current = { pitch: -.19, yaw: .28, time: 0 };
    redraw.current();
  }

  return (
    <section className="visual ai-visual" aria-label="Interactive AI solution network">
      <div className="visual-top"><span><span className="network-live-dot" aria-hidden="true" /> AI SOLUTION STACK</span><span className="network-badge">3D / EXPLORE</span></div>
      <div className="network-stage" ref={stageRef}>
        <div className="network-crosshair" aria-hidden="true" />
        {available ? <canvas ref={canvasRef} className={`network-canvas${dragging ? ' is-dragging' : ''}`} width={440} height={330}
          tabIndex={0} aria-label="Rotating 3D AI network. Use arrow keys to rotate." aria-describedby="network-instructions"
          onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
          onLostPointerCapture={pointerEnd} onKeyDown={keyboardRotate}>An AI core connected to four business agents.</canvas>
          : <div className="network-fallback" aria-hidden="true">AI</div>}
        <span className="network-coordinate" aria-hidden="true">01 / CONNECTED INTELLIGENCE</span>
      </div>
      <div className="network-toolbar">
        <span id="network-instructions">Drag to rotate · tap an agent · arrow keys supported</span>
        <div className="network-controls">
          <button type="button" onClick={reset} disabled={!available} aria-label="Reset 3D view">Reset</button>
          <button type="button" onClick={() => setPaused(p => !p)} disabled={reduced || !available} aria-label={reduced ? 'Animation disabled by reduced motion preference' : paused ? 'Play animation' : 'Pause animation'}>{reduced ? 'Motion off' : paused ? '▶ Play' : 'Ⅱ Pause'}</button>
        </div>
      </div>
      <div className="agent-switcher" aria-label="Choose an AI solution">
        {agents.map((agent, i) => <button type="button" key={agent.name} className={i === active ? 'agent-choice selected' : 'agent-choice'} aria-pressed={i === active} onClick={() => setActive(i)}><span aria-hidden="true" style={{color:agent.color}}>{agent.symbol}</span>{agent.name}</button>)}
      </div>
      <div className="agent-detail" aria-live="polite"><span className="agent-detail-dot" style={{background:agents[active].color}} aria-hidden="true" /><p><strong>{agents[active].name}</strong> — {agents[active].description}</p></div>
    </section>
  );
}
