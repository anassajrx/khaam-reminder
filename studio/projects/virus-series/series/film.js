// Virus series film engine: one reel = one voice piece + one scene per script line.
// renderAt(t) depends only on t. Word times come from <reelDir>/timing.json (Whisper medium aligned to the script words),
// mouth shapes from env.json. Without timing.json a fake timing is used (for building the look before the audio exists).
import { REELS, clean } from './scripts.js';
import { C, FONTS, CAPTION } from './config.js';
import * as K from './kit.js';
import { COMMON } from './common.js';
const { clamp, lerp, ease, out, back, rnd } = K;
export const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»'’]/g, '').toLowerCase();

function fakeTiming(R, dur = 55) {
  const ws = []; const L = R.lines.map(clean); const tot = L.reduce((a, l) => a + l.length + 18, 0); let t = .15;
  L.forEach((txt, i) => { const d = (txt.length + 18) / tot * (dur - .8); const parts = txt.split(' '); const per = (d - .35) / parts.length;
    parts.forEach((w, k) => ws.push({ w, s: t + k * per, e: t + (k + .85) * per, line: i + 1 })); t += d; });
  return { words: ws, fake: true };
}

export async function init(canvas, opt = {}) {
  const mk = opt.mk || ((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
  const load = opt.load || (async f => { const r = await fetch('./' + f); if (!r.ok) throw 0; return r.json(); });
  const n = opt.reel ?? (await load('reel.json')).n;
  const R = REELS.find(r => r.n === n); const { SCENES, KEY = [], RED = [], GREEN = [] } = (await import(`./reels/r${String(n).padStart(2, '0')}.js`)).default;
  let timing; try { timing = await load('timing.json'); } catch { timing = fakeTiming(R, opt.fakeDur ?? 55); }
  let env = null; try { env = await load('env.json'); } catch { }
  const words = timing.words.map(w => ({ ...w, t: w.s, te: w.e }));
  const NL = R.lines.length, END = words.at(-1).te + .55;
  const lineWords = i => words.filter(w => w.line === i);
  const SC = []; for (let i = 1; i <= NL; i++) { const ws = lineWords(i); SC.push({ i, t0: i === 1 ? 0 : ws[0].t - .06, def: SCENES[i - 1] ?? COMMON.blank }); }
  SC.forEach((s, j) => s.t1 = j < SC.length - 1 ? SC[j + 1].t0 : END);
  // local time of a word of the scene's line: W('domain') = start of the first word containing "domain"; fb = fallback fraction of the scene
  const Wfor = s => (q, off = 0, fb = .5) => { if (typeof q === 'number') return q + off; const ws = lineWords(s.i); const qq = strip(q);
    const w = ws.find(x => strip(x.w).includes(qq)); if (!w && globalThis.WMISS) globalThis.WMISS.add(`L${s.i} ${q}`); return (w ? w.t - s.t0 : (s.t1 - s.t0) * fb) + off; };
  // punch-in cuts so the framing changes at least every ~1.9 s, snapped to word starts
  const SHOTS = [[1, 0, 0], [1.08, -34, 14], [1.05, 40, 26], [1.1, 14, -6]];
  SC.forEach(s => { s.cuts = [s.t0]; if (s.def.noCuts) return; const d = s.t1 - s.t0, k = Math.ceil(d / 1.85);
    for (let i = 1; i < k; i++) { const want = s.t0 + d * i / k; const w = words.filter(x => x.t > s.t0 + .6 && x.t < s.t1 - .5).sort((a, b) => Math.abs(a.t - want) - Math.abs(b.t - want))[0];
      if (w && w.t - s.cuts.at(-1) > 1.0) s.cuts.push(w.t - .03); } });
  const talking = t => words.some(w => t >= w.t - .03 && t <= w.te + .05);
  const mouth = t => { if (!talking(t)) return 0;
    if (env) { const v = Math.max(env.rms[Math.floor(t * env.fps)] ?? 0, env.rms[Math.floor(t * env.fps) + 1] ?? 0); return v < env.q[0] ? 0 : v < env.q[1] ? 1 : v < env.q[2] ? 2 : 3; }
    return [1, 2, 3, 2, 1, 2][Math.floor(t * 13) % 6]; };
  const blink = (t, o = 0) => ((t + o) % 3.3) < .12 ? 1 : 0;

  // ---------- sound events ----------
  const events = [{ t: .04, type: 'boom' }, { t: .3, type: 'whoosh' }];
  SC.forEach((s, j) => { if (j) events.push({ t: s.t0, type: 'whoosh' }); s.cuts.slice(1).forEach(c => events.push({ t: c, type: 'tick' }));
    const W = Wfor(s); for (const [q, type, off = 0] of s.def.fx ?? []) { const lt = Array.isArray(q) ? W(q[0], q[1]) : W(q); events.push({ t: s.t0 + lt + off, type }); } });
  { const tip = SC.find(x => x.i > 1 && (x.def.tip || String(x.def.draw).includes('safeHeader'))); if (tip) events.push({ t: tip.t0 - 1.5, type: 'ding' }); events.push({ t: 2.8, type: 'pop' }); }
  events.push({ t: 0, type: 'cue', v: 'start' }, { t: END, type: 'cue', v: 'end' });
  events.sort((a, b) => a.t - b.t);

  const g = canvas.getContext('2d');
  // ---------- halo: draw anything into an offscreen canvas, then a light outline around its silhouette (so ink lines read on the dark grid)
  const HB = mk(1080, 1920), HS = mk(1080, 1920), hb = HB.getContext('2d'), hs = HS.getContext('2d');
  // halo(fn, box): fn(q) draws in the scene's own coordinates; box = [x, y, w, h] in scene coordinates (the area it fits in)
  function halo(fn, box = [0, 0, 1080, 1920], col = 'rgba(214,255,228,.92)', r = 7) {
    const M = g.getTransform(); const bx = Math.max(0, Math.floor(M.a * box[0] + M.e - 20)), by = Math.max(0, Math.floor(M.d * box[1] + M.f - 20));
    const bw = Math.min(1080 - bx, Math.ceil(box[2] * M.a + 40)), bh = Math.min(1920 - by, Math.ceil(box[3] * M.d + 40)); if (bw <= 0 || bh <= 0) return;
    hb.setTransform(1, 0, 0, 1, 0, 0); hb.clearRect(bx, by, bw, bh); hb.save(); hb.beginPath(); hb.rect(bx, by, bw, bh); hb.clip(); hb.setTransform(M); fn(hb); hb.restore();
    hs.setTransform(1, 0, 0, 1, 0, 0); hs.clearRect(bx, by, bw, bh); hs.drawImage(HB, bx, by, bw, bh, bx, by, bw, bh);
    hs.globalCompositeOperation = 'source-in'; hs.fillStyle = col; hs.fillRect(bx, by, bw, bh); hs.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let a = 0; a < 8; a++) { const dx = Math.cos(a * Math.PI / 4) * r, dy = Math.sin(a * Math.PI / 4) * r; g.drawImage(HS, bx, by, bw, bh, bx + dx, by + dy, bw, bh); }
    g.drawImage(HB, bx, by, bw, bh, bx, by, bw, bh); g.restore();
  }
  // a stickman with a halo
  function fig(who, P, t = 0) { const s = P.s ?? 1; halo(q => K.stick(q, who, { blink: blink(t, P.x * .01), ...P }), [P.x - 330 * s, P.y - 640 * s, 660 * s, 700 * s]); }
  // Anass, the narrator: talks with the voice, poses: 'talk' | 'point' (toward px,py) | 'shrug' | 'shock' | 'think' | 'wave' | 'thumb'
  function anass(t, o = {}) {
    const x = o.x ?? 850, y = o.y ?? 1330, s = o.s ?? .55, face = o.face ?? -1, pose = o.pose ?? 'talk';
    const sw = Math.sin(t * 5) * 6; let arms = [[-25 + sw * .3, -10], [25, 15]], eyes = o.eyes ?? 'n', brows = o.brows, m = o.mouth ?? mouth(t);
    if (pose === 'point') arms = [[-20, -10], [face * 110 + sw, face * 120]];
    if (pose === 'talk') arms = [[-30 + sw, -60], [30 - sw * .5, 70 + sw]];
    if (pose === 'shrug') arms = [[-60, -150], [60, 150]];
    if (pose === 'shock') { arms = [[-150, -175], [150, 175]]; eyes = 'wide'; }
    if (pose === 'think') arms = [[-20, -10], [face * 25, face * 165]];
    if (pose === 'wave') { arms = [[-20, -10], [face * 150 + Math.sin(t * 9) * 14, face * 175]]; eyes = o.eyes ?? 'happy'; }
    if (pose === 'thumb') arms = [[-20, -10], [face * 95, face * 170]];
    if (pose === 'type') arms = [[-60 + Math.sin(t * 22) * 6, -100], [60 - Math.sin(t * 19) * 6, 100]];
    fig('anass', { x, y, s, face, arms, eyes, brows, mouth: m, bob: Math.sin(t * 2.6) * 4, lean: o.lean ?? 0, sweat: o.sweat, look: o.look }, t);
  }

  const isKey = w => { const x = strip(w); if (!x) return false;
    if (RED.some(k => x.includes(strip(k)))) return 'red'; if (GREEN.some(k => x.includes(strip(k)))) return 'green';
    if (/[0-9]/.test(x) || KEY.some(k => x.includes(strip(k)))) return true; return false; };
  const chunks = []; for (let i = 1; i <= NL; i++) { const ws = lineWords(i); let cur = [];
    ws.forEach((w, k) => { cur.push(w); const brk = /[،…؟?.!:]$/.test(w.w) || cur.length >= 4 || k === ws.length - 1; if (brk) { chunks.push(cur); cur = []; } }); }
  const capText = w => w.replace(/[،.…:]+$/, '');
  function captions(t) {
    const j = chunks.findIndex((c, i) => t >= c[0].t - .05 && t < (chunks[i + 1]?.[0].t ?? c.at(-1).te + .3) - .02); if (j < 0) return;
    K.caption(g, chunks[j].map(w => ({ w: capText(w.w), on: clamp((t - w.t + .05) / .18) })), isKey);
  }
  const HOOK_END = 2.3;
  // keep-watching cues: the scene with the SAFE TIP badge gets a 'wait for it' cue just before it; a teaser right after the hook
  const tipScene = SC.find(x => x.i > 1 && (x.def.tip || String(x.def.draw).includes('safeHeader')));
  const WAIT_T = tipScene ? tipScene.t0 - 1.5 : -9, TEASE = (await import(`./reels/r${String(n).padStart(2, '0')}.js`)).default.TEASE ?? 'تسنّا حتى للخر: كيفاش تحمي راسك';
  async function renderAt(t) {
    t = clamp(t, 0, END - 1e-3);
    const s = SC.find(x => t >= x.t0 && t < x.t1) || SC.at(-1), lt = t - s.t0, d = s.t1 - s.t0, def = s.def;
    const W = Wfor(s), k = (q, dur = .35, off = 0) => clamp((lt - W(q, off)) / dur);
    const c = { g, mk, t, lt, d, s, i: s.i, R, W, k, pop: (q, dur = .35, off = 0) => back(k(q, dur, off)), anass: o => anass(t, o), fig: (who, P) => fig(who, P, t), halo, mouth: mouth(t), blink: blink(t), K, C, FONTS };
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const mood = typeof def.mood === 'function' ? def.mood(c) : def.mood ?? 0; K.bg(g, mk, t, mood === 'red' ? 1 : typeof mood === 'number' ? mood : 0);
    if (mood === 'green') { g.save(); g.globalAlpha = .14; g.fillStyle = '#B44CFF'; g.globalCompositeOperation = 'screen'; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    g.save();
    let ci = 0; s.cuts.forEach((cc, i) => { if (t >= cc) ci = i; }); let [z, ox, oy] = SHOTS[ci % SHOTS.length];
    const settle = Math.max(0, 1 - (t - s.cuts[ci]) / .16);
    if (s.i === 1 && t < .55) { const kk = ease(clamp(t / .55)); z = lerp(1.32, 1, kk); }
    const zz = z * (1 + .025 * settle); g.translate(540, 900); g.scale(zz, zz); g.translate(-540 + ox, -900 + oy);
    def.draw(c);
    { const ao = typeof def.anass === 'function' ? def.anass(c) : def.anass; if (ao !== false) anass(t, ao ?? {}); }
    g.restore();
    // glitch slices on virus moments
    const gl = def.glitch ? def.glitch(c) : 0; if (gl > 0) glitch(gl, t);
    K.vignette(g);
    if (t < HOOK_END + .4) { const hk = t < HOOK_END ? clamp(t / .4) : 1 - clamp((t - HOOK_END) / .4); g.save(); g.fillStyle = `rgba(0,0,0,${.62 * hk})`; g.fillRect(0, 0, 1080, 1920); g.restore();
      g.save(); g.globalAlpha = t < HOOK_END ? 1 : 1 - clamp((t - HOOK_END) / .3); const lift = t < HOOK_END ? 0 : out(clamp((t - HOOK_END) / .4)) * -200; g.translate(0, lift); K.hookText(g, R.hook, clamp(t / .45), t); g.restore(); }
    K.titleCard(g, R.name, R.year, clamp((t - HOOK_END + .1) / .5), t);
    K.progressBar(g, t / END, t);
    { const a = t - (HOOK_END + .5); if (a > 0 && a < 3.6) K.pillNote(g, TEASE, 540, 360, Math.min(clamp(a / .35), clamp((3.6 - a) / .3)), { t, size: 34 }); }
    { const a = t - WAIT_T; if (a > 0 && a < 1.55) K.pillNote(g, 'تسنّا… هادي مهمة', 540, 360, Math.min(clamp(a / .25), clamp((1.55 - a) / .2)), { t, size: 40, bg: '#39FF88', glow: 'rgba(57,255,136,.8)' }); }
    captions(t);
    return true;
  }
  const GL = mk(1080, 1920), gl2 = GL.getContext('2d');
  function glitch(a, t) { gl2.setTransform(1, 0, 0, 1, 0, 0); gl2.clearRect(0, 0, 1080, 1920); gl2.drawImage(canvas, 0, 0); const f = Math.floor(t * 20);
    for (let i = 0; i < 9; i++) { if (rnd(f * 13 + i) > a) continue; const y = rnd(f * 7 + i) * 1800, h = 20 + rnd(f + i * 3) * 90, dx = (rnd(f * 5 + i) - .5) * 120 * a;
      g.drawImage(GL, 0, y, 1080, h, dx, y, 1080, h); if (rnd(f + i) > .5) { g.save(); g.globalAlpha = .35 * a; g.globalCompositeOperation = 'screen'; g.fillStyle = i % 2 ? '#FF2040' : '#20FFA0'; g.fillRect(0, y, 1080, h * .3); g.restore(); } } }
  return { duration: END, events, scenes: SC.map(s => ({ id: 'L' + s.i, t0: s.t0, t1: s.t1 })), renderAt, fake: !!timing.fake };
}
