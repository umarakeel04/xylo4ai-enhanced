import {
  THREE, add, at, ball, box, clamp, cyl, easeOutBack, glass, glow, lerpColor,
  metal, outline, pivot, rbox, rod, solid, stretch,
  type SceneFactory,
} from './kit';

/* ---------- Education: graduation cap, open book and a stack of books ---------- */
function book(w: number, h: number, d: number, cover: THREE.ColorRepresentation, a: THREE.Color) {
  const g = new THREE.Group();
  g.add(rbox(w, h, d, .05, solid(cover, { roughness: .5, metalness: .1 })));
  const pages = box(w - .12, h - .1, d - .1, solid(0xf3e6c8, { roughness: .8, metalness: 0 })); pages.position.x = .06; g.add(pages);
  add(g, box(w + .01, .03, d + .01, glow(a, .7)), 0, h / 2 - .05, 0);
  return g;
}
export const education: SceneFactory = (a) => {
  const root = new THREE.Group();
  const bks = [[2.0, .32, 1.4, 0x6a3b25, 0], [1.9, .3, 1.3, 0x2f4a62, .25], [1.95, .3, 1.35, 0x7a2f3a, -.2]] as const;
  let y = .16;
  bks.forEach(([w, h, d, c, r]) => { const b = book(w, h, d, c, a); add(root, b, 1.35, y, -.1); b.rotation.y = r; y += h; });
  const open = pivot(root, -1.0, 0, .15);
  open.add(rbox(3.0, .12, 1.8, .05, solid(0x4a2f1e, { roughness: .5 })));
  [-1, 1].forEach(s => {
    const p = box(1.38, .1, 1.62, solid(0xf6ecd2, { roughness: .8, metalness: 0, emissive: a, emissiveIntensity: .05 }));
    const g = pivot(open, s * .7, .13, 0); g.rotation.z = -s * .1; g.add(p);
    for (let i = 0; i < 5; i++) add(g, box(1.0 - (i % 2) * .25, .015, .04, glow(a, .6)), 0, .06, -.55 + i * .26);
  });
  const cap = new THREE.Group();
  const dk = solid(0x2a1f17, { roughness: .45, metalness: .3 });
  add(cap, cyl(.72, .78, .5, dk, 36), 0, -.2, 0);
  const board = add(cap, box(2.3, .08, 2.3, dk), 0, .1, 0); board.rotation.y = Math.PI / 4; outline(board, a, .9);
  add(cap, cyl(.07, .07, .06, glow(a, 1.2)), 0, .17, 0);
  const tassel = pivot(cap, 0, .17, 0);
  const tg = pivot(tassel, 1.05, 0, 1.05);
  add(tg, cyl(.07, .07, .2, glow(a, 1.2), 12), 0, -.12, 0);
  add(tg, new THREE.Mesh(new THREE.ConeGeometry(.1, .55, 12), glow(a, 1)), 0, -.5, 0).rotation.x = Math.PI;
  cap.position.set(.2, 1.75, 0); cap.rotation.x = .12;
  root.add(cap);
  // cord from the button to the corner of the board
  const cordLine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, .17, 0), new THREE.Vector3(.6, .2, .6), new THREE.Vector3(1.05, .0, 1.05)]), 16, .025, 6), glow(a, 1));
  cap.add(cordLine);
  return {
    root, sway: .45, yaw: -.25,
    update({ t, hover, pulse }) {
      const toss = pulse * Math.abs(Math.sin(pulse * Math.PI * 1.2)) * 1.4;
      cap.position.y = 1.75 + Math.sin(t * 1.5) * .1 + hover * .3 + toss;
      cap.rotation.y = Math.sin(t * .8) * .35 + hover * Math.sin(t * 1.6) * .5 + pulse * 6.28;
      tg.rotation.z = Math.sin(t * 2.2) * .25; tg.rotation.x = Math.cos(t * 1.9) * .2;
    },
  };
};

