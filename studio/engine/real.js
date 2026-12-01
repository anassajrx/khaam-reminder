// real.js — real-scale (1 unit = 1 m) city kit: street, buildings, café storefront, furniture, seated people, taxi.
import * as K from './kit3d.js';
const { THREE } = K;
export { THREE };

// ---------- procedural textures ----------
function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat); t.anisotropy = 8; return t;
}
function noise(g, w, h, n, a, dark = true) {
  for (let i = 0; i < n; i++) { const v = Math.random(); g.fillStyle = `rgba(${dark ? '0,0,0' : '255,255,255'},${a * v})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); }
}
let seed = 7; Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; // deterministic

export const tex = {
  plaster: (col, rep) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, 0.05); noise(g, w, h, 1500, 0.05, false); }, rep),
  asphalt: (rep) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a4b4f'; g.fillRect(0, 0, w, h); noise(g, w, h, 16000, 0.18); noise(g, w, h, 8000, 0.08, false); }, rep),
  sidewalk: (rep) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#cfc6b6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#c4baa8' : '#d6cdbd'; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
    noise(g, w, h, 2500, 0.07);
  }, rep),
  stripes: (a, b, n = 10) => canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w / n, 0, w / n, h); } }),
  wood: (col = '#7a4b2a') => canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(0,0,0,${0.05 + 0.08 * Math.random()})`; g.fillRect(0, y, w, 1); } }),
};

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
const cyl = (rt, rb, h, m, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); c.castShadow = c.receiveShadow = true; return c; };

// capsule limb between two points
export function limb(a, b, r, m) {
  const dir = b.clone().sub(a); const len = dir.length();
  const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 6, 12), m);
  c.position.copy(a).add(b).multiplyScalar(0.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  c.castShadow = true; return c;
}
const v = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- world ----------
export function makeStreet(stage, o = {}) {
  const scene = new THREE.Scene();
  const cols = ['#4f8fcf', '#a9cbe6', '#f1dcb8'];
  scene.background = K.skyTexture(...cols);
  scene.environment = stage.skyEnv('street', cols); scene.environmentIntensity = 0.7;
  scene.fog = new THREE.Fog(0xe9dcc6, 40, 170);
  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x8a7a60, 0.8));
  const sun = new THREE.DirectionalLight(0xffecd2, 3.4);
  const f = o.focus || [0, 0, 3];
  sun.target.position.set(...f); sun.position.set(f[0] - 14, 20, f[2] + 16);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const s = o.shadow ?? 14; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 80 });
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  return { scene, sun };
}

// street along x. building line at z=0, sidewalk 0..5 (top y=.15), road 5..13, far sidewalk 13..16, far buildings at z=16
export function street(scene) {
  const sw = new THREE.MeshStandardMaterial({ map: tex.sidewalk([30, 3]), roughness: 0.9 });
  const a = box(120, 0.15, 5, sw, 0, 0.075, 2.5); scene.add(a);
  const b = box(120, 0.15, 3, new THREE.MeshStandardMaterial({ map: tex.sidewalk([30, 2]), roughness: 0.9 }), 0, 0.075, 14.5); scene.add(b);
  const curbM = M(0xb9b4aa); scene.add(box(120, 0.17, 0.2, curbM, 0, 0.085, 5), box(120, 0.17, 0.2, curbM, 0, 0.085, 13));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 8), new THREE.MeshStandardMaterial({ map: tex.asphalt([40, 1]), roughness: 0.95 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.001, 9); road.receiveShadow = true; scene.add(road);
  const lineM = new THREE.MeshBasicMaterial({ color: 0xe8e4da });
  for (let x = -60; x < 60; x += 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.12), lineM); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.01, 9); scene.add(l); }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), M(0x9c8f7a)); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; scene.add(ground);
}

