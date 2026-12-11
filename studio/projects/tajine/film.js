// «الطاجين تحت البحر» — renderAt(t) depends only on t. All texts, colours and timings live in config.js; word times in timing.json.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { VOICE, HUD, TEXT, HOOK, BEATS, LOOP, COUNTER, COUNTER_FREEZE, LOCATIONS, KEYWORDS, CAPTION } from './config.js';
import { seg, lerp, smooth, spring, seaWorld, cityWorld, shoreWorld, xsecWorld, globeWorld, voidWorld } from './s3d.js';
import * as D from './s2d.js';

// ---------- post: cinematic grade (grain, vignette, chromatic aberration, whip blur, flash) ----------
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
// the 2D overlay is composited after tone mapping, so brand colours stay exact; grain/vignette still apply on top
const Over = { uniforms: { tDiffuse: { value: null }, tOv: { value: null }, uOn: { value: 0 } },
  vertexShader: Cine.vertexShader,
  fragmentShader: 'uniform sampler2D tDiffuse, tOv; uniform float uOn; varying vec2 vUv; void main(){ vec4 b = texture2D(tDiffuse, vUv); vec4 o = texture2D(tOv, vUv); gl_FragColor = vec4(mix(b.rgb, o.rgb, o.a * uOn), 1.); }' };

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export async function init(canvas, ui) {
  const timing = await (await fetch('./timing.json')).json();
  const img = new Image(); img.src = './tajine.png'; await img.decode(); const A = D.makeAssets(img);
  const SP = VOICE.speed, words = timing.words.map(w => ({ ...w, t: w.s / SP }));
  const END = VOICE.lastWordEnd / SP + LOOP.tail;
  // a beat: word index | [word index, offset s] | 'hook' | 'loop'
  const T = b => b === 'hook' ? HOOK.dur : b === 'loop' ? END - LOOP.back : Array.isArray(b) ? words[b[0]].t + b[1] : words[b].t;
  const isBeat = v => !Array.isArray(v) || (v.length === 2 && !Number.isInteger(v[1]));
  const B = Object.fromEntries(Object.entries(BEATS).map(([n, o]) => [n, Object.fromEntries(Object.entries(o).map(([x, v]) => [x, x === 'hops' || !isBeat(v) ? v.map(T) : T(v)]))]));

  // ---------- renderer & passes ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const Wd = { sea: seaWorld(), city: cityWorld(), shore: shoreWorld(), xsec: xsecWorld(), globe: globeWorld(), void: voidWorld() };
  const rt = new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4 });
  const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(1080, 1920);
  const rp = new RenderPass(Wd.sea.scene, Wd.sea.cam); comp.addPass(rp);
  const bloom = new UnrealBloomPass(new THREE.Vector2(540, 960), .75, .5, .72); comp.addPass(bloom); comp.addPass(new OutputPass());
  const ovc = document.createElement('canvas'); ovc.width = 1080; ovc.height = 1920; const g = ovc.getContext('2d'); const ovt = new THREE.CanvasTexture(ovc);
  const over = new ShaderPass(Over); over.uniforms.tOv.value = ovt; comp.addPass(over);
  const cine = new ShaderPass(Cine); comp.addPass(cine);

  // ---------- the timeline: scene-local beat times ----------
  const k = (n, extra = {}) => { const b = B[n], a = b.from, r = {}; for (const [x, v] of Object.entries(b)) if (x !== 'from' && x !== 'to') r[x] = Array.isArray(v) ? v.map(q => q - a) : v - a; r.end = b.to - a; return Object.assign(r, extra); };
  const S = [{ name: 'hook', a: 0, b: HOOK.dur, world: 'sea' }];
  const add = (name, world, opts = {}) => S.push({ name, a: B[name].from, b: B[name].to, world, k: k(name, opts.k), ...opts, ...{ k: k(name, opts.k) } });
  add('phone', 'void', { draw: D.sPhone });
  add('binary', 'void', { draw: D.sBinary });
  add('packets', 'void', { draw: D.sPackets });
  add('city', 'city');
  add('network', 'void', { draw: D.sNetwork });
  add('mapA', 'void', { draw: D.sMap, k: { casa: -9, view: [[0, -2.93, 35.17, 900], [.4, -2.93, 35.17, 900], [T(105) - B.mapA.from, .8, 39.2, 66], [30, 1.2, 39.4, 62]] } });
  add('shore', 'shore');
  const mcl = B.mapC.to - B.mapC.from;
  add('mapC', 'void', { draw: D.sMap, k: { pin: -9, casa: -9, view: [[0, 1.2, 39.4, 62], [mcl - .7, 2, 40.2, 70], [mcl, 3.6, 41.6, 170]] } });
  add('xsec', 'xsec');
  add('repeater', 'sea');
  add('paris', 'void', { draw: D.sParis });
  add('reasm', 'void', { draw: D.sReassemble });
  add('globe', 'globe', { mode: 'cables' });
  add('y1858', 'void', { draw: D.s1858 });
  add('notone', 'void', { draw: D.sNotOne });
  add('nodes', 'globe', { mode: 'nodes' });
  add('cta', 'void', { draw: D.sCTA });
  S.push({ name: 'loop', a: END - LOOP.back, b: END + 1, world: 'sea' });
  const sRep = S.find(s => s.name === 'repeater'); sRep.k.tRep = sRep.k.rep;
  const sceneAt = t => S.find(s => t >= s.a && t < s.b) || S.at(-1);

  // ---------- sound events (output seconds) ----------
  const ev = [{ t: 0, type: 'boom' }, { t: 0.02, type: 'whoosh' }, { t: 1.55, type: 'whoosh' }]; HOOK.wordsAt.forEach(a => ev.push({ t: a, type: 'tick' }));
  const E = (t, type) => ev.push({ t, type });
  S.slice(1).forEach(s => E(s.a, ['repeater', 'shore', 'loop', 'city', 'xsec'].includes(s.name) ? 'whoosh' : 'swoosh'));
  E(B.phone.tap, 'tick'); E(B.phone.tap + .05, 'swoosh'); E(B.phone.light, 'chime');
  for (let i = 0; i < 10; i++) E(B.binary.bin[0] + i * .14, 'tick'); E(B.binary.lock, 'lock'); B.binary.jam.forEach(j => E(j, 'buzz'));
  E(B.packets.shat, 'shatter'); for (let i = 0; i < 12; i++) E(B.packets.count[0] + i * (B.packets.count[1] - B.packets.count[0]) / 12, 'tick'); E(B.packets.hero, 'whoosh'); E(B.packets.seq, 'ding');
  E(B.city.pk[0], 'swoosh'); E(B.city.radio[0], 'sonar'); E(T(75), 'buzz'); E(B.city.light, 'whoosh'); E(B.city.dive, 'muffle');
  B.network.hops.forEach(h => E(h, 'tick')); E(B.network.brk, 'buzz'); E(B.mapA.pin, 'sonar');
  E(B.shore.to - .5, 'muffle'); E(B.mapC.medusa, 'swoosh'); E(B.mapC.mrs, 'sonar');
  E(B.xsec.peel[0], 'swoosh'); E(B.xsec.hair, 'tick'); E(B.repeater.from, 'muffle'); E(B.repeater.rep, 'sonar');
  E(B.paris.lost, 'buzz'); E(B.paris.seq, 'tick');
  E(B.reasm.req, 'swoosh'); E(B.reasm.fly, 'whoosh'); for (let i = 0; i < 6; i++) E(B.reasm.sort + i * .1, 'tick'); E(B.reasm.dec, 'lock'); E(B.reasm.flip[1], 'chime'); E(B.reasm.done + .35, 'ding');
  E(B.globe.no, 'buzz'); for (let i = 0; i < 8; i++) E(B.globe.pct[0] + i * .1, 'tick');
  E(B.y1858.split, 'whoosh'); E(B.notone.nowa + .25, 'buzz'); E(B.notone.noco + .25, 'buzz');
  [B.nodes.r1, B.nodes.r2, B.nodes.r3, B.nodes.r4].forEach(r => E(r, 'swoosh')); E(B.nodes.r4, 'boom');
  E(B.cta.follow, 'tick');

  // ---------- captions: chunks of the exact script, words pop as they are spoken ----------
  const strip = w => w.replace(/[،.…؟:!,]/g, '');
  const isKey = w => KEYWORDS.some(kw => strip(w).includes(kw));
  const chunks = []; let cur = [];
  words.forEach((w, i) => { cur.push(i); if (/[،.…؟:]$/.test(w.w) || cur.length >= CAPTION.maxWords || i === words.length - 1) { chunks.push(cur); cur = []; } });
  const capOff = [[0, HOOK.dur], [B.nodes.r1 - .05, B.nodes.to]];
  function captions(t) {
    if (capOff.some(([a, b]) => t >= a && t < b)) return '';
    let c = null; for (let j = 0; j < chunks.length; j++) { const a = words[chunks[j][0]].t, nx = j + 1 < chunks.length ? words[chunks[j + 1][0]].t : END, last = words[chunks[j].at(-1)].t;
      if (t >= a - .05 && t < Math.min(nx - .02, last + 1.4)) c = chunks[j]; }
    if (!c) return '';
    return `<div class="cap" style="top:${CAPTION.top}px;font-size:${CAPTION.size}px">` + c.map(i => { const w = words[i], p = t - w.t, s = .9 + .1 * spring(p / .4), o = smooth(seg(p, -.04, .1));
      return `<span class="w${isKey(w.w) ? ' k' : ''}" style="opacity:${o.toFixed(3)};transform:translateY(${(10 * (1 - spring(p / .4))).toFixed(1)}px) scale(${s.toFixed(3)})">${esc(w.w)}</span>`; }).join(' ') + '</div>';
  }
  // ---------- HUD ----------
  const CK = COUNTER.map(([b, v]) => [T(b), v]), tFreeze = T(COUNTER_FREEZE) + .35;
  const counterAt = t => { if (t < CK[0][0]) return 0; for (let i = 1; i < CK.length; i++) if (t < CK[i][0]) return lerp(CK[i - 1][1], CK[i][1], seg(t, CK[i - 1][0], CK[i][0])); return CK.at(-1)[1]; };
  const LK = LOCATIONS.map(([b, v]) => [T(b), v]);
  const locAt = t => { let r = ['', -1]; for (const [a, v] of LK) if (t >= a) r = [v, a]; return r; };
  const proj = (v, cam) => { const p = v.clone().project(cam); return [(p.x + 1) * 540, (1 - p.y) * 960]; };
  function hookTitle(t) {
    let n = 0; return `<div class="title" style="top:420px;font-size:92px;white-space:nowrap">` + TEXT.hookTitle.map(line => line.replace(/\[([^\]]+)\]/g, (m, x) => x.split(' ').map(w => '\u0001' + w).join(' ')).split(' ').map(w => {
      const key = w.startsWith('\u0001'); w = w.replace('\u0001', ''); const a = HOOK.wordsAt[n++] ?? 9, p = t - a, sc = .9 + .1 * spring(p / .45), o = smooth(seg(p, 0, .18)), bl = 10 * (1 - smooth(seg(p, 0, .25)));
      return `<span class="w${key ? ' k' : ''}" style="opacity:${o.toFixed(3)};transform:translateY(${(14 * (1 - spring(p / .45))).toFixed(1)}px) scale(${sc.toFixed(3)});filter:blur(${bl.toFixed(1)}px)">${w}</span>`; }).join(' ')).join('<br>') + '</div>';
  }
  const lbl = (x, y, txt, a, cls = '') => a > .01 ? `<div class="lbl ${cls}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;opacity:${a.toFixed(3)}">${txt}</div>` : '';
  function hud(t, s, lt) {
    let h = '';
    const inHook = s.name === 'hook', inLoop = s.name === 'loop';
    // counter: ticks, freezes on key beats, red while packets are missing, gold when the photo is complete
    const ms = inHook ? lerp(HOOK.counter[0], HOOK.counter[1], seg(t, 0, HOOK.dur)) : counterAt(t);
    let op = inHook ? smooth(seg(t, .05, .35)) : inLoop ? 1 - smooth(seg(t, s.a, END - .05)) : 1;
    const red = t > B.paris.lost - .2 && t < B.reasm.fly + .4, frz = t > tFreeze && !inLoop, late = t > B.globe.from;
    const fz = frz ? Math.exp(-(t - tFreeze) * 2.5) : 0, sc = 1 + .35 * fz + (frz && !late ? .15 : 0);
    h += `<div class="ctr${red ? ' red' : ''}${frz ? ' gold' : ''}" style="right:${1080 - HUD.counter.x}px;top:${HUD.counter.y}px;font-size:${HUD.counter.size}px;opacity:${(op * (late ? .6 : 1)).toFixed(3)};transform:scale(${sc.toFixed(3)})">${String(Math.round(ms)).padStart(3, '0')}<small>ms</small><i>${frz ? '&lt; 1 S · DELIVERED' : 'TRAVEL TIME'}</i></div>`;
    // location
    const [loc, la] = inHook || inLoop ? [TEXT.hookLocation, 0] : locAt(t), lo = inHook ? smooth(seg(t, .35, .7)) : inLoop ? 0 : smooth(seg(t, la, la + .4));
    if (loc && s.name !== 'cta') h += `<div class="loc" style="left:${HUD.location.x}px;top:${HUD.location.y}px;opacity:${lo.toFixed(3)};transform:translateX(${(-30 * (1 - lo)).toFixed(1)}px)"><b></b>${esc(loc)}<span></span></div>`;
    if (inHook) h += hookTitle(t);
    if (s.name === 'xsec') { const W = Wd.xsec, kk = s.k, a = smooth(seg(lt, kk.hair + .1, kk.hair + .5)) * (1 - smooth(seg(lt, kk.end - .4, kk.end)));
      const f = proj(W.O.clone().add(new THREE.Vector3(0, .2, 0)), W.cam), hh = proj(W.O.clone().add(new THREE.Vector3(0, -.65, 0)), W.cam);
      const cx = x => Math.max(70, Math.min(640, x)); h += lbl(cx(f[0] - 140), f[1] - 70, TEXT.fiber, a, 'gold') + lbl(cx(hh[0] - 140), Math.min(hh[1] + 16, 1090), TEXT.hair, a); }
    if (s.name === 'repeater') { const W = Wd.sea, a = smooth(seg(lt, s.k.rep - .1, s.k.rep + .3)); const p = proj(W.rep.position.clone().add(new THREE.Vector3(0, 2.4, 0)), W.cam); h += lbl(p[0] - 120, p[1] - 80, TEXT.repeater, a, 'blue'); }
    if (s.name === 'globe') { const kk = s.k, W = Wd.globe;
      const sa = smooth(seg(lt, kk.sat, kk.sat + .3)) * (1 - smooth(seg(lt, kk.no + .6, kk.no + 1))), p = proj(W.sat.position, W.cam);
      h += lbl(p[0] - 120, p[1] - 130, TEXT.satellite + (lt > kk.no ? ' <em>✕</em>' : ''), sa, lt > kk.no ? 'red' : 'blue');
      const pa = smooth(seg(lt, kk.pct[0] - .1, kk.pct[0] + .2)), n = Math.round(99 * smooth(seg(lt, kk.pct[0], kk.pct[1])));
      if (pa > 0) h += `<div class="big" style="top:330px;opacity:${pa.toFixed(3)};transform:scale(${(.9 + .1 * spring(seg(lt, kk.pct[0] - .1, kk.pct[0] + .6))).toFixed(3)})">${n}<small>%</small></div>`; }
    if (s.name === 'nodes') { const kk = s.k, R = [kk.r1, kk.r2, kk.r3, kk.r4]; R.forEach((r, i) => { const p = lt - r; if (p < -.05) return; const dim = i < 3 && lt > R[i + 1] ? .45 : 1;
        h += `<div class="rule${i === 3 ? ' k' : ''}" style="top:${560 + i * 175}px;opacity:${(smooth(seg(p, -.05, .12)) * dim).toFixed(3)};transform:scale(${(.85 + .15 * spring(p / .45)).toFixed(3)}) rotate(${((1 - spring(p / .45)) * (i % 2 ? 2 : -2)).toFixed(2)}deg)">${esc(TEXT.rule[i])}</div>`; }); }
    if (s.name === 'cta') { const kk = s.k, a = spring(seg(lt, kk.chip, kk.chip + .6)), fo = 1 - smooth(seg(lt, kk.end - .45, kk.end - .1));
      h += `<div class="chip" style="top:430px;opacity:${(smooth(seg(lt, 0, .25)) * fo).toFixed(3)};transform:scale(${(.85 + .15 * a).toFixed(3)})"><b>➦</b> ${esc(TEXT.cta)}</div>`;
      const f = smooth(seg(lt, kk.follow - .1, kk.follow + .3)) * fo; if (f > 0) h += `<div class="follow" style="top:1440px;opacity:${f.toFixed(3)};transform:translateY(${(20 * (1 - f)).toFixed(1)}px)">${esc(TEXT.follow)}</div>`; }
    h += captions(t);
    ui.innerHTML = h;
  }

  // ---------- one frame ----------
  const cuts = S.slice(1).map(s => s.a);
  function renderAt(t) {
    const s = sceneAt(t), lt = t - s.a, W = Wd[s.world];
    if (s.name === 'hook') W.hook(t, HOOK.pulseSpeed);
    else if (s.name === 'loop') W.hook(t - END, HOOK.pulseSpeed);
    else if (s.name === 'repeater') W.repeater(lt, t, s.k);
    else W.update(lt, t, s.k, s.mode);
    rp.scene = W.scene; rp.camera = W.cam;
    g.clearRect(0, 0, 1080, 1920); if (s.draw) { g.save(); s.draw(g, lt, t, s.k, A); g.restore(); } over.uniforms.uOn.value = s.draw ? 1 : 0; ovt.needsUpdate = true;
    // cuts: whip blur that builds just before and settles after, with a small flash
    const U = cine.uniforms; U.uTime.value = t; let bl = 0, fl = 0, dir = 0;
    cuts.forEach((c, i) => { const d = t - c; if (d > -.14 && d < .5) { const v = d < 0 ? 200 * Math.exp(d * 22) : 200 * Math.exp(-d * 10); if (v > bl) { bl = v; dir = i % 2; fl = .1 * (d < 0 ? Math.exp(d * 30) : Math.exp(-d * 12)); } } });
    if (s.name === 'hook') { bl = Math.max(bl, 260 * Math.exp(-t * 9)); fl = Math.max(fl, .22 * Math.exp(-t * 12)); dir = 1; }
    if (s.name === 'loop') { const d = t - END; bl = 260 * Math.exp(d * 9); fl = .22 * Math.exp(d * 12); dir = 1; }   // lands exactly on frame 1
    U.uBlur.value.set(dir ? 0 : bl, dir ? bl : 0); U.uFlash.value = fl;
    bloom.strength = .75 + (s.name === 'hook' ? .4 * Math.exp(-t * 6) : s.name === 'loop' ? .4 * Math.exp((t - END) * 6) : 0);
    comp.render();
    hud(t, s, lt);
  }
  return { renderAt, events: ev.sort((a, b) => a.t - b.t), duration: END, scenes: S.map(s => [s.name, +s.a.toFixed(2), +s.b.toFixed(2)]) };
}
