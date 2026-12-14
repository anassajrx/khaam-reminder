// 3D worlds for the Claude Duet reel. Each world = { scene, cam, update(lt, t, k, mode) }; everything is a pure function of time.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { COLORS, FONTS, TEXT, COINS } from './config.js';

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const easeOut = x => 1 - (1 - clamp(x)) ** 3;
export const easeIn = x => clamp(x) ** 3;
export const spring = x => (x <= 0 ? 0 : x >= 1.6 ? 1 : 1 - Math.exp(-7 * x) * Math.cos(10 * x));
let SEED = 7; export const srand = s => { SEED = s; }; export const rnd = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const GOLD = new THREE.Color(COLORS.gold), BLUE = new THREE.Color(COLORS.blue), CYAN = new THREE.Color(COLORS.cyan);

// ---------- shared textures & bits ----------
export function softDot(size = 64, core = .15) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(core, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, size, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const DOT = softDot(128, .06), DOT2 = softDot(64, .3);
const glowSprite = (col, s, op = .8) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.scale.set(s, s, 1); return m; };
// a text label as a camera-facing sprite (canvas), w in world units
function labelSprite(txt, w, o = {}) {
  const c = document.createElement('canvas'), H = 128; const g = c.getContext('2d'); g.font = `${o.weight || 600} 64px ${o.font || FONTS.label}`;
  const tw = g.measureText(txt).width + 80 + (o.letter || 10) * txt.length; c.width = Math.ceil(tw); c.height = H;
  g.font = `${o.weight || 600} 64px ${o.font || FONTS.label}`; g.letterSpacing = `${o.letter ?? 10}px`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.pill) { g.fillStyle = o.pill; g.beginPath(); g.roundRect(4, 14, c.width - 8, H - 28, 50); g.fill(); g.strokeStyle = o.stroke || 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = o.color || '#F3F6FF'; g.fillText(txt, c.width / 2, H / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(w, w * H / c.width, 1); return s;
}
// bokeh field: soft additive points that drift; returns { pts, update(t) }
function bokeh(scene, n, box, center, cols, size, op, seed) {
  srand(seed); const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), c = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) { const p = [center[0] + (rnd() - .5) * box[0], center[1] + (rnd() - .5) * box[1], center[2] + (rnd() - .5) * box[2]]; base.push(p, rnd() * 6.28);
    const col = new THREE.Color(cols[i % cols.length]).multiplyScalar(.4 + rnd() * .6); c.set([col.r, col.g, col.b], i * 3); a.set(p, i * 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: DOT2, size, vertexColors: true, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false }));
  scene.add(m);
  return { pts: m, update(t, sp = 1) { const P = g.attributes.position; for (let i = 0; i < n; i++) { const b = base[i * 2], ph = base[i * 2 + 1];
    P.setXYZ(i, b[0] + .25 * Math.sin(t * .23 * sp + ph), b[1] + .3 * Math.sin(t * .17 * sp + ph * 2) + (t * .05 * sp) % 1 * 0, b[2] + .2 * Math.cos(t * .19 * sp + ph)); } P.needsUpdate = true; } };
}
// deep navy backdrop: a big sphere with a vertical gradient
function backdrop(scene, top = COLORS.bg1, bottom = COLORS.bg0, glow = 0) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: new THREE.Color(top) }, uBot: { value: new THREE.Color(bottom) }, uGlow: { value: new THREE.Color(glow) }, uWarm: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 uTop, uBot, uGlow; uniform float uWarm; varying vec3 vP;
      void main(){ float h = vP.y * .5 + .5; vec3 c = mix(uBot, uTop, smoothstep(.25, .85, h)); c += uGlow * exp(-pow((h - .5) * 5., 2.)) * .22;
        c += vec3(1., .55, .15) * uWarm * exp(-pow((h - .45) * 3.2, 2.)) * .45; gl_FragColor = vec4(c, 1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), m); scene.add(s); return m;
}
const camLook = (cam, p, l) => { cam.position.copy(p); cam.lookAt(l); };
let ENV = null;
export function setupEnv(renderer) {
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x06080f, side: THREE.BackSide })));
  const panel = (w, h, col, k, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  panel(9, 3, 0xffe2b8, 7, [-2, 8, 3]);       // warm softbox overhead
  panel(1.4, 11, 0x6fb0ff, 5, [8.5, 1, -3]);  // cool strip, right/back
  panel(1.2, 11, 0xffffff, 3.5, [-8.5, 1, 2]); // white strip, left
  panel(11, 1.6, 0xffa830, 2.2, [0, -3, 8.5]); // warm bounce, front-low
  panel(7, 4, 0xfff0d8, 4.5, [1.5, 2.5, 9]);     // big front softbox (lights the coin edges facing the camera)
  ENV = pm.fromScene(s, .015).texture; return ENV; }
