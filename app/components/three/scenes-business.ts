import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  THREE, add, at, ball, box, clamp, cyl, easeOutBack, glass, glow, gearGeometry, heartShape, lerpColor,
  metal, outline, pivot, rbox, rod, solid, starShape, stretch, tail,
  type SceneFactory,
} from './kit';

/* ---------- Analytics agent: dashboard with growing bars, donut and trend line ---------- */
export const analytics: SceneFactory = (a) => {
  const root = new THREE.Group();
  add(root, rbox(5.4, .18, 3.1, .07, metal(0x1a2a29, { roughness: .4 })));
  add(root, box(5.2, .03, .03, glow(a, 1.6)), 0, .1, 1.5);
  const panel = add(root, rbox(5.1, 2.7, .1, .06, glass(a, .14)), 0, 1.55, -1.2);
  outline(panel, a, .55);
  [0, 1, 2].forEach(i => add(root, ball(.05, glow(i === 0 ? '#ff7d7d' : i === 1 ? '#ffd166' : a, 1.4)), -2.3 + i * .18, 2.75, -1.12));

  const donut = pivot(root, -1.7, 1.62, -1.1);
  [[a, 0, 2.5], [lerpColor(a, '#ffffff', .55), 2.62, 1.9], [lerpColor(a, '#0b2a20', .45), 4.6, 1.5]].forEach(([c, start, arc]) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(.62, .15, 14, 48, arc as number), glow(c as THREE.Color, .55));
    m.rotation.z = start as number; donut.add(m);
  });
  [0, 1, 2].forEach(i => add(root, box(1.1 - i * .2, .06, .03, glow(a, .6)), -1.7 + (-i * .1), .98 - i * .18, -1.12));

  const xs = [-.35, .45, 1.25, 2.05], hs = [.8, 1.3, 1.85, 2.45];
  const barMat = glow(a, .5, { transparent: true, opacity: .93, roughness: .2 });
  const bars = xs.map((x, i) => {
    const g = new RoundedBoxGeometry(.58, 1, .58, 2, .07); g.translate(0, .5, 0);
    const m = new THREE.Mesh(g, barMat); root.add(at(m, x, .09, .35)); return m;
  });
  const pts = bars.map(b => new THREE.Vector3(b.position.x, 1, .35));
  const dots = pts.map(() => add(root, ball(.11, glow('#ffffff', 1.3)), 0, 0, 0));
  const segs = [0, 1, 2].map(() => add(root, rod(.035, glow(a, 1.5))));
  const tracer = add(root, ball(.17, glow(a, 3)));
  tracer.add(new THREE.PointLight(a, 3, 3));

  return {
    root, sway: .4, yaw: -.25,
    update({ t, hover, pulse, busy }) {
      bars.forEach((b, i) => {
        const grow = easeOutBack(clamp((t - .15 * i) / .9));
        const wave = 1 + .05 * Math.sin(t * 1.5 + i) + busy * .2 * Math.sin(t * 7 - i * 1.3) + pulse * .25 * Math.sin(i * 1.2 + t * 9);
        b.scale.y = Math.max(.001, hs[i] * grow * wave * (1 + hover * .14));
        pts[i].y = .09 + b.scale.y + .2;
        dots[i].position.copy(pts[i]);
      });
      segs.forEach((s, i) => stretch(s, pts[i], pts[i + 1]));
      const u = (t * .28) % 1 * 3, k = Math.min(2, Math.floor(u));
      tracer.position.lerpVectors(pts[k], pts[k + 1], u - k);
      donut.rotation.z = -t * (.25 + hover * .5 + busy);
    },
  };
};