/* ---------- Financial services: coins, bank and card ---------- */
export const finance: SceneFactory = (a) => {
  const root = new THREE.Group();
  const cm = metal(lerpColor(a, '#6fa820', .35), { roughness: .24, metalness: .9 });
  const geo = new THREE.CylinderGeometry(.5, .5, .11, 40);
  const ringG = new THREE.TorusGeometry(.34, .015, 8, 40); ringG.rotateX(Math.PI / 2);
  const coins: { m: THREE.Group; y: number; i: number }[] = [];
  [[-1.9, .5, 8], [-1.0, .95, 5], [-1.55, 1.15, 3]].forEach(([x, z, n], s) => {
    for (let i = 0; i < n; i++) {
      const c = new THREE.Group(); c.add(new THREE.Mesh(geo, cm)); add(c, new THREE.Mesh(ringG, glow(a, .7)), 0, .057, 0);
      c.rotation.y = i * 1.3 + s; add(root, c, x, i * .122, z); coins.push({ m: c, y: i * .122, i: i + s * 4 });
    }
  });
  const panel = add(root, rbox(2.5, 2.7, .1, .12, glass(a, .15)), .35, 1.4, -.6); outline(panel, a, .5);
  const gm = glow(a, .9, { transparent: true, opacity: .95 });
  const bank = pivot(root, .35, 1.35, -.52);
  const roof = add(bank, new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .12, 3), gm), 0, .72, 0); roof.rotation.x = -Math.PI / 2; roof.scale.set(1, 1, .75);
  add(bank, box(1.7, .1, .12, gm), 0, .42, 0);
  [-.62, -.21, .21, .62].forEach(x => add(bank, cyl(.075, .075, .72, gm, 16), x, 0, 0));
  add(bank, box(1.9, .1, .14, gm), 0, -.42, 0);
  add(bank, box(2.1, .1, .16, gm), 0, -.54, 0);
  const card = pivot(root, 1.5, .55, .85); card.rotation.set(-.2, -.45, .2);
  card.add(rbox(2.1, 1.3, .07, .14, glass(lerpColor(a, '#ffffff', .2), .55)));
  add(card, box(.34, .26, .02, metal(0xe8c76a)), -.6, .2, .05);
  add(card, box(1.6, .06, .02, glow(a, .9)), 0, -.3, .05);
  add(card, box(1.0, .06, .02, glow(a, .6)), -.3, -.45, .05);
  const spark = add(root, ball(.07, glow('#ffffff', 3)), 0, 0, 0);
  return {
    root, sway: .45, yaw: -.25,
    update({ t, hover, pulse }) {
      coins.forEach(({ m, y, i }) => {
        const d = easeOutBack(clamp((t - i * .05) / .5));
        m.position.y = y * d + 3 * (1 - d) + hover * .035 * Math.sin(t * 6 + i) + pulse * .14 * Math.max(0, Math.sin(i + t * 10));
        m.rotation.y += .0 + hover * .02;
      });
      card.position.y = .55 + Math.sin(t * 1.5) * .08 + hover * .1; card.rotation.y = -.45 + Math.sin(t * .9) * .2;
      bank.scale.setScalar(1 + pulse * .08 + hover * .03);
      (gm as THREE.MeshStandardMaterial).emissiveIntensity = .7 + .3 * Math.sin(t * 2) + hover * .6 + pulse;
      spark.position.set(-1.55 + Math.sin(t * 1.3) * .2, 1.1 + (t * .5) % 1.2, .5);
      spark.visible = true;
    },
  };
};