// glossy black lacquer: a mirror under a dark, lit, semi-transparent top layer
function glossFloor(scene, y, dim = .8) {
  const r = new Reflector(new THREE.PlaneGeometry(70, 70), { textureWidth: 540, textureHeight: 960, color: 0x9aa0ab, clipBias: .003 }); r.rotation.x = -Math.PI / 2; r.position.y = y; scene.add(r);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ color: 0x03050b, roughness: .55, metalness: .1, transparent: true, opacity: dim, envMapIntensity: .04 }));
  top.rotation.x = -Math.PI / 2; top.position.y = y + .004; scene.add(top);
  return { r, top, set visible(v) { r.visible = v; top.visible = v; } };
}
// volumetric light shaft from pos toward target (additive cone, soft edges)
function shaft(scene, pos, target, r0, r1, len, col, op) {
  const geo = new THREE.CylinderGeometry(r0, r1, len, 48, 1, true); geo.translate(0, -len / 2, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { uCol: { value: new THREE.Color(col) }, uOp: { value: op }, uLen: { value: len } },
    vertexShader: 'uniform float uLen; varying float vH; varying vec3 vN, vV; void main(){ vH = -position.y / uLen; vec4 w = modelMatrix * vec4(position,1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform vec3 uCol; uniform float uOp; varying float vH; varying vec3 vN, vV; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.); float a = e * pow(1. - vH, 1.3) * smoothstep(0., .12, vH) * uOp; gl_FragColor = vec4(uCol * a, 1.); }' });
  const mesh = new THREE.Mesh(geo, m); mesh.position.copy(pos); mesh.quaternion.setFromUnitVectors(V(0, -1, 0), target.clone().sub(pos).normalize()); scene.add(mesh); return m;
}
const goldMat = () => new THREE.MeshStandardMaterial({ color: 0xffb53a, metalness: 1, roughness: .24, envMapIntensity: 1.9, emissive: 0x2a1200, emissiveIntensity: .25 });
// coin: reeded edge + raised rim on the faces (bump maps), materials [edge, top, bottom]
function coinMats() {
  const edge = canvasTex(256, 8, (g, w, h) => { for (let x = 0; x < w; x += 4) { g.fillStyle = (x / 4) % 2 ? '#fff' : '#222'; g.fillRect(x, 0, 4, h); } }); edge.colorSpace = THREE.NoColorSpace; edge.wrapS = THREE.RepeatWrapping; edge.repeat.set(10, 1);
  const face = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#777'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
    g.strokeStyle = '#333'; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.stroke(); g.fillStyle = '#bbb'; g.font = '700 130px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 128, 138); }); face.colorSpace = THREE.NoColorSpace;
  const a = goldMat(); a.roughness = .3; const b = goldMat(); b.bumpMap = face; b.bumpScale = .8; return [a, b, b];
}

