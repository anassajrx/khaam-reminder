// components/photo.js — "your selfie vs the AI": portrait canvas (selfie / fake mugshot / blur / glitch / AI noise),
// giant photo panel, photo → 3D pixel blocks, one pixel → R G B pillars, wall of numbers, AI scan frames,
// protective shield dome, AI "brain" boxes, data void stage. Screens: social profile (phone), AI editor + MIT code (laptop).
import * as K from '../kit3d.js';
import { screenTex } from './office.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const FONT = K.FONT;
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- the selfie (pure function of opts → deterministic) ----------
// o: { mode: 'selfie'|'mugshot', blur: px, noise: 0..1 (AI view of the hidden perturbation), glitch: 0..1 (failed edit), t: seed }
// a real photo can replace the drawn selfie: await loadSelfie(url, crop) before building the world.
// crop = [x, y, w, h] in source pixels (3:4 portrait). Everything that uses portrait() then shows the real photo.
export let SELFIE = null;
export const IMG = {};   // named images loaded by the page (e.g. a real screenshot)
export async function loadImg(k, url) { const im = new Image(); im.src = url; await im.decode(); IMG[k] = im; }
export let FAKE = null;   // optional real 'fake' image (e.g. a CCTV still) → replaces the drawn cctvFake
export async function loadFake(url, cx = 0.5, cy = 0.5, zoom = 1) { const im = new Image(); im.src = url; await im.decode(); FAKE = { im, cx, cy, zoom }; }
export async function loadSelfie(url, crop) { const im = new Image(); im.src = url; await im.decode(); SELFIE = { im, crop: crop ?? [0, 0, im.width, im.height] }; }
export function portrait(g, o = {}) {
  const W = g.canvas.width, H = g.canvas.height, s = W / 384;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = o.blur ? `blur(${o.blur * s}px)` : 'none';
  if (SELFIE && o.mode !== 'mugshot') { g.drawImage(SELFIE.im, ...SELFIE.crop, 0, 0, W, H); g.filter = 'none'; overlays(g, o, W, H, s); g.restore(); return; }
  if (o.mode === 'mugshot') {
    g.fillStyle = '#c9ccd1'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(40,40,48,.55)'; g.lineWidth = 2 * s; g.fillStyle = 'rgba(40,40,48,.7)'; g.font = `600 ${13 * s}px ${FONT}`; g.textAlign = 'left';
    for (let i = 0; i < 9; i++) { const y = H * 0.08 + i * H * 0.1; g.beginPath(); g.moveTo(0, y); g.lineTo(W * (i % 2 ? 0.12 : 0.2), y); g.stroke(); g.fillText(String(200 - i * 10), W * 0.22, y + 5 * s); }
  } else {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5fa8e0'); gr.addColorStop(0.55, '#bfe0f2'); gr.addColorStop(0.56, '#2f8f9c'); gr.addColorStop(1, '#e9d3a5');
    g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(W * 0.8, H * 0.14, 26 * s, 0, 7); g.fill();
  }
  // shoulders + shirt
  g.fillStyle = '#e39a3b'; g.beginPath(); g.ellipse(W / 2, H * 1.02, W * 0.46, H * 0.3, 0, 0, 7); g.fill();
  g.fillStyle = '#c98a5d'; g.fillRect(W * 0.43, H * 0.6, W * 0.14, H * 0.12);
  // head
  g.fillStyle = '#d9a77f'; g.beginPath(); g.ellipse(W / 2, H * 0.45, W * 0.2, H * 0.19, 0, 0, 7); g.fill();
  g.fillStyle = '#2a1d16'; g.beginPath(); g.ellipse(W / 2, H * 0.32, W * 0.215, H * 0.1, 0, Math.PI, 0); g.fill(); g.fillRect(W * 0.285, H * 0.3, W * 0.43, H * 0.04);
  g.fillStyle = '#d9a77f'; g.beginPath(); g.ellipse(W * 0.3, H * 0.46, W * 0.03, H * 0.04, 0, 0, 7); g.ellipse(W * 0.7, H * 0.46, W * 0.03, H * 0.04, 0, 0, 7); g.fill();
  // eyes, brows, nose, smile
  for (const x of [0.42, 0.58]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(W * x, H * 0.43, W * 0.035, H * 0.017, 0, 0, 7); g.fill(); g.fillStyle = '#3b2a20'; g.beginPath(); g.arc(W * x, H * 0.43, W * 0.017, 0, 7); g.fill();
    g.strokeStyle = '#2a1d16'; g.lineWidth = 5 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * (x - 0.04), H * 0.395); g.lineTo(W * (x + 0.04), H * 0.39); g.stroke(); }
  g.strokeStyle = '#a9714f'; g.lineWidth = 4 * s; g.beginPath(); g.moveTo(W * 0.5, H * 0.44); g.lineTo(W * 0.48, H * 0.5); g.lineTo(W * 0.52, H * 0.505); g.stroke();
  g.strokeStyle = '#7a3b2b'; g.lineWidth = 6 * s; g.beginPath(); o.mode === 'mugshot' ? (g.moveTo(W * 0.44, H * 0.56), g.lineTo(W * 0.56, H * 0.56)) : g.arc(W / 2, H * 0.53, W * 0.07, 0.25, Math.PI - 0.25); g.stroke();
  if (o.mode === 'mugshot') { g.fillStyle = '#111'; K.roundRect(g, W * 0.26, H * 0.74, W * 0.48, H * 0.13, 6 * s); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${20 * s}px monospace`; g.textAlign = 'center'; g.fillText('N° 20481', W / 2, H * 0.795); g.font = `500 ${13 * s}px monospace`; g.fillText('POLICE · 05/12', W / 2, H * 0.84); }
  g.filter = 'none';
  overlays(g, o, W, H, s);
  g.restore();
}
function overlays(g, o, W, H, s) {
  // the hidden perturbation, amplified so we can "see what the AI sees"
  if (o.noise) { const n = 48, cw = W / n, ch = H / (n * H / W); for (let y = 0; y < H / cw; y++) for (let x = 0; x < n; x++) { const h1 = hash(x, y), h2 = hash(y + 9, x + 3);
    g.fillStyle = `rgba(${h1 > 0.5 ? 255 : 0},${h2 > 0.5 ? 220 : 40},${hash(x * 3, y * 7) > 0.5 ? 255 : 30},${(0.12 + 0.5 * h1 * h2) * o.noise})`; g.fillRect(x * cw, y * cw, cw, cw); } }
  // failed AI edit: smeared grey mess + block tearing
  if (o.glitch) { const k = o.glitch, t = Math.floor((o.t ?? 0) * 12);
    g.fillStyle = `rgba(128,128,128,${0.55 * k})`; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const y = hash(i, t) * H, h = (4 + hash(t, i) * 40) * s, dx = (hash(i + 5, t) - 0.5) * 120 * s * k;
      g.drawImage(g.canvas, 0, y, W, h, dx, y, W, h); g.fillStyle = `rgba(${hash(i, 1) * 255},${hash(i, 2) * 255},${hash(i, 3) * 255},${0.25 * k})`; g.fillRect(0, y, W, h * 0.5); }
    for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(${90 + hash(i, t + 1) * 80},${90 + hash(t, i + 2) * 80},${90 + hash(i + 3, t) * 80},${0.6 * k})`; g.fillRect(hash(i, t + 4) * W, hash(t + 5, i) * H, (10 + hash(i, 9) * 60) * s, (10 + hash(9, i) * 60) * s); } }
}
export function portraitCanvas(o = {}, w = 384, h = 512) { const c = document.createElement('canvas'); c.width = w; c.height = h; portrait(c.getContext('2d'), o); return c; }

