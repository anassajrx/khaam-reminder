// «الطاجين تحت البحر» — renderAt(t) depends only on t. All tweakables live in config.js.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { COLORS, HUD, TEXT, HOOK } from './config.js';

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const spring = x => (x <= 0 ? 0 : x >= 1.6 ? 1 : 1 - Math.exp(-7 * x) * Math.cos(10 * x)); // never linear
let SEED = 7; const rnd = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); };
const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.1, y * 2.1) * .28 + vnoise(x * 4.3, y * 4.3) * .17;

// ---------- post: bloom + cinematic grade (grain, vignette, chromatic aberration, whip blur, flash) ----------
const Cine = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(1080, 1920) }, uTime: { value: 0 }, uVig: { value: .6 }, uGrain: { value: .055 },
    uCA: { value: 1.6 }, uBlur: { value: new THREE.Vector2() }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, .8, .4) }, uLift: { value: new THREE.Color(.004, .012, .04) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes, uBlur; uniform float uTime, uVig, uGrain, uCA, uFlash; uniform vec3 uFlashCol, uLift; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 tap(vec2 uv){ vec2 d = uv - .5; vec2 o = normalize(d + 1e-5) * uCA / uRes.x * (.3 + 6.0 * dot(d, d));
      return vec3(texture2D(tDiffuse, uv + o).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - o).b); }
    void main(){ vec3 c = vec3(0.);
      if (length(uBlur) > .5) { for (int i = 0; i < 18; i++) { float k = float(i) / 17. - .5; c += tap(vUv + uBlur / uRes * k); } c /= 18.; } else c = tap(vUv);
      c = c + uLift * (1. - c);
      vec2 q = (vUv - .5) * vec2(1., .7); c *= 1. - uVig * smoothstep(.2, .75, length(q) * 1.35);
      c += (h(vUv * uRes + fract(uTime * 7.31) * 100.) - .5) * uGrain;
      c = mix(c, uFlashCol, uFlash);
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`,
};

// ---------- textures ----------
function softDot(size = 64, core = .15) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(core, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, size, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function causticTex(N = 256, P = 22) { // tiling cellular web = sunlight caustics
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

// ---------- the seabed world: terrain, caustics, cable with a light pulse, marine snow, god rays ----------
function seabed(scene) {
  const W = { };
  const cableX = z => 5 * Math.sin(z * .011) + 2.2 * Math.sin(z * .029 + 1);
  const ground = (x, z) => 1.6 * fbm(x * .045 + 10, z * .045) + .5 * fbm(x * .18, z * .18) + .0025 * (x - cableX(z)) ** 2 - 1.2;
  W.ground = ground;
  const geo = new THREE.PlaneGeometry(160, 1000, 160, 600); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -450);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2a3d58, roughness: .96, metalness: 0 })));
  // caustics: two additive copies of the terrain, sliding the web texture in opposite directions
  const ct = causticTex(); W.caus = [];
  for (const k of [0, 1]) { const tx = ct.clone(); tx.needsUpdate = true; tx.repeat.set(26, 160);
    const m = new THREE.MeshBasicMaterial({ map: tx, color: k ? 0x3d7bd6 : 0x4f9cff, transparent: true, opacity: .065, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
    const g2 = geo.clone(); g2.translate(0, .03 + k * .02, 0); const mesh = new THREE.Mesh(g2, m); scene.add(mesh); W.caus.push(tx); }
  // the cable: armoured tube lying on the seabed, with a gold light pulse travelling inside it
  const pts = []; for (let z = 40; z >= -900; z -= 20) pts.push(new THREE.Vector3(cableX(z), ground(cableX(z), z) + .22, z));
  const curve = new THREE.CatmullRomCurve3(pts); W.curve = curve; W.len = curve.getLength();
  const mat = new THREE.MeshStandardMaterial({ color: 0x0b111c, roughness: .38, metalness: .7 });
  const U = { uP: { value: 0 }, uLen: { value: W.len }, uGold: { value: new THREE.Color(COLORS.gold) }, uAmp: { value: 1 } }; W.U = U;
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying float vL;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vL = uv.x;');
    sh.fragmentShader = 'uniform float uP, uLen, uAmp; uniform vec3 uGold; varying float vL;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       float dd = (vL - uP) * uLen; float band = exp(-dd * dd / 1.4); float trail = dd < 0.0 ? exp(dd / 6.0) : 0.0; float faint = dd < 0.0 ? exp(dd / 40.0) * .05 : 0.0;
       float ripple = .5 + .5 * sin(vL * uLen * 1.6 - uP * uLen * 1.6);
       totalEmissiveRadiance += uGold * uAmp * (band * 7.0 + trail * (.5 + .45 * ripple) + faint);`); };
  W.cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 1400, .32, 14, false), mat); scene.add(W.cable);
  // pulse head: glow sprite + point light that paints the seabed gold
  W.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot(128, .05), color: 0xffc04a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  W.glow.scale.set(2.6, 2.6, 1); W.glow.material.opacity = .8; scene.add(W.glow);
  W.light = new THREE.PointLight(0xffa531, 14, 22, 1.6); scene.add(W.light);
  // sparks trailing the pulse
  const NS = 260, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NS * 3), 3));
  W.sparks = new THREE.Points(sg, new THREE.PointsMaterial({ map: softDot(32, .2), color: 0xffc35c, size: .22, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
  SEED = 11; W.sparkSeed = Array.from({ length: NS }, () => [rnd(), rnd() * 6.283, rnd()]); scene.add(W.sparks);
  // marine snow (fine) + bokeh (big, soft, near the lens)
  const snow = (n, size, op, col, box) => { const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); SEED = Math.round(size * 1000) + n;
    for (let i = 0; i < n; i++) { a[i * 3] = (rnd() - .5) * box[0]; a[i * 3 + 1] = rnd() * box[1] - 2; a[i * 3 + 2] = 40 - rnd() * box[2]; }
    g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.userData.base = a.slice();
    const m = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot(64, size > .5 ? .5 : .1), color: col, size, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
    scene.add(m); return m; };
  W.snow = snow(5000, .13, .55, 0x9cc4ff, [60, 22, 460]); W.bokeh = snow(260, 1.6, .1, 0x7fb2ff, [40, 16, 460]);
  // god rays from the surface
  const rt = rayTex(); W.rays = [];
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5 + i % 3 * 3, 70), new THREE.MeshBasicMaterial({ map: rt, color: 0x5d9cff, transparent: true, opacity: .055, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set((i % 2 ? 1 : -1) * (6 + (i * 7) % 14), 30, 10 - i * 45); m.rotation.z = (i % 2 ? -1 : 1) * .2; scene.add(m); W.rays.push(m); }
  return W;
}

export async function init(canvas, ui) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050a16); scene.fog = new THREE.FogExp2(0x06101f, .03);
  scene.add(new THREE.HemisphereLight(0x4a7cc0, 0x05070f, 1.15)); const sun = new THREE.DirectionalLight(0x7fb0ff, .5); sun.position.set(10, 40, 5); scene.add(sun);
  const W = seabed(scene);
  const cam = new THREE.PerspectiveCamera(46, 1080 / 1920, .05, 600);
  const rt = new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4 });
  const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(1080, 1920);
  comp.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(540, 960), .75, .5, .72); comp.addPass(bloom); comp.addPass(new OutputPass());
  const cine = new ShaderPass(Cine); comp.addPass(cine);

  const events = [{ t: 0, type: 'boom' }, { t: 0.02, type: 'whoosh' }, { t: 1.55, type: 'whoosh' }];
  HOOK.wordsAt.forEach(a => events.push({ t: a, type: 'tick' }));

  function hook(t) {
    // pulse races along the cable; the camera chases it and slowly catches up (push-in)
    const s0 = 120, s = s0 + HOOK.pulseSpeed * t + 4 * smooth(seg(t, 0, 3)), u = s / W.len; W.U.uP.value = u;
    const head = W.curve.getPointAt(u), tan = W.curve.getTangentAt(u);
    W.glow.position.copy(head); W.glow.scale.setScalar(2.4 + .25 * Math.sin(t * 23)); W.light.position.copy(head).add(new THREE.Vector3(0, .9, 0));
    const gap = lerp(16, 10, smooth(seg(t, 0, 3))), uc = (s - gap) / W.len, cp = W.curve.getPointAt(uc);
    const side = 2.6 + .7 * Math.sin(t * .7 + .4);
    cam.position.set(cp.x + side, cp.y + 3.6 + .3 * Math.sin(t * 1.3), cp.z);
    const look = head.clone().addScaledVector(tan, 3); look.y += 1.1; look.x += side * .25; cam.lookAt(look);
    cam.rotateZ(.035 * Math.sin(t * .9) + .012 * Math.sin(t * 2.7)); cam.updateMatrixWorld();
    // sparks: born at the head, drifting up and fading behind it
    const sp = W.sparks.geometry.attributes.position; W.sparkSeed.forEach(([a, ang, r], i) => { const age = (a + t * 1.7) % 1, back = age * 9, q = W.curve.getPointAt(clamp((s - back) / W.len));
      const rad = .25 + age * .9 * r; sp.setXYZ(i, q.x + Math.cos(ang) * rad, q.y + .2 + Math.abs(Math.sin(ang)) * rad + age * 1.2, q.z + (r - .5) * .6); }); sp.needsUpdate = true;
  }

  function hud(t) {
    const [c0, c1] = HOOK.counter, ms = Math.round(lerp(c0, c1, seg(t, 0, HOOK.dur)));
    let h = `<div class="ctr" style="right:${1080 - HUD.counter.x}px;top:${HUD.counter.y}px;font-size:${HUD.counter.size}px;opacity:${smooth(seg(t, .05, .35))}">${String(ms).padStart(3, '0')}<small>ms</small><i>TRAVEL TIME</i></div>`;
    h += `<div class="loc" style="left:${HUD.location.x}px;top:${HUD.location.y}px;opacity:${smooth(seg(t, .35, .7))};transform:translateX(${-30 * (1 - smooth(seg(t, .35, .8)))}px)"><b></b>${TEXT.hookLocation}<span></span></div>`;
    // gold title: words pop in on the beat (spring 0.9 → 1, blur → sharp)
    let k = 0; h += `<div class="title" style="top:420px;font-size:92px;white-space:nowrap">` + TEXT.hookTitle.map(line => line.replace(/\[([^\]]+)\]/g, (m, x) => x.split(' ').map(w => '\u0001' + w).join(' ')).split(' ').map(w => {
      const key = w.startsWith('\u0001'); w = w.replace('\u0001', ''); const a = HOOK.wordsAt[k++] ?? 9, p = t - a, sc = .9 + .1 * spring(p / .45), o = smooth(seg(p, 0, .18)), bl = 10 * (1 - smooth(seg(p, 0, .25)));
      return `<span class="w${key ? ' k' : ''}" style="opacity:${o.toFixed(3)};transform:translateY(${(14 * (1 - spring(p / .45))).toFixed(1)}px) scale(${sc.toFixed(3)});filter:blur(${bl.toFixed(1)}px)">${w}</span>`; }).join(' ')).join('<br>') + '</div>';
    ui.innerHTML = h;
  }

  function renderAt(t) {
    hook(t);
    W.caus[0].offset.set(t * .045, t * .03); W.caus[1].offset.set(-t * .035, t * .05);
    const sn = W.snow.geometry.attributes.position, b = W.snow.geometry.userData.base;
    for (let i = 0; i < sn.count; i++) { sn.setY(i, -2 + ((b[i * 3 + 1] + 2 + t * .35) % 22)); sn.setX(i, b[i * 3] + .4 * Math.sin(t * .5 + i)); } sn.needsUpdate = true;
    W.rays.forEach((r, i) => { r.material.opacity = .04 + .025 * Math.sin(t * .8 + i * 1.7); r.lookAt(cam.position.x, r.position.y, cam.position.z); r.rotateZ((i % 2 ? -1 : 1) * .2); });
    const U = cine.uniforms; U.uTime.value = t;
    // opening punch: brief gold flash + whip blur that settles (motivated by the light streak)
    U.uFlash.value = .22 * Math.exp(-t * 12); U.uBlur.value.set(0, 260 * Math.exp(-t * 9));
    bloom.strength = .75 + .4 * Math.exp(-t * 6);
    comp.render();
    hud(t);
  }
  return { renderAt, events, duration: HOOK.dur };
}
