// components/office.js — real-scale company floor (1 unit = 1 m): open space with workstations, glass server room,
// server racks, desktop monitors with canvas screens, ceiling panels, city skyline outside. Generic, no brand.
import * as K from '../kit3d.js';
import * as R from '../real.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };

// A canvas screen texture (default 1024×672, same as laptop screens → webscreens.js draws on it).
export function screenTex(draw, w = 1024, h = 672) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d'); if (draw) draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.userData = { ctx, redraw: () => (t.needsUpdate = true) }; return t;
}

// Desktop monitor on a stand. Faces +z. Screen 0.6×0.39 m, centre at y≈0.33 above the desk.
// o.tex = shared texture (crowd screens), else its own canvas. userData: ctx, redraw, screen (mesh), setTex(t)
export function monitor(o = {}) {
  const g = new THREE.Group(); const dark = M(0x16181c, { roughness: 0.35, metalness: 0.4 });
  const W = o.w ?? 0.6, H = W * 0.656;
  g.add(box(0.22, 0.012, 0.16, dark, 0, 0.006, 0));
  g.add(box(0.04, 0.2, 0.03, dark, 0, 0.1, -0.03));
  const bez = K.rbox(W + 0.025, H + 0.025, 0.025, 0.008, dark); bez.position.set(0, 0.2 + H / 2, 0); g.add(bez);
  const tex = o.tex ?? screenTex();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, 0.2 + H / 2, 0.0135); g.add(scr);
  g.userData = { screen: scr, tex, ctx: tex.userData?.ctx, redraw: () => (scr.material.map.needsUpdate = true), center: v(0, 0.2 + H / 2, 0.014), setTex: t => { scr.material.map = t; } };
  return g;
}

// One workstation: desk, monitor (facing the worker), keyboard, mug, chair and a seated worker.
// Local frame: worker sits at +z looking toward -z (toward the monitor). userData: mon, worker, chair
export function workstation(o = {}) {
  const g = new THREE.Group();
  const top = M(o.top ?? 0xe9e4dc, { roughness: 0.5 }), leg = M(0x9aa0a8, { metalness: 0.7, roughness: 0.35 });
  g.add(box(1.4, 0.03, 0.75, top, 0, 0.735, 0));
  for (const x of [-0.66, 0.66]) g.add(box(0.04, 0.72, 0.64, leg, x, 0.36, 0));
  const mon = monitor({ tex: o.tex }); mon.position.set(0, 0.75, -0.18); g.add(mon);
  const kb = box(0.44, 0.015, 0.14, M(0x2a2d33, { roughness: 0.5 }), 0, 0.757, 0.12); g.add(kb);
  const mouse = box(0.06, 0.02, 0.1, M(0x2a2d33), 0.32, 0.76, 0.14); g.add(mouse);
  if (o.mug !== false) { const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 16), M(o.mugColor ?? 0xffffff, { roughness: 0.3 })); mug.position.set(-0.45, 0.8, 0.05); g.add(mug); }
  let worker = null;
  if (o.worker !== false) {
    worker = R.seated({ shirt: o.shirt ?? 0x3d6fb6, pants: o.pants ?? 0x2d3340, skin: o.skin, hair: o.hair, hands: [v(-0.12, 0.79, 0.4), v(0.12, 0.79, 0.4)], headDown: o.headDown ?? 0.12 });
    worker.position.set(0, 0, 0.62); worker.rotation.y = Math.PI; g.add(worker);
  }
  // chair back (visible behind the worker)
  const cm = M(0x23262c, { roughness: 0.7 });
  const seat = K.rbox(0.5, 0.07, 0.48, 0.03, cm); seat.position.set(0, 0.46, 0.62); g.add(seat);
  const back = K.rbox(0.48, 0.62, 0.06, 0.03, cm); back.position.set(0, 0.86, 0.9); back.rotation.x = 0.1; g.add(back);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 10), leg); pole.position.set(0, 0.24, 0.62); g.add(pole);
  g.userData = { mon, worker, kb };
  return g;
}