// A building facade facing +z (front at z=0), from x0 to x0+w. Ground floor solid unless opts.open.
export function building(o) {
  const { w, floors = 4, color = '#eae3d4', x0 = 0, shutter = 0x2f6b4f, gf = 4, fh = 3.1 } = o;
  const g = new THREE.Group(); g.position.x = x0;
  const wall = new THREE.MeshStandardMaterial({ map: tex.plaster(color, [w / 4, 4]), roughness: 0.95 });
  const H = gf + floors * fh;
  const upper = box(w, H - gf, 10, wall, w / 2, gf + (H - gf) / 2, -5); g.add(upper);
  if (!o.open) g.add(box(w, gf, 10, wall, w / 2, gf / 2, -5));
  g.add(box(w + 0.1, 0.25, 0.3, M(0xffffff), w / 2, gf - 0.1, 0.1)); // cornice
  g.add(box(w + 0.2, 0.35, 0.4, M(0xf4f0e8), w / 2, H + 0.15, 0.1)); // roof edge
  const glass = new THREE.MeshStandardMaterial({ color: 0x23303a, roughness: 0.08, metalness: 0.6 });
  const frame = M(0xf2efe8), sh = M(shutter, { roughness: 0.7 }), iron = M(0x22252a, { metalness: 0.6, roughness: 0.5 });
  const cols = Math.max(1, Math.floor(w / 3.2)); const step = w / cols;
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = step * (c + 0.5), y = gf + f * fh + 1.45;
    g.add(box(1.1, 1.55, 0.06, glass, x, y, 0.02));
    g.add(box(1.3, 0.1, 0.12, frame, x, y + 0.82, 0.05), box(1.3, 0.1, 0.18, frame, x, y - 0.82, 0.08));
    g.add(box(0.08, 1.6, 0.1, frame, x, y, 0.06));
    if ((c + f) % 3 !== 1) { g.add(box(0.55, 1.6, 0.05, sh, x - 0.85, y, 0.05)); g.add(box(0.55, 1.6, 0.05, sh, x + 0.85, y, 0.05)); }
    if (o.balconies && (c % 2 === 0)) {
      g.add(box(1.8, 0.12, 0.8, M(0xece6da), x, y - 0.95, 0.4));
      for (let i = 0; i <= 9; i++) g.add(box(0.025, 0.9, 0.025, iron, x - 0.85 + i * 0.19, y - 0.45, 0.78));
      g.add(box(1.8, 0.05, 0.05, iron, x, y, 0.78));
    }
  }
  if (o.antenna) { const t = K.tower(30); t.scale.setScalar(0.18); t.position.set(w * 0.7, H + 0.3, -3); g.add(t); g.userData.antennaTop = new THREE.Vector3(x0 + w * 0.7, H + 5.6, -3); }
  g.userData.H = H; return g;
}