/* ---------- More sales: coin stacks with a rising arrow ---------- */
export const sales: SceneFactory = (a) => {
  const root = new THREE.Group();
  const coinMat = metal(lerpColor(a, '#ffffff', .1), { roughness: .22, metalness: .9 });
  const rimMat = glow(a, .5);
  const coinGeo = new THREE.CylinderGeometry(.58, .58, .12, 48);
  const inner = new THREE.TorusGeometry(.4, .018, 8, 48); inner.rotateX(Math.PI / 2);
  const stacks = [[-.95, -.2, 7], [.35, .55, 4], [.7, -.7, 5]] as const;
  const coins: { m: THREE.Group; y: number; i: number }[] = [];
  stacks.forEach(([x, z, n], s) => {
    for (let i = 0; i < n; i++) {
      const c = new THREE.Group();
      c.add(new THREE.Mesh(coinGeo, coinMat));
      const ring = new THREE.Mesh(inner, rimMat); ring.position.y = .062; c.add(ring);
      c.rotation.y = s + i * .6;
      root.add(at(c, x + Math.sin(i * 2.1) * .03, i * .135, z));
      coins.push({ m: c, y: i * .135, i: i + s * 3 });
    }
  });
  const arrow = new THREE.Group();
  const am = glow(a, 1.2);
  add(arrow, cyl(.19, .19, 1, am, 20), 0, 0, 0);
  add(arrow, new THREE.Mesh(new THREE.ConeGeometry(.5, .75, 24), am), 0, .85, 0);
  add(root, arrow, -.95, 2.35, -.2);
  const flip = add(root, new THREE.Group(), .75, 1.55, .35);
  const flipCoin = new THREE.Group(); flip.add(flipCoin); flipCoin.rotation.x = Math.PI / 2;
  flipCoin.add(new THREE.Mesh(coinGeo, coinMat));
  add(flipCoin, new THREE.Mesh(inner, rimMat), 0, .062, 0);
  add(flipCoin, new THREE.Mesh(inner, rimMat), 0, -.062, 0);

  return {
    root, sway: .45, yaw: -.3,
    update({ t, hover, pulse }) {
      coins.forEach(({ m, y, i }) => {
        const drop = easeOutBack(clamp((t - i * .045) / .5));
        m.position.y = y * drop + 3 * (1 - drop) + hover * .04 * Math.sin(t * 5 + i) + pulse * .12 * Math.max(0, Math.sin(i * .8 + t * 10));
      });
      arrow.position.y = 2.1 + Math.sin(t * 2.1) * .18 + hover * .35 + pulse * .5;
      arrow.scale.setScalar(1 + pulse * .2);
      flip.rotation.y = t * (1.6 + hover * 3);
      flip.position.y = 1.55 + Math.sin(t * 1.7) * .12;
    },
  };
};

/* ---------- Less workload: interlocking gears (automation) ---------- */
export const workload: SceneFactory = (a) => {
  const root = new THREE.Group();
  const gm = metal(lerpColor(a, '#9fb4af', .45), { roughness: .3 });
  const gearA = new THREE.Mesh(gearGeometry(12, 1.12, .88, .36, .3), gm);
  const gearB = new THREE.Mesh(gearGeometry(9, .86, .63, .36, .22), gm);
  const gearC = new THREE.Mesh(gearGeometry(7, .64, .44, .3, .16), metal(a, { roughness: .3, emissive: a, emissiveIntensity: .25 }));
  add(root, gearA, -.95, .1, 0); add(root, gearB, .8, -.35, 0);
  const cAng = Math.PI * .39, dC = .75 + .55;
  add(root, gearC, .8 + Math.cos(cAng) * dC, -.35 + Math.sin(cAng) * dC, 0);
  [[gearA, .34], [gearB, .27], [gearC, .2]].forEach(([g, r]) => {
    const hub = cyl(r as number, r as number, .5, glow(a, 1), 24); hub.rotation.x = Math.PI / 2; (g as THREE.Mesh).add(hub);
  });
  // soft status ring
  const ring = add(root, new THREE.Mesh(new THREE.TorusGeometry(2.1, .014, 8, 120), glow(a, .8, { transparent: true, opacity: .55 })), -.1, .1, -.25);
  const tick = add(root, ball(.08, glow('#ffffff', 2)), 0, 0, -.25);
  return {
    root, sway: .45, yaw: -.15,
    update({ t, hover, pulse, busy }) {
      const w = (.5 + hover * 1.1 + busy * 2) * t + pulse * 2;
      gearA.rotation.z = w;
      gearB.rotation.z = -w * 12 / 9;
      gearC.rotation.z = w * 12 / 9 * 9 / 7 + (Math.PI / 7);
      ring.rotation.z = t * .2;
      tick.position.set(-.1 + Math.cos(t * .9) * 2.1, .1 + Math.sin(t * .9) * 2.1, -.25);
    },
  };
};