// =====================================================================================
// DESK: "$500" made of stacked gold coins on a dark desk. Modes: hook (slam by t), idle, whisper (dim push-in), dissolve
// =====================================================================================
export function deskWorld() {
  const scene = new THREE.Scene(); scene.environment = ENV; scene.fog = new THREE.Fog(0x05070f, 14, 60);
  const sky = backdrop(scene, 0x080d1f, 0x020309, 0x1a2c66);
  const hemi = new THREE.HemisphereLight(0x5a7cc8, 0x05070f, .5); scene.add(hemi);
  const key = new THREE.SpotLight(0xffd08a, 42, 30, .55, .6, 1.6); key.position.set(-1.5, 6.5, 5.5); key.target.position.set(0, .8, 0); scene.add(key, key.target);
  const rim = new THREE.PointLight(0x4da3ff, 18, 14, 1.8); rim.position.set(2.6, 2.6, -2.2); scene.add(rim);
  const fill = new THREE.PointLight(0xffb020, 3, 9, 2); fill.position.set(0, 2.2, 4.5); scene.add(fill);
  const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, .05, 400);
  // desk: dark lacquer with a faint sheen
  glossFloor(scene, 0, .78);
  const beam = shaft(scene, V(-1.4, 7.5, 2.2), V(0, .4, 0), .15, 2.6, 9, 0xffc878, .16);
  // contact shadow + gold light pool under the glyph
  const shadowTex = canvasTex(256, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .008; scene.add(sh);
  const pool = glowSprite(0xffa020, 6.5, .22); pool.position.set(0, .05, .3); pool.scale.set(7, 2.2, 1); scene.add(pool);
  // the glyph: rasterize "$500" and stack a coin in every filled cell (columns of coins)
  const R = COINS.r, Hc = COINS.h, COLS = COINS.cols;
  const cv = document.createElement('canvas'); cv.width = 600; cv.height = 360; const g = cv.getContext('2d');
  g.font = `700 260px ${FONTS.num}`; const tw = g.measureText(TEXT.coinGlyph).width; g.font = `700 ${Math.floor(260 * 560 / tw)}px ${FONTS.num}`;
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(TEXT.coinGlyph, 300, 185);
  const px = g.getImageData(0, 0, 600, 360).data;
  const cellW = 600 / COLS, worldW = COLS * R * 2.05, sc = worldW / 600, rowsPx = Hc / sc;
  const cells = [];
  for (let cx = 0; cx < COLS; cx++) { const x = (cx + .5) * cellW; let top = -1, bot = -1;
    for (let y = 0; y < 360; y += 1) { const on = px[(y * 600 + Math.floor(x)) * 4 + 3] > 120; if (on) { if (top < 0) top = y; bot = y; } }
    if (top < 0) continue;
    for (let y = 360 - 1; y >= 0; y -= rowsPx) { const yy = Math.floor(y); let on = false; for (let dx = -cellW * .3; dx <= cellW * .3; dx += cellW * .3) on = on || px[(yy * 600 + Math.floor(x + dx)) * 4 + 3] > 120;
      if (on) cells.push({ cx, x: (x - 300) * sc, y: (360 - y) * sc }); } }
  // ground the lowest coin of the whole glyph on the desk
  const minY = Math.min(...cells.map(c => c.y)); cells.forEach(c => { c.y = c.y - minY + Hc / 2; });
  srand(41); cells.forEach(c => { c.jx = (rnd() - .5) * .012; c.jz = (rnd() - .5) * .012; c.rot = rnd() * 6.28; c.tilt = (rnd() - .5) * .05; });
  // loose coins on the desk around the base
  const loose = []; srand(77); for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, d = 1.2 + rnd() * 2.8; loose.push({ x: Math.cos(a) * d * 1.1, z: .4 + Math.sin(a) * d * .55, n: 1 + Math.floor(rnd() * 3), r: rnd() * 6.28 }); }
  const nLoose = loose.reduce((s, l) => s + l.n, 0);
  const coinGeo = new THREE.CylinderGeometry(R, R, Hc, 40); coinGeo.translate(0, 0, 0);
  const coins = new THREE.InstancedMesh(coinGeo, coinMats(), cells.length + nLoose); scene.add(coins);
  const glyph = new THREE.Group(); scene.add(glyph);
  const colDelay = []; srand(5); for (let i = 0; i < COLS; i++) colDelay.push(rnd());
  // gold sparks for the dissolve
  const NS = 260, sg = new THREE.BufferGeometry(), sa = new Float32Array(NS * 3), sBase = []; srand(9);
  for (let i = 0; i < NS; i++) { const c = cells[Math.floor(rnd() * cells.length)]; sBase.push([c.x, c.y, (rnd() - .5) * .2, rnd(), rnd(), rnd()]); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sa, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ map: DOT2, color: 0xffc860, size: .09, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(sparks);
  const bk = bokeh(scene, 46, [26, 12, 14], [0, 4.5, -14], [0x3a6fd0, 0x22408a, 0xb07818, 0x3a6fd0], 1.1, .34, 3);
  const dust = bokeh(scene, 90, [7, 4, 5], [0, 1.6, 1], [0xffd9a0, 0xffffff], .035, .5, 11);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(0, 0, 0), S = V(1, 1, 1);
  const W = { scene, cam, cells, key, rim, hemi, fill, pool, sky };
  // coin heights for a given time t (hook clock: t = 0 is the impact frame); fall = 0 settled
  const FALL = COINS.fall;
  function place(tt, diss) {
    let i = 0;
    for (const c of cells) {
      const tl = -.32 + colDelay[c.cx] * .3 + (c.cx / COLS) * .1;            // landing time of this column
      let y = c.y, wob = 0;
      if (tt < tl) { const u = tl - tt; y += FALL * (u / .5) ** 2 * 1 + u * 1.5; }                   // falling in
      else { const u = tt - tl; y += .09 * Math.exp(-u * 9) * Math.abs(Math.sin(u * 26)); wob = .06 * Math.exp(-u * 7) * Math.sin(u * 30 + c.rot); }
      let s = 1;
      if (diss > 0) { const d = clamp(diss * 1.6 - (c.x / worldW + .5) * .6 - c.jx * 20); s = 1 - smooth(d); y += smooth(d) * .25; }
      E.set(c.tilt + wob, c.rot, wob * .5); Q.setFromEuler(E); P.set(c.x + c.jx, y, c.jz); S.set(s, s, s); M.compose(P, Q, S); coins.setMatrixAt(i++, M);
    }
    for (const l of loose) for (let k = 0; k < l.n; k++) { const s = diss > 0 ? 1 - smooth(clamp(diss * 1.4 - .2)) : 1; E.set(0, l.r + k, 0); Q.setFromEuler(E); P.set(l.x + k * .01, Hc / 2 + k * Hc, l.z); S.set(s, s, s); M.compose(P, Q, S); coins.setMatrixAt(i++, M); }
    coins.instanceMatrix.needsUpdate = true;
  }
  W.update = (lt, t, k = {}, mode = 'idle') => {
    bk.update(t); dust.update(t * 1.4);
    let tt = mode === 'hook' || mode === 'loop' ? lt : 2, diss = 0, dim = 0, warmKey = 1;
    if (mode === 'dissolve') { diss = seg(lt, k.diss ?? 1, (k.diss ?? 1) + 1.1); dim = .25; }
    if (mode === 'whisper') dim = smooth(seg(lt, 0, .5));
    place(tt, diss);
    // sparks rise from the coins while they dissolve
    const sp = sg.attributes.position;
    for (let i = 0; i < NS; i++) { const b = sBase[i], u = clamp(diss * 1.5 - b[3] * .5); sp.setXYZ(i, b[0] + (b[4] - .5) * u * 1.2, b[1] + u * (1.2 + b[5] * 1.5), b[2] + (b[5] - .5) * u); }
    sp.needsUpdate = true; sparks.material.opacity = diss > 0 && diss < 1 ? Math.sin(Math.PI * clamp(diss * 1.2)) * .95 : 0;
    // lights: impact flare at t≈0, dim for the whisper
    const flare = mode === 'hook' || mode === 'loop' ? Math.exp(-Math.abs(tt + .02) * 7) : 0;
    key.intensity = lerp(42, 20, dim) + 30 * flare; rim.intensity = lerp(18, 4, dim); hemi.intensity = lerp(.5, .12, dim); fill.intensity = 3 + 6 * flare;
    pool.material.opacity = (.1 + .2 * flare) * (1 - diss * .8); sh.material.opacity = 1 - diss; beam.uniforms.uOp.value = (.16 + .2 * flare) * (1 - .5 * dim);
    // camera
    let p, l;
    if (mode === 'hook' || mode === 'loop') {
      // the loop rushes in to the exact frame-1 camera (same shake formula, rush → 0 at lt = 0)
      const u = mode === 'hook' ? smooth(seg(lt, 0, 3.2)) : 0, shake = tt > -.12 ? .07 * Math.exp(-Math.max(0, tt + .05) * 6) : 0, rush = mode === 'loop' ? -lt : 0;
      p = V(lerp(0, -.25, u) + shake * Math.sin(tt * 90), lerp(1.6, 1.42, u) + shake * Math.cos(tt * 77) + rush * .6, lerp(11.2, 10.4, u) + rush * 2.6); l = V(0, 1.0, 0);
    } else if (mode === 'whisper') {
      const u = smooth(seg(lt, 0, k.end ?? 6)); p = V(lerp(.4, 0, u), lerp(1.5, 1.1, u), lerp(10.4, 6.4, u)); l = V(0, lerp(1.0, .95, u), 0);
    } else if (mode === 'dissolve') {
      const u = smooth(seg(lt, 0, k.end ?? 5)); p = V(lerp(-.6, .5, u), lerp(2.2, 1.8, u), lerp(11.6, 11.0, u)); l = V(0, .9, 0);
    } else if (mode === 'cta') {
      const u = smooth(seg(lt, 0, k.end ?? 3)); p = V(lerp(.5, -.3, u), lerp(1.3, 1.55, u), lerp(10.2, 11.0, u)); l = V(0, 1.0, 0);
    } else { const u = smooth(seg(lt, 0, 3)); p = V(lerp(-.4, .4, u), 1.5, 11); l = V(0, 1.0, 0); }
    camLook(cam, p, l);
  };
  return W;
}