// ---------- café storefront + interior (opening x in [-4,4], z<0) ----------
export function cafe(scene, o = {}) {
  const g = new THREE.Group(); scene.add(g);
  const W = 8, GF = 4;
  const ext = M(0x2b2f2c, { roughness: 0.5, metalness: 0.3 });
  // interior shell
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, 7), new THREE.MeshStandardMaterial({ map: tex.sidewalk([4, 4]), roughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.16, -3.5); floor.receiveShadow = true; g.add(floor);
  const iw = new THREE.MeshStandardMaterial({ map: tex.plaster('#e8d9bf', [2, 1]), roughness: 0.9 });
  g.add(box(W, GF, 0.2, iw, 0, GF / 2, -7), box(0.2, GF, 7, iw, -W / 2, GF / 2, -3.5), box(0.2, GF, 7, iw, W / 2, GF / 2, -3.5), box(W, 0.2, 7, M(0xf3efe6), 0, GF - 0.3, -3.5));
  // zellige band on back wall
  g.add(box(W, 1.1, 0.05, new THREE.MeshStandardMaterial({ map: tex.stripes('#1f6f6a', '#e9e2cf', 40), roughness: 0.4 }), 0, 0.7, -6.88));
  // counter
  const wood = new THREE.MeshStandardMaterial({ map: tex.wood('#6b3f22'), roughness: 0.6 });
  g.add(box(4.5, 1.1, 0.7, wood, 0.6, 0.7, -4.6), box(4.7, 0.06, 0.8, M(0x2a2a2a, { roughness: 0.3 }), 0.6, 1.28, -4.6));
  const machine = K.rbox(0.7, 0.45, 0.5, 0.05, M(0xc9ccd1, { metalness: 0.9, roughness: 0.25 })); machine.position.set(1.4, 1.55, -4.6); g.add(machine);
  // shelves + router
  for (const y of [1.7, 2.2]) g.add(box(3.2, 0.05, 0.3, wood, 0.6, y, -6.75));
  for (let i = 0; i < 9; i++) { const b = cyl(0.04, 0.04, 0.28, M([0x7a2e2e, 0x2e5a3a, 0xd9b45a][i % 3], { roughness: 0.3 })); b.position.set(-0.8 + i * 0.32, 2.37, -6.75); g.add(b); }
  const rt = K.router(); rt.scale.setScalar(0.022); rt.position.set(1.6, 1.73, -6.72); g.add(rt);
  g.userData.router = new THREE.Vector3(1.6, 1.95, -6.7);
  // pendant lamps + warm lights
  for (const x of [-2, 0.6, 3]) {
    const cord = cyl(0.005, 0.005, 0.8, M(0x111111)); cord.position.set(x, GF - 0.7, -3.5); g.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.25, 20, 1, true), M(0x1d1d1d, { side: THREE.DoubleSide })); shade.position.set(x, GF - 1.15, -3.5); g.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a8 })); bulb.position.set(x, GF - 1.25, -3.5); g.add(bulb);
    const pl = new THREE.PointLight(0xffc98a, 6, 7, 1.5); pl.position.set(x, GF - 1.35, -3.5); g.add(pl);
  }
  // inside tables
  for (const [x, z] of [[-2.6, -2.5], [-2.6, -5]]) { const t = table(); t.position.set(x, 0.15, z); g.add(t); }
  // storefront frame + glass
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fb8c4, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.9, depthWrite: false });
  g.add(box(W + 0.4, 0.5, 0.25, ext, 0, GF - 0.25, 0), box(0.25, GF, 0.25, ext, -W / 2 - 0.05, GF / 2, 0), box(0.25, GF, 0.25, ext, W / 2 + 0.05, GF / 2, 0));
  for (const x of [-1.9, 1.9]) g.add(box(0.12, GF - 0.5, 0.15, ext, x, (GF - 0.5) / 2, 0));
  g.add(box(W, 0.45, 0.2, ext, 0, 0.37, 0)); // base kick
  for (const [x, w] of [[-2.95, 2.0], [2.95, 2.0], [0, 3.7]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, GF - 1.1), glass); p.position.set(x, 0.6 + (GF - 1.1) / 2, 0); g.add(p); }
  // sign
  const sc = document.createElement('canvas'); sc.width = 1600; sc.height = 160; const s = sc.getContext('2d');
  s.fillStyle = '#123b37'; s.fillRect(0, 0, 1600, 160); s.fillStyle = '#f3d27a'; s.textAlign = 'center'; s.textBaseline = 'middle';
  s.font = `700 92px ${K.FONT}`; s.direction = 'rtl'; s.fillText('مقهى أطلس', 1100, 86); s.direction = 'ltr'; s.font = `700 70px Georgia, serif`; s.fillText('CAFÉ ATLAS', 450, 88);
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.64), new THREE.MeshStandardMaterial({ map: st, roughness: 0.5 })); sign.position.set(0, GF + 0.5, 0.2); g.add(sign);
  // awning
  const aw = new THREE.MeshStandardMaterial({ map: tex.stripes('#1f5e57', '#efe7d4', 16), roughness: 0.9, side: THREE.DoubleSide });
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, 2.6), aw); awn.position.set(0, GF - 0.8, 1.2); awn.rotation.x = -Math.PI / 2 + 0.42; awn.castShadow = true; g.add(awn);
  const val = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, 0.28), aw); val.position.set(0, GF - 1.42, 2.38); g.add(val);
  return g;
}