// Ceiling light panel (emissive). userData.mat to dim/redden.
function ceilingPanel(mat) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), mat); p.rotation.x = Math.PI / 2; return p; }

// Server rack 0.6×2.0×1.0, front faces +z. userData.front (material) → setState('ok'|'alert'|'locked')
const RACK_TEX = {};
function rackFace(state) {
  return RACK_TEX[state] ||= screenTex((g, w, h) => {
    g.fillStyle = '#121418'; g.fillRect(0, 0, w, h);
    const n = 14, uh = h / n;
    for (let i = 0; i < n; i++) {
      const y = i * uh; g.fillStyle = i % 3 === 0 ? '#1d2026' : '#191b20'; g.fillRect(8, y + 4, w - 16, uh - 8);
      for (let j = 0; j < 22; j++) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(60 + j * 9, y + 12, 5, uh - 24); }
      const leds = state === 'ok' ? ['#3fe07a', '#4fc3ff', '#3fe07a'] : state === 'alert' ? ['#ff3b30', '#ffb020', '#ff3b30'] : ['#ff3b30', '#ff3b30', '#ff3b30'];
      leds.forEach((c, k) => { if ((i * 7 + k * 3) % 5 === 0 && state === 'ok') return; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 10; g.beginPath(); g.arc(w - 60 + k * 18, y + uh / 2, 5, 0, 7); g.fill(); g.shadowBlur = 0; });
    }
  }, 256, 860);
}
export function serverRack() {
  const g = new THREE.Group(); const body = M(0x1a1c21, { roughness: 0.45, metalness: 0.6 });
  g.add(box(0.6, 2.0, 1.0, body, 0, 1.0, 0));
  const front = new THREE.MeshBasicMaterial({ map: rackFace('ok'), toneMapped: false });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.88), front); f.position.set(0, 1.0, 0.502); g.add(f);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 1.96), new THREE.MeshStandardMaterial({ color: 0x223040, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.9, depthWrite: false })); glass.position.set(0, 1.0, 0.506); g.add(glass);
  g.userData = { front, setState: s => { const m = rackFace(s); if (front.map !== m) front.map = m; } };
  return g;
}

// City skyline backdrop (canvas) for the windows.
function skyline(night) {
  return screenTex((g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); if (night) { gr.addColorStop(0, '#0b1224'); gr.addColorStop(1, '#2a3552'); } else { gr.addColorStop(0, '#8fbde6'); gr.addColorStop(1, '#e8eef2'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let x = 0, s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let layer = 0; layer < 2; layer++) { x = -20; while (x < w) { const bw = 60 + rnd() * 110, bh = h * (0.25 + rnd() * (layer ? 0.45 : 0.3));
      g.fillStyle = night ? (layer ? '#1a2238' : '#243050') : (layer ? '#9aa9b8' : '#bcc7d2'); g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = night ? 'rgba(255,214,140,.7)' : 'rgba(255,255,255,.35)';
      for (let yy = h - bh + 10; yy < h - 8; yy += 18) for (let xx = x + 8; xx < x + bw - 10; xx += 16) if (rnd() > (night ? 0.55 : 0.3)) g.fillRect(xx, yy, 8, 10);
      x += bw + 6; } }
  }, 2048, 512);
}