// =====================================================================================
// CHAIR: an empty office chair spins; a glowing blue silhouette sits and types; a "?" floats above it
// =====================================================================================
function holoMat(col = COLORS.blue, op = 1) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uCol: { value: new THREE.Color(col) }, uOp: { value: op }, uT: { value: 0 } },
    vertexShader: 'varying vec3 vN, vV, vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uCol; uniform float uOp, uT; varying vec3 vN, vV, vW;
      void main(){ float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.2); float scan = .82 + .18 * sin(vW.y * 60. - uT * 6.);
        gl_FragColor = vec4(uCol * (.18 + 1.9 * f) * scan * uOp, 1.); }` });
}
export function chairWorld() {
  const scene = new THREE.Scene(); scene.environment = ENV; scene.fog = new THREE.FogExp2(0x05070f, .06);
  backdrop(scene, 0x080d1f, 0x020309, 0x16306a);
  scene.add(new THREE.HemisphereLight(0x4a6aa8, 0x05070f, .55));
  const key = new THREE.SpotLight(0xdfe8ff, 55, 20, .5, .7, 1.5); key.position.set(2.5, 6, 3.5); key.target.position.set(0, .8, 0); scene.add(key, key.target);
  const rim = new THREE.PointLight(0x4da3ff, 30, 12, 1.8); rim.position.set(-2.4, 2.2, -2.4); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(38, 1080 / 1920, .05, 400);
  glossFloor(scene, 0, .8); shaft(scene, V(.6, 7.5, .8), V(0, .3, 0), .12, 2.2, 8.5, 0xbcd6ff, .14);
  const grid = new THREE.GridHelper(40, 80, 0x1d3b7a, 0x12244d); grid.material.transparent = true; grid.material.opacity = .14; grid.position.y = .006; scene.add(grid);
  const spot = glowSprite(0x4da3ff, 5, .18); spot.position.set(0, .03, 0); spot.scale.set(5, 2.4, 1); scene.add(spot);
  // the chair (built from primitives)
  const mat = new THREE.MeshStandardMaterial({ color: 0x1b2232, roughness: .55, metalness: .35 }), chrome = new THREE.MeshStandardMaterial({ color: 0x9aa6bd, roughness: .2, metalness: 1 });
  const chair = new THREE.Group(); scene.add(chair);
  const seat = new THREE.Mesh(new RoundedBoxGeometry(.92, .13, .86, 4, .06), mat); seat.position.y = .9; chair.add(seat);
  const back = new THREE.Mesh(new RoundedBoxGeometry(.86, 1.05, .1, 4, .05), mat); back.position.set(0, 1.55, -.42); back.rotation.x = -.12; chair.add(back);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(.12, .3, .05), chrome); neck.position.set(0, 1.0, -.4); chair.add(neck);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, .62, 20), chrome); pole.position.y = .52; chair.add(pole);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, leg = new THREE.Mesh(new THREE.BoxGeometry(.08, .06, .55), chrome);
    leg.position.set(Math.sin(a) * .28, .2, Math.cos(a) * .28); leg.rotation.y = a; chair.add(leg);
    const w = new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 10), mat); w.position.set(Math.sin(a) * .54, .07, Math.cos(a) * .54); chair.add(w); }
  for (const s of [-1, 1]) { const arm = new THREE.Mesh(new RoundedBoxGeometry(.08, .05, .5, 2, .02), mat); arm.position.set(s * .44, 1.18, .02); chair.add(arm);
    const post = new THREE.Mesh(new THREE.BoxGeometry(.04, .26, .04), chrome); post.position.set(s * .44, 1.04, -.12); chair.add(post); }
  // the holographic silhouette
  const H = holoMat(); const body = new THREE.Group(); chair.add(body);
  const part = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, H); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); body.add(m); return m; };
  part(new THREE.SphereGeometry(.16, 28, 20), 0, 1.98, .02);
  part(new THREE.CylinderGeometry(.06, .07, .14, 16), 0, 1.78, -.02);
  part(new THREE.CapsuleGeometry(.22, .42, 8, 20), 0, 1.38, -.08, .12);
  part(new THREE.CapsuleGeometry(.1, .4, 6, 14), -.13, 1.04, .22, Math.PI / 2);
  part(new THREE.CapsuleGeometry(.1, .4, 6, 14), .13, 1.04, .22, Math.PI / 2);
  part(new THREE.CapsuleGeometry(.085, .42, 6, 14), -.15, .62, .48);
  part(new THREE.CapsuleGeometry(.085, .42, 6, 14), .15, .62, .48);
  const armL = new THREE.Group(), armR = new THREE.Group(); body.add(armL, armR);
  armL.position.set(-.3, 1.6, -.05); armR.position.set(.3, 1.6, -.05);
  for (const [a, s] of [[armL, -1], [armR, 1]]) { const up = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .3, 6, 12), H); up.position.set(0, -.2, .05); up.rotation.x = .35; a.add(up);
    const fo = new THREE.Group(); fo.position.set(0, -.38, .13); a.add(fo); const lo = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .3, 6, 12), H); lo.position.set(s * -.02, 0, .2); lo.rotation.x = Math.PI / 2; fo.add(lo); a.userData.fo = fo; }
  // floating keyboard and screen glow in front of the silhouette
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(.7, .22), new THREE.MeshBasicMaterial({ map: canvasTex(512, 160, (g, w, h) => { g.strokeStyle = 'rgba(92,242,255,.9)'; g.lineWidth = 3;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) { g.strokeRect(8 + c * 41.5, 8 + r * 37, 36, 31); } }), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  kb.rotation.x = -Math.PI / 2 + .35; kb.position.set(0, 1.12, .62); chair.add(kb);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.95, .58), new THREE.MeshBasicMaterial({ map: canvasTex(512, 320, (g, w, h) => { g.fillStyle = 'rgba(77,163,255,.18)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(77,163,255,.9)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = 'rgba(160,210,255,.85)'; for (let i = 0; i < 7; i++) g.fillRect(36, 40 + i * 38, 120 + ((i * 97) % 300), 14); }), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  scr.position.set(0, 1.62, .98); scr.rotation.y = Math.PI; chair.add(scr);
  // the "?" above the head
  const q = labelSprite('?', .55, { font: FONTS.num, weight: 700, color: '#FFB020', letter: 0 }); q.scale.set(.55, .55 * 2.2, 1);
  const qq = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { g.font = `700 230px ${FONTS.num}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#FFB020'; g.shadowBlur = 30; g.fillStyle = '#FFE2A0'; g.fillText('?', 128, 140); }),
    transparent: true, depthWrite: false, toneMapped: false })); qq.scale.set(.62, .62, 1); scene.add(qq);
  const halo = glowSprite(0x4da3ff, 2.2, 0); scene.add(halo);
  const bk = bokeh(scene, 40, [22, 10, 12], [0, 4, -12], [0x3a6fd0, 0x22408a, 0x2f7fa0, 0xb07818], 1.0, .34, 21);
  const W = { scene, cam, chair, body };
  W.update = (lt, t, k = {}) => {
    bk.update(t);
    const sit = k.sit ?? 1.2, type = k.type ?? 1.8, qA = k.q ?? 2.2;
    // spin: fast, decelerating, settling at a 3/4 angle facing the camera
    const spinEnd = sit + .1, sp = smooth(seg(lt, 0, spinEnd)); chair.rotation.y = lerp(-Math.PI * 3.2, -.55, 1 - (1 - sp) ** 2.4);
    // silhouette: drops into the seat and fades up
    const a = smooth(seg(lt, sit - .15, sit + .35)); H.uniforms.uOp.value = a * 1.15; H.uniforms.uT.value = t; body.position.y = .35 * (1 - easeOut(seg(lt, sit - .15, sit + .35)));
    halo.material.opacity = a * .28; halo.position.set(0, 1.5, 0);
    // typing: forearms bounce
    const ty = seg(lt, type, type + .2);
    for (const [arm, ph] of [[armL, 0], [armR, 1.7]]) { arm.rotation.x = -.15 - .55 * ty; arm.userData.fo.rotation.x = .1 * ty * Math.sin(lt * 26 + ph) - .35 * ty; }
    kb.material.opacity = .75 * ty; scr.material.opacity = .9 * ty;
    // "?"
    const qo = smooth(seg(lt, qA, qA + .35)); qq.material.opacity = qo; const qs = .45 + .2 * spring(seg(lt, qA, qA + .8));
    qq.scale.set(qs, qs, 1); qq.position.set(0, 2.55 + .06 * Math.sin(lt * 3), 0).applyMatrix4(new THREE.Matrix4().makeRotationY(chair.rotation.y));
    // morph out: the silhouette flares and the frame pushes in (match cut to the phone)
    const out = seg(lt, (k.end ?? 3) - .4, k.end ?? 3); H.uniforms.uOp.value += out * 3; halo.material.opacity += out * .7;
    // camera: slow orbit + push-in 1.00 → 1.06
    const u = seg(lt, 0, k.end ?? 3); const ang = lerp(.5, .25, smooth(u)), d = lerp(6.4, 5.7, smooth(u)) - out * 1.6;
    camLook(cam, V(Math.sin(ang) * d, lerp(2.3, 2.0, u), Math.cos(ang) * d), V(0, lerp(1.25, 1.45, u) + out * .2, 0));
  };
  return W;
}