// ---------- furniture ----------
export function table(o = {}) {
  const g = new THREE.Group();
  const top = cyl(0.36, 0.36, 0.03, M(o.top ?? 0xe9e6df, { roughness: 0.35, metalness: 0.2 }), 32); top.position.y = 0.74;
  const leg = cyl(0.025, 0.025, 0.72, M(0x2b2b2b, { metalness: 0.7, roughness: 0.4 })); leg.position.y = 0.37;
  const foot = cyl(0.22, 0.24, 0.025, leg.material, 24); foot.position.y = 0.013;
  g.add(top, leg, foot); return g;
}
export function chair(o = {}) {
  const g = new THREE.Group(); const fr = M(0x3a3a3a, { metalness: 0.6, roughness: 0.4 }); const seatM = M(o.color ?? 0xb0703a, { roughness: 0.8 });
  g.add(box(0.44, 0.04, 0.42, seatM, 0, 0.45, 0), box(0.44, 0.35, 0.03, seatM, 0, 0.75, -0.22));
  for (const [x, z] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) { const l = cyl(0.012, 0.012, 0.45, fr, 8); l.position.set(x, 0.225, z); g.add(l); }
  for (const x of [-0.2, 0.2]) { const l = cyl(0.012, 0.012, 0.45, fr, 8); l.position.set(x, 0.68, -0.21); g.add(l); }
  return g;
}
export function teaGlass() {
  const g = new THREE.Group();
  const gl = cyl(0.03, 0.024, 0.09, new THREE.MeshStandardMaterial({ color: 0xb8741e, transparent: true, opacity: 0.8, roughness: 0.05 }), 16); gl.position.y = 0.045;
  const mint = new THREE.Mesh(new THREE.IcosahedronGeometry(0.025, 0), M(0x3c8a35, { flatShading: true })); mint.position.y = 0.1;
  g.add(gl, mint); return g;
}
export function cup() { const g = new THREE.Group(); const c = cyl(0.04, 0.03, 0.06, M(0xffffff, { roughness: 0.3 })); c.position.y = 0.03; const s = cyl(0.07, 0.07, 0.01, c.material); g.add(c, s); return g; }

