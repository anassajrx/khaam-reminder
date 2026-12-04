// components/bank.js — bank HQ tower ("the castle": windows = failles, bricks = patch), fence + gate, construction workers,
// AI drone swarm, ATM, card terminal (TPE), night city for top-down maps. Real scale (1 unit = 1 m). Generic, no brands.
import * as K from '../kit3d.js';
import * as R from '../real.js';
import { screenTex } from './office.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
// HDR boost per window colour so the bloom pass makes lit/red windows glow
const GLOW = { 0xffd9a0: 1.0, 0xff2a2a: 1.9, 0x6fc8ff: 1.5 };
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };

export const WIN = { dark: 0x1a2233, lit: 0xffd9a0, red: 0xff2a2a, zero: 0x0a0d14, blue: 0x6fc8ff };
const brickTex = () => screenTex((g, w, h) => { g.fillStyle = '#8a4a32'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9c7b0'; g.lineWidth = 4;
  for (let r = 0; r < 8; r++) { const y = r * h / 8; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let c = 0; c < 5; c++) { const x = (c + (r % 2) * 0.5) * w / 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h / 8); g.stroke(); } } }, 256, 256);

// Office tower. Faces +z. cols×floors windows on the front. userData: win(i,col,row) index, setWin(i, colorHex), winPos(i) world-ish local pos,
// brick(i, k) shows a brick patch (k 0..1 rises), sign. o: {w, d, floors, cols, fh, color, sign}
export function tower(o = {}) {
  const { w = 14, d = 10, floors = 12, cols = 8, fh = 3.2, color = 0x8f9aa6, sign = 'BANQUE' } = o;
  const g = new THREE.Group(); const H = floors * fh + 1.5;
  g.add(box(w, H, d, M(color, { roughness: 0.55, metalness: 0.3 }), 0, H / 2, 0));
  // vertical fins + floor bands
  const fin = M(0xc9d1da, { roughness: 0.4, metalness: 0.5 });
  for (let c = 0; c <= cols; c++) g.add(box(0.18, H, 0.3, fin, -w / 2 + c * (w / cols), H / 2, d / 2 + 0.1));
  for (let f = 0; f <= floors; f++) g.add(box(w, 0.22, 0.32, fin, 0, 1.5 + f * fh, d / 2 + 0.11));
  // windows (instanced, unlit colours)
  const ww = w / cols - 0.5, wh = fh - 0.8, n = cols * floors;
  const wins = new THREE.InstancedMesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n);
  const pos = []; const m4 = new THREE.Matrix4(); let i = 0;
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { const p = v(-w / 2 + (c + 0.5) * (w / cols), 1.5 + (f + 0.5) * fh, d / 2 + 0.02); pos.push(p); m4.makeTranslation(p.x, p.y, p.z); wins.setMatrixAt(i, m4); wins.setColorAt(i, new THREE.Color(WIN.dark)); i++; }
  g.add(wins);
  // lobby: glass + door
  g.add(box(w * 0.5, 1.3, 0.05, new THREE.MeshStandardMaterial({ color: 0x9fd0ff, emissive: 0x335577, roughness: 0.1, metalness: 0.6 }), 0, 0.75, d / 2 + 0.03));
  // sign on top
  const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 160; const s = sc.getContext('2d'); s.fillStyle = '#0f1b2d'; s.fillRect(0, 0, 1024, 160);
  s.fillStyle = '#f7b928'; s.font = `800 96px ${K.FONT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(sign, 512, 84);
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, w * 0.6 * 0.156), new THREE.MeshBasicMaterial({ map: st, toneMapped: false })); sg.position.set(0, H - 0.9, d / 2 + 0.2); g.add(sg);
  // brick patches (one mesh per window, hidden)
  const bm = new THREE.MeshStandardMaterial({ map: brickTex(), roughness: 0.9 });
  const bricks = pos.map(p => { const b = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), bm); b.position.copy(p).add(v(0, 0, 0.04)); b.visible = false; g.add(b); return b; });
  const c = new THREE.Color();
  g.userData = { pos, n, cols, floors, H, w, d, wins,
    setWin: (i, hex) => { wins.setColorAt(i, hex === 0xff2a2a ? c.setRGB(1.25, 0.0, 0.0) : c.set(hex).multiplyScalar(GLOW[hex] ?? 1)); wins.instanceColor.needsUpdate = true; },
    brick: (i, k) => { const b = bricks[i]; b.visible = k > 0; b.scale.set(1, Math.max(0.001, k), 1); b.position.y = pos[i].y - (1 - k) * wh / 2; },
    reset: (hex = WIN.dark) => { for (let j = 0; j < n; j++) { wins.setColorAt(j, c.set(hex)); bricks[j].visible = false; } wins.instanceColor.needsUpdate = true; },
    win: (col, row) => row * cols + col };
  return g;
}

// Fence with a sliding gate in the middle (gate.position.x slides). Faces +z, centred.
export function fence(o = {}) {
  const { w = 20, gateW = 4 } = o; const g = new THREE.Group(); const m = M(0x2b2f36, { metalness: 0.7, roughness: 0.35 });
  for (let x = -w / 2; x <= w / 2; x += 0.25) if (Math.abs(x) > gateW / 2) g.add(box(0.04, 2.2, 0.04, m, x, 1.1, 0));
  for (const s of [-1, 1]) { g.add(box(w / 2 - gateW / 2, 0.06, 0.06, m, s * (w / 4 + gateW / 4), 2.1, 0), box(w / 2 - gateW / 2, 0.06, 0.06, m, s * (w / 4 + gateW / 4), 0.3, 0));
    g.add(box(0.3, 2.6, 0.3, M(0x6b717a), s * (gateW / 2 + 0.15), 1.3, 0)); }
  const gate = new THREE.Group(); for (let x = -gateW / 2 + 0.1; x < gateW / 2; x += 0.2) gate.add(box(0.05, 2.0, 0.05, m, x, 1.0, 0.1));
  gate.add(box(gateW, 0.08, 0.06, m, 0, 1.9, 0.1), box(gateW, 0.08, 0.06, m, 0, 0.25, 0.1)); g.add(gate);
  const reader = box(0.12, 0.2, 0.06, M(0x111111), gateW / 2 + 0.15, 1.3, 0.2); g.add(reader);
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: 0xff3b30 })); led.position.set(gateW / 2 + 0.15, 1.36, 0.24); g.add(led);
  g.userData = { gate, led: led.material, reader: reader.position.clone() };
  return g;
}

// Construction worker (yellow vest + helmet) holding a brick.
export function worker(o = {}) {
  const w = R.standing({ shirt: o.shirt ?? 0x3d6fb6, pants: 0x2d3340, vest: 0xf2a516, skin: o.skin ?? 0xc68e64, hands: o.hands ?? [v(-0.18, 1.3, 0.35), v(0.18, 1.3, 0.35)] });
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffcc00, { roughness: 0.4 })); helm.position.y = 1.76; w.add(helm);
  const br = box(0.22, 0.07, 0.11, M(0x8a4a32, { roughness: 0.9 }), 0, 1.36, 0.4); w.add(br); w.userData.brick = br;
  return w;
}

// AI agents: n small glowing drones (instanced). setAt(i, pos) / commit(). Colour cyan.
export function swarm(n = 400, o = {}) {
  const geo = new THREE.SphereGeometry(o.r ?? 0.12, 10, 8);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: o.color ?? 0x4fe3ff, toneMapped: false }), n);
  const m4 = new THREE.Matrix4(); mesh.frustumCulled = false;
  mesh.userData = { n, setAt: (i, p, s = 1) => { m4.makeScale(s, s, s).setPosition(p); mesh.setMatrixAt(i, m4); }, commit: () => (mesh.instanceMatrix.needsUpdate = true) };
  for (let i = 0; i < n; i++) mesh.userData.setAt(i, v(0, -100, 0), 0.001); return mesh;
}

// ATM built into a wall. Faces +z. userData.ctx/redraw for its 512×384 screen.
export function atm() {
  const g = new THREE.Group(); const body = M(0x3a4048, { metalness: 0.6, roughness: 0.35 });
  g.add(box(0.8, 1.7, 0.35, body, 0, 0.85, 0));
  const t = screenTex(null, 512, 384); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.315), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.set(0, 1.3, 0.178); g.add(scr);
  g.add(box(0.5, 0.06, 0.25, M(0x22262c), 0, 1.0, 0.25)); // keypad shelf
  g.add(box(0.3, 0.03, 0.02, M(0x111111), 0.15, 0.78, 0.18)); // card slot
  g.userData = { ctx: t.userData.ctx, redraw: () => (t.needsUpdate = true) };
  return g;
}
export function atmScreen(g, mode = 'ok') {
  const W = g.canvas.width, H = g.canvas.height; g.setTransform(1, 0, 0, 1, 0, 0); g.direction = 'ltr'; g.textAlign = 'center';
  if (mode === 'crash') { g.fillStyle = '#1565c0'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = `700 90px ${K.FONT}`; g.fillText(':(', W / 2, 150);
    g.font = `600 30px ${K.FONT}`; g.fillText('Service indisponible', W / 2, 240); g.font = `400 22px ${K.FONT}`; g.fillText('Erreur système · redémarrage…', W / 2, 290); return; }
  g.fillStyle = '#0f3d2e'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = `700 40px ${K.FONT}`; g.fillText('BIENVENUE', W / 2, 160); g.font = `400 24px ${K.FONT}`; g.fillText('Insérez votre carte', W / 2, 220);
}

// Card payment terminal (TPE), held flat-ish. 256×320 screen. Faces +y (screen up), top toward -z.
export function cardTerminal() {
  const g = new THREE.Group(); const body = K.rbox(0.08, 0.025, 0.17, 0.01, M(0x23262c, { roughness: 0.45 })); g.add(body);
  const t = screenTex(null, 256, 220); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.055), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.rotation.x = -Math.PI / 2; scr.position.set(0, 0.0131, -0.04); g.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g.add(box(0.016, 0.004, 0.012, M(r === 3 && c === 2 ? 0x1fa855 : r === 3 && c === 0 ? 0xe5484d : 0xd9dde3), (c - 1) * 0.021, 0.014, 0.012 + r * 0.017));
  g.userData = { ctx: t.userData.ctx, redraw: () => (t.needsUpdate = true) };
  return g;
}
export function tpeScreen(g, mode = 'amount') {
  const W = g.canvas.width, H = g.canvas.height; g.setTransform(1, 0, 0, 1, 0, 0); g.direction = 'ltr'; g.textAlign = 'center';
  g.fillStyle = mode === 'refused' ? '#b3121b' : '#e8f0e8'; g.fillRect(0, 0, W, H);
  g.fillStyle = mode === 'refused' ? '#fff' : '#111'; g.font = `700 36px ${K.FONT}`;
  if (mode === 'refused') { g.font = `800 50px ${K.FONT}`; g.fillText('REFUSÉ', W / 2, 105); g.font = `500 24px ${K.FONT}`; g.fillText('Carte refusée', W / 2, 160); }
  else { g.fillText('15,00 DH', W / 2, 95); g.font = `400 24px ${K.FONT}`; g.fillText('Présentez la carte', W / 2, 150); }
}

// Night plaza with the bank tower + neighbours. Returns { scene, bank, others[], fence, ground }.
export function nightCity(stage, o = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070b18); scene.fog = new THREE.Fog(0x070b18, 40, 160);
  scene.environment = stage.skyEnv('nightcity', ['#070b18', '#121b33', '#2a3350']); scene.environmentIntensity = 0.5;
  scene.add(new THREE.HemisphereLight(0x5566aa, 0x111111, 0.7));
  const moon = new THREE.DirectionalLight(0x9fb4ff, 1.2); moon.position.set(-20, 40, 30); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 120 }); scene.add(moon);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ map: R.tex.asphalt([40, 40]), roughness: 0.85 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshStandardMaterial({ map: R.tex.sidewalk([10, 6]), roughness: 0.8 })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.02, 9); scene.add(plaza);
  const bank = tower({ sign: o.sign ?? 'BANQUE' }); scene.add(bank);
  const fz = 13; const fe = fence({ w: 26 }); fe.position.set(0, 0, fz); scene.add(fe);
  // lamps on the plaza
  for (const x of [-9, 9]) { const l = R.lamp(5); l.position.set(x, 0, fz - 1); scene.add(l); const pl = new THREE.PointLight(0xffd29a, 30, 14, 1.6); pl.position.set(x, 5, fz - 1); scene.add(pl); }
  const fl = new THREE.SpotLight(0xbfd4ff, 300, 60, 0.5, 0.6, 1.3); fl.position.set(0, 1, 24); fl.target.position.set(0, 18, 0); scene.add(fl, fl.target);
  // neighbour towers (other banks / companies) in a loose grid
  const others = []; const spots = o.spots ?? [[-26, -6], [26, -4], [-24, -36], [6, -38], [32, -30], [-40, 10], [40, 12]];
  spots.forEach(([x, z], i) => { const t = tower({ floors: 8 + (i % 4) * 2, cols: 6, w: 11, d: 9, color: [0x7d8794, 0x9aa3ad, 0x6f7884][i % 3], sign: i % 2 ? 'BANK' : 'BANQUE' }); t.position.set(x, 0, z); scene.add(t); others.push(t);
    for (let j = 0; j < t.userData.n; j++) if ((j * 7 + i) % 5 === 0) t.userData.setWin(j, WIN.lit); });
  return { scene, bank, others, fence: fe, fz };
}