// =====================================================================================
// PHONE: a 3D phone whose screen is a canvas (generic chat UI drawn by the 2D module), a USAGE meter, a floor for the face-down beat
// =====================================================================================
export function phoneWorld(screenCanvas) {
  const scene = new THREE.Scene(); scene.environment = ENV; scene.fog = new THREE.Fog(0x05070f, 18, 70);
  const sky = backdrop(scene, 0x080d1f, 0x020309, 0x1a3070);
  scene.add(new THREE.HemisphereLight(0x5a7cc8, 0x05070f, .55));
  const key = new THREE.SpotLight(0xe6eeff, 70, 30, .6, .7, 1.5); key.position.set(-3, 5, 7); key.target.position.set(0, 0, 0); scene.add(key, key.target);
  const rimB = new THREE.PointLight(0x4da3ff, 40, 16, 1.6); rimB.position.set(3.5, 2.5, -2.5); scene.add(rimB);
  const rimG = new THREE.PointLight(0xffb020, 0, 10, 1.6); rimG.position.set(-3.2, -1, 1.5); scene.add(rimG);
  const cam = new THREE.PerspectiveCamera(36, 1080 / 1920, .05, 400);
  const phone = new THREE.Group(); scene.add(phone);
  const bodyM = new THREE.MeshStandardMaterial({ color: 0x10141e, roughness: .42, metalness: .8, envMapIntensity: .8 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(2.3, 4.78, .24, 6, .3), bodyM); phone.add(body);
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(2.2, 4.68, .02, 6, .26), new THREE.MeshBasicMaterial({ color: 0x020305 })); bezel.position.z = .121; phone.add(bezel);
  const stex = new THREE.CanvasTexture(screenCanvas); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.58), new THREE.MeshBasicMaterial({ map: stex, transparent: true, toneMapped: false })); screen.position.z = .133; phone.add(screen);
  const bump = new THREE.Group(); bump.position.set(-.5, 1.72, -.15); phone.add(bump);
  bump.add(new THREE.Mesh(new RoundedBoxGeometry(.95, .95, .07, 4, .2), new THREE.MeshStandardMaterial({ color: 0x1d2433, roughness: .25, metalness: .8 })));
  for (const [x, y] of [[-.2, .2], [.2, -.2], [-.2, -.2]]) { const lens = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .08, 32), new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: .1, metalness: .3 }));
    lens.rotation.x = Math.PI / 2; lens.position.set(x, y, -.05); bump.add(lens); const rng = new THREE.Mesh(new THREE.TorusGeometry(.155, .02, 8, 32), new THREE.MeshStandardMaterial({ color: 0x8a96ad, roughness: .2, metalness: 1 })); rng.position.set(x, y, -.09); bump.add(rng); }
  const glow = glowSprite(0x4da3ff, 7, .2); glow.position.z = -.6; phone.add(glow);
  // floor for the face-down beat
  const floor = glossFloor(scene, -2.6, .82);
  const FM = holoMat(COLORS.cyan), finger = new THREE.Group(); phone.add(finger);
  { const f1 = new THREE.Mesh(new THREE.CapsuleGeometry(.19, 1.5, 10, 24), FM); f1.position.y = -.98; finger.add(f1);
    const nail = new THREE.Mesh(new THREE.CapsuleGeometry(.13, .14, 8, 16), FM); nail.position.set(0, -.22, .16); nail.scale.set(1, 1, .35); finger.add(nail);
    const k1 = new THREE.Mesh(new THREE.TorusGeometry(.2, .015, 6, 30), FM); k1.rotation.x = Math.PI / 2; k1.position.y = -.85; finger.add(k1); }
  finger.rotation.set(-.55, 0, .5); finger.visible = false;
  // USAGE meter: glass tube that fills with gold
  const meter = new THREE.Group(); meter.position.set(2.15, -.2, 0); scene.add(meter);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, 3.6, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x9fc8ff, transparent: true, opacity: .16, roughness: .05, metalness: .2, side: THREE.DoubleSide, depthWrite: false }));
  meter.add(tube);
  const ring = (y) => { const r = new THREE.Mesh(new THREE.TorusGeometry(.35, .035, 10, 40), new THREE.MeshStandardMaterial({ color: 0x4da3ff, emissive: 0x4da3ff, emissiveIntensity: 1.4 })); r.rotation.x = Math.PI / 2; r.position.y = y; meter.add(r); };
  ring(1.8); ring(-1.8);
  const fillM = new THREE.MeshStandardMaterial({ color: 0xffb020, emissive: 0xff9a10, emissiveIntensity: 1.3, metalness: .4, roughness: .3 });
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1, 40), fillM); meter.add(fill);
  const mlabel = labelSprite(TEXT.usage, 1.25, { color: '#CFE6FF', pill: 'rgba(8,14,32,.85)', stroke: '#4DA3FF' }); mlabel.position.set(0, -2.25, 0); meter.add(mlabel);
  // flying coins
  const NC = 30, coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(.24, .24, .06, 32), goldMat(), NC); scene.add(coins);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(1, 1, 1);
  const curve = new THREE.CubicBezierCurve3(V(-1.6, 3.2, 1.6), V(-.4, 4.0, 1.8), V(2.1, 3.4, .6), V(2.15, 1.5, 0));
  const bk = bokeh(scene, 46, [24, 16, 14], [0, 1, -12], [0x3a6fd0, 0x22408a, 0x2f7fa0, 0xb07818], 1.1, .34, 31);
  const W = { scene, cam, phone, tex: stex, meter, screen, sky, rimG };
  W.update = (lt, t, k = {}, mode = 'chat') => {
    bk.update(t); stex.needsUpdate = true;
    const end = k.end ?? 4; let p = V(0, .2, 9.6), l = V(0, 0, 0);
    phone.position.set(0, 0, 0); phone.rotation.set(0, 0, 0); meter.visible = false; coins.visible = false; glow.material.opacity = .2; rimG.intensity = 0; floor.visible = mode === 'facedown'; finger.visible = false;
    const drift = Math.sin(t * .6) * .04;
    if (mode === 'usage') {
      // phone shifts left, the meter rises in on the right; coins arc into the tube
      const a = smooth(seg(lt, 0, .6)); phone.position.x = lerp(0, -.85, a); phone.rotation.y = lerp(0, .2, a);
      meter.visible = true; meter.position.y = -.2 - 4 * (1 - easeOut(seg(lt, .1, .7))); meter.position.x = 1.4;
      const flow = seg(lt, k.flow ?? 1, (k.flow ?? 1) + 2.4), lvl = .08 + .55 * smooth(flow);
      fill.scale.y = 3.4 * lvl; fill.position.y = -1.7 + 1.7 * lvl;
      coins.visible = true;
      for (let i = 0; i < NC; i++) { const u = clamp(flow * 1.35 - i / NC * .55) ; const pt = curve.getPoint(Math.min(u, 1)); const vis = u > 0 && u < 1 ? 1 : 0;
        E.set(lt * 6 + i, lt * 4 + i * .7, 0); Q.setFromEuler(E); S.setScalar(vis * (.7 + .3 * Math.sin(i))); pt.x += Math.sin(i * 2.3) * .3 * (1 - u); pt.x += meter.position.x - 2.15; M.compose(pt, Q, S); coins.setMatrixAt(i, M); }
      coins.instanceMatrix.needsUpdate = true; rimG.intensity = 25 * smooth(flow);
      const u = smooth(seg(lt, 0, end)); p = V(lerp(.45, .25, u), lerp(.5, .3, u), lerp(13.4, 12.6, u)); l = V(.25, .1, 0);
    } else if (mode === 'buzz') {
      const bz = k.buzz ?? .3, on = lt > bz && lt < bz + .5 || lt > bz + .7 && lt < bz + 1.2 ? 1 : 0;
      phone.position.x = on * .035 * Math.sin(lt * 140); phone.rotation.z = on * .02 * Math.sin(lt * 120 + 1); phone.rotation.y = -.18 + .1 * smooth(seg(lt, 0, end));
      glow.material.opacity = .2 + .25 * on;
      const u = smooth(seg(lt, 0, end)); p = V(lerp(-.4, .3, u), lerp(.6, .3, u), lerp(9.8, 9.0, u)); l = V(lerp(0, .25, u), lerp(.2, 0, u), 0);
    } else if (mode === 'facedown') {
      phone.rotation.set(Math.PI / 2, 0, .35); phone.position.set(0, -2.6 + .125, 0); glow.material.opacity = 0;
      const u = smooth(seg(lt, 0, end)); p = V(lerp(1.9, 1.3, u), lerp(6.6, 5.8, u), lerp(5.8, 5.0, u)); l = V(0, -2.5, -.3);
    } else if (mode === 'approve') {
      phone.rotation.y = lerp(.2, -.05, smooth(seg(lt, 0, end))); phone.rotation.x = -.06; phone.position.y = .7;
      const u = smooth(seg(lt, 0, end)); p = V(lerp(.2, 0, u), lerp(.1, .5, u), lerp(9.4, 8.0, u)); l = V(0, lerp(0, -.5, u), 0);
      const pr = k.press ?? 1.5; const d = lt > pr && lt < pr + .18 ? 1 : 0; phone.position.z = -.04 * d;
      // the holographic thumb comes in from bottom right, presses the gold button, lifts away
      const inn = easeOut(seg(lt, pr - .6, pr - .06)), outp = easeIn(seg(lt, pr + .18, pr + .6)), bx = 0, by = (.5 - 1010 / 1178) * 4.58;
      finger.visible = lt > pr - .6 && lt < pr + .6; FM.uniforms.uOp.value = .9 * (1 - outp); FM.uniforms.uT.value = t;
      finger.position.set(bx + .05 + 1.6 * (1 - inn) + .6 * outp, by - 2.6 * (1 - inn) - .9 * outp, .14 + (lt > pr - .06 && lt < pr + .18 ? .02 : .3) + 1.4 * (1 - inn) + 1.2 * outp);
    } else if (mode === 'cta') {
      phone.rotation.y = .25 * Math.sin(lt * .8) - .1; phone.rotation.x = -.05;
      const u = smooth(seg(lt, 0, end)); p = V(lerp(-.5, .2, u), lerp(.4, .2, u), lerp(10.2, 9.4, u)); l = V(0, .05, 0);
    } else { const u = smooth(seg(lt, 0, end)); p = V(lerp(.4, -.2, u), .2, lerp(9.8, 9.2, u)); }
    // phone rises out of the blue glow at its first frame (match cut from the silhouette)
    if (k.rise) { const r = easeOut(seg(lt, 0, .55)); phone.scale.setScalar(lerp(.35, 1, r)); glow.material.opacity += (1 - r) * 1.2; } else phone.scale.setScalar(1);
    p.y += drift; camLook(cam, p, l);
  };
  return W;
}