// ---------- people (faceless, stylised but real-sized) ----------
const SKIN = [0xd9a77f, 0xc98f66, 0xe6bb94];
export function seated(o = {}) {
  const g = new THREE.Group();
  const shirt = M(o.shirt ?? 0x3d6fb6), pants = M(o.pants ?? 0x2d3340), skin = M(o.skin ?? SKIN[0], { roughness: 0.6 }), shoe = M(0x1a1a1a, { roughness: 0.5 });
  const hip = 0.5, sh = 1.02;
  // legs
  for (const s of [-1, 1]) {
    g.add(limb(v(0.1 * s, hip, 0), v(0.12 * s, hip + 0.02, 0.42), 0.075, pants));
    g.add(limb(v(0.12 * s, hip + 0.02, 0.42), v(0.12 * s, 0.1, 0.46), 0.06, pants));
    const f = box(0.1, 0.07, 0.24, shoe, 0.12 * s, 0.035, 0.52); g.add(f);
  }
  // torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.38, 6, 16), o.robe ? M(o.robe) : shirt); torso.scale.set(1.05, 1, 0.72);
  torso.position.set(0, (hip + sh) / 2 + 0.06, -0.02); torso.rotation.x = o.lean ?? 0.08; torso.castShadow = true; g.add(torso);
  if (o.robe) { const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.5, 20), M(o.robe)); skirt.position.set(0, 0.5, 0.18); skirt.rotation.x = 1.3; g.add(skirt); }
  // neck + head
  const neck = cyl(0.05, 0.055, 0.1, skin); neck.position.set(0, sh + 0.1, 0.01); g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 24), skin); head.scale.set(0.92, 1.08, 1); head.position.set(0, sh + 0.25, 0.03 + (o.headFwd ?? 0)); head.rotation.x = o.headDown ?? 0.35; head.castShadow = true; g.add(head);
  g.userData.head = head;
  if (o.hood) {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 24), M(o.shirt, { roughness: 0.95 })); hood.scale.set(1, 1.1, 1.05); hood.position.copy(head.position).add(v(0, 0.02, -0.02)); g.add(hood);
    const hole = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x07080a })); hole.scale.set(0.95, 1.1, 0.5); hole.position.copy(head.position).add(v(0, -0.01, 0.1)); g.add(hole);
  } else if (o.cap) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(o.cap)); cap.position.copy(head.position).add(v(0, 0.03, 0)); g.add(cap);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.117, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M(o.hair ?? 0x1b1714, { roughness: 0.9 }));
    hair.position.copy(head.position).add(v(0, 0.01, -0.01)); hair.rotation.x = -0.25; g.add(hair);
  }
  // arms to hand targets (local)
  const hands = o.hands || [v(-0.12, 0.9, 0.32), v(0.12, 0.9, 0.32)];
  [-1, 1].forEach((s, i) => {
    const shp = v(0.21 * s, sh - 0.04, -0.02), hand = hands[i];
    const elbow = v(0.24 * s, (sh + hand.y) / 2 - 0.16, (shp.z + hand.z) / 2 - 0.02);
    g.add(limb(shp, elbow, 0.055, o.robe ? M(o.robe) : shirt), limb(elbow, hand, 0.045, o.robe ? M(o.robe) : shirt));
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), skin); hm.position.copy(hand); hm.scale.set(0.9, 0.7, 1.2); g.add(hm);
  });
  return g;
}
export function standing(o = {}) {
  const g = new THREE.Group();
  const shirt = M(o.shirt ?? 0xf3f3f0), pants = M(o.pants ?? 0x1c1d21), skin = M(o.skin ?? SKIN[1], { roughness: 0.6 });
  for (const s of [-1, 1]) { g.add(limb(v(0.1 * s, 0.95, 0), v(0.1 * s, 0.1, 0.02), 0.075, pants)); g.add(box(0.1, 0.07, 0.25, M(0x111111), 0.1 * s, 0.035, 0.06)); }
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 6, 16), shirt); torso.scale.set(1.05, 1, 0.72); torso.position.y = 1.25; torso.castShadow = true; g.add(torso);
  if (o.vest) { const ve = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.3, 6, 16), M(o.vest)); ve.scale.set(1.06, 1, 0.74); ve.position.y = 1.2; g.add(ve);
    const ap = box(0.36, 0.55, 0.02, M(o.vest), 0, 0.82, 0.13); g.add(ap); }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 24), skin); head.scale.set(0.92, 1.08, 1); head.position.y = 1.72; head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.117, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M(0x222222)); hair.position.y = 1.73; hair.rotation.x = -0.25; g.add(hair);
  const hands = o.hands || [v(-0.25, 0.85, 0.05), v(0.25, 0.85, 0.05)];
  [-1, 1].forEach((s, i) => { const shp = v(0.21 * s, 1.48, 0); const hand = hands[i]; const el = v(0.25 * s, 1.15, (hand.z) / 2);
    g.add(limb(shp, el, 0.055, shirt), limb(el, hand, 0.045, shirt)); const hm = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), skin); hm.position.copy(hand); g.add(hm); });
  if (o.tray) { const tr = cyl(0.2, 0.2, 0.015, M(0xc9ccd1, { metalness: 0.9, roughness: 0.25 }), 28); tr.position.copy(hands[1]).add(v(0, 0.04, 0)); g.add(tr);
    const tg = teaGlass(); tg.position.copy(tr.position).add(v(0.05, 0.01, 0)); g.add(tg); }
  return g;
}