// ---------- giant photo panel (faces +z). userData.draw(opts) redraws ----------
export function photoPanel(w = 3, h = 4) {
  const g = new THREE.Group(); const tex = screenTex(null, 768, 1024);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.06), new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 })); frame.position.z = -0.04; g.add(frame);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); g.add(pic);
  g.userData = { tex, pic, frame, w, h, key: null, draw(o = {}) { const k = JSON.stringify(o); if (k === g.userData.key) return; g.userData.key = k; portrait(tex.userData.ctx, o); tex.needsUpdate = true; } };
  g.userData.draw({}); return g;
}

// ---------- photo → pixel blocks: nx×ny boxes coloured from the selfie ----------
export function pixelBlocks(w = 3, h = 4, nx = 30, ny = 40) {
  const src = portraitCanvas({}, nx, ny); const d = src.getContext('2d').getImageData(0, 0, nx, ny).data;
  const cs = w / nx; const geo = new THREE.BoxGeometry(cs * 0.92, cs * 0.92, cs * 0.92);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({}), nx * ny);
  const cols = []; const c = new THREE.Color(); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = (j * nx + i) * 4; c.setRGB(d[p] / 255, d[p + 1] / 255, d[p + 2] / 255, THREE.SRGBColorSpace); mesh.setColorAt(j * nx + i, c); cols.push([d[p], d[p + 1], d[p + 2]]); }
  const base = (i) => { const x = i % nx, y = Math.floor(i / nx); return v(-w / 2 + cs * (x + 0.5), h / 2 - cs * (y + 0.5), 0); };
  mesh.userData = { nx, ny, cs, cols, base,
    // f(i, p) → {z, s, rx} per block
    set(f) { for (let i = 0; i < nx * ny; i++) { const p = base(i); const r = f(i, p) || {}; q.setFromEuler(new THREE.Euler(r.rx ?? 0, r.ry ?? 0, 0)); sc.setScalar(r.s ?? 1); m4.compose(p.add(v(r.dx ?? 0, r.dy ?? 0, r.z ?? 0)), q, sc); mesh.setMatrixAt(i, m4); } mesh.instanceMatrix.needsUpdate = true; },
    tint(f) { for (let i = 0; i < nx * ny; i++) { const k = cols[i]; const t = f(i); c.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, THREE.SRGBColorSpace); if (t) c.lerp(new THREE.Color(t[0]), t[1]); mesh.setColorAt(i, c); } mesh.instanceColor.needsUpdate = true; } };
  mesh.userData.set(() => ({})); return mesh;
}