// =====================================================================================
// BROWSER: a 3D browser window (canvas UI) with two windows behind it for parallax
// =====================================================================================
export function browserWorld(mainCanvas, backCanvases) {
  const scene = new THREE.Scene(); scene.environment = ENV; scene.fog = new THREE.Fog(0x05070f, 14, 60);
  backdrop(scene, 0x080d1f, 0x020309, 0x1a3070);
  scene.add(new THREE.HemisphereLight(0x5a7cc8, 0x05070f, .6));
  const key = new THREE.SpotLight(0xe6eeff, 50, 30, .7, .7, 1.5); key.position.set(-3, 5, 7); scene.add(key);
  const rim = new THREE.PointLight(0x4da3ff, 30, 16, 1.6); rim.position.set(3, 3, -2); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(36, 1080 / 1920, .05, 400);
  const win = (cv, w, h) => { const g = new THREE.Group(); const body = new THREE.Mesh(new RoundedBoxGeometry(w + .1, h + .1, .06, 4, .05), new THREE.MeshStandardMaterial({ color: 0x0e1424, roughness: .3, metalness: .6 }));
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.z = .031; g.add(body, face);
    const gl = glowSprite(0x4da3ff, Math.max(w, h) * 1.6, .16); gl.position.z = -.4; g.add(gl); g.userData.tex = tex; scene.add(g); return g; };
  glossFloor(scene, -3.7, .78); shaft(scene, V(0, 6.5, 1), V(0, -3.7, 0), .2, 3, 10, 0x9fc8ff, .1);
  const main = win(mainCanvas, 3.6, 2.7);
  const backs = backCanvases.map((c, i) => { const g = win(c, 2.6, 1.95); g.position.set(i ? 1.4 : -1.5, i ? -2.6 : 2.55, -2.4 - i * .6); g.rotation.y = i ? -.28 : .3; g.rotation.x = i ? .06 : -.05; return g; });
  const bk = bokeh(scene, 46, [24, 18, 14], [0, 0, -12], [0x3a6fd0, 0x22408a, 0x2f7fa0, 0xb07818], 1.1, .34, 41);
  const W = { scene, cam };
  W.update = (lt, t, k = {}) => {
    bk.update(t); main.userData.tex.needsUpdate = true; backs.forEach(b => (b.userData.tex.needsUpdate = true));
    const end = k.end ?? 5, u = smooth(seg(lt, 0, end)), intro = easeOut(seg(lt, 0, .5));
    main.rotation.y = lerp(-.38, -.12, u) + .4 * (1 - intro); main.rotation.x = lerp(.08, .02, u); main.position.set(0, .1, 0);
    backs.forEach((b, i) => { b.position.z = -2.4 - i * .6 - 3 * (1 - intro); b.rotation.y = (i ? -.28 : .3) + .06 * Math.sin(t * .5 + i); });
    camLook(cam, V(lerp(1.0, -.6, u), lerp(.5, -.1, u), lerp(12.6, 11.4, u)), V(lerp(.15, -.1, u), 0, 0));
  };
  return W;
}

