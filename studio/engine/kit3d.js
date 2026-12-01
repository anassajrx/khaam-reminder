// kit3d — building blocks for the studio's 3D explainer look
// (soft daylight, miniature world, giant everyday objects, warm sky, teal sea).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };

export const C = {
  sand: 0xdcc9a6, tile: 0xd2bd98, sea: 0x2f8f9c, slate: 0x3d434e, night: 0x23272f,
  gold: 0xf5b82e, green: 0x25d366, red: 0xe5484d, white: 0xf4f1ea, ink: 0x15181d,
};

export const FONT = '"Readex", "DejaVu Sans", sans-serif';

export async function loadFonts(base = '../fonts/') {
  const faces = [
    ['Readex', 'readex-pro-arabic-400-normal.woff2', 400],
    ['Readex', 'readex-pro-arabic-600-normal.woff2', 600],
    ['Readex', 'readex-pro-arabic-700-normal.woff2', 700],
    ['Readex', 'readex-pro-latin-400-normal.woff2', 400],
    ['Readex', 'readex-pro-latin-700-normal.woff2', 700],
  ];
  for (const [fam, file, weight] of faces) {
    const f = new FontFace(fam, `url(${base}${file})`, { weight: String(weight) });
    await f.load(); document.fonts.add(f);
  }
}

// ---------- renderer / stage ----------
export function makeStage(canvas, w, h) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const envs = {};
  const skyEnv = (mood, cols) => envs[mood] ||= pmrem.fromScene(skyScene(cols), 0.02).texture;
  return { renderer, env, skyEnv, w, h };
}

export function skyTexture(top = '#6ea6d8', mid = '#bcd6e6', horizon = '#f2d7a8') {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, horizon);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function skyScene([a, b, c]) {
  const s = new THREE.Scene();
  const sph = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.MeshBasicMaterial({ map: skyTexture(a, b, c), side: THREE.BackSide }));
  const sunD = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  sunD.position.set(-50, 60, 50); sunD.material.color.setScalar(6);
  s.add(sph, sunD); return s;
}

export function makeWorld(stage, opts = {}) {
  const scene = new THREE.Scene();
  const mood = opts.mood || 'day';
  const skies = {
    day: ['#5f9fd6', '#b9d5e8', '#f4dcb0', 0xeedbb8],
    gold: ['#6f93c4', '#e9c9a0', '#f6c983', 0xf0cf9e],
    dusk: ['#1d2a44', '#4c5a7a', '#c98a6a', 0x6b6680],
  };
  const [a, b, c, fog] = skies[mood];
  scene.background = skyTexture(a, b, c);
  scene.environment = stage.skyEnv(mood, [a, b, c]);
  scene.environmentIntensity = mood === 'dusk' ? 0.4 : 0.75;
  scene.fog = new THREE.Fog(fog, opts.fogNear ?? 140, opts.fogFar ?? 520);

  const hemi = new THREE.HemisphereLight(mood === 'dusk' ? 0x8090c0 : 0xdbe9ff, 0x8a7a5e, mood === 'dusk' ? 0.5 : 0.75);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(mood === 'dusk' ? 0xffb488 : 0xfff1dc, mood === 'dusk' ? 1.6 : 3.2);
  sun.position.set(-60, 90, 70);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = opts.shadowSize ?? 70;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 400 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  sun.target.position.set(opts.focusX ?? 0, 0, opts.focusZ ?? 0);
  sun.position.add(sun.target.position);
  scene.add(sun, sun.target);

  if (opts.sea !== false) scene.add(sea(mood));
  scene.add(horizonGlow(c));
  return { scene, sun, hemi };
}

export function sea(mood = 'day') {
  const geo = new THREE.PlaneGeometry(3000, 3000, 1, 1);
  const tex = rippleTexture();
  tex.repeat.set(90, 90);
  const mat = new THREE.MeshStandardMaterial({
    color: mood === 'dusk' ? 0x1d4d5a : 0x1f7f8c, roughness: 0.12, metalness: 0.3,
    normalMap: tex, normalScale: new THREE.Vector2(0.22, 0.22),
  });
  const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  return m;
}

function horizonGlow(col) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1400, 1400, 60, 64, 1, true), new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide, fog: false, transparent: true, opacity: 0 }));
  m.position.y = 10; return m;
}