// ---------- street props ----------
export function taxi(color = 0xb3261e) {
  const g = new THREE.Group(); const paint = M(color, { roughness: 0.3, metalness: 0.4 });
  const body = K.rbox(3.7, 0.7, 1.65, 0.2, paint); body.position.y = 0.6; g.add(body);
  const cab = K.rbox(2.0, 0.62, 1.5, 0.18, paint); cab.position.set(-0.15, 1.18, 0); g.add(cab);
  const gl = M(0x1c2630, { roughness: 0.05, metalness: 0.8 });
  g.add(box(1.85, 0.46, 1.52, gl, -0.15, 1.2, 0), box(0.05, 0.45, 1.3, gl, 0.85, 1.18, 0));
  const sign = K.rbox(0.5, 0.16, 0.25, 0.04, M(0xf0f0f0)); sign.position.set(-0.1, 1.58, 0); g.add(sign);
  for (const [x, z] of [[-1.2, -0.8], [1.2, -0.8], [-1.2, 0.8], [1.2, 0.8]]) {
    const wh = cyl(0.32, 0.32, 0.22, M(0x161616, { roughness: 0.8 }), 24); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.32, z); g.add(wh);
    const hub = cyl(0.16, 0.16, 0.24, M(0xb0b4b8, { metalness: 0.9, roughness: 0.3 }), 16); hub.rotation.x = Math.PI / 2; hub.position.copy(wh.position); g.add(hub);
  }
  for (const z of [-0.55, 0.55]) { const l = box(0.05, 0.12, 0.3, new THREE.MeshBasicMaterial({ color: 0xfff6dc }), 1.86, 0.7, z); g.add(l); }
  return g;
}
export function lamp(h = 5.5) {
  const g = new THREE.Group(); const m = M(0x1f3a31, { metalness: 0.5, roughness: 0.5 });
  const pole = cyl(0.06, 0.09, h, m, 12); pole.position.y = h / 2; g.add(pole);
  const arm = box(1.2, 0.06, 0.06, m, 0.55, h - 0.1, 0); g.add(arm);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.3, 16), m); head.position.set(1.1, h - 0.3, 0); g.add(head);
  return g;
}
export function palm(h = 7) {
  const g = new THREE.Group(); const bark = M(0x8a6b4a, { roughness: 1 });
  for (let i = 0; i < 10; i++) { const s = cyl(0.17 - i * 0.004, 0.19 - i * 0.004, h / 10 + 0.02, bark, 10); s.position.set(Math.sin(i * 0.3) * 0.05, i * h / 10 + h / 20, 0); g.add(s); }
  const leafM = M(0x3f6b2c, { side: THREE.DoubleSide, roughness: 0.8 });
  for (let i = 0; i < 12; i++) {
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.quadraticCurveTo(1.4, 0.35, 2.8, 0); shape.quadraticCurveTo(1.4, -0.35, 0, 0);
    const leaf = new THREE.Mesh(new THREE.ShapeGeometry(shape, 12), leafM);
    const pos = leaf.geometry.attributes.position; for (let k = 0; k < pos.count; k++) { const x = pos.getX(k); pos.setZ(k, -0.12 * x * x); }
    leaf.geometry.computeVertexNormals();
    leaf.rotation.set(-Math.PI / 2 + 0.25, 0, 0); const p = new THREE.Group(); p.add(leaf); p.rotation.y = i / 12 * Math.PI * 2; p.rotation.z = 0.1 * (i % 3);
    p.position.y = h; leaf.castShadow = true; g.add(p);
  }
  return g;
}
export function plant() {
  const g = new THREE.Group(); const pot = cyl(0.22, 0.17, 0.4, M(0x9c5a35), 20); pot.position.y = 0.2; g.add(pot);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 + 0.05 * (i % 2), 1), M(0x4f7d33, { flatShading: true })); b.position.set(Math.sin(i * 1.3) * 0.12, 0.55 + i * 0.06, Math.cos(i * 1.3) * 0.12); b.castShadow = true; g.add(b); }
  return g;
}

// small real-size devices built from the kit (scaled)
export function phone() { const p = K.phone(); p.scale.setScalar(0.0082); return p; }
export function laptop() { const l = K.laptop({ open: 0.3 }); l.scale.setScalar(0.02); return l; }

export function cam(fov = 45) { return new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.02, 400); }