// label plane with text (faces +z)
export function label(text, { w = 0.6, h = 0.24, color = '#fff', bg = null, size = 120, weight = 800, font = FONT } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(512 * w / h); c.height = 512; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
  m.userData.set = (s, col = color) => { if (m.userData.txt === s + col) return; m.userData.txt = s + col; g.clearRect(0, 0, c.width, c.height); if (bg) { g.fillStyle = bg; K.roundRect(g, 8, 8, c.width - 16, c.height - 16, 80); g.fill(); }
    g.fillStyle = col; g.font = `${weight} ${size * 4}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr'; g.fillText(s, c.width / 2, c.height / 2 + 10); t.needsUpdate = true; };
  m.userData.set(text); return m;
}

// one pixel split into its three numbers: R G B pillars (heights ∝ value), each with a number
export function rgbPillars(rgb = [217, 167, 127], { maxH = 1.6, w = 0.32 } = {}) {
  const g = new THREE.Group(); const cols = [0xff3b30, 0x34c759, 0x2f7bff];
  g.userData.bars = rgb.map((val, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, w), new THREE.MeshStandardMaterial({ color: cols[i], emissive: cols[i], emissiveIntensity: 0.6, roughness: 0.3 }));
    m.position.x = (i - 1) * (w + 0.12); g.add(m); const l = label(String(val), { w: 0.6, h: 0.26, size: 110, font: 'monospace' }); l.position.x = m.position.x; g.add(l); return { m, l };
  });
  g.userData.set = (vals, k = 1) => g.userData.bars.forEach(({ m, l }, i) => { const h = Math.max(0.001, vals[i] / 255 * maxH * k); m.scale.y = h; m.position.y = h / 2; l.position.y = h + 0.2; l.visible = k > 0.3; l.userData.set(String(Math.round(vals[i]))); });
  g.userData.set(rgb); return g;
}

// wall of numbers: the selfie as a table of R,G,B triples. userData.draw({bump, hl}) bump = per-cell +/- tweak shown
export function numberWall(w = 3, h = 4, nx = 12, ny = 16) {
  const tex = screenTex(null, 1152, 1536); const g = tex.userData.ctx; const src = portraitCanvas({}, nx, ny).getContext('2d').getImageData(0, 0, nx, ny).data;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  mesh.userData.draw = (o = {}) => { const key = JSON.stringify(o); if (mesh.userData.key === key) return; mesh.userData.key = key;
    const cw = 1152 / nx, ch = 1536 / ny; g.clearRect(0, 0, 1152, 1536);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = (j * nx + i) * 4; const r = src[p], gg = src[p + 1], b = src[p + 2];
      g.fillStyle = `rgba(${r},${gg},${b},${o.fill ?? 0.35})`; g.fillRect(i * cw + 2, j * ch + 2, cw - 4, ch - 4);
      const d = o.bump ? [(hash(i, j) > 0.5 ? 1 : -1), (hash(j, i + 4) > 0.5 ? 1 : -1), (hash(i + 7, j) > 0.5 ? 1 : -1)] : [0, 0, 0];
      g.font = `700 ${ch * 0.24}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      [[r, '#ff6b62'], [gg, '#5fe08a'], [b, '#6aa8ff']].forEach(([val, col], k) => { g.fillStyle = d[k] && o.bump ? '#f7b928' : col; g.fillText(String(Math.max(0, Math.min(255, val + d[k] * (o.bump ?? 0)))), i * cw + cw / 2, j * ch + ch * (0.24 + k * 0.27)); }); }
    tex.needsUpdate = true; };
  mesh.userData.draw({}); return mesh;
}

// AI scan frame: glowing corner brackets (w×h, faces +z)
export function scanFrame(w = 0.6, h = 0.3, color = 0x4fe3ff) {
  const L = Math.min(w, h) * 0.35, pts = [];
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = sx * w / 2, y = sy * h / 2; pts.push(v(x, y, 0), v(x - sx * L, y, 0), v(x, y, 0), v(x, y - sy * L, 0)); }
  const m = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), toneMapped: false }));
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, toneMapped: false, depthWrite: false })); m.add(fill);
  // thicker look: 3 offset copies
  for (const d of [0.012, -0.012]) { const c = m.clone(false); c.geometry = m.geometry; c.material = m.material; c.position.set(d, d, 0); m.add(c); }
  return m;
}

// protective shield: hex-wire dome + soft glass. userData.set(k 0..1 grown, hit 0..1 ripple)
export function shieldDome(r = 2.6, color = 0x4fe3ff) {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  const wire = new THREE.Mesh(new THREE.SphereGeometry(r * 1.002, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.8), wireframe: true, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }));
  g.add(glass, wire); g.rotation.x = Math.PI / 2; // dome faces +z (in front of the photo)
  g.userData.set = (k = 1, hit = 0) => { g.visible = k > 0.001; g.scale.setScalar(Math.max(0.001, k)); glass.material.opacity = 0.08 + 0.25 * hit; wire.material.opacity = 0.5 + 0.5 * hit; };
  return g;
}