function rippleTexture() {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); const img = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n * Math.PI * 2, v = y / n * Math.PI * 2;
    const dx = Math.cos(u * 3 + v) * 0.35 + Math.cos(u * 7 - v * 2) * 0.25 + Math.cos(u * 2 + v * 5) * 0.2;
    const dy = Math.sin(v * 4 + u) * 0.35 + Math.sin(v * 2 - u * 6) * 0.25 + Math.sin(v * 7 + u * 3) * 0.2;
    const i = (y * n + x) * 4;
    img.data[i] = 128 + dx * 60; img.data[i + 1] = 128 + dy * 60; img.data[i + 2] = 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- materials ----------
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });

export function tileTexture(base = '#cdb690', line = '#a8926c', tiles = 8) {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, n, n);
  const step = n / tiles;
  for (let i = 0; i < tiles; i++) for (let j = 0; j < tiles; j++) {
    const k = ((i * 7 + j * 13) % 5) / 5 - 0.5;
    g.fillStyle = `rgba(${k > 0 ? 255 : 90},${k > 0 ? 240 : 70},${k > 0 ? 210 : 40},${Math.abs(k) * 0.12})`;
    g.fillRect(i * step, j * step, step, step);
  }
  g.strokeStyle = line; g.lineWidth = 3;
  for (let i = 0; i <= tiles; i++) { g.beginPath(); g.moveTo(i * step, 0); g.lineTo(i * step, n); g.stroke(); g.beginPath(); g.moveTo(0, i * step); g.lineTo(n, i * step); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- props ----------
export function rbox(w, h, d, r, material) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), material);
  m.castShadow = true; m.receiveShadow = true; return m;
}

// A raised platform (pier / terrace) standing in the sea.
export function platform(w, d, h = 3, o = {}) {
  const g = new THREE.Group();
  const tex = tileTexture(o.base || '#cdb690', o.line || '#a8926c', 8);
  tex.repeat.set(w / 12, d / 12);
  const top = mat(0xffffff, { map: tex, roughness: 0.85 });
  const side = mat(o.side ?? 0xb9a37c, { roughness: 0.9 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side]);
  box.position.y = h / 2; box.castShadow = true; box.receiveShadow = true; g.add(box);
  if (o.edge) { // neon edge strip
    const e = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.25, d + 0.3), new THREE.MeshBasicMaterial({ color: o.edge }));
    e.position.y = h - 0.2; g.add(e);
  }
  g.userData.top = h;
  return g;
}

// Giant smartphone lying on its back. Screen is a canvas you can redraw.
export function phone(o = {}) {
  const W = o.w ?? 9, H = o.h ?? 19, T = o.t ?? 0.9;
  const g = new THREE.Group();
  const body = rbox(W, T, H, Math.min(0.42, T / 2 - 0.01), mat(o.body ?? 0x1b1e24, { roughness: 0.35, metalness: 0.4 }));
  body.position.y = T / 2; g.add(body);
  const canvas = document.createElement('canvas'); canvas.width = 540; canvas.height = 1140;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.6, H - 0.6),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screen.rotation.x = -Math.PI / 2; screen.position.y = T + 0.01; g.add(screen);
  g.userData = { canvas, tex, ctx: canvas.getContext('2d'), redraw: () => (tex.needsUpdate = true) };
  return g;
}

