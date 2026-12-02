// components/home.js — real-scale interiors (1 unit = 1 m): night bedroom/office, furniture, window with a city outside.
import * as K from '../kit3d.js';
import * as R from '../real.js';
const { THREE } = K;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// Interior scene with a mood: 'night' (dark blue ambience, warm lamp) or 'day'.
export function makeInterior(stage, o = {}) {
  const scene = new THREE.Scene();
  const night = (o.mood ?? 'night') === 'night';
  const cols = night ? ['#070b18', '#121b33', '#2a3350'] : ['#5f9fd6', '#b9d5e8', '#f4dcb0'];
  scene.background = new THREE.Color(night ? 0x070b16 : 0xbcd3e6);
  scene.environment = stage.skyEnv(night ? 'night-in' : 'day-in', cols); scene.environmentIntensity = night ? 0.35 : 0.6;
  scene.add(new THREE.HemisphereLight(night ? 0x5566aa : 0xdfeaff, 0x221a14, night ? 0.55 : 0.9));
  return { scene, night };
}

// Room box centred on x, from z=-d/2 (back wall, with window) to z=+d/2 (open side for the camera).
export function room(o = {}) {
  const { w = 5, d = 4, h = 2.7, wall = '#cfc4b4', floor = '#7a5232', win = { x: 0.6, w: 1.6, h: 1.3, y: 0.95 } } = o;
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: R.tex.wood(floor), roughness: 0.55 }); wood.map.repeat.set(3, 3);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), wood); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const wm = new THREE.MeshStandardMaterial({ map: R.tex.plaster(wall, [2, 1]), roughness: 0.95 });
  // back wall with a window hole (4 pieces)
  const z = -d / 2, x0 = win.x - win.w / 2, x1 = win.x + win.w / 2;
  g.add(box(x0 + w / 2, h, 0.12, wm, (-w / 2 + x0) / 2, h / 2, z));
  g.add(box(w / 2 - x1, h, 0.12, wm, (x1 + w / 2) / 2, h / 2, z));
  g.add(box(win.w, win.y, 0.12, wm, win.x, win.y / 2, z));
  g.add(box(win.w, h - win.y - win.h, 0.12, wm, win.x, (h + win.y + win.h) / 2, z));
  const frame = M(o.frame ?? 0x8d8a84, { roughness: 0.6 });
  g.add(box(win.w + 0.1, 0.06, 0.16, frame, win.x, win.y, z), box(win.w + 0.1, 0.06, 0.16, frame, win.x, win.y + win.h, z),
    box(0.06, win.h, 0.16, frame, x0, win.y + win.h / 2, z), box(0.06, win.h, 0.16, frame, x1, win.y + win.h / 2, z), box(0.04, win.h, 0.1, frame, win.x, win.y + win.h / 2, z));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(win.w, win.h), new THREE.MeshStandardMaterial({ color: 0x8fa6c0, transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0.9, depthWrite: false }));
  glass.position.set(win.x, win.y + win.h / 2, z + 0.01); g.add(glass);
  // curtains
  const cur = M(o.curtain ?? 0x6a2f3a, { roughness: 1 });
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, win.h + 0.5, 10, 1, false), cur); c.scale.z = 0.35; c.position.set(win.x + s * (win.w / 2 + 0.2), win.y + win.h / 2 + 0.1, z + 0.15); c.castShadow = true; g.add(c); }
  // side walls
  g.add(box(0.12, h, d, wm, -w / 2, h / 2, 0), box(0.12, h, d, wm, w / 2, h / 2, 0));
  g.add(box(w, 0.08, 0.02, M(0xe8e2d8), 0, 0.04, z + 0.07)); // skirting
  g.userData = { w, d, h, win: { ...win, z } };
  return g;
}