/* ---------- Faster growth: a rocket on a rising orbit ---------- */
export const growth: SceneFactory = (a) => {
  const root = new THREE.Group();
  const rocket = new THREE.Group();
  const body = metal(0xf1ecf7, { roughness: .22, metalness: .55 });
  const accent = metal(a, { roughness: .25, emissive: a, emissiveIntensity: .25 });
  add(rocket, cyl(.48, .5, 1.8, body, 40), 0, 0, 0);
  const nosePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; nosePts.push(new THREE.Vector2(.48 * Math.pow(Math.cos(u * Math.PI / 2), .75), u * 1.05)); }
  add(rocket, new THREE.Mesh(new THREE.LatheGeometry(nosePts, 40), accent), 0, .9, 0);
  add(rocket, cyl(.52, .52, .1, accent, 40), 0, -.3, 0);
  const win = new THREE.Mesh(new THREE.TorusGeometry(.2, .05, 12, 32), metal(0xcfd3e8));
  add(rocket, win, 0, .35, .48);
  add(rocket, ball(.17, glass('#9fe8ff', .8, { emissive: new THREE.Color('#5ac8ff'), emissiveIntensity: .6 })), 0, .35, .47);
  const finShape = new THREE.Shape(); finShape.moveTo(0, .45); finShape.lineTo(.62, -.2); finShape.lineTo(.62, -.8); finShape.lineTo(0, -.55); finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: .07, bevelEnabled: false }); finGeo.translate(0, 0, -.035);
  [0, 1, 2].forEach(i => { const f = new THREE.Mesh(finGeo, accent); const h = pivot(rocket, 0, 0, 0); h.rotation.y = i * Math.PI * 2 / 3; f.position.x = .4; h.add(f); });
  add(rocket, cyl(.3, .2, .28, metal(0x3b3a46), 24), 0, -1.03, 0);
  const flame = new THREE.Group();
  const f1 = new THREE.Mesh(new THREE.ConeGeometry(.24, 1, 24), glow('#ffa63d', 2.2, { transparent: true, opacity: .85 })); f1.rotation.x = Math.PI; f1.position.y = -.5;
  const f2 = new THREE.Mesh(new THREE.ConeGeometry(.12, .6, 24), glow('#fff3c4', 3, { transparent: true, opacity: .95 })); f2.rotation.x = Math.PI; f2.position.y = -.3;
  flame.add(f1, f2); add(rocket, flame, 0, -1.15, 0);
  const puffs = Array.from({ length: 9 }, () => add(rocket, ball(.12, glow(a, 1.2, { transparent: true, opacity: .6 }), 12)));
  rocket.rotation.z = -.62;
  root.add(rocket);
  const orbit = add(root, new THREE.Mesh(new THREE.TorusGeometry(2.1, .016, 8, 140), glow(a, 1)), 0, -.2, 0);
  orbit.rotation.x = 1.15;
  const planet = add(root, ball(.2, solid(a, { emissive: a, emissiveIntensity: .4 })));
  const stars = Array.from({ length: 3 }, (_, i) => add(root, new THREE.Mesh(starShape(.17), glow('#ffffff', 1.4)), -1.8 + i * .2, 1.4 - i * .55, -.5 - i * .2));

  return {
    root, sway: .55, yaw: -.1,
    update({ t, hover, pulse, busy }) {
      const lift = Math.sin(t * 1.8) * .12 + hover * .35 + pulse * .9 + busy * .2 * Math.sin(t * 12);
      rocket.position.set(.15 + pulse * .5, lift, 0);
      rocket.rotation.y = Math.sin(t * .8) * .25;
      const fl = 1 + .18 * Math.sin(t * 34) + hover * .55 + pulse * 1.2;
      flame.scale.set(1 + hover * .3, fl, 1 + hover * .3);
      puffs.forEach((p, i) => {
        const u = (t * (.9 + hover) + i / puffs.length) % 1;
        p.position.set(Math.sin(i * 7.1) * .22, -1.5 - u * 2.1, Math.cos(i * 3.3) * .22);
        p.scale.setScalar(1 - u * .8);
      });
      planet.position.set(Math.cos(t * .7) * 2.1, -.2 + Math.sin(t * .7) * 2.1 * Math.cos(1.15) * -1, Math.sin(t * .7) * 2.1 * Math.sin(1.15));
      orbit.rotation.z = 0;
      stars.forEach((s, i) => { s.rotation.y = t * 1.2 + i; s.rotation.z = Math.sin(t + i) * .3; s.scale.setScalar(.8 + .25 * Math.sin(t * 3 + i * 2)); });
    },
  };
};