// AI "brain": rounded dark box with a glowing eye-lens on +z. userData.lens material
export function aiBox(color = 0x4fe3ff, name = 'IA') {
  const g = new THREE.Group();
  const body = K.rbox(0.9, 0.9, 0.9, 0.12, new THREE.MeshStandardMaterial({ color: 0x1b2130, roughness: 0.35, metalness: 0.6 })); g.add(body);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.5), toneMapped: false })); lens.position.z = 0.46; g.add(lens);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.28, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.5), toneMapped: false })); ring.position.z = 0.461; g.add(ring);
  const l = label(name, { w: 0.8, h: 0.26, size: 100 }); l.position.set(0, 0.68, 0); g.add(l);
  g.userData = { lens, ring, label: l }; return g;
}

// straight glowing beam from a to b (cylinder). userData.set(a, b, k)
export function beam(color = 0x4fe3ff, r = 0.035) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.4), transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false }));
  m.userData.set = (a, b, k = 1) => { const d = b.clone().sub(a); const L = d.length() * k; m.visible = L > 0.01; m.scale.set(1, Math.max(0.001, L), 1); m.position.copy(a).addScaledVector(d.normalize(), L / 2); m.quaternion.setFromUnitVectors(v(0, 1, 0), d); };
  return m;
}

// data void: dark stage with glowing grid floor, fog, rim lights. Returns { scene }
export function dataVoid(stage) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05070f); scene.fog = new THREE.Fog(0x05070f, 9, 30);
  scene.environment = stage.skyEnv('void', ['#05070f', '#0b1426', '#16244a']); scene.environmentIntensity = 0.35;
  scene.add(new THREE.HemisphereLight(0x6f8fd0, 0x05050a, 0.7));
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#070a14'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(79,227,255,.55)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); g.strokeStyle = 'rgba(79,227,255,.16)'; g.lineWidth = 1; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); t.colorSpace = THREE.SRGBColorSpace;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.6 })); fl.rotation.x = -Math.PI / 2; scene.add(fl);
  const key = new THREE.SpotLight(0xffffff, 40, 20, 0.5, 0.6, 1.5); key.position.set(3, 7, 7); key.target.position.set(0, 2, 0); scene.add(key, key.target);
  const rimA = new THREE.PointLight(0x4fe3ff, 18, 12, 1.6); rimA.position.set(-4, 3, -1.5); const rimB = new THREE.PointLight(0x9b5cff, 14, 12, 1.6); rimB.position.set(4, 3.5, -1.5); scene.add(rimA, rimB);
  // floating dust
  const N = 400, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (hash(i, 1) - 0.5) * 16; pos[i * 3 + 1] = hash(i, 2) * 7; pos[i * 3 + 2] = (hash(i, 3) - 0.5) * 12; }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: 0x9fdcff, size: 0.03, transparent: true, opacity: 0.7, toneMapped: false }));
  scene.add(dust); return { scene, floor: fl, dust };
}

// ---------- screens ----------
// phone (540×1140): generic social profile with a 3×4 photo grid; the selfie is the first tile
export function socialProfile(ph, o = {}) {
  const g = ph.userData.ctx, W = 540, H = 1140; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.direction = 'ltr';
  g.fillStyle = '#111'; g.font = `600 22px ${FONT}`; g.textAlign = 'left'; g.fillText('9:41', 30, 44); g.textAlign = 'right'; g.fillText('100%', W - 30, 44);
  g.textAlign = 'left'; g.font = `800 34px ${FONT}`; g.fillText('anass', 30, 110);
  const av = portraitCanvas({}, 160, 213); g.save(); g.beginPath(); g.arc(100, 210, 66, 0, 7); g.clip(); g.drawImage(av, 34, 150, 132, 176); g.restore();
  g.strokeStyle = '#e3a23b'; g.lineWidth = 5; g.beginPath(); g.arc(100, 210, 70, 0, 7); g.stroke();
  [['148', 'posts'], ['2 340', 'abonnés'], ['512', 'abonnements']].forEach(([n, l], i) => { g.textAlign = 'center'; g.fillStyle = '#111'; g.font = `800 30px ${FONT}`; g.fillText(n, 250 + i * 110, 205); g.font = `400 18px ${FONT}`; g.fillText(l, 250 + i * 110, 235); });
  g.fillStyle = '#eef0f3'; K.roundRect(g, 30, 300, W - 60, 56, 12); g.fill(); g.fillStyle = '#111'; g.font = `600 22px ${FONT}`; g.fillText('Modifier le profil', W / 2, 336);
  const cell = (W - 4) / 3, palettes = ['#e76f51', '#2a9d8f', '#e9c46a', '#264653', '#f4a261', '#8ab17d', '#b56576', '#457b9d', '#e5989b', '#6d597a', '#ffb703'];
  for (let i = 0; i < 12; i++) { const x = (i % 3) * (cell + 2), y = 390 + Math.floor(i / 3) * (cell + 2);
    if (i === 0) g.drawImage(portraitCanvas({}, 192, 256), 0, 32, 192, 192, x, y, cell, cell);
    else { g.fillStyle = palettes[i % palettes.length]; g.fillRect(x, y, cell, cell); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(x + cell * 0.5, y + cell * 0.45, cell * 0.18, 0, 7); g.fill(); } }
  if (o.sel) { g.strokeStyle = '#ff3b30'; g.lineWidth = 8; g.strokeRect(4, 394, cell - 8, cell - 8); g.fillStyle = 'rgba(255,59,48,.9)'; K.roundRect(g, cell / 2 - 60, 390 + cell - 64, 120, 48, 24); g.fill(); g.fillStyle = '#fff'; g.font = `700 22px ${FONT}`; g.textAlign = 'center'; g.fillText('⬇ copiée', cell / 2, 390 + cell - 32); }
  g.restore(); ph.userData.redraw();
}