// The company floor. Open space centred on x=0 (z from -7 to +5), glass-walled server room on the left (x<-8).
// Returns S = { scene, stations[], hero, racks[], panels, lights, setAlarm(k), room geometry refs }
export function companyFloor(stage, o = {}) {
  const night = !!o.night; const scene = new THREE.Scene();
  scene.background = new THREE.Color(night ? 0x0b1224 : 0xdfe7ee);
  scene.environment = stage.skyEnv(night ? 'office-n' : 'office-d', night ? ['#0b1224', '#1d2840', '#36405a'] : ['#9cc3e6', '#dfe7ee', '#f2efe8']);
  scene.environmentIntensity = 0.55;
  const hemi = new THREE.HemisphereLight(0xeef4ff, 0x40362c, 0.9); scene.add(hemi);
  const S = { scene, stations: [], racks: [], hemi };
  const FW = 22, FD = 14, H = 3.0, z0 = -7; // floor x:-11..11, z:-7..7
  // floor: carpet tiles
  const carpet = new THREE.MeshStandardMaterial({ map: screenTex((g, w, h) => { g.fillStyle = '#5d6470'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#59606b' : '#636a76'; g.fillRect(i * 64, j * 64, 63, 63); } for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, 256, 256), roughness: 0.95 });
  carpet.map.wrapS = carpet.map.wrapT = THREE.RepeatWrapping; carpet.map.repeat.set(FW / 2, FD / 2);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(FW, FD), carpet); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  // ceiling + light panels
  const cg = new THREE.Group(); scene.add(cg); S.ceiling = cg; // hide for top-down shots
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(FW, FD), M(0xf2f2f0, { roughness: 0.95 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; cg.add(ceil);
  const panelMat = new THREE.MeshBasicMaterial({ color: 0xffffff }); S.panelMat = panelMat;
  for (let x = -9; x <= 9; x += 3) for (let z = -5.5; z <= 5.5; z += 2.5) { const p = ceilingPanel(panelMat); p.position.set(x, H - 0.01, z); cg.add(p); }
  // back wall = full glazing with mullions + skyline
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 15), new THREE.MeshBasicMaterial({ map: skyline(night), toneMapped: false })); sky.position.set(0, 3, z0 - 12); scene.add(sky);
  const mull = M(0x30343a, { metalness: 0.6, roughness: 0.4 });
  for (let x = -FW / 2; x <= FW / 2; x += 2) scene.add(box(0.08, H, 0.12, mull, x, H / 2, z0));
  scene.add(box(FW, 0.1, 0.14, mull, 0, 0.05, z0), box(FW, 0.12, 0.14, mull, 0, H - 0.06, z0));
  const glassM = new THREE.MeshStandardMaterial({ color: 0x9fb8cc, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.9, depthWrite: false });
  const gw = new THREE.Mesh(new THREE.PlaneGeometry(FW, H), glassM); gw.position.set(0, H / 2, z0 + 0.02); scene.add(gw);
  // right wall (solid, with a logo-free accent stripe)
  const wallM = new THREE.MeshStandardMaterial({ map: R.tex.plaster('#e9e6e0', [4, 1]), roughness: 0.95 });
  scene.add(box(0.15, H, FD, wallM, FW / 2, H / 2, 0));
  scene.add(box(0.02, 0.5, FD - 2, M(0x4e4796, { roughness: 0.6 }), FW / 2 - 0.08, 1.6, 0));
  // columns
  for (const x of [-4, 4]) for (const z of [-2.5, 2.5]) scene.add(box(0.45, H, 0.45, M(0xdedad3, { roughness: 0.8 }), x, H / 2, z));
  // sun / key light from the windows
  const sun = new THREE.DirectionalLight(night ? 0x8fa6d8 : 0xfff1dc, night ? 0.6 : 2.4); sun.position.set(4, 9, -16); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 1, far: 40 }); sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target); S.sun = sun;
  const fill = []; for (const x of [-6, 0, 6]) for (const z of [-3, 3]) { const l = new THREE.PointLight(0xfff4e6, night ? 1.2 : 3.2, 9, 1.3); l.position.set(x, H - 0.3, z); scene.add(l); fill.push(l); } S.fill = fill;
  // workstations: clusters of 3×2 desks facing each other. Shared crowd screen texture.
  S.crowdTex = o.crowdTex ?? screenTex(); const shirts = [0x3d6fb6, 0xf0f0ee, 0x2a9d8f, 0xe76f51, 0x8a8f99, 0x264653, 0xc9a227, 0x6b4f9e, 0xd4d9e0, 0x1d3557];
  const skins = [0xd9a77f, 0xc68e64, 0xe6bb94, 0xa86f4c]; let n = 0;
  const clusters = o.clusters ?? [[-1.5, -4.2], [-1.5, -0.2], [-1.5, 3.8], [5.6, -4.2], [5.6, -0.2], [5.6, 3.8]];
  for (const [cx, cz] of clusters) for (const side of [1, -1]) for (let i = 0; i < 3; i++) {
    const ws = workstation({ tex: S.crowdTex, shirt: shirts[n % shirts.length], skin: skins[n % skins.length], worker: (n % 7) !== 3, mugColor: [0xffffff, 0xe63946, 0x457b9d][n % 3] });
    ws.position.set(cx + (i - 1) * 1.45, 0, cz + side * 0.42); ws.rotation.y = side > 0 ? 0 : Math.PI; scene.add(ws); S.stations.push(ws); n++;
    if (side > 0 && i === 1) { const part = box(4.4, 0.4, 0.03, M(0x8a96a3, { roughness: 0.9 }), cx, 1.0, cz); scene.add(part); }
  }
  // plants
  for (const [x, z] of [[2, -6.3], [-6.5, -6.3], [9.8, -6.3], [9.8, 6]]) { const p = R.plant(); p.position.set(x, 0, z); p.scale.setScalar(1.2); scene.add(p); }
  // server room on the left: glass partition at x=-8, racks inside (x:-11..-8)
  const SX = -8; scene.add(box(0.1, 0.1, FD, mull, SX, 0.05, 0), box(0.1, 0.12, FD, mull, SX, H - 0.06, 0));
  for (let z = -6; z <= 6; z += 2) scene.add(box(0.06, H, 0.08, mull, SX, H / 2, z));
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(FD, H), new THREE.MeshStandardMaterial({ color: 0x8fb3d0, transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide })); pg.position.set(SX + 0.05, H / 2, 0); pg.rotation.y = Math.PI / 2; scene.add(pg);
  const srFloor = new THREE.Mesh(new THREE.PlaneGeometry(3, FD), M(0xb8bec6, { roughness: 0.4, metalness: 0.3 })); srFloor.rotation.x = -Math.PI / 2; srFloor.position.set(-9.5, 0.005, 0); scene.add(srFloor);
  for (let z = -5.4; z <= 5.4; z += 0.62) { const r = serverRack(); r.position.set(-10.45, 0, z); r.rotation.y = Math.PI / 2; scene.add(r); S.racks.push(r); }
  const srLight = new THREE.PointLight(0x5fb8ff, 5, 8, 1.4); srLight.position.set(-9.3, 2.6, 0); scene.add(srLight); S.srLight = srLight;
  // alarm: red room light, k = 0..1
  const alarm = new THREE.PointLight(0xff2a2a, 0, 30, 1.0); alarm.position.set(0, 2.6, 0); scene.add(alarm); S.alarm = alarm;
  S.setAlarm = (k) => { alarm.intensity = 40 * k; panelMat.color.setRGB(1, 1 - 0.75 * k, 1 - 0.75 * k).multiplyScalar(1 - 0.55 * k); hemi.intensity = 0.9 * (1 - 0.6 * k); fill.forEach(l => (l.intensity = (night ? 1.2 : 3.2) * (1 - 0.8 * k))); sun.intensity = (night ? 0.6 : 2.4) * (1 - 0.7 * k); };
  S.SX = SX; S.H = H;
  return S;
}