/* ---------- Healthcare: glowing cross, heartbeat trace and a stethoscope ---------- */
export const healthcare: SceneFactory = (a) => {
  const root = new THREE.Group();
  const panel = add(root, rbox(2.7, 2.7, .12, .22, glass(a, .17)), -.55, .25, 0); outline(panel, a, .5);
  const cs = new THREE.Shape(); const w = .3, L = .95;
  [[-w, L], [w, L], [w, w], [L, w], [L, -w], [w, -w], [w, -L], [-w, -L], [-w, -w], [-L, -w], [-L, w], [-w, w]].forEach(([x, y], i) => i ? cs.lineTo(x, y) : cs.moveTo(x, y));
  const crossGeo = new THREE.ExtrudeGeometry(cs, { depth: .18, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }); crossGeo.translate(0, 0, -.09);
  const crossMat = glow(a, 1.4);
  const cross = add(root, new THREE.Mesh(crossGeo, crossMat), -.55, .75, .15); cross.scale.setScalar(.7);
  const path = [[-1.7, -.5], [-1.3, -.5], [-1.1, -.2], [-.9, -.8], [-.7, -.5], [-.35, -.5], [-.15, .0], [.05, -1.05], [.25, -.5], [.6, -.5]].map(([x, y]) => new THREE.Vector3(x, y, .1));
  const curve = new THREE.CatmullRomCurve3(path, false, 'catmullrom', .15);
  const tube = new THREE.TubeGeometry(curve, 160, .028, 6);
  const trace = add(root, new THREE.Mesh(tube, glow(a, 2)), 0, 0, 0);
  const idxCount = tube.index!.count;
  const dot = add(root, ball(.07, glow('#ffffff', 3)));
  // stethoscope
  const st = pivot(root, 1.5, .05, .7); st.rotation.set(0, -.3, .0);
  const tubeMat = metal(0x2c3b3c, { roughness: .35 });
  const sc = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.45, 1.1, 0), new THREE.Vector3(-.45, .5, 0), new THREE.Vector3(-.1, .05, 0), new THREE.Vector3(0, -.35, 0),
    new THREE.Vector3(.1, -.9, 0), new THREE.Vector3(.55, -1.2, 0), new THREE.Vector3(.95, -.95, 0), new THREE.Vector3(.8, -.55, 0), new THREE.Vector3(.4, -.6, 0),
  ]);
  add(st, new THREE.Mesh(new THREE.TubeGeometry(sc, 80, .045, 8), tubeMat));
  const sc2 = new THREE.CatmullRomCurve3([new THREE.Vector3(.45, 1.1, 0), new THREE.Vector3(.45, .5, 0), new THREE.Vector3(.1, .05, 0), new THREE.Vector3(0, -.35, 0)]);
  add(st, new THREE.Mesh(new THREE.TubeGeometry(sc2, 40, .045, 8), tubeMat));
  [-.45, .45].forEach(x => add(st, ball(.09, metal(0xd7e5e6)), x, 1.14, 0));
  const chest = pivot(st, .4, -.6, 0);
  const disc = add(chest, cyl(.36, .36, .1, metal(0xcfe3e5, { roughness: .2 }), 36)); disc.rotation.x = Math.PI / 2;
  const disc2 = add(chest, cyl(.26, .26, .12, glow(a, .5), 36), 0, 0, 0); disc2.rotation.x = Math.PI / 2;
  return {
    root, sway: .45, yaw: -.2,
    update({ t, hover, pulse }) {
      const beat = Math.pow(Math.max(0, Math.sin(t * (2.6 + hover))), 8) + pulse * .6;
      cross.scale.setScalar(.7 * (1 + beat * .16));
      crossMat.emissiveIntensity = 1.1 + beat * 1.2 + hover * .6;
      const prog = (t * (.45 + hover * .3)) % 1.25;
      const reveal = clamp(prog);
      tube.setDrawRange(0, Math.max(3, Math.floor(idxCount * reveal / 3) * 3));
      dot.position.copy(curve.getPointAt(Math.min(.999, reveal)));
      dot.visible = prog < 1.0;
      st.position.y = .05 + Math.sin(t * 1.3) * .07 + hover * .1;
      st.rotation.y = -.3 + Math.sin(t * .8) * .15;
      chest.rotation.z = Math.sin(t * 1.5) * .06;
    },
  };
};