// laptop (1024×672): a generic AI photo editor. o: { typed 0..1, out: null|'fake'|'glitch', prog 0..1, t }
export function aiEditor(g, o = {}) {
  const W = 1024, H = 672; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0f1220'; g.fillRect(0, 0, W, H); g.direction = 'ltr';
  g.fillStyle = '#1a1f33'; g.fillRect(0, 0, W, 64); g.fillStyle = '#b28cff'; g.font = `800 28px ${FONT}`; g.textAlign = 'left'; g.fillText('✦ IA Photo Edit', 28, 42);
  const pw = 300, ph = 400, y0 = 110;
  g.drawImage(portraitCanvas({ noise: o.protectedIn ? 0 : 0 }, pw, ph), 60, y0); g.strokeStyle = '#2c3350'; g.lineWidth = 4; g.strokeRect(60, y0, pw, ph);
  g.fillStyle = '#8b93b0'; g.font = `500 20px ${FONT}`; g.fillText('Photo', 60, y0 - 14); g.fillText('Résultat', W - 60 - pw, y0 - 14);
  g.fillStyle = '#b28cff'; g.font = `800 60px ${FONT}`; g.textAlign = 'center'; g.fillText('→', W / 2, y0 + ph / 2 + 20);
  const ox = W - 60 - pw; g.fillStyle = '#161a2b'; g.fillRect(ox, y0, pw, ph); g.strokeRect(ox, y0, pw, ph);
  if (o.out && (o.prog ?? 1) >= 1) { if (o.out === 'fake') { const cc = document.createElement('canvas'); cc.width = pw; cc.height = ph; cctvFake(cc.getContext('2d')); g.drawImage(cc, ox, y0); } else g.drawImage(portraitCanvas({ glitch: 1, t: o.t }, pw, ph), ox, y0); }
  else if (o.prog > 0) { g.fillStyle = '#b28cff'; g.fillRect(ox + 30, y0 + ph / 2, (pw - 60) * o.prog, 10); g.fillStyle = '#8b93b0'; g.font = `500 20px ${FONT}`; g.fillText('génération…', ox + pw / 2, y0 + ph / 2 - 20); }
  // prompt bar
  const prompt = 'lui en train de voler un magasin, caméra CCTV'; const n = Math.floor(prompt.length * (o.typed ?? 1));
  g.fillStyle = '#1a1f33'; K.roundRect(g, 60, 560, W - 120, 64, 16); g.fill(); g.fillStyle = '#e6e9f5'; g.font = `500 24px ${FONT}`; g.textAlign = 'left'; g.fillText(prompt.slice(0, n) + ((o.typed ?? 1) < 1 ? '|' : ''), 84, 600);
  g.restore();
}

// laptop (1024×672): the free MIT code running. o: { it, total, done }
export function shieldCode(g, o = {}) {
  const W = 1024, H = 672, it = o.it ?? 0, N = o.total ?? 200; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b0f14'; g.fillRect(0, 0, W, H); g.direction = 'ltr'; g.textAlign = 'left';
  g.fillStyle = '#7ee787'; g.font = `700 26px monospace`; g.fillText('$ python protect.py selfie.jpg', 30, 50);
  g.fillStyle = '#8b949e'; g.font = `500 21px monospace`; g.fillText('# code gratuit (recherche MIT) · cible : modèle IA', 30, 88);
  const lines = []; for (let i = Math.max(1, it - 9); i <= it; i++) lines.push(`étape ${String(i).padStart(3, ' ')}/${N}   ajuste chaque pixel  ±${(1 + (i * 7) % 3)}`);
  lines.forEach((l, i) => { g.fillStyle = i === lines.length - 1 ? '#f7b928' : '#79c0ff'; g.fillText(l, 30, 140 + i * 34); });
  g.fillStyle = '#1f2733'; g.fillRect(30, 520, W - 60, 26); g.fillStyle = '#4fe3ff'; g.fillRect(30, 520, (W - 60) * it / N, 26);
  g.fillStyle = '#e6edf3'; g.font = `700 24px monospace`; g.fillText(o.done ? '✓ selfie_protegee.jpg  (même image pour tes yeux)' : `${Math.round(100 * it / N)} %`, 30, 600);
  g.restore();
}

