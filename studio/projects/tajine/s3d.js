// 3D worlds for «الطاجين تحت البحر». Each world = { scene, cam, update(lt, t, k) }; everything is a pure function of time.
import * as THREE from 'three';
import { COLORS } from './config.js';

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const spring = x => (x <= 0 ? 0 : x >= 1.6 ? 1 : 1 - Math.exp(-7 * x) * Math.cos(10 * x));
let SEED = 7; export const srand = s => { SEED = s; }; export const rnd = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); };
export const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.1, y * 2.1) * .28 + vnoise(x * 4.3, y * 4.3) * .17;
const GOLD = new THREE.Color(COLORS.gold), BLUE = new THREE.Color(COLORS.blue);

// ---------- textures ----------
export function softDot(size = 64, core = .15) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(core, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, size, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function causticTex(N = 256, P = 22) {
  const pts = []; SEED = 3; for (let i = 0; i < P; i++) pts.push([rnd() * N, rnd() * N]);
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let d1 = 1e9, d2 = 1e9;
    for (const [px, py] of pts) for (let ox = -N; ox <= N; ox += N) for (let oy = -N; oy <= N; oy += N) { const dx = x - px - ox, dy = y - py - oy, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    const e = Math.sqrt(d2) - Math.sqrt(d1), v = Math.pow(clamp(1 - e / 7), 3) * 255, i = (y * N + x) * 4; im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function rayTex() { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-in'; const hgr = g.createLinearGradient(0, 0, 64, 0); hgr.addColorStop(0, 'rgba(0,0,0,0)'); hgr.addColorStop(.5, 'rgba(0,0,0,1)'); hgr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hgr; g.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c); }
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// a standard material whose emissive carries a travelling light pulse along uv.x (band + trail)
function pulseMat(params, U) {
  const mat = new THREE.MeshStandardMaterial(params);
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying float vL;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vL = uv.x;');
    sh.fragmentShader = 'uniform float uP, uLen, uAmp, uBase, uW, uTr; uniform vec3 uGold; varying float vL;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       float dd = (vL - uP) * uLen; float band = exp(-dd * dd / uW); float trail = dd < 0.0 ? exp(dd / uTr) : 0.0; float faint = dd < 0.0 ? exp(dd / 40.0) * .05 : 0.0;
       float ripple = .5 + .5 * sin(vL * uLen * 1.6 - uP * uLen * 1.6);
       totalEmissiveRadiance += uGold * (uAmp * (band * 7.0 + trail * (.5 + .45 * ripple) + faint) + uBase);`); };
  return mat;
}
const pulseU = (len, o = {}) => ({ uP: { value: 0 }, uLen: { value: len }, uGold: { value: GOLD.clone() }, uAmp: { value: 1 }, uBase: { value: 0 }, uW: { value: o.w ?? 1.4 }, uTr: { value: o.tr ?? 6 } });

function particles(scene, n, size, op, col, box, y0 = -2, z0 = 40, core = .1) {
  const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); SEED = Math.round(size * 1000) + n;
  for (let i = 0; i < n; i++) { a[i * 3] = (rnd() - .5) * box[0]; a[i * 3 + 1] = rnd() * box[1] + y0; a[i * 3 + 2] = z0 - rnd() * box[2]; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.userData.base = a.slice(); g.userData.box = box; g.userData.y0 = y0;
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot(64, core), color: col, size, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(m); return m;
}
function drift(p, t, vy = .35, sway = .4) { const a = p.geometry.attributes.position, b = p.geometry.userData.base, H = p.geometry.userData.box[1], y0 = p.geometry.userData.y0;
  for (let i = 0; i < a.count; i++) { a.setY(i, y0 + (((b[i * 3 + 1] - y0 + t * vy) % H) + H) % H); a.setX(i, b[i * 3] + sway * Math.sin(t * .5 + i)); } a.needsUpdate = true; }
const glowSprite = (col, s, op = .8) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot(128, .05), color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.scale.set(s, s, 1); return m; };

// =====================================================================================
// SEA: seabed, caustics, cable with light pulse, marine snow, god rays, a repeater
// =====================================================================================
export function seaWorld() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050a16); scene.fog = new THREE.FogExp2(0x06101f, .03);
  scene.add(new THREE.HemisphereLight(0x4a7cc0, 0x05070f, 1.15)); const sun = new THREE.DirectionalLight(0x7fb0ff, .5); sun.position.set(10, 40, 5); scene.add(sun);
  const cam = new THREE.PerspectiveCamera(46, 1080 / 1920, .05, 600);
  const W = { scene, cam };
  const cableX = z => 5 * Math.sin(z * .011) + 2.2 * Math.sin(z * .029 + 1);
  const ground = (x, z) => 1.6 * fbm(x * .045 + 10, z * .045) + .5 * fbm(x * .18, z * .18) + .0025 * (x - cableX(z)) ** 2 - 1.2;
  const geo = new THREE.PlaneGeometry(160, 1000, 160, 600); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -450);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2a3d58, roughness: .96, metalness: 0 })));
  const ct = causticTex(); W.caus = [];
  for (const k of [0, 1]) { const tx = ct.clone(); tx.needsUpdate = true; tx.repeat.set(26, 160);
    const m = new THREE.MeshBasicMaterial({ map: tx, color: k ? 0x3d7bd6 : 0x4f9cff, transparent: true, opacity: .065, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
    const g2 = geo.clone(); g2.translate(0, .03 + k * .02, 0); scene.add(new THREE.Mesh(g2, m)); W.caus.push(tx); }
  const pts = []; for (let z = 40; z >= -900; z -= 20) pts.push(new THREE.Vector3(cableX(z), ground(cableX(z), z) + .22, z));
  const curve = new THREE.CatmullRomCurve3(pts); W.curve = curve; W.len = curve.getLength();
  W.U = pulseU(W.len);
  W.cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 1400, .32, 14, false), pulseMat({ color: 0x0b111c, roughness: .38, metalness: .7 }, W.U)); scene.add(W.cable);
  W.glow = glowSprite(0xffc04a, 2.6); scene.add(W.glow);
  W.light = new THREE.PointLight(0xffa531, 14, 22, 1.6); scene.add(W.light);
  const NS = 260, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NS * 3), 3));
  W.sparks = new THREE.Points(sg, new THREE.PointsMaterial({ map: softDot(32, .2), color: 0xffc35c, size: .22, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
  SEED = 11; W.sparkSeed = Array.from({ length: NS }, () => [rnd(), rnd() * 6.283, rnd()]); scene.add(W.sparks);
  W.snow = particles(scene, 5000, .13, .55, 0x9cc4ff, [60, 22, 460]); W.bokeh = particles(scene, 260, 1.6, .1, 0x7fb2ff, [40, 16, 460], -2, 40, .5);
  const rt = rayTex(); W.rays = [];
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5 + i % 3 * 3, 70), new THREE.MeshBasicMaterial({ map: rt, color: 0x5d9cff, transparent: true, opacity: .055, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set((i % 2 ? 1 : -1) * (6 + (i * 7) % 14), 30, 10 - i * 45); m.rotation.z = (i % 2 ? -1 : 1) * .2; scene.add(m); W.rays.push(m); }
  // repeater: pressure housing spliced into the cable, with a status ring
  W.repS = 372; const ru = W.repS / W.len, rp = curve.getPointAt(ru), rtan = curve.getTangentAt(ru);
  const prof = [[0, -3.2], [.34, -3.2], [.5, -2.6], [.95, -1.7], [1.0, 1.7], [.5, 2.6], [.34, 3.2], [0, 3.2]].map(([x, y]) => new THREE.Vector2(x, y));
  W.rep = new THREE.Group(); const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), new THREE.MeshStandardMaterial({ color: 0x8a96a8, roughness: .35, metalness: .85 }));
  W.rep.add(body);
  W.ringMat = new THREE.MeshBasicMaterial({ color: COLORS.blue, transparent: true, opacity: .9 });
  for (const y of [-1.2, 0, 1.2]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.02, .06, 8, 48), W.ringMat); r.rotation.x = Math.PI / 2; r.position.y = y; W.rep.add(r); }
  W.rep.position.copy(rp).add(new THREE.Vector3(0, .5, 0)); W.rep.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rtan); scene.add(W.rep);
  W.repGlow = glowSprite(COLORS.blue, 9, 0); W.repGlow.position.copy(W.rep.position); scene.add(W.repGlow);
  W.repLight = new THREE.PointLight(0x4da3ff, 0, 30, 1.4); W.repLight.position.copy(W.rep.position).add(new THREE.Vector3(0, 2, 0)); scene.add(W.repLight);
  W.rep.visible = false;

  function pulseAt(s, t, amp = 1) { const u = clamp(s / W.len, 0, 1); W.U.uP.value = u; W.U.uAmp.value = amp;
    const head = curve.getPointAt(u); W.glow.position.copy(head); W.glow.scale.setScalar((2.4 + .25 * Math.sin(t * 23)) * (.4 + .6 * amp)); W.glow.material.opacity = .8 * Math.min(1, amp * 1.4);
    W.light.position.copy(head).add(new THREE.Vector3(0, .9, 0)); W.light.intensity = 14 * amp;
    const sp = W.sparks.geometry.attributes.position; W.sparkSeed.forEach(([a, ang, r], i) => { const age = (a + t * 1.7) % 1, back = age * 9, q = curve.getPointAt(clamp((s - back) / W.len));
      const rad = .25 + age * .9 * r; sp.setXYZ(i, q.x + Math.cos(ang) * rad, q.y + .2 + Math.abs(Math.sin(ang)) * rad + age * 1.2, q.z + (r - .5) * .6); }); sp.needsUpdate = true;
    W.sparks.material.opacity = .9 * amp; return head; }
  function ambient(t) { W.caus[0].offset.set(t * .045, t * .03); W.caus[1].offset.set(-t * .035, t * .05); drift(W.snow, t); drift(W.bokeh, t, .2, .8);
    W.rays.forEach((r, i) => { r.material.opacity = .04 + .025 * Math.sin(t * .8 + i * 1.7); r.lookAt(cam.position.x, r.position.y, cam.position.z); r.rotateZ((i % 2 ? -1 : 1) * .2); }); }
  // hook: the pulse races, the camera chases (also used for the loop-back, with t < 0)
  W.hook = (t, speed) => {
    W.rep.visible = false; const s = 120 + speed * t + 4 * smooth(seg(t, 0, 3)); const head = pulseAt(s, t), u = s / W.len, tan = curve.getTangentAt(clamp(u, 0, 1));
    const gap = lerp(16, 10, smooth(seg(t, 0, 3))), cp = curve.getPointAt(clamp((s - gap) / W.len)), side = 2.6 + .7 * Math.sin(t * .7 + .4);
    cam.position.set(cp.x + side, cp.y + 3.6 + .3 * Math.sin(t * 1.3), cp.z);
    const look = head.clone().addScaledVector(tan, 3); look.y += 1.1; look.x += side * .25; cam.lookAt(look);
    cam.rotateZ(.035 * Math.sin(t * .9) + .012 * Math.sin(t * 2.7)); cam.updateMatrixWorld(); ambient(t); };
  // repeater: the pulse fades with distance, hits the repeater, comes back strong. k = { tRep, tBoost }
  W.repeater = (lt, t, k) => {
    W.rep.visible = true; const v = 12, s = W.repS - v * (k.tRep - lt); // reaches the repeater at lt = tRep
    const after = lt - k.tRep, amp = after < 0 ? lerp(1, .16, smooth(seg(lt, 0, k.tRep - .2))) : lerp(.16, 1.25, smooth(seg(after, 0, .35))) - .25 * smooth(seg(after, .5, 2));
    pulseAt(s, t, Math.max(.12, amp));
    const fl = after < 0 ? 0 : Math.exp(-after * 2.2); W.repGlow.material.opacity = .35 * fl + .06; W.repLight.intensity = 22 * fl + 1.5; W.ringMat.color.copy(BLUE).lerp(GOLD, fl * .7);
    const camS = Math.min(s - 14, W.repS - 12) + 1.2 * lt, cp = curve.getPointAt(clamp(camS / W.len));
    cam.position.set(cp.x + 6.5, cp.y + 3.4 + .3 * Math.sin(t * .9), cp.z); const head = curve.getPointAt(clamp(s / W.len));
    const look = head.clone().lerp(W.rep.position, .7 * smooth(seg(lt, k.tRep - 1.2, k.tRep))); look.y += .8; cam.lookAt(look);
    cam.rotateZ(.02 * Math.sin(t * .8)); cam.updateMatrixWorld(); ambient(t); };
  return W;
}

// =====================================================================================
// CITY: night skyline + 4G tower; packets fly in, radio rings die over the sea, light dives into the fiber
// =====================================================================================
export function cityWorld() {
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(50, 1080 / 1920, .1, 2000);
  const sky = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#020410'); gr.addColorStop(.6, '#0a1638'); gr.addColorStop(.85, '#1b2c5c'); gr.addColorStop(1, '#2a2f55'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.background = sky; scene.fog = new THREE.Fog(0x0b1636, 120, 900);
  scene.add(new THREE.HemisphereLight(0x3a5aa0, 0x05070f, .6)); const moon = new THREE.DirectionalLight(0x9db8ff, .6); moon.position.set(-200, 300, -300); scene.add(moon);
  const W = { scene, cam };
  // ground + sea (the sea lies beyond x > 160)
  const groundM = new THREE.MeshStandardMaterial({ color: 0x0d1220, roughness: 1 }); const gnd = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), groundM); gnd.rotation.x = -Math.PI / 2; scene.add(gnd);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 2000, 1, 1), new THREE.MeshStandardMaterial({ color: 0x0a1a38, roughness: .18, metalness: .9 })); sea.rotation.x = -Math.PI / 2; sea.position.set(960, .3, 0); scene.add(sea);
  const moonGlow = glowSprite(0xbcd0ff, 60, .22); moonGlow.position.set(700, 160, -900); scene.add(moonGlow);
  // buildings: instanced boxes with a lit-window texture
  const win = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#05070c'; g.fillRect(0, 0, w, h); SEED = 21;
    for (let y = 4; y < h; y += 10) for (let x = 4; x < w; x += 9) { const r = rnd(); if (r < .38) { g.fillStyle = r < .3 ? '#ffcf7a' : '#9fc8ff'; g.globalAlpha = .5 + rnd() * .5; g.fillRect(x, y, 5, 6); g.globalAlpha = 1; } } });
  win.wrapS = win.wrapT = THREE.RepeatWrapping;
  const bM = new THREE.MeshStandardMaterial({ color: 0x1a2236, roughness: .8, emissive: 0xffffff, emissiveMap: win, emissiveIntensity: 1.1, map: win });
  const N = 520, inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bM, N), m4 = new THREE.Matrix4(); SEED = 5;
  for (let i = 0; i < N; i++) { let x, z; do { x = (rnd() - .5) * 700 - 40; z = -rnd() * 700 + 120; } while (Math.hypot(x, z) < 45 || x > 150 || (x < 10 && x > -140 && z > -10));
    const h = 8 + Math.pow(rnd(), 2.2) * 60, w = 8 + rnd() * 14, d = 8 + rnd() * 14; m4.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)); inst.setMatrixAt(i, m4); }
  scene.add(inst);
  // the 4G lattice tower
  const tower = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: 0x9aa6bc, roughness: .5, metalness: .8 }), H = 70;
  const legAt = (y, k) => { const r = lerp(5, 1.2, y / H); return new THREE.Vector3(Math.cos(k * Math.PI / 2 + .785) * r, y, Math.sin(k * Math.PI / 2 + .785) * r); };
  const beam = (a, b, r = .18) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 5), steel); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); tower.add(m); };
  for (let k = 0; k < 4; k++) beam(legAt(0, k), legAt(H, k), .32);
  for (let y = 0; y < H; y += 7) for (let k = 0; k < 4; k++) { beam(legAt(y, k), legAt(y + 7, (k + 1) % 4)); beam(legAt(y + 7, k), legAt(y + 7, (k + 1) % 4), .12); }
  for (let k = 0; k < 3; k++) { const pnl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 7, .6), new THREE.MeshStandardMaterial({ color: 0xdde4f0, roughness: .6 })); const a = k * 2.094; pnl.position.set(Math.cos(a) * 2.4, H - 5, Math.sin(a) * 2.4); pnl.rotation.y = -a + Math.PI / 2; tower.add(pnl); }
  W.beacon = glowSprite(0xff3b4e, 6, .9); W.beacon.position.set(0, H + 2, 0); tower.add(W.beacon);
  W.top = new THREE.Vector3(0, H - 5, 0); scene.add(tower); W.towerGlow = glowSprite(COLORS.gold, 26, 0); W.towerGlow.position.copy(W.top); scene.add(W.towerGlow);
  // the light running down the tower and into the ground
  W.down = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1, 8), new THREE.MeshBasicMaterial({ color: 0xffc04a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(W.down);
  // underground: a glowing fiber in a dark trench below the surface
  const fpts = []; for (let i = 0; i <= 40; i++) fpts.push(new THREE.Vector3(i * 6, -14 - 2 * Math.sin(i * .3), -i * 4)); W.fcurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -10, 0), ...fpts]);
  W.FU = pulseU(W.fcurve.getLength(), { w: 4, tr: 12 }); W.FU.uBase.value = .05;
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(W.fcurve, 400, .35, 10), pulseMat({ color: 0x223048, roughness: .4, metalness: .5 }, W.FU)));
  const soil = new THREE.Mesh(new THREE.BoxGeometry(400, 60, 400), new THREE.MeshStandardMaterial({ color: 0x07090f, roughness: 1, side: THREE.BackSide })); soil.position.set(100, -31, -60); scene.add(soil);
  // packets streaming into the tower (sprites)
  W.pk = []; SEED = 8; for (let i = 0; i < 90; i++) { const s = glowSprite(COLORS.gold, 1.6 + rnd() * 1.4, .9); s.userData = { a: rnd(), x: (rnd() - .5) * 40, z: 30 + rnd() * 50 }; scene.add(s); W.pk.push(s); }
  // radio rings
  W.rings = []; for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .25, 6, 96), new THREE.MeshBasicMaterial({ color: COLORS.blue, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); r.rotation.x = Math.PI / 2; r.position.copy(W.top); scene.add(r); W.rings.push(r); }
  W.stars = particles(scene, 900, 2.2, .7, 0xcfe0ff, [3000, 600, 1600], 250, -300, .3);
  // k = { pk:[a,b], radio:[a,b], light, dive, end }
  W.update = (lt, t, k) => {
    // camera: low street view up at the tower → pan to the sea for the radio → tilt down and dive
    const pan = smooth(seg(lt, k.radio[0] - .3, k.radio[0] + 1.2)), back = smooth(seg(lt, k.light - .2, k.dive)), dive = smooth(seg(lt, k.dive, k.end));
    const p0 = new THREE.Vector3(-60, 14, 110), p1 = new THREE.Vector3(-95, 46, 70), p2 = new THREE.Vector3(-36, 48, 44), p3 = new THREE.Vector3(2, -18, 4);
    const pos = p0.clone().lerp(p1, pan).lerp(p2, back).lerp(p3, dive); pos.x += 1.5 * Math.sin(t * .6); cam.position.copy(pos);
    const l0 = new THREE.Vector3(0, H * .72, 0), l1 = new THREE.Vector3(260, 10, -120), l2 = new THREE.Vector3(0, 10, 0), l3 = new THREE.Vector3(40, -16, -30);
    cam.lookAt(l0.clone().lerp(l1, pan).lerp(l2, back).lerp(l3, dive)); cam.fov = 50 - 6 * smooth(seg(lt, 0, k.radio[0])); cam.updateProjectionMatrix();
    W.beacon.material.opacity = .35 + .65 * (Math.sin(t * 5) > 0 ? 1 : .2);
    // packets: from the street (camera side) arcing up into the antenna panels
    W.pk.forEach((s, i) => { const u = s.userData, f = ((lt - k.pk[0]) * .7 + u.a) % 1, on = lt > k.pk[0] + u.a * .6 && lt < k.radio[0] + 1;
      const a = new THREE.Vector3(u.x - 30, 2, u.z), m = new THREE.Vector3(u.x * .3 - 10, 40 + u.a * 20, u.z * .4), q = a.clone().lerp(m, f).lerp(m.clone().lerp(W.top, f), f);
      s.position.copy(q); s.material.opacity = on ? .95 * Math.sin(Math.PI * f) : 0; });
    W.towerGlow.material.opacity = .25 * smooth(seg(lt, k.pk[0] + .5, k.pk[1])) * (1 - smooth(seg(lt, k.radio[0], k.radio[0] + .6))) + .9 * smooth(seg(lt, k.light, k.light + .3)) * (1 - smooth(seg(lt, k.dive + .4, k.end)));
    W.rings.forEach((r, i) => { const f = ((lt - k.radio[0]) / 1.6 + i / 6); const on = lt > k.radio[0] && lt < k.radio[1] + .5, ff = f % 1;
      r.scale.setScalar(3 + ff * 220); r.position.x = ff * 120; r.material.opacity = on ? .7 * (1 - ff) * (1 - ff) * (1 - smooth(seg(lt, k.radio[1], k.radio[1] + .5))) : 0; });
    // light: drops down the tower, then runs along the underground fiber
    const dl = smooth(seg(lt, k.light + .2, k.dive + .2)), yTop = H - 5, y = lerp(yTop, -10, dl);
    W.down.visible = lt > k.light + .2 && lt < k.dive + .8; W.down.position.set(0, (yTop + y) / 2, 0); W.down.scale.set(1, Math.max(.01, yTop - y), 1);
    W.FU.uP.value = lerp(0, .9, smooth(seg(lt, k.dive, k.end + .2))); W.FU.uAmp.value = lt > k.dive ? 1.4 : 0;
    drift(W.stars, t * 0, 0, 0);
  };
  return W;
}

// =====================================================================================
// SHORE: Nador at night — landing station on the beach, the cable runs into the water
// =====================================================================================
export function shoreWorld() {
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(48, 1080 / 1920, .1, 3000);
  scene.background = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02040c'); gr.addColorStop(.55, '#0a1430'); gr.addColorStop(.8, '#1c2a55'); gr.addColorStop(1, '#0a1020'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(0x0c1530, 80, 1100);
  scene.add(new THREE.HemisphereLight(0x5070b0, 0x0a0806, .55)); const moon = new THREE.DirectionalLight(0xc8d8ff, .45); moon.position.set(300, 260, -900); scene.add(moon);
  const W = { scene, cam };
  const sandH = (x, z) => -z * .03 + .5 * fbm(x * .05, z * .05) - 1;          // land at z>0 slopes down to the water at z≈-30
  const sg = new THREE.PlaneGeometry(800, 400, 120, 60); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, 150); const sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setY(i, sandH(sp.getX(i), sp.getZ(i))); sg.computeVertexNormals();
  scene.add(new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0x3a3428, roughness: 1 })));
  const wg = new THREE.PlaneGeometry(1800, 1800, 150, 150); wg.rotateX(-Math.PI / 2); wg.translate(0, 0, -880); W.wg = wg; W.wb = wg.attributes.position.array.slice();
  W.water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0x0a1a3a, roughness: .38, metalness: .55, transparent: true, opacity: .94 })); scene.add(W.water);
  const mg = glowSprite(0xdfe8ff, 70, .9); mg.position.set(300, 260, -1500); scene.add(mg);
  // landing station: a low building with a lit door and a mast
  const st = new THREE.Mesh(new THREE.BoxGeometry(26, 9, 16), new THREE.MeshStandardMaterial({ color: 0x4a5262, roughness: .8 })); st.position.set(-18, 4, 70); scene.add(st);
  const door = glowSprite(0xffd08a, 5, .7); door.position.set(-18, 3, 61.5); scene.add(door); const lamp = new THREE.PointLight(0xffc07a, 14, 50, 1.6); lamp.position.set(-18, 8, 56); scene.add(lamp);
  // town lights along the coast
  { const n = 600, a = new Float32Array(n * 3); SEED = 31; for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1; a[i * 3] = sd * (160 + rnd() * 420); a[i * 3 + 1] = 1 + rnd() * 6; a[i * 3 + 2] = -60 + rnd() * 160; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ map: softDot(64, .25), color: 0xffc98a, size: 2.2, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }))); }
  // cable from the station, across the beach, into the water
  const cpts = []; for (let i = 0; i <= 30; i++) { const z = 66 - i * 8, x = -18 + 10 * Math.sin(i * .12); cpts.push(new THREE.Vector3(x, Math.max(sandH(x, z), -6 - (i - 12) * 1.2) + .5, z)); }
  W.curve = new THREE.CatmullRomCurve3(cpts); W.U = pulseU(W.curve.getLength(), { w: 6, tr: 18 }); W.U.uBase.value = .08;
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(W.curve, 300, .8, 10), pulseMat({ color: 0x151a24, roughness: .4, metalness: .6 }, W.U)));
  W.glow = glowSprite(0xffc04a, 10, .8); scene.add(W.glow);
  W.update = (lt, t, k) => {
    const a = W.wg.attributes.position; for (let i = 0; i < a.count; i++) { const x = W.wb[i * 3], z = W.wb[i * 3 + 2]; a.setY(i, .9 * Math.sin(x * .03 + t * 1.2) * Math.cos(z * .025 - t * .9) + .4 * Math.sin((x + z) * .08 + t * 2)); }
    a.needsUpdate = true; W.wg.computeVertexNormals();
    const u = smooth(seg(lt, 0, k.end)) * .95, f = lerp(.05, .95, seg(lt, 0, k.end)); W.U.uP.value = f; const hp = W.curve.getPointAt(f); W.glow.position.copy(hp);
    W.glow.material.opacity = hp.y < 0 ? .25 : .9;
    // drone: high over the station, gliding out to sea and pitching down to the water line
    cam.position.set(lerp(-60, -10, u), lerp(60, 14, u) + Math.sin(t * .7) * .6, lerp(140, -40, u)); cam.lookAt(lerp(-18, -6, u), lerp(0, -8, u), lerp(10, -160, u)); cam.updateMatrixWorld();
  };
  return W;
}

// =====================================================================================
// XSEC: macro cut-away of the submarine cable → one glass fiber next to a human hair
// =====================================================================================
export function xsecWorld() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x04070f); const cam = new THREE.PerspectiveCamera(34, 1080 / 1920, .005, 300);
  scene.add(new THREE.HemisphereLight(0x8fb4ff, 0x05070f, .9)); const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(5, 8, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x4da3ff, 2.5); rim.position.set(-6, 2, -8); scene.add(rim);
  const W = { scene, cam, layers: [] };
  const L = 40; // cable runs along -x, cut face toward +x
  const layer = (obj, endStart, endFinal) => { const g = new THREE.Group(); g.add(obj); scene.add(g); W.layers.push({ g, a: endStart, b: endFinal }); return g; };
  const tube = (r, mat, inner = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 64, 1, false), mat); m.rotation.z = Math.PI / 2; m.position.x = -L / 2; return m; };
  layer(tube(2.0, new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: .55 })), 0, -9.5);                                    // polyethylene jacket
  const arm = new THREE.Group(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, w = tube(.17, new THREE.MeshStandardMaterial({ color: 0xb8c0cc, roughness: .25, metalness: 1 })); w.position.y = Math.cos(a) * 1.72; w.position.z = Math.sin(a) * 1.72; arm.add(w); }
  layer(arm, 0, -7);                                                                                                                  // steel armour wires
  layer(tube(1.5, new THREE.MeshStandardMaterial({ color: 0xc8742e, roughness: .3, metalness: 1 })), 0, -5);                         // copper sheath (power for the repeaters)
  layer(tube(1.28, new THREE.MeshStandardMaterial({ color: 0x2a3550, roughness: .6 })), 0, -3.4);                                    // insulation
  const str = new THREE.Group(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, w = tube(.13, new THREE.MeshStandardMaterial({ color: 0x9aa3b0, roughness: .3, metalness: 1 })); w.position.y = Math.cos(a) * .95; w.position.z = Math.sin(a) * .95; str.add(w); }
  layer(str, 0, -2);                                                                                                                  // strength wires
  layer(tube(.62, new THREE.MeshPhysicalMaterial({ color: 0xffd27a, roughness: .1, transmission: .5, thickness: .5, transparent: true, opacity: .55 })), 0, -.9); // gel-filled tube
  const fcol = [0x4da3ff, 0xff7a3b, 0x3bd17a, 0xb06bff, 0xffd23b, 0xff4e6b, 0x5cf2ff, 0xeeeeee];
  W.fibers = []; const fib = new THREE.Group();
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2, m = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, L + 1.6, 16), new THREE.MeshStandardMaterial({ color: fcol[i], roughness: .35, emissive: fcol[i], emissiveIntensity: .05 }));
    m.rotation.z = Math.PI / 2; m.position.set(-L / 2 + .8, Math.cos(a) * .3, Math.sin(a) * .3); fib.add(m); W.fibers.push(m); }
  layer(fib, 0, .6);
  W.tip = glowSprite(COLORS.gold, .9, 0); W.tip.position.set(.8, Math.cos(.2) * .3, Math.sin(.2) * .3); scene.add(W.tip);
  // the macro rig: one bare glass fiber + one human hair, side by side (separate area far from the cable)
  const O = new THREE.Vector3(0, -60, 0); W.O = O;
  W.FU = pulseU(30, { w: 3, tr: 8 }); W.FU.uBase.value = .02;
  const fg = new THREE.CylinderGeometry(.11, .11, 30, 32, 1, true); fg.rotateZ(-Math.PI / 2); // uv.x runs around; use a tube instead so uv.x runs along
  const fc = new THREE.LineCurve3(new THREE.Vector3(-15, 0, 0).add(O), new THREE.Vector3(15, 0, 0).add(O));
  W.fiber = new THREE.Mesh(new THREE.TubeGeometry(fc, 200, .11, 24), pulseMat({ color: 0x5c7fa0, roughness: .08, metalness: .3, transparent: true, opacity: .85 }, W.FU)); scene.add(W.fiber);
  const hp = []; for (let i = 0; i <= 60; i++) { const x = -15 + i * .5; hp.push(new THREE.Vector3(x, -.55 + .12 * Math.sin(x * .6) + .05 * Math.sin(x * 2.3), .08 * Math.cos(x * .9)).add(O)); }
  W.hair = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 300, .09, 16), new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: .45 })); scene.add(W.hair);
  W.pglow = glowSprite(0xffc04a, .5, 0); scene.add(W.pglow);
  W.dust = particles(scene, 300, .05, .25, 0x9cc4ff, [20, 6, 10], -63, 5, .3);
  // k = { peel:[a,b], macro, hair, travel:[a,b], end }
  W.update = (lt, t, k) => {
    const pe = seg(lt, k.peel[0], k.peel[1]);
    W.layers.forEach((l, i) => { const e = lerp(l.a, l.b, spring(clamp(pe * 1.6 - i * .1) * 1.2)); l.g.position.x = e; });
    W.fibers.forEach((m, i) => m.material.emissiveIntensity = i === 0 ? .05 + 2 * smooth(seg(lt, k.peel[1] - .3, k.macro)) : .05);
    W.tip.material.opacity = smooth(seg(lt, k.peel[1] - .4, k.macro)) * (lt < k.macro + .2 ? 1 : 0);
    const hairIn = smooth(seg(lt, k.hair - .25, k.hair + .45)); W.hair.position.y = lerp(-3, 0, hairIn) * (1 - 0); W.hair.visible = lt > k.hair - .3;
    const tr = seg(lt, k.travel[0], k.travel[1]); W.FU.uP.value = lerp(.02, 1.05, tr); W.FU.uAmp.value = lt > k.travel[0] ? lerp(1.1, .18, smooth(tr)) : 0; W.FU.uBase.value = .02 + .06 * hairIn;
    W.pglow.position.copy(O).add(new THREE.Vector3(lerp(-15, 16.5, tr), 0, 0)); W.pglow.material.opacity = lt > k.travel[0] ? lerp(.45, .08, smooth(tr)) : 0;
    if (lt < k.macro) { // orbit the cut face as the layers peel back
      const o = seg(lt, 0, k.macro), a = lerp(.95, .35, smooth(o)), r = lerp(13, 6.5, smooth(o));
      cam.position.set(2 + Math.cos(a) * r, lerp(4.5, 1.6, smooth(o)), Math.sin(a) * r); cam.lookAt(lerp(-3, .2, smooth(o)), 0, 0);
    } else { // macro: the fiber and the hair, sliding past the lens
      const m = seg(lt, k.macro, k.end); cam.position.copy(O).add(new THREE.Vector3(lerp(-6, 4, m), lerp(.8, .4, m), lerp(3.2, 2.4, smooth(m)))); cam.lookAt(O.clone().add(new THREE.Vector3(lerp(-4.5, 6, m), -.25, 0)));
    }
    cam.updateMatrixWorld(); drift(W.dust, t, .05, .1);
  };
  return W;
}

// =====================================================================================
// GLOBE: glowing undersea cables, a satellite that gets crossed out; and the network-of-networks globe
// =====================================================================================
const ll = (lat, lon, r) => { const p = lat * Math.PI / 180, l = -lon * Math.PI / 180; return new THREE.Vector3(r * Math.cos(p) * Math.cos(l), r * Math.sin(p), r * Math.cos(p) * Math.sin(l)); };
// approximate routes of real submarine cable corridors (lat, lon waypoints)
const ROUTES = [
  [[35.2, -2.9], [36.4, -1.5], [38.6, 1.5], [41.5, 3.8], [43.3, 5.4]],                                  // Nador → Marseille (MEDUSA leg)
  [[40.6, -73.9], [41, -60], [45, -40], [49, -20], [50.8, -5], [51.4, 1]],                                // New York → UK
  [[40.6, -73.9], [39, -50], [44, -20], [47.2, -2.4]],                                                    // New York → France
  [[36.7, -76], [37, -50], [38, -25], [43.3, -3]],                                                       // Virginia → Spain
  [[25.8, -80.1], [15, -60], [0, -40], [-3.7, -38.5]],                                                   // Florida → Brazil
  [[-3.7, -38.5], [0, -20], [5, -5], [6.4, 3.4]],                                                        // Brazil → Lagos
  [[-3.7, -38.5], [-8, -20], [-8.8, 13.2]],                                                              // Brazil → Luanda
  [[38.7, -9.1], [33.6, -12], [28, -15], [14.7, -17.4], [5, -5], [6.4, 3.4], [-8.8, 13.2], [-33.9, 18.4]], // Lisbon → West Africa → Cape Town
  [[43.3, 5.4], [38, 12], [34, 25], [31.2, 29.9], [27, 34], [21.5, 39.2], [12.5, 43.5], [12, 54], [19, 72.8]], // Marseille → Egypt → Red Sea → Mumbai
  [[19, 72.8], [8, 77], [5.9, 80], [6, 95], [1.3, 103.8]],                                               // Mumbai → Singapore
  [[1.3, 103.8], [10, 110], [22.3, 114.2], [30, 125], [35, 139.8]],                                      // Singapore → Hong Kong → Japan
  [[35, 139.8], [40, 160], [42, -170], [38, -140], [34, -120.5]],                                        // Japan → California
  [[-33.9, 151.2], [-20, 170], [0, -170], [21.3, -158], [34, -120.5]],                                   // Sydney → Hawaii → California
  [[1.3, 103.8], [-8, 110], [-20, 112], [-31.9, 115.8]],                                                 // Singapore → Perth
  [[-33.9, 18.4], [-30, 35], [-15, 41], [-4, 39.7], [11.6, 43.1]],                                       // Cape Town → Mombasa → Djibouti
  [[51.4, 1], [56, 3], [59, 5.3]], [[47.2, -2.4], [50, -30], [53, -60], [47.6, -52.7]],
  [[22.3, 114.2], [14.6, 121], [10, 130], [13.5, 144.8], [21.3, -158]],
  [[-23, -43.2], [-30, -40], [-34.9, -56.2]], [[34, -120.5], [20, -106], [8.9, -79.5], [-12, -77.1], [-33, -71.6]],
];
export function globeWorld() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x03050c); const cam = new THREE.PerspectiveCamera(36, 1080 / 1920, .1, 500);
  const W = { scene, cam }, R = 10; W.root = new THREE.Group(); scene.add(W.root);
  const gm = new THREE.ShaderMaterial({ uniforms: { uRim: { value: new THREE.Color(0x2f6fd6) }, uDim: { value: 1 } }, vertexShader: 'varying vec3 vN, vV, vP; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform vec3 uRim; uniform float uDim; varying vec3 vN, vV, vP; void main(){ float f = pow(1. - max(dot(vN, vV), 0.), 2.6);
      vec3 p = normalize(vP); float lat = asin(p.y), lon = atan(p.z, p.x); float gx = smoothstep(.985, 1., abs(cos(lon * 18.))), gy = smoothstep(.985, 1., abs(cos(lat * 18.)));
      vec3 c = vec3(.012, .022, .05) + uRim * f * 1.4 + vec3(.05, .1, .22) * max(gx, gy) * .16; gl_FragColor = vec4(c * uDim, 1.); }` });
  W.globe = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), gm); W.root.add(W.globe); W.gm = gm;
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.14, 64, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { uO: { value: 1 } },
    vertexShader: 'varying vec3 vN, vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform float uO; varying vec3 vN, vV; void main(){ float f = pow(max(0., .72 - dot(vN, vV) * -1.) , 3.); float i = pow(1. - abs(dot(vN, vV)), 3.); gl_FragColor = vec4(vec3(.2,.5,1.) * i * 1.4 * uO, i * uO); }' }));
  scene.add(atm); W.atm = atm;
  // cables: great-circle arcs between waypoints, each with a travelling pulse
  W.cables = new THREE.Group(); W.root.add(W.cables); W.cU = [];
  ROUTES.forEach((rt, i) => { const pts = []; for (let j = 0; j < rt.length - 1; j++) { const a = ll(...rt[j], 1), b = ll(...rt[j + 1], 1);
      for (let s = 0; s < 12; s++) { const v = a.clone().lerp(b, s / 12).normalize().multiplyScalar(R * 1.004); pts.push(v); } } pts.push(ll(...rt.at(-1), R * 1.004));
    const c = new THREE.CatmullRomCurve3(pts), U = pulseU(c.getLength(), { w: .6, tr: 2.5 }); U.uBase.value = i === 0 ? .6 : .18; U.uGold.value = i === 0 ? new THREE.Color(1, .75, .2) : new THREE.Color(1, .62, .12);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, pts.length * 3, i === 0 ? .055 : .035, 6), pulseMat({ color: 0x000000, roughness: 1 }, U)); W.cables.add(m); W.cU.push({ U, ph: (i * .37) % 1, sp: .35 + (i % 4) * .08 });
    for (const e of [rt[0], rt.at(-1)]) { const d = glowSprite(COLORS.gold, .55, .85); d.position.copy(ll(...e, R * 1.01)); W.cables.add(d); } });
  // satellite
  W.sat = new THREE.Group(); const sb = new THREE.Mesh(new THREE.BoxGeometry(.7, .7, 1.1), new THREE.MeshStandardMaterial({ color: 0xd8c080, roughness: .4, metalness: .8 }));
  const pm = new THREE.MeshStandardMaterial({ color: 0x1f3f8a, roughness: .3, metalness: .6, emissive: 0x0a1a44 });
  for (const s of [-1, 1]) { const pn = new THREE.Mesh(new THREE.BoxGeometry(2.4, .05, .9), pm); pn.position.x = s * 1.6; W.sat.add(pn); } W.sat.add(sb);
  scene.add(W.sat); scene.add(new THREE.HemisphereLight(0x9fbfff, 0x101020, 1)); const sl = new THREE.DirectionalLight(0xffffff, 2); sl.position.set(10, 10, 20); scene.add(sl);
  W.stars = particles(scene, 1500, .25, .8, 0xcfe0ff, [300, 300, 200], -150, -60, .3);
  // nodes globe (network of networks): Fibonacci points grouped into clusters
  W.nodes = new THREE.Group(); scene.add(W.nodes); const NP = 900, P = [];
  for (let i = 0; i < NP; i++) { const y = 1 - (i + .5) / NP * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996; P.push(new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R)); }
  SEED = 44; const C = 18, cen = Array.from({ length: C }, () => new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(R));
  const cl = P.map(p => { let b = 0, bd = 1e9; cen.forEach((c, j) => { const d = p.distanceToSquared(c); if (d < bd) { bd = d; b = j; } }); return b; }); W.cl = cl;
  const pal = [0x4da3ff, 0x5cf2ff, 0x7f8cff, 0x3fd0c9, 0x9fc6ff].map(c => new THREE.Color(c));
  const ng = new THREE.BufferGeometry().setFromPoints(P); const ncol = new Float32Array(NP * 3); ng.setAttribute('color', new THREE.BufferAttribute(ncol, 3));
  W.nodePts = new THREE.Points(ng, new THREE.PointsMaterial({ map: softDot(32, .3), size: .42, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); W.nodes.add(W.nodePts);
  const seg2 = []; P.forEach((p, i) => { const near = P.map((q, j) => [j, p.distanceToSquared(q)]).filter(([j]) => j !== i && cl[j] === cl[i]).sort((a, b) => a[1] - b[1]).slice(0, 2);
    near.forEach(([j]) => { if (j > i) seg2.push(i, j); }); });
  const lp = new Float32Array(seg2.length * 3), lc = new Float32Array(seg2.length * 3); seg2.forEach((idx, k) => { lp.set(P[idx].toArray(), k * 3); });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.BufferAttribute(lc, 3));
  W.links = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); W.nodes.add(W.links); W.seg2 = seg2;
  // gold links between networks (the shared rule): arcs above the surface
  const arcs = []; SEED = 9; for (let i = 0; i < 46; i++) { const a = P[Math.floor(rnd() * NP)], b = P[Math.floor(rnd() * NP)]; if (a.distanceTo(b) < 6) continue;
    const mid = a.clone().add(b).normalize().multiplyScalar(R * 1.25); const c = new THREE.QuadraticBezierCurve3(a, mid, b); arcs.push(...c.getPoints(30).flatMap((p, j, arr) => j ? [arr[j - 1], p] : [])); }
  W.arcs = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(arcs), new THREE.LineBasicMaterial({ color: COLORS.gold, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); W.nodes.add(W.arcs);
  W.pal = pal;
  // mode 'cables': k = { sat, no, end }; mode 'nodes': k = { nets, sync, rule, end }
  W.update = (lt, t, k, mode) => {
    const isC = mode === 'cables'; W.root.visible = isC; W.sat.visible = isC; W.nodes.visible = !isC;
    if (isC) {
      W.root.rotation.y = -.5 + lt * .09; W.root.rotation.x = .28;
      W.cU.forEach(c => { c.U.uP.value = ((lt * c.sp + c.ph) % 1.2); c.U.uAmp.value = .55 + .6 * smooth(seg(lt, k.boost, k.boost + .6)); });
      const sIn = smooth(seg(lt, k.sat - .5, k.sat + .3)), sOut = smooth(seg(lt, k.no, k.no + .9)), oa = lt * .5;
      W.sat.position.set(Math.cos(oa) * 14 + 2, 7 - sOut * 4, Math.sin(oa) * 4 + 6); W.sat.rotation.set(lt * .4 + sOut * 3, lt * .3, sOut * 2); W.sat.scale.setScalar(sIn * (1 - sOut) + .001);
      const z = lerp(74, 60, smooth(seg(lt, 0, k.end))); cam.position.set(0, 1.5, z); cam.lookAt(0, -.8 + 1.6 * smooth(seg(lt, k.sat - .5, k.sat + .5)) * (1 - sOut), 0);
    } else {
      W.nodes.rotation.y = lt * .16; W.nodes.rotation.x = .3 + .05 * Math.sin(lt * .4);
      const nc = W.nodePts.geometry.attributes.color, lc2 = W.links.geometry.attributes.color, sync = smooth(seg(lt, k.sync, k.sync + .8)), dimR = 1 - .55 * smooth(seg(lt, k.rule - .3, k.rule + .3));
      const lit = j => smooth(seg(lt, k.nets + j * .12, k.nets + j * .12 + .4));
      const col = new THREE.Color(); for (let i = 0; i < W.cl.length; i++) { const j = W.cl[i], L = .25 + .75 * lit(j); col.copy(W.pal[j % 5]).lerp(GOLD, sync * (.5 + .5 * Math.sin(lt * 6 - i * .02) ** 2)).multiplyScalar(L * dimR); nc.setXYZ(i, col.r, col.g, col.b); }
      for (let s = 0; s < W.seg2.length; s++) { const i = W.seg2[s], j = W.cl[i]; col.copy(W.pal[j % 5]).lerp(GOLD, sync).multiplyScalar((.15 + .45 * lit(j)) * dimR); lc2.setXYZ(s, col.r, col.g, col.b); }
      nc.needsUpdate = lc2.needsUpdate = true; W.arcs.material.opacity = .65 * sync * dimR;
      const z = lerp(66, 50, smooth(seg(lt, 0, k.end))); cam.position.set(0, 0, z); cam.lookAt(0, -1.5 * smooth(seg(lt, k.rule - .4, k.rule + .4)) + 0, 0);
    }
    cam.updateMatrixWorld();
  };
  return W;
}

// a quiet backdrop for the 2D scenes: navy depth, drifting bokeh
export function voidWorld() {
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(50, 1080 / 1920, .1, 500); cam.position.set(0, 0, 30);
  scene.background = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070F'); gr.addColorStop(.5, '#0B1430'); gr.addColorStop(1, '#05070F'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const W = { scene, cam }; W.b1 = particles(scene, 70, 3.2, .07, 0x4da3ff, [60, 80, 40], -40, 10, .5); W.b2 = particles(scene, 50, 2.2, .06, 0xffb020, [60, 80, 40], -40, 10, .5);
  W.dust = particles(scene, 600, .15, .35, 0x9cc4ff, [60, 90, 30], -45, 10, .2);
  W.update = (lt, t, k) => { drift(W.b1, t, .4, 1); drift(W.b2, t, .3, 1.2); drift(W.dust, t, .6, .3); cam.position.x = Math.sin(t * .2) * 1.5; cam.lookAt(0, 0, -10); cam.updateMatrixWorld(); W.tint = k?.tint; };
  return W;
}