/* ---------- Smarter decisions: a light bulb with orbiting insights ---------- */
export const decisions: SceneFactory = (a) => {
  const root = new THREE.Group();
  const core = add(root, ball(.58, glow(a, 1.6, { transparent: true, opacity: .95 })), 0, .5, 0);
  core.add(new THREE.PointLight(a, 5, 6));
  add(root, ball(.98, glass(a, .22, { clearcoat: 1 }), 40), 0, .5, 0);
  add(root, new THREE.Mesh(new THREE.CylinderGeometry(.6, .42, .55, 32), glass(a, .25)), 0, -.5, 0);
  const fil = add(root, new THREE.Mesh(new THREE.TorusGeometry(.2, .025, 8, 28), glow('#ffffff', 3)), 0, .25, 0);
  const capMat = metal(0xb7c4d8, { roughness: .3 });
  [0, 1, 2].forEach(i => { const r = new THREE.Mesh(new THREE.TorusGeometry(.4 - i * .01, .06, 10, 32), capMat); r.rotation.x = Math.PI / 2; add(root, r, 0, -.82 - i * .15, 0); });
  add(root, ball(.2, capMat), 0, -1.32, 0);
  const cols = ['#9fc7ff', '#c8f47a', '#e2c4ff', '#82e8cc'].map(c => new THREE.Color(c));
  const nodes = cols.map((c, i) => {
    const n = ball(.2, glow(c, 1.6)); root.add(n);
    const l = rod(.014, glow(c, 1)); root.add(l); return { n, l, c, i };
  });
  const rings = [0, 1].map(i => { const r = add(root, new THREE.Mesh(new THREE.TorusGeometry(1.75 + i * .3, .012, 8, 120), glow(a, .8, { transparent: true, opacity: .55 })), 0, .5, 0); r.rotation.x = 1.1 + i * .7; r.rotation.y = i * .9; return r; });
  const o = new THREE.Vector3(0, .5, 0);
  return {
    root, sway: .5,
    update({ t, hover, pulse, busy }) {
      const beat = 1 + .08 * Math.sin(t * 3) + pulse * .5 + hover * .2 + busy * .15 * Math.sin(t * 14);
      core.scale.setScalar(beat);
      (core.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + hover * 1.2 + pulse * 2 + .3 * Math.sin(t * 3);
      fil.rotation.z = t;
      nodes.forEach(({ n, l, i }) => {
        const ang = t * (.6 + hover * .6) + i * Math.PI / 2, r = 1.75 + (i % 2) * .3;
        const p = new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang * 1.0) * r * Math.sin(1.1 + (i % 2) * .7), Math.sin(ang) * r * Math.cos(.5)).add(o);
        n.position.copy(p);
        stretch(l, o, p);
        l.scale.x = l.scale.z = .6 + hover;
      });
      rings.forEach((r, i) => { r.rotation.z = t * .12 * (i ? -1 : 1); });
    },
  };
};