export function desk(o = {}) {
  const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ map: R.tex.wood(o.color ?? '#3d2a1e'), roughness: 0.5 });
  g.add(box(o.w ?? 1.4, 0.04, o.d ?? 0.7, wood, 0, 0.74, 0));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.05, 0.72, 0.05, M(0x1e1e1e, { metalness: 0.6, roughness: 0.4 }), x * ((o.w ?? 1.4) / 2 - 0.05), 0.36, z * ((o.d ?? 0.7) / 2 - 0.05)));
  return g;
}
export function officeChair(color = 0x23262c) {
  const g = new THREE.Group(); const m = M(color, { roughness: 0.7 });
  const seat = K.rbox(0.5, 0.08, 0.48, 0.03, m); seat.position.y = 0.48; g.add(seat);
  const back = K.rbox(0.48, 0.6, 0.06, 0.03, m); back.position.set(0, 0.85, -0.24); back.rotation.x = -0.08; g.add(back);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 10), M(0x999999, { metalness: 0.8, roughness: 0.3 })); pole.position.y = 0.26; g.add(pole);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = box(0.3, 0.03, 0.04, M(0x222222), Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15); leg.rotation.y = -a; g.add(leg); }
  return g;
}
export function bed(o = {}) {
  const g = new THREE.Group();
  g.add(box(1.0, 0.3, 2.0, M(0x4a3426), 0, 0.15, 0), box(0.96, 0.18, 1.95, M(o.sheet ?? 0xdcd6ca), 0, 0.39, 0));
  const blanket = K.rbox(1.0, 0.08, 1.2, 0.04, M(o.blanket ?? 0x2f4a6b)); blanket.position.set(0, 0.5, 0.35); g.add(blanket);
  const pillow = K.rbox(0.6, 0.12, 0.35, 0.06, M(0xf0ece4)); pillow.position.set(0, 0.54, -0.72); g.add(pillow);
  g.add(box(1.04, 0.8, 0.06, M(0x4a3426), 0, 0.4, -1.0));
  return g;
}
// desk lamp with a real light (warm). Returns group; userData.light
export function deskLamp(o = {}) {
  const g = new THREE.Group(); const m = M(o.color ?? 0x1d1d1d, { metalness: 0.5, roughness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.02, 20), m); base.position.y = 0.01; g.add(base);
  g.add(R.limb(new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0.03, 0.3, 0.02), 0.012, m), R.limb(new THREE.Vector3(0.03, 0.3, 0.02), new THREE.Vector3(0.18, 0.42, 0.06), 0.012, m));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 20, 1, true), M(o.shade ?? 0xc9a227, { side: THREE.DoubleSide, roughness: 0.5 })); shade.position.set(0.2, 0.38, 0.07); shade.rotation.z = -0.6; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c8 })); bulb.position.set(0.22, 0.35, 0.07); g.add(bulb);
  const sp = new THREE.SpotLight(0xffc98a, o.intensity ?? 6, 4, 0.9, 0.6, 1.4); sp.position.set(0.22, 0.36, 0.07); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0005;
  const tgt = new THREE.Object3D(); tgt.position.set(0.35, -0.5, 0.15); g.add(sp, tgt); sp.target = tgt;
  g.userData.light = sp; return g;
}
export function shelf(o = {}) {
  const g = new THREE.Group(); const wood = M(0x5a3d2b);
  for (const y of [0, 0.35]) g.add(box(0.9, 0.03, 0.22, wood, 0, y, 0));
  const cols = [0x8b2e2e, 0x2e5a8b, 0xd9b45a, 0x3f7f5a, 0x5d4a7a, 0xc0c0b8];
  for (let i = 0; i < 9; i++) { const hgt = 0.2 + (i % 3) * 0.04; g.add(box(0.05, hgt, 0.17, M(cols[i % cols.length]), -0.38 + i * 0.07, 0.015 + hgt / 2, 0)); }
  const pl = R.plant(); pl.scale.setScalar(0.45); pl.position.set(0.32, 0.37, 0); g.add(pl);
  return g;
}
export function poster(text = 'CODE', o = {}) {
  const t = canvasTex(384, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, o.a ?? '#4e4796'); gr.addColorStop(1, o.b ?? '#16132e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f7b928'; g.font = `700 80px ${K.FONT}`; g.textAlign = 'center'; g.fillText(text, w / 2, h / 2 + 30); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 6; g.strokeRect(20, 20, w - 40, h - 40); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); return m;
}

// A night facade across the street: random warm windows + one red "hacker" window. Faces +z. Returns {group, hacker: Vector3}.
export function nightFacade(o = {}) {
  const { w = 24, floors = 6, x0 = -12, z = -16, seed = 3 } = o; let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const g = new THREE.Group();
  const wall = M(0x2a2c35, { roughness: 1 }); const H = floors * 3 + 2; g.add(box(w, H, 1, wall, x0 + w / 2, H / 2, z - 0.5));
  const lit = new THREE.MeshBasicMaterial({ color: 0xffc77a }), dim = new THREE.MeshBasicMaterial({ color: 0x1a1d26 }), tv = new THREE.MeshBasicMaterial({ color: 0x7fa8ff });
  let hacker = null; const hf = o.hackerFloor ?? 2, hc = o.hackerCol ?? 4;
  for (let f = 0; f < floors; f++) for (let c = 0; c < Math.floor(w / 3); c++) {
    const x = x0 + 1.5 + c * 3, y = 2.2 + f * 3; const isH = f === hf && c === hc;
    const m = isH ? new THREE.MeshBasicMaterial({ color: 0xff3b3b }) : rnd() < 0.35 ? lit : rnd() < 0.15 ? tv : dim;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), m); p.position.set(x, y, z + 0.01); g.add(p);
    if (isH) { hacker = new THREE.Vector3(x, y, z); const hk = K.hooded({ color: 0x0b0b0e }); hk.scale.setScalar(0.17); hk.position.set(x + 0.1, y - 0.8, z - 0.2); hk.rotation.y = Math.PI; g.add(hk);
      const glow = new THREE.PointLight(0xff3030, 4, 6, 1.5); glow.position.set(x, y, z + 0.8); g.add(glow); }
  }
  for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); st.position.set(x0 + 3 + i * 6, 6, z + 8); g.add(st); }
  return { group: g, hacker };
}