// ---------- inspired additions: CCTV fake, evidence corkboard, sketch marks, iteration ring, comparison card, repo page ----------
// the fake: black & white CCTV still of "you" robbing a store (pure canvas, deterministic)
export function cctvFake(g, o = {}) {
  const W = g.canvas.width, H = g.canvas.height, s = W / 384; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (FAKE) { const { im, cx, cy, zoom } = FAKE, a = W / H; let sw = im.height * a, sh = im.height; if (sw > im.width) { sw = im.width; sh = im.width / a; } sw /= zoom; sh /= zoom;
    const sx = Math.min(im.width - sw, Math.max(0, im.width * cx - sw / 2)), sy = Math.min(im.height - sh, Math.max(0, im.height * cy - sh / 2)); g.drawImage(im, sx, sy, sw, sh, 0, 0, W, H);
    g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(14 * s, H - 18 * s, 5 * s, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${14 * s}px monospace`; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText('REC', 24 * s, H - 13 * s);
    g.restore(); return; }
  g.fillStyle = '#5a5a5a'; g.fillRect(0, 0, W, H);
  for (let r = 0; r < 4; r++) { const y = H * (0.12 + r * 0.17); g.fillStyle = '#3a3a3a'; g.fillRect(W * 0.55, y, W * 0.45, H * 0.02);
    for (let i = 0; i < 9; i++) { g.fillStyle = ['#8a8a8a', '#b0b0b0', '#6e6e6e', '#9c9c9c'][(i + r) % 4]; g.fillRect(W * 0.56 + i * W * 0.048, y - H * 0.08, W * 0.04, H * 0.08); } }
  g.fillStyle = '#2e2e2e'; g.fillRect(0, H * 0.62, W * 0.55, H * 0.38); g.fillStyle = '#444'; g.fillRect(W * 0.08, H * 0.55, W * 0.2, H * 0.08); // counter + till
  g.fillStyle = '#7d7d7d'; g.fillRect(0, H * 0.86, W, H * 0.14);
  // the person (grey hoodie), head turned, hand in the till
  // hoodie silhouette (dark), hood behind the head, arm into the till
  g.fillStyle = '#4b4b4d'; g.beginPath(); g.moveTo(W * 0.2, H * 0.9); g.bezierCurveTo(W * 0.2, H * 0.6, W * 0.26, H * 0.5, W * 0.36, H * 0.47); g.lineTo(W * 0.5, H * 0.47);
  g.bezierCurveTo(W * 0.6, H * 0.5, W * 0.66, H * 0.6, W * 0.66, H * 0.9); g.closePath(); g.fill();
  g.fillStyle = '#3a3a3c'; g.beginPath(); g.ellipse(W * 0.42, H * 0.37, W * 0.135, H * 0.125, 0, 0, 7); g.fill();
  g.strokeStyle = '#4b4b4d'; g.lineWidth = 26 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * 0.3, H * 0.55); g.quadraticCurveTo(W * 0.22, H * 0.6, W * 0.16, H * 0.6); g.stroke();
  g.fillStyle = '#b9b9b9'; g.beginPath(); g.ellipse(W * 0.42, H * 0.38, W * 0.1, H * 0.095, 0, 0, 7); g.fill();
  for (const x of [0.39, 0.46]) { g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(W * x, H * 0.38, 3.2 * s, 0, 7); g.fill(); }
  if (SELFIE) { // the selfie's face, grey and low-res like a CCTV grab
    const [cx, cy, cw, ch] = SELFIE.crop; g.save(); g.beginPath(); g.ellipse(W * 0.42, H * 0.38, W * 0.105, H * 0.1, 0, 0, 7); g.clip();
    g.filter = 'grayscale(1) contrast(1.15) brightness(.9) blur(.6px)'; g.drawImage(SELFIE.im, cx + cw * 0.12, cy + ch * 0.02, cw * 0.76, ch * 0.78, W * 0.42 - W * 0.115, H * 0.38 - H * 0.105, W * 0.23, H * 0.235); g.filter = 'none'; g.restore(); }
  // scanlines, vignette, timestamp
  for (let y = 0; y < H; y += 3 * s) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y, W, 1.2 * s); }
  const vg = g.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.font = `700 ${14 * s}px monospace`; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText('CAM 03', 10 * s, 22 * s); g.textAlign = 'right'; g.fillText('05-12-2026 23:41:07', W - 10 * s, 22 * s);
  g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(14 * s, H - 18 * s, 5 * s, 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('REC', 24 * s, H - 13 * s);
  g.restore();
}

// evidence corkboard room: dark wall, corkboard with polaroids, sticky notes, red strings, warm spot.
// returns { scene, board, centre(Vector3), pin(obj, x, y, rot) }
export function evidenceWall(stage) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d0b0a);
  scene.environment = stage.skyEnv('cork', ['#0d0b0a', '#1c1814', '#2a221a']); scene.environmentIntensity = 0.35;
  scene.add(new THREE.HemisphereLight(0xffe6c4, 0x0a0806, 0.55));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshStandardMaterial({ color: 0x24201c, roughness: 0.95 })); wall.position.set(0, 2, -0.05); scene.add(wall);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'); g.fillStyle = '#9a6b40'; g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${hash(i, 1) > 0.5 ? '60,35,15' : '200,150,100'},${0.15 + hash(i, 2) * 0.25})`; g.fillRect(hash(i, 3) * 1024, hash(i, 4) * 640, 2 + hash(i, 5) * 4, 2 + hash(i, 6) * 3); }
  const ct = new THREE.CanvasTexture(c); ct.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4, 0.06), [M2(0x5a3d22), M2(0x5a3d22), M2(0x5a3d22), M2(0x5a3d22), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.95 }), M2(0x5a3d22)]);
  board.position.set(0, 2.1, 0); scene.add(board);
  const pins = []; const add = (obj, x, y, rot = 0) => { obj.position.set(x, 2.1 + y, 0.04 + pins.length * 0.002); obj.rotation.z = rot; scene.add(obj);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), new THREE.MeshStandardMaterial({ color: 0xd6342c, roughness: 0.3 })); pin.position.set(x, 2.1 + y + (obj.userData.ph ?? 0.3) * 0.42, 0.09); scene.add(pin); pins.push(pin); return obj; };
  // polaroids + notes around the edges
  const cols = ['#e76f51', '#2a9d8f', '#e9c46a', '#457b9d', '#8ab17d', '#b56576', '#6d597a', '#f4a261'];
  [[-2.6, 1.3], [-1.6, 1.45], [1.7, 1.4], [2.7, 1.2], [-2.75, -0.2], [2.75, 0.0], [-2.5, -1.4], [-1.4, -1.5], [1.5, -1.45], [2.6, -1.35], [-0.7, 1.55], [0.6, -1.6]].forEach(([x, y], i) => {
    if (i % 3 === 2) { const n = note(['#ffe066', '#ff9fb2', '#9be7ff'][i % 3]); add(n, x, y, (hash(i, 7) - 0.5) * 0.3); }
    else { const p = polaroid((gg, w, h) => { gg.fillStyle = cols[i % cols.length]; gg.fillRect(0, 0, w, h); gg.fillStyle = 'rgba(255,255,255,.3)'; gg.beginPath(); gg.arc(w / 2, h * 0.45, w * 0.2, 0, 7); gg.fill(); gg.fillRect(w * 0.25, h * 0.7, w * 0.5, h * 0.3); }, 0.62); add(p, x, y, (hash(i, 8) - 0.5) * 0.35); } });
  // red strings between some pins
  const S = (a, b) => { const A = pins[a].position, B = pins[b].position, d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, d.length(), 6), new THREE.MeshStandardMaterial({ color: 0xb0201a, roughness: 0.6 }));
    m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize()); scene.add(m); };
  [[0, 4], [1, 7], [2, 5], [3, 9], [6, 0]].forEach(([a, b]) => S(a, b));
  const spot = new THREE.SpotLight(0xffd9a8, 11, 14, 0.7, 0.6, 1.2); spot.position.set(0.8, 4.8, 4.2); spot.target.position.set(0, 2.1, 0); spot.castShadow = true; scene.add(spot, spot.target);
  return { scene, board, centre: v(0, 2.1, 0.06), pin: add };
}
const M2 = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
// polaroid: white card with a picture drawn by draw(g, w, h). w in metres. userData.ph = height. userData.tex for redraws
export function polaroid(draw, w = 1.0) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 610; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const h = w * 610 / 512;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.15 }));
  m.userData = { ph: h, redraw(fn) { g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, 512, 610); g.save(); g.translate(28, 28); g.beginPath(); g.rect(0, 0, 456, 456); g.clip(); fn(g, 456, 456); g.restore(); t.needsUpdate = true; } };
  m.userData.redraw(draw); m.castShadow = true; return m;
}
function note(color) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(40,40,60,.55)'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(30, 60 + i * 45); g.lineTo(60 + hash(i, color.length) * 160, 60 + i * 45); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.userData.ph = 0.42; return m; }

