// Claude Duet · "$500 كل سيمانة" — renderAt(t) depends only on t. Texts, colours and timings live in config.js; word times in timing.json.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { VOICE, HUD, TEXT, SCENES, LOOP, COUNTER, FREEZES, LABELS, PUNCH, PUNCH_AMOUNT, KEYWORDS, CAPTION, MUSIC } from './config.js';
import { seg, lerp, smooth, spring, clamp, setupEnv, deskWorld, chairWorld, phoneWorld, browserWorld, voidWorld } from './d3d.js';
import * as D from './d2d.js';

// ---------- post: grain, vignette, chromatic aberration, whip blur, flash, punch-in zoom ----------
const Cine = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(1080, 1920) }, uTime: { value: 0 }, uVig: { value: .7 }, uGrain: { value: .05 },
    uCA: { value: 1.7 }, uBlur: { value: new THREE.Vector2() }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, .85, .55) }, uZoom: { value: 1 }, uDim: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes, uBlur; uniform float uTime, uVig, uGrain, uCA, uFlash, uZoom, uDim; uniform vec3 uFlashCol; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 tap(vec2 uv){ vec2 d = uv - .5; vec2 o = normalize(d + 1e-5) * uCA / uRes.x * (.3 + 6.0 * dot(d, d));
      return vec3(texture2D(tDiffuse, uv + o).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - o).b); }
    void main(){ vec2 uv = .5 + (vUv - .5) / uZoom; vec3 c = vec3(0.);
      if (length(uBlur) > .5) { for (int i = 0; i < 18; i++) { float k = float(i) / 17. - .5; c += tap(uv + uBlur / uRes * k); } c /= 18.; } else c = tap(uv);
      c += vec3(.004, .01, .03) * (1. - c); float L = dot(c, vec3(.2126, .7152, .0722)); c *= mix(vec3(.96, 1., 1.07), vec3(1.05, 1., .93), smoothstep(.15, .8, L)); c = mix(vec3(L), c, 1.06);
      vec2 q = (vUv - .5) * vec2(1., .7); c *= 1. - (uVig + uDim * .35) * smoothstep(.2, .75, length(q) * 1.35);
      c *= 1. - uDim * .25;
      c += (h(vUv * uRes + fract(uTime * 7.31) * 100.) - .5) * uGrain;
      c = mix(c, uFlashCol, uFlash);
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`,
};
const Over = { uniforms: { tDiffuse: { value: null }, tOv: { value: null } }, vertexShader: Cine.vertexShader,
  fragmentShader: 'uniform sampler2D tDiffuse, tOv; varying vec2 vUv; void main(){ vec4 b = texture2D(tDiffuse, vUv); vec4 o = texture2D(tOv, vUv); gl_FragColor = vec4(mix(b.rgb, o.rgb, o.a), 1.); }' };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»]/g, '');

export async function init(canvas, ui) {
  const timing = await (await fetch('./timing.json')).json();
  const SP = VOICE.speed, words = timing.words.map(w => ({ ...w, t: w.s / SP, te: w.e / SP }));
  const END = words.at(-1).te + LOOP.tail;
  // ---------- beats → output seconds ----------
  const find = ref => { const [L, q] = ref.split('/'), line = +L.slice(1); const ws = words.filter(w => w.line === line); if (!ws.length) throw new Error('no line ' + ref);
    if (!q) return ws[0]; const exact = q.endsWith('!'), qq = strip(q.replace(/!$/, ''));
    const w = ws.find(x => exact ? strip(x.w) === qq : strip(x.w).includes(qq)); if (!w) throw new Error('no word ' + ref); return w; };
  const T = b => typeof b === 'number' ? b : b === 'loop' ? END - LOOP.back : Array.isArray(b) ? T(b[0]) + b[1] : find(b).t;
  // ---------- worlds ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  setupEnv(renderer);
  const scrC = document.createElement('canvas'); scrC.width = 540; scrC.height = 1178; const sg = scrC.getContext('2d');
  const brC = document.createElement('canvas'); brC.width = 1080; brC.height = 810; const bg = brC.getContext('2d');
  const backs = [0, 1].map(i => { const c = document.createElement('canvas'); c.width = 1080; c.height = 810; D.drawBackPage(c.getContext('2d'), i); return c; });
  const Wd = { desk: deskWorld(), chair: chairWorld(), phone: phoneWorld(scrC), browser: browserWorld(brC, backs), void: voidWorld() };
  const rt = new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4 });
  const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(1080, 1920);
  const rp = new RenderPass(Wd.desk.scene, Wd.desk.cam); comp.addPass(rp);
  const bloom = new UnrealBloomPass(new THREE.Vector2(540, 960), .7, .55, .74); comp.addPass(bloom); comp.addPass(new OutputPass());
  const ovc = document.createElement('canvas'); ovc.width = 1080; ovc.height = 1920; const g = ovc.getContext('2d'); const ovt = new THREE.CanvasTexture(ovc); ovt.colorSpace = THREE.SRGBColorSpace;
  const over = new ShaderPass(Over); over.uniforms.tOv.value = ovt; comp.addPass(over);
  const cine = new ShaderPass(Cine); comp.addPass(cine);

  // ---------- the timeline ----------
  const S = SCENES.map((s, i) => ({ ...s, a: T(s.from) }));
  S.forEach((s, i) => { s.b = i + 1 < S.length ? S[i + 1].a : END - LOOP.back;
    s.k = Object.fromEntries(Object.entries(s.k || {}).map(([x, v]) => [x, typeof v === 'number' ? v : (Array.isArray(v) && Array.isArray(v[0]) || (Array.isArray(v) && typeof v[1] !== 'number')) ? v.map(q => T(q) - s.a) : T(v) - s.a]));
    s.k.end = s.b - s.a; if (s.draw) s.drawFn = D[s.draw]; });
  S.push({ name: 'loop', world: 'desk', mode: 'loop', a: END - LOOP.back, b: END + 1, k: {} });
  const sceneAt = t => S.find(s => t >= s.a && t < s.b) || S.at(-1);
  const sc = n => S.find(s => s.name === n);

  // ---------- sound events (output seconds) ----------
  const ev = []; const E = (t, type, v) => ev.push(v ? { t, type, v } : { t, type });
  E(0, 'boom'); E(.01, 'whoosh'); E(T('L1/دولار'), 'register');
  for (let i = 0; i < 8; i++) E(.25 + i * .22, 'tick');
  S.slice(1).forEach(s => { if (s.name === 'loop') return; E(s.a, s.hard ? 'hit' : 'swoosh'); });
  const k = (n, x) => sc(n).a + sc(n).k[x];
  E(k('chair', 'sit'), 'thud'); for (let i = 0; i < 9; i++) E(k('chair', 'type') + i * .12, 'key'); E(k('chair', 'q'), 'pop');
  for (let i = 0; i < 10; i++) E(k('usage', 'flow') + i * .2, 'coin'); E(k('usage', 'flow') + 2.2, 'tick');
  E(k('chatbot', 'cross'), 'error'); E(k('chatbot', 'swipe'), 'whoosh');
  E(k('buzz', 'buzz'), 'buzz'); E(k('buzz', 'buzz') + .7, 'buzz'); E(k('buzz', 'card'), 'pop');
  E(sc('morning').a, 'rise'); E(k('morning', 'collapse'), 'whoosh'); E(k('morning', 'collapse') + .4, 'chime-s');
  E(k('clash', 'stamp'), 'stamp'); E(k('clash', 'bell'), 'bell'); E(k('clash', 'warn') - .3, 'error');
  sc('browser').k.tabs.forEach(x => E(sc('browser').a + x, 'click')); E(k('browser', 'cmp') + .9, 'tick'); for (let i = 0; i < 12; i++) E(k('browser', 'form') + .1 + i * .09, 'key');
  E(sc('facedown').a + .05, 'thud');
  E(k('send', 'freeze'), 'error'); E(k('send', 'no'), 'boom');
  E(k('approve', 'sheet'), 'swoosh'); E(k('approve', 'press'), 'click'); E(k('approve', 'press') + .05, 'chime');
  E(sc('whisper').a, 'sub'); E(k('whisper', 'card'), 'pop'); sc('whisper').k.plans.forEach(x => E(sc('whisper').a + x, 'tick'));
  for (let i = 0; i < 7; i++) E(sc('week').a + .15 + i * (sc('week').k.diss + .05) / 7, 'tick'); E(k('week', 'diss'), 'dissolve'); E(k('week', 'cal') - .2, 'flip'); E(k('week', 'cal') + .3, 'error');
  E(k('share', 'share'), 'whoosh'); E(sc('because').a + .02, 'register');
  E(sc('comment').a, 'swoosh'); for (let i = 0; i < 11; i++) E(k('comment', 'type') + i * .08, 'key'); E(k('comment', 'send'), 'swoosh'); E(k('comment', 'days'), 'pop');
  E(END - .32, 'whoosh');
  MUSIC.forEach(([b, cue]) => E(T(b), 'cue', cue)); E(END, 'cue', 'end');

  // ---------- captions: chunks of the recording, words pop as spoken ----------
  const isKey = w => KEYWORDS.some(kw => strip(w) === kw || (kw.length > 2 && strip(w).includes(kw)));
  const chunks = []; let cur = [];
  words.forEach((w, i) => { cur.push(i); const nx = words[i + 1]; if (/[،.…؟:!,]$/.test(w.w) || cur.length >= CAPTION.maxWords || !nx || nx.line !== w.line || nx.t - w.te > .35) { chunks.push(cur); cur = []; } });
  const noW = find('L9/لا!'); const capOff = [[0, sc('chair').a - .02]];
  function captions(t) {
    if (capOff.some(([a, b]) => t >= a && t < b)) return '';
    let c = null; for (let j = 0; j < chunks.length; j++) { const a = words[chunks[j][0]].t, nx = j + 1 < chunks.length ? words[chunks[j + 1][0]].t : END, last = words[chunks[j].at(-1)].te;
      if (t >= a - .05 && t < Math.min(nx - .02, last + 1.0)) c = chunks[j]; }
    if (!c || c.length === 1 && words[c[0]] === noW) return '';
    return `<div class="cap" style="top:${CAPTION.top}px;font-size:${CAPTION.size}px">` + c.map(i => { const w = words[i], p = t - w.t, s = .9 + .1 * spring(p / .4), o = smooth(seg(p, -.04, .1));
      return `<span class="w${isKey(w.w) ? ' k' : ''}" style="opacity:${o.toFixed(3)};transform:translateY(${(10 * (1 - spring(p / .4))).toFixed(1)}px) scale(${s.toFixed(3)})">${esc(w.w)}</span>`; }).join(' ') + '</div>';
  }
  // hook title: line 1 word by word, keyword brighter
  const l1 = words.filter(w => w.line === 1);
  function hookTitle(t, op) {
    let n = 0; return `<div class="title" style="top:400px;font-size:86px;opacity:${op.toFixed(3)}">` + TEXT.hookTitle.replace(/\[([^\]]+)\]/g, (m, x) => x.split(' ').map(w => '\u0001' + w).join(' ')).split(' ').map((w, i, arr) => {
      const key = w.startsWith('\u0001'); w = w.replace('\u0001', ''); const a = (l1[n++] || l1.at(-1)).t, p = t - a, s = .9 + .1 * spring(p / .45), o = smooth(seg(p, -.02, .14)), bl = 10 * (1 - smooth(seg(p, 0, .22)));
      return `<span class="w${key ? ' k' : ''}" style="opacity:${o.toFixed(3)};transform:translateY(${(14 * (1 - spring(p / .45))).toFixed(1)}px) scale(${s.toFixed(3)});filter:blur(${bl.toFixed(1)}px)">${esc(w)}</span>` + (i === 1 || i === 3 ? '<br>' : ''); }).join(' ') + '</div>';
  }
  // ---------- HUD ----------
  const CK = COUNTER.map(([b, v]) => [T(b), v]);
  const counterAt = t => { if (t >= END - .5) return 500 * (1 - smooth(seg(t, END - .5, END - .06)));
    if (t < CK[0][0]) return CK[0][1]; for (let i = 1; i < CK.length; i++) if (t < CK[i][0]) return lerp(CK[i - 1][1], CK[i][1], seg(t, CK[i - 1][0], CK[i][0])); return CK.at(-1)[1]; };
  const FZ = FREEZES.map(f => ({ a: T(f.at), b: T(f.until), color: f.color }));
  const LB = LABELS.map(([b, v]) => [T(b), v]);
  const labelAt = t => { let r = ['', 0]; for (const [a, v] of LB) if (t >= a) r = [v, a]; return r; };
  const PU = PUNCH.map(T);
  const punch = t => { let z = 0; for (const p of PU) { const d = t - p + .06; if (d > 0 && d < 1.3) z = Math.max(z, smooth(seg(d, 0, .14)) * (1 - smooth(seg(d, .5, 1.25)))); } return 1 + PUNCH_AMOUNT * z; };
  function hud(t, s, lt) {
    let h = '';
    // counter: ticks with the work; freezes (pulse + colour) on key beats
    const v = counterAt(t), fz = FZ.find(f => t >= f.a && t < f.b), pulse = fz ? Math.exp(-(t - fz.a) * 3) : 0, sc = 1 + .28 * pulse + (fz ? .06 : 0);
    const tick = Math.abs(counterAt(t) - counterAt(t - 1 / 30)) > .01 ? 1 : 0;
    h += `<div class="ctr${fz ? ' ' + fz.color : ''}" style="right:${1080 - HUD.counter.x}px;top:${HUD.counter.y}px;font-size:${HUD.counter.size}px;transform:scale(${sc.toFixed(3)})">` +
      `<small>$</small>${String(Math.round(v)).padStart(3, '0')}<i>${fz && fz.color === 'red' ? 'FROZEN' : TEXT.counterSub}${tick ? ' ·' : ''}</i></div>`;
    // beat label
    const [lab, la] = labelAt(t), lo = la === 0 || s.name === 'loop' ? 1 : smooth(seg(t, la, la + .4));
    if (lab) h += `<div class="loc" style="left:${HUD.label.x}px;top:${HUD.label.y}px;opacity:${lo.toFixed(3)};transform:translateX(${(-30 * (1 - lo)).toFixed(1)}px)"><b></b>${esc(lab)}<span></span></div>`;
    if (s.name === 'hook') h += hookTitle(t, 1 - smooth(seg(t, s.b - .25, s.b)));
    if (s.name === 'send' && lt > s.k.no - .05) { const p = lt - s.k.no; h += `<div class="no" style="top:470px;opacity:${smooth(seg(p, -.05, .06)).toFixed(3)};transform:scale(${(.8 + .2 * spring(p / .4) + .15 * Math.exp(-p * 5)).toFixed(3)})">${esc(TEXT.no)}</div>`; }
    if (s.name === 'comment' && lt > s.k.days) { const p = lt - s.k.days, a = smooth(seg(p, 0, .25)) * (1 - smooth(seg(lt, s.k.end - .35, s.k.end)));
      h += `<div class="chip" style="top:410px;opacity:${a.toFixed(3)};transform:scale(${(.85 + .15 * spring(p / .5)).toFixed(3)})">${esc(TEXT.weekToDay[0])} <b>→</b> ${esc(TEXT.weekToDay[1])}</div>`; }
    h += captions(t);
    ui.innerHTML = h;
  }

  // ---------- one frame ----------
  const whips = S.slice(1).filter(s => !s.hard && s.name !== 'loop').map(s => s.a), hards = S.filter(s => s.hard).map(s => s.a);
  const V3 = new THREE.Vector3();
  function renderAt(t) {
    const s = sceneAt(t), lt = s.name === 'loop' ? t - END : t - s.a, W = Wd[s.world];
    if (s.world === 'phone') D.drawScreen(sg, s.screen || 'chat', lt, s.k);
    if (s.world === 'browser') D.drawBrowser(bg, lt, s.k);
    W.update(lt, t, s.k, s.mode);
    rp.scene = W.scene; rp.camera = W.cam;
    g.clearRect(0, 0, 1080, 1920);
    if (s.drawFn) { g.save();
      if (s.name === 'approve') { // the thumb lands on the projected gold button
        const by = 760 + 250; V3.set((270 / 540 - .5) * 2.1, (.5 - by / 1178) * 4.58, .14); Wd.phone.phone.updateMatrixWorld(); Wd.phone.phone.localToWorld(V3); W.cam.updateMatrixWorld(); V3.project(W.cam);
        s.drawFn(g, lt, t, s.k, (V3.x + 1) * 540, (1 - V3.y) * 960);
      } else s.drawFn(g, lt, t, s.k);
      g.restore(); }
    // cuts: whip blur + light streak + zoom ramp before/after; hard cuts get a short flash only
    const U = cine.uniforms; U.uTime.value = t; let bl = 0, fl = 0, dir = 0, zk = 0;
    whips.forEach((c, i) => { const d = t - c; if (d > -.16 && d < .45) { const v = d < 0 ? 220 * Math.exp(d * 22) : 220 * Math.exp(-d * 11); if (v > bl) { bl = v; dir = i % 2; fl = .08 * (d < 0 ? Math.exp(d * 30) : Math.exp(-d * 12)); zk = v / 220; }
      D.streak(g, seg(d, -.16, .3), i % 2); } });
    hards.forEach(c => { const d = t - c; if (d >= 0 && d < .2) fl = Math.max(fl, .16 * Math.exp(-d * 18)); });
    if (s.name === 'hook') { bl = Math.max(bl, 60 * Math.exp(-t * 9)); fl = Math.max(fl, .14 * Math.exp(-t * 12)); dir = 1; }
    if (s.name === 'loop') { const d = t - END; bl = 60 * Math.exp(d * 9); fl = .14 * Math.exp(d * 12); dir = 1; }   // lands exactly on frame 1
    ovt.needsUpdate = true;
    U.uBlur.value.set(dir ? 0 : bl, dir ? bl : 0); U.uFlash.value = fl; U.uFlashCol.value.set(s.name === 'send' ? 0xff6070 : 0xffd9a0);
    U.uZoom.value = punch(t) * (1 + .06 * zk); U.uDim.value = s.name === 'whisper' ? smooth(seg(lt, 0, .6)) : 0;
    bloom.strength = .7 + (s.name === 'hook' ? .45 * Math.exp(-t * 6) : s.name === 'loop' ? .45 * Math.exp((t - END) * 6) : 0);
    comp.render();
    hud(t, s, lt);
  }
  return { renderAt, events: ev.sort((a, b) => a.t - b.t), duration: END, scenes: S.map(s => [s.name, +s.a.toFixed(2), +s.b.toFixed(2)]) };
}
