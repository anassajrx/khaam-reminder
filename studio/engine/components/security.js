// components/security.js — Wi-Fi security camera, CCTV feeds & video wall, door corridor, scanning drones.
import * as K from '../kit3d.js';
const { THREE } = K;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });

// Small indoor Wi-Fi camera (white body, black lens). Faces +z. userData: led (material), lens (Object3D at the lens), pivot.
export function wifiCam(o = {}) {
  const g = new THREE.Group(); const white = M(o.color ?? 0xf2f2f0, { roughness: 0.35 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.02, 24), white); base.position.y = 0.01; g.add(base);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), white); neck.position.y = 0.045; g.add(neck);
  const pivot = new THREE.Group(); pivot.position.y = 0.09; g.add(pivot);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 32, 24), white); head.scale.set(1, 0.95, 1.05); head.castShadow = true; pivot.add(head);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.036, 32), M(0x0b0c0f, { roughness: 0.2, metalness: 0.5 })); face.position.z = 0.051; pivot.add(face);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.014, 24), new THREE.MeshStandardMaterial({ color: 0x1a2a44, roughness: 0.05, metalness: 0.9, emissive: 0x0a1424 })); lens.position.z = 0.0525; pivot.add(lens);
  const ledM = new THREE.MeshBasicMaterial({ color: 0x2bd46a }); const led = new THREE.Mesh(new THREE.CircleGeometry(0.004, 12), ledM); led.position.set(0, -0.022, 0.0525); pivot.add(led);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8), white); ant.position.set(0.035, 0.06, -0.02); ant.rotation.z = -0.3; pivot.add(ant);
  g.userData = { led: ledM, lens, pivot }; return g;
}