/* ---------- Manufacturing: robot arm and conveyor ---------- */
export const manufacturing: SceneFactory = (a) => {
  const root = new THREE.Group();
  const steel = metal(0x7e918e, { roughness: .35 });
  const dark = metal(0x20302f, { roughness: .45 });
  const arm = lerpColor(a, '#2a5a4a', .45);
  const armMat = metal(arm, { roughness: .28, emissive: a, emissiveIntensity: .12 });
  const belt = pivot(root, 1.15, 0, .45);
  add(belt, rbox(4.0, .28, 1.15, .06, dark), 0, .22, 0);
  [-.62, .62].forEach(z => add(belt, rbox(4.1, .12, .08, .03, steel), 0, .42, z));
  [-2.0, 2.0].forEach(x => { const r = add(belt, cyl(.2, .2, 1.1, steel, 24), x, .26, 0); r.rotation.x = Math.PI / 2; });
  [-1.5, -.5, .5, 1.5].forEach(x => add(belt, box(.12, .28, .9, steel), x, .05, 0));
  const ticks: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) ticks.push(add(belt, box(.05, .02, .95, glow(a, .6)), 0, .375, 0));
  const crates = [0, 1, 2].map(i => { const c = add(belt, rbox(.62, .62, .62, .06, metal(0xaebdbb, { roughness: .4 })), 0, .72, 0); outline(c, a, .7); return c; });
  const base = new THREE.Group(); root.add(at(base, -1.55, 0, -.2));
  add(base, cyl(.78, .86, .22, steel), 0, .11, 0);
  add(base, cyl(.78, .78, .04, glow(a, 1.1)), 0, .23, 0);
  const turret = pivot(base, 0, .25, 0);
  add(turret, cyl(.46, .5, .4, armMat), 0, .2, 0);
  const shoulder = pivot(turret, 0, .46, 0);
  const sj = add(shoulder, cyl(.27, .27, .62, steel, 24), 0, 0, 0); sj.rotation.x = Math.PI / 2;
  add(shoulder, cyl(.1, .1, .66, glow(a, 1.4), 16), 0, 0, 0).rotation.x = Math.PI / 2;
  const l1 = pivot(shoulder, 0, 0, 0);
  add(l1, rbox(.34, 1.5, .34, .08, armMat), 0, .75, 0);
  const elbow = pivot(l1, 0, 1.5, 0);
  const ej = add(elbow, cyl(.22, .22, .5, steel, 24)); ej.rotation.x = Math.PI / 2;
  add(elbow, cyl(.09, .09, .54, glow(a, 1.4), 16)).rotation.x = Math.PI / 2;
  const l2 = pivot(elbow, 0, 0, 0);
  add(l2, rbox(.28, 1.2, .28, .07, armMat), 0, .6, 0);
  const wrist = pivot(l2, 0, 1.2, 0);
  add(wrist, ball(.17, steel));
  const fingers = [-1, 1].map(s => { const f = pivot(wrist, s * .12, .08, 0); add(f, box(.07, .36, .12, dark), 0, .18, 0); return { f, s }; });
  return {
    root, sway: .38, yaw: -.3,
    update({ t, hover, pulse }) {
      const k = 1 + hover * .9 + pulse * 2;
      const tt = t * k;
      turret.rotation.y = Math.sin(tt * .6) * .55;
      shoulder.rotation.z = -.55 - Math.sin(tt * .6 + 1) * .15;
      l1.rotation.z = 0; elbow.rotation.z = -1.25 + Math.sin(tt * 1.0) * .35;
      wrist.rotation.z = -.35 + Math.sin(tt * 1.3) * .2;
      const open = .1 + .09 * (Math.sin(tt * 2.2) * .5 + .5);
      fingers.forEach(({ f, s }) => { f.position.x = s * (.1 + open); f.rotation.z = -s * .0; });
      const sp = .45 * k;
      crates.forEach((c, i) => {
        const u = ((t * sp * .4 + i / 3) % 1);
        c.position.x = -1.5 + u * 3.0;
        c.scale.setScalar(Math.min(1, u * 6, (1 - u) * 6));
        c.rotation.y = Math.sin(t + i) * .05;
      });
      ticks.forEach((m, i) => { m.position.x = (((i / ticks.length) + t * sp * .4) % 1) * 3.9 - 1.95; });
    },
  };
};