// hand-drawn yellow ellipse + label (like a marker sketch). Faces +z. userData.set(text, k draw-on 0..1)
export function sketchMark(w = 0.8, h = 0.3, text = '', color = '#f7b928') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, w * 0.8), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
  m.userData.set = (txt = text, k = 1) => { const key = txt + Math.round(k * 30); if (m.userData.key === key) return; m.userData.key = key; g.clearRect(0, 0, 1024, 512);
    g.strokeStyle = color; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); const rx = 1024 / 1.6 / 2 * 0.96, ry = rx * h / w;
    for (let a = 0; a <= Math.PI * 2.15 * k; a += 0.05) { const wob = 1 + 0.04 * Math.sin(a * 3 + 1); const x = 512 + Math.cos(a - 0.4) * rx * wob, y = 256 + Math.sin(a - 0.4) * ry * wob; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    if (txt && k > 0.6) { g.fillStyle = color; g.font = `700 64px ${FONT}`; g.textAlign = 'left'; g.direction = 'rtl'; g.fillText(txt, 512 + rx + 20, 256 + 20); } t.needsUpdate = true; };
  m.userData.set(text, 1); return m;
}

// iteration ring: circular arrow around the photo + counter label. userData.set(n, spin)
export function iterRing(r = 2.6, color = 0xf7b928) {
  const g = new THREE.Group(); const curve = new THREE.EllipseCurve(0, 0, r, r * 1.2, 0.3, Math.PI * 2 - 0.1);
  const pts = curve.getPoints(120).map(p => v(p.x, p.y, 0));
  const rot = new THREE.Group(); g.add(rot);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.03, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), toneMapped: false })); rot.add(tube);
  const end = pts[pts.length - 1], prev = pts[pts.length - 4]; const head = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 12), tube.material);
  head.position.copy(end); head.quaternion.setFromUnitVectors(v(0, 1, 0), end.clone().sub(prev).normalize()); rot.add(head);
  const lbl = label('0', { w: 1.4, h: 0.5, size: 120, font: 'monospace' }); lbl.position.set(0, -r * 1.2 - 0.5, 0); g.add(lbl);
  g.userData.set = (n, spin = 0) => { lbl.userData.set(String(n)); rot.rotation.z = -spin; };
  return g;
}