/* ---------- Social media agent: content calendar with a post and a heart ---------- */
export const socialMedia: SceneFactory = (a) => {
  const root = new THREE.Group();
  const cal = add(root, rbox(3.2, 2.5, .16, .1, glass(a, .2)), -.3, 0, 0);
  outline(cal, a, .5);
  add(root, rbox(3.2, .55, .18, .08, glow(a, .45, { transparent: true, opacity: .9 })), -.3, .97, 0);
  [-.9, .9].forEach(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(.15, .035, 10, 24), metal(0xcfe9e1)); add(root, r, -.3 + x, 1.3, 0); });
  const tiles: THREE.Mesh[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const on = [1, 4, 6, 8, 11, 13].includes(r * 5 + c);
    const m = box(.42, .34, .05, on ? glow(a, 1.1) : glass(a, .35));
    add(root, m, -.3 - 1.12 + c * .56, .42 - r * .45, .1);
    if (on) tiles.push(m);
  }
  const post = pivot(root, 1.35, -.15, .65);
  post.rotation.y = -.3;
  post.add(rbox(1.65, 2.05, .1, .1, glass(lerpColor(a, '#ffffff', .15), .3)));
  const img = add(post, box(1.4, .95, .03, glow(lerpColor(a, '#0a3a30', .5), .5)), 0, .34, .07);
  const m1 = add(post, new THREE.Mesh(new THREE.ConeGeometry(.42, .6, 4), glow(a, .9)), -.25, .32, .1); m1.scale.z = .15; m1.rotation.y = Math.PI / 4;
  const m2 = add(post, new THREE.Mesh(new THREE.ConeGeometry(.3, .42, 4), glow('#ffffff', .8)), .28, .22, .1); m2.scale.z = .15; m2.rotation.y = Math.PI / 4;
  add(post, ball(.07, glow('#ffe9a6', 2)), .45, .6, .1);
  [0, 1].forEach(i => add(post, box(1.2 - i * .4, .07, .03, glow(a, .6)), -.1 - i * .1, -.4 - i * .17, .07));
  [-.5, -.25, 0].forEach(x => add(post, ball(.07, glow(a, 1)), x - .3, -.82, .08));
  const hMat = glow('#ff6b8a', 1.4);
  const heart = add(root, new THREE.Mesh(heartShape(.4), hMat), 1.65, 1.5, .9);
  const mini = Array.from({ length: 6 }, () => add(root, new THREE.Mesh(heartShape(.13), hMat), 0, 0, 0));
  return {
    root, sway: .42, yaw: -.15,
    update({ t, hover, pulse, busy }) {
      const beat = Math.pow(Math.max(0, Math.sin(t * (3.2 + busy * 5))), 6);
      heart.scale.setScalar(1 + beat * .25 + hover * .15 + pulse * .5);
      heart.position.y = 1.5 + Math.sin(t * 1.6) * .1 + pulse * .4;
      heart.rotation.y = Math.sin(t) * .5;
      tiles.forEach((m, i) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = .6 + .6 * Math.sin(t * 2 + i * 1.4) * (1 + hover) + busy));
      post.position.z = .65 + hover * .25; post.position.y = -.15 + Math.sin(t * 1.3) * .06;
      const active = hover + pulse + busy;
      mini.forEach((h, i) => {
        const u = (t * .7 + i / mini.length) % 1;
        h.visible = active > .05;
        h.position.set(1.65 + Math.sin(u * 6 + i) * .35, 1.5 + u * 1.3, .9 + Math.cos(i) * .2);
        h.scale.setScalar(clamp(1 - u) * clamp(active * 1.5));
        h.rotation.y = t * 2 + i;
      });
    },
  };
};

/* ---------- Website chat agent: browser window with live chat bubbles ---------- */
export const websiteChat: SceneFactory = (a) => {
  const root = new THREE.Group();
  const win = add(root, rbox(4.4, 2.8, .14, .12, glass(a, .18)), 0, 0, -.2);
  outline(win, a, .5);
  add(root, rbox(4.4, .4, .16, .08, glass(a, .35)), 0, 1.2, -.19);
  [0, 1, 2].forEach(i => add(root, ball(.065, glow(i === 0 ? '#ff7d7d' : i === 1 ? '#ffd166' : '#7dffa8', 1.4)), -1.95 + i * .2, 1.2, -.08));
  add(root, rbox(1.5, .18, .06, .05, glass(a, .5)), .5, 1.2, -.08);

  const b1 = pivot(root, -.7, .45, .35);
  b1.add(rbox(2.2, 1.15, .24, .4, solid(lerpColor(a, '#1b3b78', .45), { roughness: .35, metalness: .05, emissive: a, emissiveIntensity: .22 })));
  add(b1, tail(solid(lerpColor(a, '#1b3b78', .45), { roughness: .35, metalness: .05, emissive: a, emissiveIntensity: .22 }), .3), -.7, -.7, 0);
  const dots = [0, 1, 2].map(i => add(b1, ball(.11, glow('#ffffff', 1.6)), -.4 + i * .4, 0, .14));
  const b2 = pivot(root, .95, -.5, .65);
  b2.add(rbox(1.9, 1.0, .22, .36, solid(a, { roughness: .3, metalness: .05, emissive: a, emissiveIntensity: .35 })));
  add(b2, tail(solid(a, { roughness: .3, metalness: .05, emissive: a, emissiveIntensity: .35 }), .26), .62, -.62, 0);
  add(b2, box(1.3, .08, .04, solid(0x1b3b78)), -.05, .17, .13);
  add(b2, box(.9, .08, .04, solid(0x1b3b78)), -.25, -.08, .13);
  const cursor = add(root, box(.06, .28, .04, glow('#ffffff', 2)), -1.75, -.95, -.05);
  return {
    root, sway: .4, yaw: -.18,
    update({ t, hover, pulse, busy }) {
      const sp = 5 + busy * 7 + hover * 2;
      dots.forEach((d, i) => { d.position.y = Math.max(0, Math.sin(t * sp - i * .8)) * (.14 + busy * .08 + pulse * .1); d.scale.setScalar(1 + .25 * Math.max(0, Math.sin(t * sp - i * .8))); });
      b1.position.y = .45 + Math.sin(t * 1.4) * .07; b1.position.z = .35 + hover * .3;
      b2.position.y = -.5 + Math.sin(t * 1.4 + 1.7) * .07; b2.position.z = .65 + hover * .35;
      b1.scale.setScalar(1 + pulse * .12 + busy * .04 * Math.sin(t * 9));
      b2.scale.setScalar(1 + pulse * .12);
      cursor.visible = Math.sin(t * 6) > 0;
    },
  };
};