/* ---------- Real estate: glass house and a key ---------- */
export const realEstate: SceneFactory = (a) => {
  const root = new THREE.Group();
  add(root, rbox(4.2, .14, 3, .07, metal(0x1f2d3a, { roughness: .4 })));
  const warm = new THREE.Color('#ffc983');
  const hs = pivot(root, -.1, .07, 0);
  const walls = add(hs, box(2.5, 1.35, 1.8, glass(a, .22)), 0, .68, 0); outline(walls, a, .85);
  add(hs, box(2.3, 1.15, 1.6, glow(warm, .55, { transparent: true, opacity: .4 })), 0, .68, 0);
  const rf = new THREE.Shape(); rf.moveTo(-1.45, 0); rf.lineTo(1.45, 0); rf.lineTo(0, 1.0); rf.closePath();
  const rg = new THREE.ExtrudeGeometry(rf, { depth: 2.0, bevelEnabled: false }); rg.translate(0, 0, -1.0);
  const roof = add(hs, new THREE.Mesh(rg, glass(lerpColor(a, '#ffffff', .1), .55)), 0, 1.35, 0); outline(roof, a, .95);
  add(hs, box(.28, .6, .28, glass(a, .5)), .75, 2.0, -.3);
  const wins = [-.75, .75].map(x => add(hs, box(.55, .5, .03, glow(warm, 1.3)), x, .8, .91));
  add(hs, box(.45, .85, .03, glow(warm, 1)), 0, .45, .91);
  [0, 1].forEach(i => add(hs, box(1.2 - i * .25, .07, .5 - i * .12, glass(a, .6)), 0, .04 + i * .07, 1.05 + i * .18));
  const trees = [[-1.75, -.75], [-1.6, .7]].map(([x, z], i) => {
    const t = new THREE.Group(); add(t, cyl(.05, .07, .3, solid(0x5a4632)), 0, .15, 0);
    add(t, new THREE.Mesh(new THREE.ConeGeometry(.28, .7, 10), glow('#3fa07a', .5)), 0, .62, 0); root.add(at(t, x - .25, .07, z)); return t;
  });
  const key = pivot(root, 1.7, .85, .8); key.rotation.z = -.35;
  const km = metal(0xcfe0ff, { roughness: .22 });
  const head = add(key, new THREE.Mesh(new THREE.TorusGeometry(.34, .1, 16, 40), km), 0, .8, 0);
  add(key, cyl(.075, .075, 1.45, km, 20), 0, -.05, 0);
  [-.5, -.72].forEach((y, i) => add(key, box(.3 - i * .07, .12, .09, km), .16, y, 0));
  void head;
  return {
    root, sway: .4, yaw: -.3,
    update({ t, hover, pulse }) {
      wins.forEach((w, i) => ((w.material as THREE.MeshStandardMaterial).emissiveIntensity = 1 + .35 * Math.sin(t * 2.2 + i * 1.7) + hover * .8 + pulse));
      key.position.y = .85 + Math.sin(t * 1.5) * .1 + hover * .15;
      key.rotation.y = t * (.7 + hover * 2 + pulse * 6);
      trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.4 + i) * .04; });
      hs.position.y = .07 + pulse * .12 * Math.abs(Math.sin(t * 12));
    },
  };
};

/* ---------- Retail: POS terminal and a shopping basket ---------- */
export const retail: SceneFactory = (a) => {
  const root = new THREE.Group();
  const pos = pivot(root, -1.45, 0, 0); pos.rotation.y = .25;
  add(pos, rbox(1.9, .5, 1.3, .09, metal(0x8b85a0, { roughness: .35 })), 0, .25, 0);
  add(pos, box(1.5, .04, .04, glow(a, 1)), 0, .3, .66);
  add(pos, cyl(.12, .16, .5, metal(0x6d6785), 16), 0, .7, -.15);
  const scr = pivot(pos, 0, 1.12, -.15); scr.rotation.x = -.32;
  scr.add(rbox(1.7, 1.15, .12, .1, metal(0x2b2740, { roughness: .35 })));
  add(scr, box(1.5, .95, .02, glow(lerpColor(a, '#2a1f4a', .6), .5)), 0, 0, .07);
  const keys: THREE.Mesh[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) keys.push(add(scr, box(.34, .17, .03, glow(a, .9)), -.45 + c * .45, .32 - r * .24, .09));
  const bsk = pivot(root, 1.25, 0, .2);
  const bm = glass(a, .32, { side: THREE.DoubleSide });
  const bb = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.0, .95, 4, 1, true), bm); bb.rotation.y = Math.PI / 4; bb.scale.z = .7; add(bsk, bb, 0, .55, 0);
  add(bsk, box(1.6, .06, 1.1, glass(a, .45)), 0, .09, 0);
  const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(1.35, 1.0, .95, 4, 1, true)), new THREE.LineBasicMaterial({ color: a, transparent: true, opacity: .85 }));
  wire.rotation.y = Math.PI / 4; wire.scale.z = .7; add(bsk, wire, 0, .55, 0);
  const bars = [-.55, -.18, .18, .55].map(x => add(bsk, box(.03, .9, 1.04 * .64, glow(a, .4, { transparent: true, opacity: .5 })), x * 1.05, .55, 0));
  void bars;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.95, .05, 10, 48, Math.PI), metal(lerpColor(a, '#ffffff', .3)));
  handle.scale.y = .85; add(bsk, handle, 0, 1.0, 0);
  const items = [[-.4, 0xe9dcff], [.3, 0xffffff], [-.05, 0x9f7be0]].map(([x, c], i) => {
    const it = rbox(.55 - i * .06, .5, .5, .05, solid(c as number, { roughness: .35 })); outline(it, a, .5); return add(bsk, it, x as number, .5 + i * .02, (i - 1) * .15);
  });
  return {
    root, sway: .42, yaw: -.22,
    update({ t, hover, pulse }) {
      keys.forEach((k, i) => ((k.material as THREE.MeshStandardMaterial).emissiveIntensity = .6 + .5 * Math.max(0, Math.sin(t * 2.2 - i * .45)) + hover * .5));
      items.forEach((m, i) => { m.position.y = .5 + i * .02 + hover * .35 * (Math.sin(t * 3 + i * 2) * .5 + .5) + pulse * .6 * Math.max(0, Math.sin(t * 9 - i)); m.rotation.y = Math.sin(t + i) * .25 + pulse * 3; });
      bsk.position.y = Math.sin(t * 1.3) * .04;
      pos.rotation.y = .25 + Math.sin(t * .8) * .08;
    },
  };
};

