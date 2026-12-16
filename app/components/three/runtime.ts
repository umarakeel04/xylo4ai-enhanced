import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { scenes, type SceneId } from './scenes';
import type { SceneApi, SceneState } from './kit';

export type MountOptions = {
  scene: SceneId;
  accent: string;
  /** Element whose hover/focus should drive the object (defaults to the container). */
  host: HTMLElement;
  /** Animate continuously. When false the scene renders a still frame and only redraws on interaction. */
  animate: boolean;
  onReady?: () => void;
};
export type Handle = { setBusy(v: boolean): void; setAnimate(v: boolean): void; dispose(): void };

type Instance = { tick(now: number): boolean };
const instances = new Set<Instance>();
let raf = 0;
function loop(now: number) {
  raf = 0;
  let again = false;
  instances.forEach(i => { if (i.tick(now)) again = true; });
  if (again) raf = requestAnimationFrame(loop);
}
const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

let glowTexture: THREE.CanvasTexture | null = null;
function softGlow() {
  if (glowTexture) return glowTexture;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.45, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  glowTexture = new THREE.CanvasTexture(c);
  return glowTexture;
}

let supported: boolean | null = null;
/** Probes WebGL once and releases the probe context straight away. */
export function webglAvailable() {
  if (supported !== null) return supported;
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    supported = !!gl;
    (gl?.getExtension('WEBGL_lose_context') as { loseContext(): void } | null)?.loseContext();
  } catch { supported = false; }
  return supported;
}

// Browsers keep ~16 GL contexts alive. Stay well under that; extra viewports keep their illustration.
const MAX_CONTEXTS = 12;
let live = 0;

