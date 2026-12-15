import { solutions } from '../../solutions';
import type { NetworkRenderer, NetworkView } from './types';

// All coordinates are in a small virtual 3D world, not screen pixels.
type Vec3 = [number, number, number];
type ScreenPoint = { x: number; y: number; z: number; scale: number };
const TAU = Math.PI * 2;
const agents = solutions;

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

export function createCanvasNetwork(canvas: HTMLCanvasElement): NetworkRenderer | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const context = ctx;

  let width = 0;
  let height = 0;
  let hitTargets: { index: number; x: number; y: number; radius: number }[] = [];

  function draw(view: NetworkView, active: number) {
    if (!width || !height) return;
    const { pitch, yaw, time } = view;
    const color = agents[active].color;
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
    hitTargets = [];
    agents.map((_, n) => ({ n, p: project(orbit(n, n * 1.68 + time * (.65 + n * .09))) }))
      .sort((a,b) => a.p.z - b.p.z).forEach(({n,p}) => {
        const isActive = n === active;
        const agent = agents[n];
        const r = (isActive ? 13 : 10) * p.scale;
        hitTargets.push({ index: n, x: p.x, y: p.y, radius: Math.max(18, r + 5) });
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

  return {
    resize(nextWidth, nextHeight, pixelRatio) {
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    },
    draw,
    hitTest(x, y) {
      return [...hitTargets].reverse().find((target) => Math.hypot(target.x - x, target.y - y) <= target.radius)?.index;
    },
  };
}