// comparison card (1024×1100): Original → IA → fake  /  Protected → IA → broken. o: { k: 0..1 second row reveal, t }
export function compareCard(g, o = {}) {
  const W = g.canvas.width, H = g.canvas.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, H); g.direction = 'rtl';
  const row = (y, title, img1, img2, ok) => { g.fillStyle = '#fff'; K.roundRect(g, 30, y, W - 60, 500, 26); g.fill(); g.strokeStyle = ok ? '#1fa855' : '#e0383e'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#222'; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.fillText(title[0], 230, y + 70); g.fillText(title[1], W - 230, y + 70);
    g.drawImage(img1, 80, y + 100, 300, 370); g.drawImage(img2, W - 380, y + 100, 300, 370);
    g.fillStyle = '#333'; g.font = `800 60px ${FONT}`; g.fillText('→', W / 2, y + 280); g.font = `600 34px ${FONT}`; g.fillText('IA', W / 2, y + 340);
    g.fillStyle = ok ? '#1fa855' : '#e0383e'; g.beginPath(); g.arc(W - 90, y + 110, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 40px ${FONT}`; g.fillText(ok ? '✓' : '✕', W - 90, y + 124); };
  const sw = (fn) => { const c = document.createElement('canvas'); c.width = 300; c.height = 370; fn(c.getContext('2d')); return c; };
  row(30, ['الأصل', 'المزوّرة'], portraitCanvas({}, 300, 370), sw(gg => cctvFake(gg)), false);
  if ((o.k ?? 1) > 0) { g.globalAlpha = Math.min(1, o.k ?? 1); row(570, ['محمية', 'النتيجة'], portraitCanvas({}, 300, 370), portraitCanvas({ glitch: 1, t: o.t ?? 2 }, 300, 370), true); g.globalAlpha = 1; }
  g.restore();
}

// laptop (1024×672): a generic open-source code page (no real site branding)
export function repoPage(g, o = {}) {
  const W = 1024, H = 672; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.direction = 'ltr'; g.textAlign = 'left';
  g.fillStyle = '#f0f2f5'; g.fillRect(0, 0, W, 56); g.fillStyle = '#666'; g.font = `500 20px ${FONT}`; g.fillText('code.mit-research / photoguard', 30, 36);
  g.fillStyle = '#111'; g.font = `800 34px ${FONT}`; g.fillText('photoguard', 30, 110); g.fillStyle = '#1fa855'; K.roundRect(g, W - 190, 80, 160, 46, 10); g.fill(); g.fillStyle = '#fff'; g.font = `700 22px ${FONT}`; g.fillText('⬇ Code', W - 160, 111);
  g.fillStyle = '#555'; g.font = `400 20px ${FONT}`; g.fillText('Protège tes photos contre les retouches par IA · licence libre · gratuit', 30, 150);
  ['assets', 'demo', 'notebooks', 'protect.py', 'LICENSE', 'README.md'].forEach((f, i) => { const y = 200 + i * 66; g.fillStyle = i === (o.hl ?? 3) ? '#eaf3ff' : '#fff'; g.fillRect(30, y, W - 60, 60); g.strokeStyle = '#e3e6ea'; g.strokeRect(30, y, W - 60, 60);
    g.fillStyle = i < 3 ? '#5b8def' : '#888'; g.font = `500 24px ${FONT}`; g.fillText((i < 3 ? '📁 ' : '📄 ') + f, 50, y + 39); });
  g.restore();
}