// Hacker's room: small dark room, hooded figure at a desk with a laptop (screen = userData.laptop canvas). Faces -z.
// o.hood=false + o.shirt → an ordinary expert at night; o.calendar → wall calendar (userData.calendar texture)
export function hackerDen(stage, o = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05070c);
  scene.environment = stage.skyEnv('den', ['#05070c', '#0c1220', '#1a2238']); scene.environmentIntensity = 0.25;
  scene.add(new THREE.HemisphereLight(0x33406a, 0x050505, 0.35));
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), M(0x15171c, { roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), M(0x1a1d24, { roughness: 0.95 })); wall.position.set(0, 2, -1.4); scene.add(wall);
  const desk = box(1.6, 0.04, 0.8, M(0x1e1e22, { roughness: 0.5 }), 0, 0.74, -0.6); scene.add(desk);
  for (const x of [-0.75, 0.75]) scene.add(box(0.04, 0.72, 0.7, M(0x111111), x, 0.36, -0.6));
  const lap = R.laptop(); lap.position.set(0, 0.76, -0.62); scene.add(lap);
  const m2 = monitor({ w: 0.7 }); m2.position.set(-0.55, 0.76, -0.85); m2.rotation.y = 0.35; scene.add(m2);
  const m3 = monitor({ w: 0.7 }); m3.position.set(0.55, 0.76, -0.85); m3.rotation.y = -0.35; scene.add(m3);
  const hk = R.seated({ shirt: o.shirt ?? 0x22252c, pants: 0x16181c, hood: o.hood ?? true, hands: [v(-0.12, 0.8, 0.42), v(0.12, 0.8, 0.42)], headDown: 0.25 });
  hk.position.set(0, 0, 0.0); hk.rotation.y = Math.PI; scene.add(hk);
  const key = new THREE.SpotLight(0x8fb8ff, 14, 8, 0.6, 0.6, 1.2); key.position.set(1.6, 2.6, 1.6); key.target.position.set(0, 1.0, -0.2); scene.add(key, key.target);
  const glow = new THREE.PointLight(0x4fc3ff, 3.5, 4, 1.5); glow.position.set(0, 1.2, -0.3); scene.add(glow);
  const rim = new THREE.PointLight(0x7b5cff, 2.5, 5, 1.5); rim.position.set(-1.2, 1.9, 1.0); scene.add(rim);
  let calendar = null;
  if (o.calendar) { calendar = screenTex(null, 256, 300); const cp = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.5), new THREE.MeshStandardMaterial({ map: calendar, roughness: 0.8, emissive: 0x222222, emissiveMap: calendar })); cp.position.set(-1.25, 1.75, -1.38); scene.add(cp);
    const lamp = new THREE.PointLight(0xffd9a0, 3, 4, 1.5); lamp.position.set(-1.0, 2.2, -0.6); scene.add(lamp); }
  return { scene, laptop: lap, mons: [m2, m3], hacker: hk, glow, calendar };
}

