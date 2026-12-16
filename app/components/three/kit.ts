import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export { THREE };

/** Per-frame values handed to every scene. */
export type SceneState = {
  t: number;      // seconds of scene time
  dt: number;     // seconds since previous frame
  hover: number;  // 0..1, eased while the pointer is over the host card
  pulse: number;  // 1 on click/tap, decays to 0
  busy: number;   // 0..1, eased; set from outside (e.g. while an agent is "thinking")
  px: number;     // pointer x, -1..1
  py: number;     // pointer y, -1..1
};

export type SceneApi = {
  root: THREE.Group;
  update(s: SceneState): void;
  /** Gentle yaw sway amplitude in radians (default .38). */
  sway?: number;
  /** Continuous spin speed in rad/s. Overrides sway. */
  spin?: number;
  /** Base yaw offset in radians. */
  yaw?: number;
  /** Draw the soft glow under the object (default true). */
  floor?: boolean;
  /** Keep the drag rotation instead of easing back (default false). */
  persist?: boolean;
};

export type SceneFactory = (accent: THREE.Color) => SceneApi;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const easeOutBack = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

/** Opaque, slightly glossy material. */
export function solid(color: THREE.ColorRepresentation, o: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: .38, metalness: .25, ...o });
}
export function metal(color: THREE.ColorRepresentation, o: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: .27, metalness: .85, ...o });
}
/** Self-lit material. */
export function glow(color: THREE.ColorRepresentation, intensity = 1, o: THREE.MeshStandardMaterialParameters = {}) {
  const c = new THREE.Color(color);
  return new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(.35), emissive: c, emissiveIntensity: intensity, roughness: .35, metalness: .1, ...o });
}
/** See-through, glossy "holographic glass". */
export function glass(color: THREE.ColorRepresentation, opacity = .3, o: THREE.MeshPhysicalMaterialParameters = {}) {
  return new THREE.MeshPhysicalMaterial({
    color, transparent: true, opacity, roughness: .14, metalness: .05,
    // a faint self-tint keeps the colour readable over the dark backgrounds
    emissive: new THREE.Color(color), emissiveIntensity: .2,
    clearcoat: 1, clearcoatRoughness: .12, depthWrite: false, ...o,
  });
}
/** Speech-bubble tail: a flat, downward-pointing wedge. */
export function tail(material: THREE.Material, size = .26) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(size, size * 1.6, 3), material);
  m.rotation.z = Math.PI; m.scale.z = .5;
  return m;
}
export function lineMat(color: THREE.ColorRepresentation, opacity = .6) {
  return new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
}

export function rbox(w: number, h: number, d: number, r: number, material: THREE.Material, seg = 3) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * .98), material);
}
export function box(w: number, h: number, d: number, material: THREE.Material) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
}
export function cyl(rt: number, rb: number, h: number, material: THREE.Material, seg = 32) {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
}
export function ball(r: number, material: THREE.Material, seg = 24) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)), material);
}
/** Crisp outline for a box-like mesh. */
export function outline(mesh: THREE.Mesh, color: THREE.ColorRepresentation, opacity = .7, angle = 30) {
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, angle), lineMat(color, opacity));
  mesh.add(l);
  return l;
}
/** Position a mesh at (x,y,z) and return it, so scene code stays compact. */
export function at<T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0): T {
  o.position.set(x, y, z);
  return o;
}
export function add<T extends THREE.Object3D>(parent: THREE.Object3D, o: T, x = 0, y = 0, z = 0): T {
  parent.add(at(o, x, y, z));
  return o;
}

const UP = new THREE.Vector3(0, 1, 0);
/** Stretch a unit-height (y axis) cylinder between two points. */
export function stretch(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  const d = b.clone().sub(a);
  const len = d.length();
  m.position.copy(a).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  m.scale.set(1, len, 1);
}
export function rod(radius: number, material: THREE.Material) {
  return new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 10), material);
}

export function heartShape(size = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, -.9);
  s.bezierCurveTo(-1.5, -.1, -1.1, .95, -.5, .95);
  s.bezierCurveTo(-.2, .95, 0, .72, 0, .55);
  s.bezierCurveTo(0, .72, .2, .95, .5, .95);
  s.bezierCurveTo(1.1, .95, 1.5, -.1, 0, -.9);
  const g = new THREE.ExtrudeGeometry(s, { depth: .45, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 4, curveSegments: 20 });
  g.center();
  g.scale(size, size, size);
  return g;
}

export function starShape(r = 1, inner = .45) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5;
    const rr = i % 2 ? r * inner : r;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    if (i) s.lineTo(x, y); else s.moveTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: .25, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 2 });
  g.center();
  return g;
}

export function gearGeometry(teeth: number, rOut: number, rRoot: number, thick: number, hole: number) {
  const s = new THREE.Shape();
  const p = Math.PI * 2 / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * p;
    const pts: [number, number][] = [[a - p * .3, rRoot], [a - p * .16, rOut], [a + p * .16, rOut], [a + p * .3, rRoot]];
    pts.forEach(([ang, r], k) => {
      const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
      if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y);
    });
  }
  s.closePath();
  const h = new THREE.Path();
  h.absarc(0, 0, hole, 0, Math.PI * 2, true);
  s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -thick / 2);
  return g;
}

/** Wrap a mesh so it can be scaled/rotated around a pivot. */
export function pivot(parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

export function lerpColor(a: THREE.Color, b: THREE.ColorRepresentation, k: number) {
  return a.clone().lerp(new THREE.Color(b), k);
}