// ---------- CCTV feeds (canvas 320×180) ----------
const FEEDS = ['street', 'shop', 'parking', 'garden', 'office', 'warehouse', 'kitchen', 'babyroom', 'corridor', 'gate', 'cafe', 'pool'];
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function drawFeed(g, kind, n, o = {}) {
  const W = g.canvas.width, H = g.canvas.height; g.setTransform(1, 0, 0, 1, 0, 0);
  const pal = { street: ['#4a4f57', '#6c7480'], shop: ['#5b4a3a', '#a08868'], parking: ['#3b3f45', '#5a5f66'], garden: ['#3d5a3a', '#6f8f5a'], office: ['#55606b', '#9aa5ae'], warehouse: ['#4b4237', '#7a6a55'],
    kitchen: ['#6b5a4a', '#c2ad8e'], babyroom: ['#6a5d70', '#b8a8bf'], corridor: ['#4d4d55', '#8a8a95'], gate: ['#41474d', '#6d757d'], cafe: ['#5a3f30', '#b08a60'], pool: ['#2f5d6b', '#5fa8b8'] }[kind] || ['#444', '#777'];
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, pal[1]); gr.addColorStop(1, pal[0]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // simple perspective scene: floor lines + a few blocks (generic, unidentifiable)
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(W / 2 + i * 12, H * 0.45); g.lineTo(W / 2 + i * 70, H); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 4; i++) { const x = (n * 37 + i * 83) % (W - 60), h = 30 + ((n + i) * 17) % 50; g.fillRect(x, H * 0.45 - h * 0.5, 40 + (i * 13) % 30, h); }
  if (kind === 'street' || kind === 'parking') { g.fillStyle = 'rgba(200,40,40,.7)'; g.fillRect((n * 53) % (W - 60), H * 0.7, 54, 20); }
  // overlay: grain, scanlines, timestamp, REC
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.08})`; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
  drawFeedOverlay(g, `CAM ${String(n).padStart(3, '0')}`, o.time ?? '14:32:07', o.rec ?? true);
}
export function drawFeedOverlay(g, label, time, rec = true) {
  const W = g.canvas.width; const s = W / 320;
  g.font = `700 ${12 * s}px monospace`; g.textAlign = 'left'; g.direction = 'ltr';
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(6 * s, 6 * s, 74 * s, 16 * s); g.fillStyle = '#fff'; g.fillText(label, 10 * s, 18 * s);
  g.textAlign = 'right'; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(W - 90 * s, 6 * s, 84 * s, 16 * s); g.fillStyle = '#fff'; g.fillText(time, W - 10 * s, 18 * s);
  if (rec) { g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(12 * s, g.canvas.height - 14 * s, 5 * s, 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('LIVE', 21 * s, g.canvas.height - 9 * s); }
}

// Video wall: cols×rows tiles on a gently curved surface (faces +z). userData.tiles[i] = {mesh, ctx, tex, kind}
export function videoWall(o = {}) {
  const { cols = 12, rows = 8, tw = 1.6, th = 0.9, gap = 0.06, curve = 0.05 } = o;
  const g = new THREE.Group(); const tiles = [];
  const frameM = M(0x0c0d10, { roughness: 0.4, metalness: 0.5 });
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, kind = FEEDS[(i * 7 + r) % FEEDS.length];
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; const ctx = cv.getContext('2d'); drawFeed(ctx, kind, i + 1);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(tw, th), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    const x = (c - (cols - 1) / 2) * (tw + gap), y = (r - (rows - 1) / 2) * (th + gap), a = x * curve;
    mesh.position.set(Math.sin(a) / curve, y, -(1 - Math.cos(a)) / curve); mesh.rotation.y = -a;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(tw + gap, th + gap), frameM); back.position.copy(mesh.position); back.rotation.copy(mesh.rotation); back.translateZ(-0.01);
    g.add(back, mesh); tiles.push({ mesh, ctx, tex, kind, n: i + 1 });
  }
  g.userData.tiles = tiles; return g;
}

// A corridor of doors on both walls receding along -z (aisle in the middle for the camera).
// userData.pos[i] = door base position, userData.side[i] = ±1 (+1 = right wall, facing -x)
export function doorField(o = {}) {
  const { rows = 3, depth = 30, width = 4.4, sy = 2.6, sz = 1.7 } = o;
  const g = new THREE.Group();
  const leafG = new THREE.BoxGeometry(0.9, 2.0, 0.06), frameG = new THREE.BoxGeometry(1.1, 2.2, 0.08), lightG = new THREE.BoxGeometry(0.7, 0.07, 0.03);
  const leafM = M(0x3d5288, { roughness: 0.45, metalness: 0.3, emissive: 0x0c1838 }), frameM = M(0x1f2a44, { roughness: 0.5, emissive: 0x060c1c });
  const n = 2 * rows * depth; const leaves = new THREE.InstancedMesh(leafG, leafM, n), frames = new THREE.InstancedMesh(frameG, frameM, n), lights = new THREE.InstancedMesh(lightG, new THREE.MeshBasicMaterial({ color: 0xffffff }), n);
  const wallM = M(0x0e1424, { roughness: 0.8 });
  for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(depth * sz + 4, rows * sy + 1), wallM); w.position.set(sd * (width / 2 + 0.05), (rows * sy) / 2, -depth * sz / 2 + 1); w.rotation.y = -sd * Math.PI / 2; g.add(w); }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1); const pos = [], side = [];
  let k = 0;
  for (let d = 0; d < depth; d++) for (const sd of [-1, 1]) for (let r = 0; r < rows; r++) {
    const x = sd * width / 2, y = r * sy, z = -d * sz; pos.push(new THREE.Vector3(x, y, z)); side.push(sd);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -sd * Math.PI / 2);
    const at = (dx, dy, dz) => new THREE.Vector3(x - sd * dz, y + dy, z + dx);
    m.compose(at(0, 1.1, -0.02), q, one); frames.setMatrixAt(k, m); m.compose(at(0, 1.0, 0), q, one); leaves.setMatrixAt(k, m); m.compose(at(0, 2.27, 0.06), q, one); lights.setMatrixAt(k, m); k++;
  }
  g.add(frames, leaves, lights); g.userData = { pos, side, rows, depth, leaves, lights, frames };
  return g;
}

// Little scanning drone (white body, blue eye, spinning ring). Faces +z.
export function drone(o = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), M(0xe9edf2, { roughness: 0.3, metalness: 0.2 })); body.castShadow = true; g.add(body);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: o.eye ?? 0x4fc3ff })); eye.position.z = 0.13; g.add(eye);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 8, 40), M(0x9aa5b1, { metalness: 0.8, roughness: 0.3 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; g.add(ring);
  const k = K.key(0.012, 0xf5b82e); k.position.set(0.05, -0.2, 0.12); k.rotation.z = -1.2; g.add(k);
  g.userData = { eye, ring }; return g;
}