// Security operations centre (teaser for the next video): dark room, big screen wall, analysts at desks (blue).
export function socRoom(stage, o = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x060a14);
  scene.environment = stage.skyEnv('soc', ['#060a14', '#0e1830', '#1d2c50']); scene.environmentIntensity = 0.4;
  scene.add(new THREE.HemisphereLight(0x4f6fb0, 0x080808, 0.6));
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), M(0x10141c, { roughness: 0.35, metalness: 0.5 })); fl.rotation.x = -Math.PI / 2; scene.add(fl);
  const wallTex = o.wallTex ?? screenTex(null, 2048, 640);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.8), new THREE.MeshBasicMaterial({ map: wallTex, toneMapped: false })); wall.position.set(0, 2.0, -4); scene.add(wall);
  const blue = new THREE.PointLight(0x4f9bff, 12, 10, 1.3); blue.position.set(0, 2, -2.5); scene.add(blue);
  const st = []; const t = o.deskTex ?? screenTex();
  for (let i = 0; i < 4; i++) { const ws = workstation({ tex: t, shirt: [0x1d3557, 0x2a9d8f, 0x3d6fb6, 0x6b4f9e][i], mug: false, top: 0x2a2d33 }); ws.position.set(-2.4 + i * 1.6, 0, -1.2); scene.add(ws); st.push(ws); }
  for (let i = 0; i < 3; i++) { const ws = workstation({ tex: t, shirt: [0x264653, 0x8a8f99, 0x1d3557][i], mug: false, top: 0x2a2d33 }); ws.position.set(-1.6 + i * 1.6, 0, 0.9); scene.add(ws); st.push(ws); }
  return { scene, wallTex, deskTex: t, stations: st };
}