/* ---------- E-commerce agent: shopping bag with product cards ---------- */
export const ecommerce: SceneFactory = (a) => {
  const root = new THREE.Group();
  const bag = new THREE.Group();
  const bagMat = new THREE.MeshPhysicalMaterial({ color: a, roughness: .35, metalness: .08, clearcoat: .8, clearcoatRoughness: .25 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.3, 1.8, 4, 1), bagMat);
  body.rotation.y = Math.PI / 4; body.scale.z = .6; bag.add(body);
  add(bag, rbox(1.95, .12, .8, .05, solid(lerpColor(a, '#000000', .4))), 0, .87, 0);
  [-1, 1].forEach(s => {
    const h = new THREE.Mesh(new THREE.TorusGeometry(.55, .05, 12, 36, Math.PI), metal(lerpColor(a, '#ffffff', .3), { roughness: .3 }));
    add(bag, h, 0, .9, s * .34);
    [-.55, .55].forEach(x => add(bag, ball(.07, metal(0xf6e8ff)), x, .88, s * .36));
  });
  add(bag, new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 8, 24), glow('#ffffff', 1.2)), 0, -.1, .4);
  root.add(at(bag, -.7, 0, 0));
  const cardMat = () => glass(lerpColor(a, '#ffffff', .2), .3);
  const c1 = pivot(root, 1.35, -.2, .75); c1.rotation.y = -.35;
  c1.add(rbox(1.5, 1.3, .08, .1, cardMat()));
  const pkg = add(c1, box(.55, .5, .5, glow(a, .8)), 0, .08, .25); pkg.rotation.set(.3, .6, 0); outline(pkg, '#ffffff', .6);
  add(c1, box(1.1, .07, .03, glow(a, .6)), 0, -.45, .06);
  const c2 = pivot(root, 1.55, 1.05, .1); c2.rotation.y = -.25;
  c2.add(rbox(1.4, .85, .08, .1, cardMat()));
  const stars = [0, 1, 2].map(i => add(c2, new THREE.Mesh(starShape(.17), glow('#ffd166', 1.5)), -.38 + i * .38, .08, .08));
  add(c2, box(.9, .06, .03, glow(a, .6)), 0, -.25, .06);
  const bub = pivot(root, 1.9, 2.0, .1);
  bub.add(rbox(1.15, .6, .14, .25, glass(a, .55)));
  add(bub, tail(glass(a, .55), .15), -.35, -.4, 0);
  const bd = [0, 1, 2].map(i => add(bub, ball(.07, glow('#ffffff', 1.6)), -.28 + i * .28, 0, .09));
  return {
    root, sway: .45, yaw: -.2,
    update({ t, hover, pulse, busy }) {
      bag.position.y = Math.sin(t * 1.5) * .06 + hover * .12 + pulse * .45 * Math.abs(Math.sin(t * 12)) + busy * .12 * Math.abs(Math.sin(t * 8));
      bag.rotation.y = Math.sin(t * .7) * .15;
      c1.position.y = -.2 + Math.sin(t * 1.4 + 1) * .08; c1.position.z = .75 + hover * .3;
      c2.position.y = 1.05 + Math.sin(t * 1.6 + 2) * .08; c2.position.z = .1 + hover * .3;
      pkg.rotation.y = t * .8;
      stars.forEach((s, i) => { s.rotation.y = t * 1.5 + i; s.scale.setScalar(1 + .2 * Math.max(0, Math.sin(t * 3 - i * .8)) + pulse * .3); });
      bub.position.y = 2.0 + Math.sin(t * 1.9) * .08;
      const sp = 5 + busy * 8;
      bd.forEach((d, i) => { d.position.y = Math.max(0, Math.sin(t * sp - i)) * .1; });
    },
  };
};