/* ---------- Contact: a globe linking India and the United States ---------- */
const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPCf//8HAAAAAAAAAAAAAAAAyPzz//8A4AAAAAADAAAAAACAlAnw//8AAAAAB4AfAAAAAADAAywA/P8AAABgAP4fAAEAAQIAPvYH+H8AAABguP//7x8A4P//K9wc+B8AgH+g1///////z////z98+AMC4L/8////////AP///684+AAB8P7///////9/wP///wMGcAAAfP7//////38fgAf+/wd+AAAAfP7//////wEBAAH4/x9+AABAKP//////f8ABAADw/3//AQCw+P///////8AAAADg////AwDA/////////wAAAADA//8vBwDA/////////wAAAADA//8/AACA/6/v////fwAAAADA//8PAACA1wf3////PwIAAADA//8HAADwYW/P////DwEAAACA//8DAADwQPnP//9/BAEAAACA//8DAAAAD+D/////yAAAAAAA/v8BAADgD8D/////IAAAAAAA+n8AAADwf9f/////AQAAAAAA/IMAAADw///3////AQAAAAAA8IEAAAD8/7/P////AAAAAAAA4AEAAAD8/79/+P9/AQAAAAAAwBEAAAD+/3//8OcHAAAAAAAAwBsYAAD8/39/4MMLAAAAAAAAAB4AAAD+//8e4IEHAQAAAAAAAHAAAAD+//8HwIAPAwAAAAAAAAAUAAD8//8JwIAGAAAAAAAAAID+AAD4//8PAIAABAAAAAAAAAD+AQDw/f8PAAEBAAAAAAAAAAD+DwAA8P8HAIBhAAAAAAAAAAD/DwAA8P8DAABzAAAAAAAAAAD/PwAA8P8BAABzMQAAAAAAAAD//wEA8P8AAAACwQMAAAAAAAD//wMA4P8AAAAEgAcAAAAAAAD//wMA4P8AAACABQEAAAAAAAD+/wEA4P8AAAAAAAAAAAAAAAD+/wAA4P8IAAAAMAAAAAAAAAD4/wAA4P8MAAAAfgIAAAAAAADw/wAA4D8MAAAA/gcAAAAAAADw/wAA4D8GAADA/w8AAAAAAADwPwAAwD8GAADg/w8AAAAAAADwHwAAwB8AAADg/x8AAAAAAAD4DwAAgB8AAADA/x8AAAAAAAD4DwAAgA8AAADA/x8AAAAAAAD4BwAAgAMAAADAwx8AAAAAAAD4AQAAAAAAAAAAAA8AAAAAAAD4AAAAAAAAAAAAAARAAAAAAAA8AAAAAAAAAAAAAAQgAAAAAAA4AAAAAAAAAAAAAAAQAAAAAAAcAAAAAAAAAAAAAAAIAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAMAQAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAABAAAAAAABgAAAiAAAAAAAAAAAgAAAAACD+j////x8AAAAAAAB8AACg////5/////8PAACAgP/9AAD+//////////8HAMD///8PAMD///////////8BgPz///8BcPz///////////8HAPz///8fAP7///////////8AAPj///////////////////8P////////////////////////////////////////////////';
const MW = 144, MH = 72;
function isLand(lat: number, lon: number) {
  const c = Math.min(MW - 1, Math.floor((lon + 180) / 360 * MW)), r = Math.min(MH - 1, Math.floor((90 - lat) / 180 * MH));
  const i = r * MW + c;
  return (LAND_BYTES[i >> 3] >> (i & 7)) & 1;
}
let LAND_BYTES: Uint8Array = new Uint8Array(0);
function decode() {
  if (LAND_BYTES.length) return;
  const bin = atob(LAND);
  LAND_BYTES = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) LAND_BYTES[i] = bin.charCodeAt(i);
}
const ll = (lat: number, lon: number, r: number) => {
  const phi = lat * Math.PI / 180, lam = lon * Math.PI / 180;
  return new THREE.Vector3(r * Math.cos(phi) * Math.sin(lam), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(lam));
};
export const globe: SceneFactory = (a) => {
  decode();
  const root = new THREE.Group();
  const R = 1.5;
  const earth = new THREE.Group(); root.add(earth);
  add(earth, ball(R * .985, solid(0x0b1c1b, { roughness: .6, metalness: .3, emissive: a, emissiveIntensity: .05 }), 64));
  add(earth, ball(R * 1.0, glass(a, .08, { side: THREE.BackSide }), 48));
  const pos: number[] = [];
  for (let lat = -88; lat <= 88; lat += 2.1) {
    const n = Math.max(1, Math.round(360 * Math.cos(lat * Math.PI / 180) / 2.1));
    for (let i = 0; i < n; i++) { const lon = -180 + (i + .5) * 360 / n; if (isLand(lat, lon)) { const v = ll(lat, lon, R * 1.004); pos.push(v.x, v.y, v.z); } }
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  earth.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: a, size: .034, sizeAttenuation: true, transparent: true, opacity: .95, depthWrite: false })));
  const rings: THREE.Mesh[] = [];
  const pin = (lat: number, lon: number) => {
    const p = ll(lat, lon, R * 1.01);
    const g = new THREE.Group(); g.position.copy(p); g.lookAt(p.clone().multiplyScalar(2));
    g.add(ball(.065, glow('#ffffff', 3), 16));
    const r = new THREE.Mesh(new THREE.RingGeometry(.08, .1, 40), new THREE.MeshBasicMaterial({ color: a, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    g.add(r); rings.push(r); earth.add(g); return p;
  };
  const pi = pin(21, 78), pu = pin(39, -98);
  const mid = pi.clone().add(pu).normalize().multiplyScalar(R * 2.0);
  const arc = new THREE.QuadraticBezierCurve3(pi, mid, pu);
  const tube = add(earth, new THREE.Mesh(new THREE.TubeGeometry(arc, 64, .012, 6), glow(a, 2.5)));
  void tube;
  const pkt = add(earth, ball(.05, glow('#ffffff', 3), 12));
  const orbitG = pivot(root, 0, 0, 0); orbitG.rotation.set(Math.PI / 2 - .35, 0, .3);
  add(orbitG, new THREE.Mesh(new THREE.TorusGeometry(R * 1.32, .006, 6, 160), glow(a, 1, { transparent: true, opacity: .6 })));
  const sat = add(orbitG, ball(.05, glow('#ffffff', 2.5), 10));
  earth.rotation.y = -.5;
  return {
    root, floor: false, persist: true, spin: 0, yaw: 0,
    update({ t, dt, hover, pulse, busy }) {
      void busy;
      earth.rotation.y += dt * (.12 + hover * .25 + pulse * 1.2);
      const u = (t * .35) % 1;
      pkt.position.copy(arc.getPoint(u)); pkt.scale.setScalar(.7 + Math.sin(u * Math.PI));
      rings.forEach((r, i) => { const k = (t * .8 + i * .5) % 1; r.scale.setScalar(1 + k * 4); (r.material as THREE.MeshBasicMaterial).opacity = (1 - k) * .9; });
      const ang = t * .5;
      sat.position.set(Math.cos(ang) * R * 1.32, Math.sin(ang) * R * 1.32, 0);
    },
  };
};