// =====================================================================================
// VOID: navy depth with bokeh and light streaks; the 2D overlay carries the cards
// =====================================================================================
export function voidWorld() {
  const scene = new THREE.Scene(); const sky = backdrop(scene, 0x080d1f, 0x020309, 0x1a3070);
  const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, .05, 400);
  scene.add(new THREE.HemisphereLight(0x3a5aa0, 0x020309, .35));
  const spot = new THREE.SpotLight(0xbcd6ff, 160, 40, .5, .8, 1.4); spot.position.set(0, 9, -9); spot.target.position.set(0, -3.4, -10); scene.add(spot, spot.target);
  glossFloor(scene, -3.4, .8);
  const beam = shaft(scene, V(0, 9, -9.5), V(0, -3.4, -10), .25, 3.6, 12.5, 0xbcd6ff, .12);
  const far = bokeh(scene, 60, [30, 40, 20], [0, 0, -20], [0x3a6fd0, 0x22408a, 0x2f7fa0, 0xb07818], 1.5, .34, 51);
  const near = bokeh(scene, 30, [10, 16, 4], [0, 0, -2], [0x9fc8ff, 0xffd9a0, 0xffffff], .05, .45, 52);
  const W = { scene, cam, sky };
  W.update = (lt, t, k = {}, mode = '') => {
    far.update(t); near.update(t * 1.3);
    sky.uniforms.uWarm.value = mode === 'sunrise' ? .3 * smooth(seg(lt, 0, 1.0)) * (1 - .5 * smooth(seg(lt, 1.6, 3))) : 0;
    sky.uniforms.uGlow.value.set(mode === 'red' ? 0x5a0a14 : 0x1a3070);
    const col = mode === 'red' ? 0xff4a5a : mode === 'sunrise' ? 0xffc27a : 0xbcd6ff; spot.color.set(col); beam.uniforms.uCol.value.set(col);
    const u = smooth(seg(lt, 0, k.end ?? 4)); camLook(cam, V(lerp(-.5, .5, u), lerp(.6, .2, u), lerp(6, 5.2, u)), V(0, -1.1, -10));
  };
  return W;
}