// A cube with a digit on its faces (like the numbered concrete caissons).
export function digitCube(d, s = 2.6, o = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = o.bg || '#efe6d2'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 246);
  g.fillStyle = o.fg || '#1b1e24'; g.font = `700 170px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(d), 128, 140);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = mat(0xffffff, { map: t, roughness: 0.6 });
  const cube = rbox(s, s, s, s * 0.12, m);
  return cube;
}

// Golden key made of simple solids. Lies along +x.
export function key(scale = 1, color = C.gold) {
  const g = new THREE.Group();
  const m = mat(color, { roughness: 0.28, metalness: 0.85 });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.75, 20, 48), m); bow.castShadow = true;
  const shaft = rbox(9, 1.1, 1.1, 0.3, m); shaft.position.x = 6.6;
  const t1 = rbox(1, 1.8, 1.1, 0.2, m); t1.position.set(9.3, -1.2, 0);
  const t2 = rbox(1, 1.2, 1.1, 0.2, m); t2.position.set(10.7, -0.9, 0);
  g.add(bow, shaft, t1, t2); g.scale.setScalar(scale);
  return g;
}

// Shield (extruded) — translucent green glass with a rim.
export function shield(size = 10, color = C.green) {
  const s = new THREE.Shape();
  s.moveTo(0, size * 0.62);
  s.bezierCurveTo(size * 0.25, size * 0.5, size * 0.42, size * 0.5, size * 0.5, size * 0.52);
  s.bezierCurveTo(size * 0.52, size * 0.05, size * 0.32, -size * 0.3, 0, -size * 0.55);
  s.bezierCurveTo(-size * 0.32, -size * 0.3, -size * 0.52, size * 0.05, -size * 0.5, size * 0.52);
  s.bezierCurveTo(-size * 0.42, size * 0.5, -size * 0.25, size * 0.5, 0, size * 0.62);
  const geo = new THREE.ExtrudeGeometry(s, { depth: size * 0.08, bevelEnabled: true, bevelThickness: size * 0.04, bevelSize: size * 0.04, bevelSegments: 6, curveSegments: 32 });
  geo.center();
  const glass = new THREE.MeshPhysicalMaterial({ color, roughness: 0.15, metalness: 0, transmission: 0.55, transparent: true, opacity: 0.85, thickness: 2, emissive: color, emissiveIntensity: 0.25 });
  const m = new THREE.Mesh(geo, glass); m.castShadow = true;
  return m;
}

// Faceless hooded figure (no face — just a dark hood opening).
export function hooded(o = {}) {
  const g = new THREE.Group();
  const cloth = mat(o.color ?? 0x2a2e36, { roughness: 0.9 });
  const pts = [[0, 0], [1.9, 0], [1.75, 1.2], [1.45, 3.4], [1.25, 4.6], [0.9, 5.3], [0, 5.4]].map(([x, y]) => new THREE.Vector2(x, y));
  const robe = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), cloth); robe.castShadow = true; g.add(robe);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 24), cloth); hood.position.y = 6.1; hood.scale.set(1, 1.12, 1.05); hood.castShadow = true; g.add(hood);
  const hole = new THREE.Mesh(new THREE.SphereGeometry(0.86, 32, 24), new THREE.MeshBasicMaterial({ color: 0x050608 }));
  hole.position.set(0, 5.95, 0.55); hole.scale.set(1, 1.15, 0.7); g.add(hole);
  const arm = rbox(0.8, 2.6, 0.8, 0.35, cloth); arm.position.set(1.2, 3.6, 0.9); arm.rotation.x = -0.9; g.add(arm);
  const arm2 = arm.clone(); arm2.position.x = -1.2; g.add(arm2);
  return g;
}

// Plain faceless person (white robe-less, rounded) — the "victim" side.
export function person(o = {}) {
  const g = new THREE.Group();
  const shirt = mat(o.shirt ?? 0xf0a03c, { roughness: 0.8 });
  const pants = mat(o.pants ?? 0x3f4f8a, { roughness: 0.85 });
  const skin = mat(o.skin ?? 0xf1d3b3, { roughness: 0.7 });
  const torso = rbox(2.6, 3, 1.5, 0.6, shirt); torso.position.y = 4.4; g.add(torso);
  const legL = rbox(1.05, 3, 1.1, 0.45, pants); legL.position.set(-0.65, 1.5, 0); g.add(legL);
  const legR = legL.clone(); legR.position.x = 0.65; g.add(legR);
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.1, 32, 24), skin); head.position.y = 6.8; head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.45), mat(0x1c1c1f)); hair.position.y = 6.9; g.add(hair);
  const armL = rbox(0.8, 2.8, 0.8, 0.35, shirt); armL.position.set(-1.7, 4.4, 0); g.add(armL);
  const armR = armL.clone(); armR.position.x = 1.7; g.add(armR);
  return g;
}

export function tower(h = 26) {
  const g = new THREE.Group();
  const steel = mat(0xb8bcc4, { roughness: 0.5, metalness: 0.6 });
  const red = mat(0xd9483b, { roughness: 0.6 });
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, h, 8), i % 2 ? steel : red);
    leg.position.set(Math.cos(a) * 1.2, h / 2, Math.sin(a) * 1.2); leg.rotation.set(Math.sin(a) * 0.06, 0, -Math.cos(a) * 0.06); leg.castShadow = true; g.add(leg);
  }
  for (let y = 2; y < h; y += 3) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25 - y * 0.012, 0.09, 6, 4), steel); ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 4; ring.position.y = y; g.add(ring);
  }
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    const pan = rbox(0.9, 3, 0.3, 0.1, mat(0xf2f2f2)); pan.position.set(Math.cos(a) * 1.3, h - 1.5, Math.sin(a) * 1.3); pan.rotation.y = -a + Math.PI / 2; g.add(pan);
  }
  return g;
}

// Glowing tube between two points with a lift (an arc).
export function arc(a, b, lift = 12, color = C.green, radius = 0.25, opacity = 1) {
  const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += lift;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, radius, 10, false),
    new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }));
  m.userData.curve = curve; return m;
}

// Flat floating label in 3D (speech bubble etc.)
export function bubble(text, o = {}) {
  const pad = 36, fs = o.fs ?? 64;
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = `600 ${fs}px ${FONT}`;
  const tw = g.measureText(text).width;
  c.width = Math.ceil(tw + pad * 2); c.height = fs + pad * 2;
  g.font = `600 ${fs}px ${FONT}`;
  g.fillStyle = o.bg || '#ffffff'; roundRect(g, 0, 0, c.width, c.height, 28); g.fill();
  g.fillStyle = o.fg || '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  g.fillText(text, c.width / 2, c.height / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = (o.h ?? 2.4) / c.height;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  sp.scale.set(c.width * s, c.height * s, 1);
  return sp;
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export function cam(w, h, fov = 38) {
  const c = new THREE.PerspectiveCamera(fov, w / h, 0.5, 2000); return c;
}

// project a world point to overlay pixels (for label tags with pointer lines)
export function toScreen(v, camera, w, h) {
  const p = v.clone().project(camera);
  return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h };
}

// ---------- shared camera helper ----------
// lift = how far above centre the look-target sits on screen (fraction of height), so subjects clear the caption.
export function look(cam, from, to, lift = 0.1) {
  cam.position.set(...from); cam.lookAt(...to);
  cam.setViewOffset(1080, 1920, 0, 1920 * lift, 1080, 1920);
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
}

// ---------- café / network props ----------
export function router(o = {}) {
  const g = new THREE.Group();
  const body = rbox(12, 3, 7, 1, mat(o.color ?? 0xf2f0ea, { roughness: 0.4 })); body.position.y = 1.5; g.add(body);
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: i < 4 ? 0x2bd46a : 0xf5b82e })); l.position.set(-3 + i * 1.5, 2.2, 3.55); g.add(l); }
  for (const x of [-4.5, 4.5]) { const a = rbox(0.9, 9, 0.9, 0.4, mat(0x2a2d33, { roughness: 0.5 })); a.position.set(x, 6.5, -2.5); a.rotation.z = x < 0 ? 0.18 : -0.18; g.add(a); }
  return g;
}

// Fan of Wi-Fi arcs (vertical, facing +z of the group). Rotate the group to aim it.
export function wifiRings(color = C.green, n = 3, r0 = 3, step = 3, o = {}) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o.opacity ?? 0.95 });
  for (let i = 0; i < n; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r0 + i * step, o.thick ?? 0.45, 10, 40, Math.PI / 2), m.clone());
    t.rotation.z = Math.PI / 4; t.material.opacity = (o.opacity ?? 0.95) * (1 - i * 0.18); g.add(t);
  }
  const dot = new THREE.Mesh(new THREE.SphereGeometry(r0 * 0.3, 16, 12), m); g.add(dot);
  return g;
}

export function laptop(o = {}) {
  const W = o.w ?? 16, D = o.d ?? 10.5;
  const g = new THREE.Group();
  const shell = mat(o.color ?? 0x2b2f36, { roughness: 0.4, metalness: 0.5 });
  const base = rbox(W, 0.7, D, 0.3, shell); base.position.y = 0.35; g.add(base);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(W - 2, D * 0.45), mat(0x15171b)); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.72, -D * 0.12); g.add(kb);
  const hinge = new THREE.Group(); hinge.position.set(0, 0.7, -D / 2); g.add(hinge);
  hinge.rotation.x = -(o.open ?? 0.32);
  const lid = rbox(W, D, 0.5, 0.25, shell); lid.position.set(0, D / 2, 0); hinge.add(lid);
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 672;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W - 1, D - 1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  scr.position.set(0, D / 2, 0.26); hinge.add(scr);
  g.userData = { canvas, tex, ctx: canvas.getContext('2d'), redraw: () => (tex.needsUpdate = true) };
  return g;
}

export function envelope(s = 1, o = {}) {
  const g = new THREE.Group();
  const paper = mat(o.color ?? 0xfbf7ee, { roughness: 0.85 });
  const body = rbox(5, 0.35, 3.4, 0.12, paper); g.add(body);
  const sh = new THREE.Shape(); sh.moveTo(-2.45, 0); sh.lineTo(2.45, 0); sh.lineTo(0, -1.9); sh.closePath();
  const flap = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(o.flap ?? 0xe9e1cf, { side: THREE.DoubleSide }));
  flap.rotation.x = -Math.PI / 2; flap.position.set(0, 0.19, -1.68);
  if (o.open) { flap.rotation.x = -Math.PI / 2 + 2.6; }
  g.add(flap);
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 20), mat(o.seal ?? C.red)); seal.position.set(0, 0.22, -0.05); if (!o.open) g.add(seal);
  g.traverse(m => m.isMesh && (m.castShadow = true));
  g.scale.setScalar(s); return g;
}

export function padlock(s = 1, color = C.green) {
  const g = new THREE.Group();
  const m = mat(color, { roughness: 0.3, metalness: 0.5 });
  const body = rbox(6, 5, 2.4, 0.6, m); body.position.y = 2.5; g.add(body);
  const sh = new THREE.Mesh(new THREE.TorusGeometry(2, 0.55, 14, 32, Math.PI), mat(0xc9ced6, { roughness: 0.25, metalness: 0.9 }));
  sh.position.y = 5.6; sh.castShadow = true; g.add(sh);
  for (const x of [-2, 2]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.2, 14), sh.material); leg.position.set(x, 5.2, 0); g.add(leg); }
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16), mat(0x10261a)); hole.rotation.x = Math.PI / 2; hole.position.set(0, 2.8, 1.21); g.add(hole);
  g.scale.setScalar(s); return g;
}

export function cafeTable(o = {}) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.35, 32), mat(o.top ?? 0xf4efe4, { roughness: 0.5 })); top.position.y = 4.4; top.castShadow = top.receiveShadow = true;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 4.3, 10), mat(0x2a2d33, { metalness: 0.5, roughness: 0.4 })); leg.position.y = 2.2;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.25, 24), leg.material); foot.position.y = 0.12;
  g.add(top, leg, foot);
  if (o.tea !== false) {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 1.3, 16), new THREE.MeshPhysicalMaterial({ color: 0xc98a2a, transmission: 0.4, roughness: 0.1, transparent: true, opacity: 0.85 }));
    glass.position.set(0.8, 5.2, 0.4); const mint = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), mat(0x3f8f3a, { flatShading: true })); mint.position.set(0.8, 6, 0.4);
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), mat(0xd9dde3, { metalness: 0.9, roughness: 0.2 })); pot.scale.y = 0.8; pot.position.set(-0.9, 5.25, -0.3);
    const lidc = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 16), pot.material); lidc.position.set(-0.9, 6.1, -0.3);
    g.add(glass, mint, pot, lidc);
  }
  g.traverse(m => m.isMesh && (m.castShadow = true));
  return g;
}

export function chair(color = 0xc0392b) {
  const g = new THREE.Group(); const m = mat(color, { roughness: 0.6 });
  const seat = rbox(2.6, 0.35, 2.6, 0.12, m); seat.position.y = 2.6; g.add(seat);
  const back = rbox(2.6, 2.6, 0.3, 0.12, m); back.position.set(0, 4, -1.15); g.add(back);
  for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 8), mat(0x2a2d33)); l.position.set(x, 1.3, z); g.add(l); }
  return g;
}