export function mount(container: HTMLElement, opts: MountOptions): Handle {
  if (live >= MAX_CONTEXTS) throw new Error('3D budget reached');
  live++;
  const accent = new THREE.Color(opts.accent);
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { live--; throw e; }
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block' });
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = .55;

  scene.add(new THREE.HemisphereLight(0xffffff, accent.clone().multiplyScalar(.25), .7));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.PointLight(accent, 14, 14); rim.position.set(-4, 2.5, -3); scene.add(rim);
  const fill = new THREE.PointLight(0xffffff, 6, 16); fill.position.set(-3, 1.5, 5); scene.add(fill);

  const api: SceneApi = scenes[opts.scene](accent);
  const rig = new THREE.Group();          // receives pointer / drag rotation
  const model = new THREE.Group();        // centred copy of the scene
  model.add(api.root); rig.add(model); scene.add(rig);

  // centre + measure
  const box = new THREE.Box3().setFromObject(api.root);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  api.root.position.sub(centre);

  // soft floor glow and floating sparkles
  if (api.floor !== false) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softGlow(), color: accent, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
    gl.rotation.x = -Math.PI / 2; gl.position.y = -size.y / 2 - .02; gl.scale.set(Math.max(size.x, size.z) * 1.7, Math.max(size.x, size.z) * 1.7, 1);
    model.add(gl);
  }
  const N = 26, sp = new Float32Array(N * 3), seeds: number[] = [];
  for (let i = 0; i < N; i++) seeds.push(Math.random() * 100);
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparkles = new THREE.Points(spGeo, new THREE.PointsMaterial({ color: accent.clone().lerp(new THREE.Color('#ffffff'), .4), size: .06, sizeAttenuation: true, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, map: softGlow() }));
  sparkles.frustumCulled = false; model.add(sparkles);
  const spread = Math.max(size.x, size.y, size.z) * .75;

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  let w = 0, h = 0;
  function fit() {
    if (!w || !h) return;
    const aspect = w / h, th = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const horiz = Math.hypot(size.x, size.z * .8) * .92, vert = size.y * 1.1 + Math.min(size.x, size.z) * .3;
    const dist = Math.max(vert / 2 / th, horiz / 2 / (th * aspect)) * 1.08 + size.z * .3;
    const el = .2;
    camera.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist);
    camera.lookAt(0, 0, 0);
    camera.aspect = aspect; camera.updateProjectionMatrix();
  }
  function resize() {
    const r = container.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h, false);
    fit(); dirty = true; wake();
  }

  // ---- interaction ----
  const s: SceneState = { t: 0, dt: 0, hover: 0, pulse: 0, busy: 0, px: 0, py: 0 };
  let hoverT = 0, busyT = 0, animate = opts.animate, dirty = true, visible = true, last = 0, disposed = false, ready = false;
  let tx = 0, ty = 0;                                  // pointer target
  let dragYaw = 0, dragPitch = 0, vel = 0, dragging = false, moved = 0, lastX = 0, lastY = 0, pid = -1;
  const persist = !!api.persist;

  const host = opts.host;
  const over = (e: PointerEvent) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') { hoverT = 1; dirty = true; wake(); } };
  const leave = () => { hoverT = 0; tx = ty = 0; dirty = true; wake(); };
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const r = host.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1; ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    dirty = true; wake();
  };
  const focusIn = () => { hoverT = 1; dirty = true; wake(); };
  const focusOut = () => { hoverT = 0; dirty = true; wake(); };
  const down = (e: PointerEvent) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; pid = e.pointerId; vel = 0;
    container.setPointerCapture?.(e.pointerId);
    container.style.cursor = 'grabbing';
  };
  const drag = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== pid) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    dragYaw += dx * .012; vel = dx * .012;
    dragPitch = THREE.MathUtils.clamp(dragPitch + dy * .006, -.5, .5);
    dirty = true; wake();
  };
  const up = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== pid) return;
    dragging = false; container.style.cursor = '';
    if (moved < 6 && e.type === 'pointerup') { s.pulse = 1; }
    dirty = true; wake();
  };
  // a drag must not count as a click on the card/summary underneath
  const swallow = (e: Event) => { if (moved >= 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } };
  host.addEventListener('pointerenter', over); host.addEventListener('pointerleave', leave); host.addEventListener('pointermove', move);
  host.addEventListener('focusin', focusIn); host.addEventListener('focusout', focusOut);
  container.addEventListener('pointerdown', down); container.addEventListener('pointermove', drag);
  container.addEventListener('pointerup', up); container.addEventListener('pointercancel', up);
  container.addEventListener('click', swallow, true);

  const inst: Instance = {
    tick(now) {
      if (disposed || !visible || document.hidden) { last = 0; return false; }
      const dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now;
      const active = animate || dirty || dragging || Math.abs(vel) > .0005 || s.pulse > .002 || Math.abs(s.hover - hoverT) > .002 || Math.abs(s.busy - busyT) > .002;
      if (!active) { last = 0; return false; }
      const k = 1 - Math.exp(-dt * 7);
      if (animate) s.t += dt; else if (s.t === 0) s.t = 1.6; // still frame for reduced motion
      s.dt = dt;
      s.hover += (hoverT - s.hover) * k; s.busy += (busyT - s.busy) * k;
      s.pulse *= Math.exp(-dt * 2.6);
      s.px += (tx - s.px) * k; s.py += (ty - s.py) * k;
      if (!dragging) {
        dragYaw += vel; vel *= Math.exp(-dt * 4);
        if (!persist) { const turns = Math.round(dragYaw / (Math.PI * 2)) * Math.PI * 2; dragYaw += (turns - dragYaw) * (1 - Math.exp(-dt * .9)); }
        dragPitch *= Math.exp(-dt * 1.2);
      }
      api.update(s);
      const sway = api.spin ? s.t * api.spin : Math.sin(s.t * .55) * (api.sway ?? .38);
      rig.rotation.y = (api.yaw ?? 0) + sway + dragYaw + s.px * .38;
      rig.rotation.x = dragPitch + s.py * .16;
      const sc = 1 + s.hover * .05 + s.pulse * .04;
      rig.scale.setScalar(sc);
      for (let i = 0; i < N; i++) {
        const a = seeds[i], u = s.t * .12 + a;
        sp[i * 3] = Math.sin(a * 12.9 + u * 1.3) * spread * (.7 + (i % 5) * .1);
        sp[i * 3 + 1] = ((a * 7.7 + s.t * .08 * (1 + (i % 3))) % 1) * size.y * 1.15 - size.y * .55;
        sp[i * 3 + 2] = Math.cos(a * 7.3 + u) * spread * .7;
      }
      spGeo.attributes.position.needsUpdate = true;
      rim.intensity = 14 + s.hover * 10 + s.pulse * 14;
      renderer.render(scene, camera);
      dirty = false;
      if (!ready) { ready = true; opts.onReady?.(); }
      return true;
    },
  };
  instances.add(inst);

  const ro = new ResizeObserver(resize); ro.observe(container);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { dirty = true; wake(); } });
  io.observe(container);
  const vis = () => { if (!document.hidden) { dirty = true; wake(); } };
  document.addEventListener('visibilitychange', vis);
  resize();

  return {
    setBusy(v) { busyT = v ? 1 : 0; dirty = true; wake(); },
    setAnimate(v) { animate = v; dirty = true; wake(); },
    dispose() {
      if (disposed) return;
      disposed = true; instances.delete(inst); live--;
      ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis);
      host.removeEventListener('pointerenter', over); host.removeEventListener('pointerleave', leave); host.removeEventListener('pointermove', move);
      host.removeEventListener('focusin', focusIn); host.removeEventListener('focusout', focusOut);
      container.removeEventListener('pointerdown', down); container.removeEventListener('pointermove', drag);
      container.removeEventListener('pointerup', up); container.removeEventListener('pointercancel', up);
      container.removeEventListener('click', swallow, true);
      scene.traverse(o => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach(x => x.dispose());
      });
      envTex.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
