// Laptop stickman reel — renderAt(t) depends only on t. Texts, colours, timings and scenes live in config.js; word times in timing.json.
import { LINES, SCENES, TEXT, CAPTION, KEYWORDS, COLORS as C, FONTS, LOOP, VOICE } from './config.js';
import * as D from './draw.js';
const { clamp, lerp, seg, ease, out, back, spring, rnd } = D;
const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»]/g, '');

// Fallback timing (before the recording is aligned): words spread over the lines by length.
function fakeTiming(dur = 60) {
  const ws = []; const tot = LINES.reduce((a, l) => a + l.text.length + 18, 0); let t = .2;
  LINES.forEach((L, i) => { const d = (L.text.length + 18) / tot * (dur - 1); const parts = L.text.split(/\s+/); const per = (d - .35) / parts.length;
    parts.forEach((w, k) => ws.push({ w, s: t + k * per, e: t + (k + .85) * per, line: i + 1 })); t += d; });
  return { words: ws };
}

export async function init(canvas, opt = {}) {
  const mk = opt.mk || ((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
  const load = opt.load || (async f => { const r = await fetch('./' + f); if (!r.ok) throw 0; return r.json(); });
  let timing; try { timing = await load('timing.json'); } catch { timing = fakeTiming(); }
  let env = null; try { env = await load('env.json'); } catch { }
  const SP = VOICE.speed, words = timing.words.map(w => ({ ...w, t: w.s / SP, te: w.e / SP }));
  const END = words.at(-1).te + LOOP.tail;
  const lineWords = n => words.filter(w => w.line === n);
  const find = ref => { const [L, q] = ref.split('/'), n = +L.slice(1), ws = lineWords(n); if (!ws.length) throw new Error('no line ' + ref);
    if (!q) return ws[0]; const w = ws.find(x => strip(x.w).includes(strip(q))); if (!w) throw new Error('no word ' + ref); return w; };
  const T = b => typeof b === 'number' ? b : Array.isArray(b) ? T(b[0]) + b[1] : find(b).t;
  const TE = b => find(b).te;
  // scenes → [start, end]
  const SC = SCENES.map((s, i) => ({ ...s, t0: i === 0 ? 0 : T(s.at) - .06 }));
  SC.forEach((s, i) => s.t1 = i < SC.length - 1 ? SC[i + 1].t0 : END);
  const byId = Object.fromEntries(SC.map(s => [s.id, s]));
  // a new framing at least every ~2 s: long scenes get punch-in cuts snapped to word starts
  const SHOTS = [[1, 0, 0], [1.14, -60, -40], [1.07, 70, 30]];
  SC.forEach(s => { s.cuts = [s.t0]; const d = s.t1 - s.t0, k = Math.ceil(d / 2.1);
    for (let i = 1; i < k; i++) { const want = s.t0 + d * i / k; const w = words.filter(x => x.t > s.t0 + .8 && x.t < s.t1 - .8).sort((a, b) => Math.abs(a.t - want) - Math.abs(b.t - want))[0];
      if (w && w.t - s.cuts.at(-1) > 1.2) s.cuts.push(w.t - .03); } });
  // who is speaking at t, and how open the mouth is (voice loudness from env.json when present)
  const speaker = t => { const w = words.find(w => t >= w.t - .03 && t <= w.te + .05); return w ? LINES[w.line - 1].sp : null; };
  const lineAt = t => { let n = 0; for (const w of words) if (w.t <= t + .05) n = w.line; return n; };
  const mouthOf = (who, t) => { if (speaker(t) !== who) return 0;
    if (env) { const v = Math.max(env.rms[Math.floor(t * SP * env.fps)] ?? 0, env.rms[Math.floor(t * SP * env.fps) + 1] ?? 0); return v < env.q[0] ? 0 : v < env.q[1] ? 1 : v < env.q[2] ? 2 : 3; }
    return [1, 2, 3, 2, 1, 2][Math.floor(t * 13) % 6]; };
  const blink = (t, o) => { const p = (t + o) % 3.4; return p < .12 ? 1 : 0; };
  const W = s => T(s);
  // ---------- sound events (whoosh on cuts, pops, dings, sting, confetti) ----------
  const events = [];
  SC.forEach((s, i) => { if (i) events.push({ t: s.t0, type: 'whoosh' }); (s.cuts || []).slice(1).forEach(c => events.push({ t: c, type: 'tick' })); });
  const ev = (b, v) => { try { events.push({ t: T(b), type: v }); } catch { } };
  ev('L1', 'sparkle'); ev(['L1/3500', .05], 'pop'); ev('L3/ومالها', 'pop'); ev('L4/لا', 'pop');
  ev('L7/Core', 'ding'); ev(['L7/Core', .45], 'ding'); ev(['L7/Core', .9], 'ding');
  ev('L8/نجمة', 'ding'); ev('L8/جوج', 'ding'); ev('L8/تلاتة', 'ding');
  ev('L10/2026', 'flip'); ev('L11', 'sting'); ev('L12/U', 'pop'); ev('L12/H', 'pop'); ev(['L13/Core', .4], 'ding'); ev(['L13/Core', .8], 'ding');
  ev('L14', 'pop'); ev('L16', 'confetti'); ev('L17/الفئة', 'pop'); ev('L17/الجيل', 'pop'); ev('L17/الحرف', 'pop'); ev('L18', 'laugh-sting');
  events.push({ t: 0, type: 'cue', v: 'start' }, { t: T('L18'), type: 'cue', v: 'outro' }, { t: END, type: 'cue', v: 'end' });
  events.sort((a, b) => a.t - b.t);

  const g = canvas.getContext('2d');
  const BG = D.marketBG(mk);
  const isKey = w => KEYWORDS.some(k => strip(w).includes(strip(k)) && (k.length > 1 || strip(w) === k));

  // ---------- shared pieces ----------
  const market = (cx, cy, z) => { g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-cx, -cy); g.drawImage(BG, -160, -100); g.restore(); };
  const idle = (t, o = 0) => Math.sin((t + o) * 2.6) * 5;
  const walkLegs = (t, sp = 9) => { const a = Math.sin(t * sp) * 26; return [[a, Math.max(0, -a) * .4], [-a, Math.max(0, a) * .4]]; };
  const taxiPass = (t, t0) => { const k = (t - t0) / 4.5; if (k < 0 || k > 1) return; D.taxi(g, lerp(-260, 1340, k), 1075, 1.25); };
  const P = (who, t, o, extra) => ({ blink: blink(t, o), mouth: mouthOf(who, t), bob: idle(t, o), ...extra });

  // ---------- scenes ----------
  const S = {};
  S.hook = (t, lt, s) => {
    market(540, 1000, 1); taxiPass(t, -.8);
    const k = out(clamp(lt / .45)), x = lerp(-180, 430, k), land = spring(clamp((lt - .45) / .8));
    const sq = lt < .45 ? -.4 : (1 - land) * .6 * Math.exp(-(lt - .45) * 4);
    const lift = lt < .45 ? Math.sin(k * Math.PI) * 120 : 0;
    const legs = lt < .45 ? [[-30, 40], [40, 20]] : [[-12, 0], [12, 0]];
    const wiggle = Math.sin(t * 7) * 6;
    D.stick(g, 'hamza', P('hamza', t, 0, { x, y: 1380, s: 1.45, face: 1, lift, squash: sq, legs, eyes: 'wide', browUp: [8, 8],
      arms: [[-150 + wiggle, 205], [150 + wiggle, -205]], armLen: [118, 112], lean: -4,
      hold: (gg, hR, hL) => D.laptop(gg, (hR[0] + hL[0]) / 2, Math.min(hR[1], hL[1]) - 4, .95, 1, { scr: '#3C5A86' }) }));
    // bouncing price card
    const pk = spring(clamp((t - T(['L1/3500', -.1])) / 1)), bounce = Math.abs(Math.sin(t * 5)) * 18;
    if (pk > 0) D.priceCard(g, 790, 700 - bounce, 1.35 * pk, TEXT.price, -.12 + Math.sin(t * 3) * .04);
    for (let i = 0; i < 7; i++) { const a = (t * 2 + rnd(i)) % 1; D.sparkle(g, 430 + Math.cos(i * 1.7) * (230 + 40 * a), 560 + Math.sin(i * 1.7) * 200 - a * 60, 22 * (1 - a) + 6, Math.min(1, k * 2) * (1 - a)); }
  };
  S.runIn = (t, lt) => {
    market(540, 1000, 1); taxiPass(t, -.8);
    D.stick(g, 'hamza', P('hamza', t, 0, { x: 400, y: 1360, s: 1.2, face: 1, eyes: 'n', arms: [[-40, 75], [40, -75]],
      hold: (gg, hR, hL) => D.laptop(gg, (hR[0] + hL[0]) / 2, Math.max(hR[1], hL[1]) + 4, .75, 1) }));
    const k = out(clamp(lt / .6)), x = lerp(1280, 790, k), running = lt < .6;
    D.stick(g, 'anass', P('anass', t, 1.3, { x, y: 1380, s: 1.2, face: -1, lean: running ? 14 : 0, legs: running ? walkLegs(t, 22) : [[-10, 0], [10, 0]],
      arms: [[-30, -20], [running ? -165 : -160, -175 + Math.sin(t * 8) * 8]], eyes: 'n', brows: [18, 18] }));
    if (running || lt < .9) D.motionLines(g, x + 170, 1080, 4, 140, -1, 1 - seg(lt, .6, .9));
  };
  S.question = (t, lt) => {
    market(540, 1000, 1);
    D.stick(g, 'hamza', P('hamza', t, 0, { x: 400, y: 1360, s: 1.2, face: 1, tilt: 8, eyes: 'n', browUp: [10, 0], arms: [[20, 10], [-120, -60]],
      hold: (gg, hR, hL) => D.laptop(gg, hR[0] + 40, hR[1] + 10, .7, 1) }));
    D.stick(g, 'anass', P('anass', t, 1.3, { x: 790, y: 1380, s: 1.2, face: -1, eyes: 'n', arms: [[-20, -10], [20, 10]] }));
    const q = spring(clamp(lt / .7)); D.qmark(g, 470, 560 - 10 * Math.sin(t * 4), 1.1 * q, clamp(lt * 4));
  };
  S.closeAnass = (t, lt) => {
    market(700, 1150, 1.9); g.fillStyle = 'rgba(255,230,190,.25)'; g.fillRect(0, 0, 1080, 1920);
    const wag = Math.sin(t * 11) * 16;
    D.stick(g, 'anass', P('anass', t, 1.3, { x: 540, y: 2050, s: 2.3, face: -1, eyes: 'n', brows: [14, 14], arms: [[-10, 0], [140 + wag * .4, 178 + wag]],
      hold: (gg, h) => { gg.beginPath(); gg.moveTo(h[0], h[1]); gg.lineTo(h[0] + 6, h[1] - 44); gg.lineWidth = 12; gg.strokeStyle = C.ink; gg.lineCap = 'round'; gg.stroke(); } }));
  };
  S.closeSeller = (t, lt) => {
    market(1100, 1100, 1.7); g.fillStyle = 'rgba(80,40,30,.12)'; g.fillRect(0, 0, 1080, 1920);
    const tap = Math.max(0, Math.sin(t * 9)) * 14;
    D.stick(g, 'seller', P('seller', t, .7, { x: 560, y: 1760, s: 2.0, face: -1, eyes: 'half', brows: [-6, 10], mouth: mouthOf('seller', t) || 'smirk',
      arms: [[-60, 70], [60, -70]], legs: [[-8, 0], [8 + tap, -tap]] }));
    // counter in front
    g.fillStyle = C.wood; g.fillRect(-20, 1560, 1120, 40); g.fillStyle = '#7A4E33'; g.fillRect(-20, 1600, 1120, 400);
    D.laptop(g, 250, 1560, 1.1, .9); D.priceCard(g, 800, 1500, .9, TEXT.price, .08);
  };
  S.showLaptop = (t, lt) => {
    market(560, 1000, 1);
    D.stick(g, 'hamza', P('hamza', t, 0, { x: 340, y: 1360, s: 1.2, face: 1, eyes: 'n', arms: [[20, 10], [-20, -10]] }));
    const turn = Math.cos(clamp(lt / 1.2) * Math.PI);   // 1 → −1: shows the underside
    D.stick(g, 'anass', P('anass', t, 1.3, { x: 760, y: 1380, s: 1.2, face: -1, eyes: 'n', arms: [[-120, -80], [-60, -100]],
      hold: (gg, hR, hL) => { gg.save(); gg.translate((hR[0] + hL[0]) / 2, (hR[1] + hL[1]) / 2 - 20); gg.scale(Math.abs(turn) * .9 + .1, 1); D.laptop(gg, 0, 0, .8, 1, { sticker: turn < 0 }); gg.restore(); } }));
  };
  // sticker close-up: the chip name, each part underlined when it is explained
  S.sticker = (t, lt, s) => {
    const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#C9CFDA'); bg.addColorStop(1, '#A5ADBC'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 380, 1080, 6); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 12; i++) D.rr(g, 80 + (i % 6) * 160, 120 + Math.floor(i / 6) * 120, 140, 100, 12), g.fill();
    // trackpad
    D.rr(g, 300, 1250, 480, 300, 26); g.fillStyle = 'rgba(0,0,0,.07)'; g.fill();
    const parts = s.chip === 1 ? TEXT.parts1 : TEXT.parts2;
    const pop = back(clamp(lt / .5));
    g.save(); g.translate(540, 860); g.scale(pop, pop); g.rotate(-.02);
    D.rr(g, -470, -190, 940, 380, 34); const sg = g.createLinearGradient(0, -190, 0, 190); sg.addColorStop(0, '#2E6FD8'); sg.addColorStop(1, '#173E8A'); g.fillStyle = sg; g.fill();
    g.lineWidth = 10; g.strokeStyle = C.ink; g.stroke(); D.rr(g, -440, -160, 880, 320, 22); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke();
    let fs = 118; g.font = `800 ${fs}px ${FONTS.label}`; g.textBaseline = 'middle'; g.textAlign = 'left';
    { const tw0 = parts.reduce((a, [p]) => a + g.measureText(p).width, 0); if (tw0 > 840) { fs = Math.floor(118 * 840 / tw0); g.font = `800 ${fs}px ${FONTS.label}`; } }
    const total = parts.reduce((a, [p]) => a + g.measureText(p).width, 0); let x = -total / 2;
    // when each underline appears: chip 1 across line 7, chip 2 on "12" and "H"
    const marks = s.chip === 1 ? { i7: T(['L7/Core', .45]), '7': T(['L7/Core', .9]), U: T(['L7/Core', 1.35]) } : { '12': T(['L13/12']), H: T(['L13/والحرف']) };
    const hl = s.chip === 1 && t > T('L8') ? { i7: 1 } : null;
    parts.forEach(([p, col, lab]) => { const w = g.measureText(p).width; g.fillStyle = '#fff'; g.fillText(p, x, -10);
      const tm = marks[p]; if (col && tm != null) { const k = out(clamp((t - tm) / .35)); const dim = hl && !hl[p] ? .25 : 1;
        if (k > 0) { g.save(); g.globalAlpha = dim; D.rr(g, x - 4, 56, (w + 8) * k, 16, 8); g.fillStyle = C[col]; g.fill();
          g.font = `800 46px ${FONTS.ar}`; g.textAlign = 'center'; g.fillStyle = C[col]; g.globalAlpha = dim * clamp((t - tm) / .3); g.fillText(lab, x + w / 2, p === '7' || p === '12' ? -118 : 124); g.restore(); g.font = `800 ${fs}px ${FONTS.label}`; g.textAlign = 'left'; } }
      x += w; });
    g.restore();
  };
  S.restaurant = (t, lt) => {
    const sk = g.createLinearGradient(0, 0, 0, 1920); sk.addColorStop(0, '#FFCF86'); sk.addColorStop(1, '#F7A86A'); g.fillStyle = sk; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#E6B07C'; g.fillRect(0, 1350, 1080, 600);
    // building
    g.fillStyle = '#F3E2C7'; g.fillRect(170, 520, 740, 840); g.lineWidth = 8; g.strokeStyle = C.ink; g.strokeRect(170, 520, 740, 840);
    g.fillStyle = C.awning2; g.beginPath(); g.moveTo(140, 760); g.lineTo(940, 760); g.lineTo(910, 860); g.lineTo(170, 860); g.closePath(); g.fill(); g.stroke();
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(170 + i * 92.5, 760, 46, 100); }
    D.rr(g, 440, 1000, 200, 360, 14); g.fillStyle = '#7A4E33'; g.fill(); g.stroke(); D.rr(g, 230, 960, 160, 200, 10); g.fillStyle = '#FFE7A3'; g.fill(); g.stroke(); D.rr(g, 690, 960, 160, 200, 10); g.fill(); g.stroke();
    D.rr(g, 330, 600, 420, 120, 20); g.fillStyle = '#2C3140'; g.fill(); g.stroke(); g.fillStyle = '#FFD23F'; g.font = `800 76px ${FONTS.ar}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(TEXT.restaurant, 540, 664);
    const lit = ['L8/نجمة', 'L8/جوج', 'L8/تلاتة'].map((b, i) => out(clamp((t - T(b)) / .25)));
    lit.forEach((k, i) => D.star(g, 380 + i * 160, 440 - (k > 0 ? 14 * Math.sin(k * Math.PI) : 0), 58 * (1 + .25 * Math.sin(k * Math.PI)), k));
    D.stick(g, 'hamza', P('hamza', t, 0, { x: 300, y: 1370, s: .62, face: 1, eyes: 'n', arms: [[20, 10], [-150, -180]] }));
    D.stick(g, 'anass', P('anass', t, 1.3, { x: 790, y: 1370, s: .62, face: -1, eyes: 'n', arms: [[-20, -10], [160, 170]] }));
  };
  S.restaurantSlow = (t, lt, s) => {
    S.restaurant(t, lt); g.fillStyle = 'rgba(60,40,60,.35)'; g.fillRect(0, 0, 1080, 1920);
    [0, 1, 2].forEach(i => D.star(g, 380 + i * 160, 440, 58, 0));
    const k = clamp(lt / (s.t1 - s.t0)), x = lerp(470, 650, k);
    D.stick(g, 'seller', { x, y: 1372, s: .55, face: 1, eyes: 'half', legs: walkLegs(t, 3), mouth: 0, bob: Math.sin(t * 3) * 3, arms: [[20, 0], [-100, -170]],
      hold: (gg, h) => { gg.beginPath(); gg.ellipse(h[0], h[1] - 8, 50, 12, 0, 0, Math.PI * 2); gg.fillStyle = '#fff'; gg.fill(); gg.lineWidth = 5; gg.strokeStyle = C.ink; gg.stroke(); } });
    
  };
  S.calendar = (t, lt) => {
    g.fillStyle = '#F1D9B5'; g.fillRect(0, 0, 1080, 1920); g.fillStyle = '#E2C397'; for (let i = 0; i < 9; i++) g.fillRect(0, i * 240 + 120, 1080, 6);
    // the "7" pops out of the name
    const p7 = back(clamp(lt / .5));
    g.save(); g.translate(540, 420); g.font = `800 90px ${FONTS.label}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(34,32,42,.35)'; g.textAlign = 'left'; const wa = g.measureText('Core i7-').width, w7 = g.measureText('7').width, wb = g.measureText('500U').width, x0 = -(wa + w7 + wb) / 2;
    g.fillText('Core i7-', x0, 0); g.fillText('500U', x0 + wa + w7, 0); g.textAlign = 'center';
    g.translate(x0 + wa + w7 / 2, -20 - 90 * p7); g.scale(.6 + 1.4 * p7, .6 + 1.4 * p7); g.lineWidth = 12; g.strokeStyle = C.ink; g.lineJoin = 'round'; g.strokeText('7', 0, 0); g.fillStyle = C.blue; g.fillText('7', 0, 0); g.restore();
    // wall calendar
    const flip = clamp((t - T('L10/2026') + .1) / .45), yr = flip > .5 ? TEXT.calTo : TEXT.calFrom;
    g.save(); g.translate(540, 1000); dot2(g, -150, -300); dot2(g, 150, -300);
    D.rr(g, -330, -300, 660, 640, 26); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke();
    D.rr(g, -330, -300, 660, 170, 26); g.fillStyle = C.red; g.fill(); g.stroke();
    const fy = Math.abs(Math.cos(flip * Math.PI)); g.save(); g.scale(1, Math.max(.02, fy)); g.font = `800 200px ${FONTS.label}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = flip > .5 ? C.green : C.ink; g.fillText(yr, 0, 90 / Math.max(.02, fy) * fy + 0); g.restore();
    g.restore();
    if (flip > .5) D.label(g, 540, 1500, '+10', '#fff', C.red, 64, 1, back(clamp((flip - .5) * 3)));
    function dot2(gg, x, y) { gg.beginPath(); gg.arc(x, y - 20, 16, 0, 7); gg.fillStyle = C.ink; gg.fill(); }
  };
  S.closeHamza = (t, lt, s) => {
    market(380, 1100, 1.9); g.fillStyle = s.doubt ? 'rgba(80,40,90,.1)' : 'rgba(255,255,255,.18)'; g.fillRect(0, 0, 1080, 1920);
    if (!s.doubt) { // shock: speed lines, beanie pops, sweat
      g.save(); g.translate(540, 900); for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(380, -6, 600, 12); } g.restore();
      const k = spring(clamp(lt / .9));
      D.stick(g, 'hamza', P('hamza', t, 0, { x: 540, y: 2080, s: 2.4, face: 1, eyes: 'wide', browUp: [16, 16], beanieUp: k * .9, sweat: clamp((lt - .3) / 1.2), squash: -(1 - k) * .3, mouth: mouthOf('hamza', t) || 'o',
        arms: [[-150, -170], [150, 170]] }));
    } else {
      D.stick(g, 'hamza', P('hamza', t, 0, { x: 540, y: 2080, s: 2.4, face: 1, eyes: 'n', brows: [-10, 22], browUp: [16, 0], tilt: -6, mouth: mouthOf('hamza', t) || 'smirk',
        arms: [[60, -70], [-60, 70]] }));
    }
  };
  S.letters = (t, lt) => {
    g.fillStyle = '#2C3140'; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.font = `800 96px ${FONTS.label}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const nm = 'Core i7-7500', wn = g.measureText(nm).width, wu = g.measureText('U').width;
    g.fillStyle = 'rgba(255,255,255,.85)'; g.textAlign = 'left'; g.fillText(nm, 540 - (wn + wu) / 2, 420); g.fillStyle = C.green; g.fillText('U', 540 - (wn + wu) / 2 + wn, 420 + Math.sin(t * 5) * 6);
    D.rr(g, 540 + (wn - wu) / 2 - 6, 480, wu + 12, 14, 7); g.fill(); g.restore();
    const ku = back(clamp((t - T('L12/U')) / .5)), kh = back(clamp((t - T('L12/H')) / .5));
    const card = (x, ch, col, k, icon, lab) => { if (k <= 0) return; g.save(); g.translate(x, 860); g.scale(k, k);
      D.rr(g, -200, -260, 400, 520, 40); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 10; g.strokeStyle = C.ink; g.stroke();
      g.font = `800 260px ${FONTS.label}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(ch, 0, -40); icon(g); g.restore();
      D.label(g, x, 1240, lab, '#fff', col, 40, clamp(k)); };
    card(300, 'U', C.green, ku, gg => { D.rr(gg, -70, 120, 140, 70, 12); gg.lineWidth = 8; gg.strokeStyle = C.ink; gg.stroke(); gg.fillStyle = C.ink; gg.fillRect(70, 140, 14, 30); gg.fillStyle = C.green; gg.fillRect(-60, 130, 100 * clamp(.4 + .6 * Math.sin(t * 2) ** 2), 50); }, 'موفّر للطاقة');
    card(780, 'H', C.pink, kh, gg => { const fl = 1 + .08 * Math.sin(t * 14); gg.save(); gg.translate(0, 190); gg.scale(fl, 1 / fl); gg.beginPath(); gg.moveTo(0, -80); gg.bezierCurveTo(60, -20, 50, 30, 0, 30); gg.bezierCurveTo(-50, 30, -60, -20, 0, -80); gg.fillStyle = '#FF8A3D'; gg.fill(); gg.lineWidth = 7; gg.strokeStyle = C.ink; gg.stroke(); gg.restore(); }, 'الأداء والقوة');
  };
  S.phone = (t, lt, s) => {
    g.fillStyle = '#FFC873'; g.fillRect(0, 0, 1080, 1920);
    D.rr(g, 150, 230, 780, 1340, 80); g.fillStyle = C.ink; g.fill(); D.rr(g, 180, 270, 720, 1260, 56); g.fillStyle = '#F7F8FB'; g.fill();
    D.rr(g, 470, 290, 140, 30, 15); g.fillStyle = C.ink; g.fill();
    // generic search bar typing both names
    const sd = s.t1 - s.t0, full = TEXT.search, n = Math.floor(clamp(lt / (sd * .4)) * full.length);
    D.rr(g, 230, 420, 620, 100, 50); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#C9CED9'; g.stroke();
    g.beginPath(); g.arc(285, 470, 20, 0, 7); g.lineWidth = 6; g.strokeStyle = '#8C95A6'; g.stroke(); g.beginPath(); g.moveTo(300, 485); g.lineTo(316, 501); g.stroke();
    g.font = `700 40px ${FONTS.label}`; g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(full.slice(0, n) + (Math.floor(t * 3) % 2 ? '|' : ''), 330, 472);
    // relative bars (no numbers)
    const k = clamp((lt - sd * .45) / (sd * .45));
    const bar = (y, name, col, len) => { g.font = `800 44px ${FONTS.label}`; g.fillStyle = C.ink; g.fillText(name, 240, y - 50); D.rr(g, 240, y, 600, 70, 35); g.fillStyle = '#E6E9F0'; g.fill(); D.rr(g, 240, y, Math.max(70, 600 * len * ease(k)), 70, 35); g.fillStyle = col; g.fill(); };
    bar(760, TEXT.chip1, '#9AA3B2', .45); bar(980, TEXT.chip2, C.green, .95);
    if (k >= 1) D.label(g, 540, 1240, 'i5', '#fff', C.green, 70, 1, back(clamp((lt - sd * .9) / .3)));
  };
  S.joy = (t, lt, s) => {   // joy (line 16)
    market(540, 1000, 1);
    const j = Math.abs(Math.sin(t * 6)) * 140;
    D.stick(g, 'hamza', P('hamza', t, 0, { x: 400, y: 1360, s: 1.2, face: 1, eyes: 'happy', lift: j, squash: j < 20 ? .3 : -.15, legs: j > 40 ? [[-30, 50], [30, -50]] : [[-10, 0], [10, 0]], arms: [[-145, -175], [145, 175]], armLen: [110, 105], mouth: mouthOf('hamza', t) || 'grin' }));
    D.stick(g, 'anass', P('anass', t, 1.3, { x: 790, y: 1380, s: 1.2, face: -1, eyes: 'n', mouth: mouthOf('anass', t) || 'smirk', arms: [[-20, -10], [60, -60]] }));
    for (let i = 0; i < 60; i++) { const a = rnd(i), fall = ((lt * (.5 + rnd(i + 7))) + a) % 1; g.save(); g.translate(a * 1080, fall * 1500 + 150); g.rotate(t * 4 + i); g.fillStyle = [C.yellow, C.pink, C.blue, C.green, C.red][i % 5]; g.fillRect(-12, -6, 24, 12); g.restore(); }
  };
  S.bullets = (t, lt) => {
    market(540, 1100, 1.5); g.fillStyle = 'rgba(30,25,40,.35)'; g.fillRect(0, 0, 1080, 1920);
    D.stick(g, 'anass', P('anass', t, 1.3, { x: 300, y: 1800, s: 1.8, face: 1, eyes: 'n', arms: [[-15, 0], [115, 135]], look: [4, -4], mouth: mouthOf('anass', t) || 'smirk' }));
    ['L17/الفئة', 'L17/الجيل', 'L17/الحرف'].forEach((b, i) => { const k = back(clamp((t - T(b)) / .4)); if (k <= 0) return;
      g.save(); g.translate(760, 560 + i * 200); g.scale(k, k); D.rr(g, -230, -70, 460, 140, 70); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke();
      g.beginPath(); g.arc(150, 0, 40, 0, 7); g.fillStyle = [C.yellow, C.blue, C.green][i]; g.fill(); g.stroke(); g.fillStyle = C.ink; g.font = `800 48px ${FONTS.label}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), 150, 3);
      g.font = `800 66px ${FONTS.ar}`; g.fillText(TEXT.bullets[i], -40, 2); g.restore(); });
  };
  S.closeSellerAnass = (t, lt, s) => {
    market(900, 1100, 1.6);
    const lean = out(clamp(lt / .8));
    D.stick(g, 'anass', P('anass', t, 1.3, { x: 330, y: 1900, s: 1.9, face: 1, eyes: 'n', brows: [-6, 8], mouth: 0, arms: [[-15, 0], [15, 0]] }));
    D.stick(g, 'seller', P('seller', t, .7, { x: lerp(880, 760, lean), y: 1900, s: 1.9, face: -1, lean: 16 * lean, eyes: lt < 1 ? 'happy' : 'n', mouth: mouthOf('seller', t) || 'grin', brows: [-8, -8],
      arms: [[25, 10], [-25, -10]] }));
  };
  S.closeAnass2 = S.closeAnass;

  const renderAt = t => {
    t = clamp(t, 0, END);
    const s = SC.find(x => t >= x.t0 && t < x.t1) || SC.at(-1), lt = t - s.t0, dur = s.t1 - s.t0;
    g.save(); g.fillStyle = C.paper; g.fillRect(0, 0, 1080, 1920);
    const ci = s.cuts.filter(c => c <= t).length - 1, GR = ['sticker', 'letters', 'calendar', 'phone', 'restaurant', 'restaurantSlow'].includes(s.kind), sh = GR ? [[1, 0, 0], [1.06, 0, 20], [1.03, 0, -10]][ci % 3] : SHOTS[ci % 3];
    const [z0, z1, cx0, cy0] = s.cam, z = lerp(z0, z1, ease(clamp(lt / dur))) * sh[0], cx = cx0 + sh[1], cy = cy0 + sh[2];
    g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy);
    (S[s.id] || S[s.kind])(t, lt, s);
    g.restore();
    // loop: the last frames fade into the first frame
    if (t > END - .35) { g.save(); g.globalAlpha = seg(t, END - .35, END); const s0 = SC[0]; g.save(); const [a0, , cx0, cy0] = s0.cam; g.translate(cx0, cy0); g.scale(a0, a0); g.translate(-cx0, -cy0); S.hook(0, 0, s0); g.restore(); g.restore(); }
    D.grain(g, mk, .06);
    // vignette
    const vg = g.createRadialGradient(540, 960, 500, 540, 960, 1250); vg.addColorStop(0, 'rgba(60,30,20,0)'); vg.addColorStop(1, 'rgba(60,30,20,.28)'); g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
    // captions: chunks of up to maxWords words, each word pops as it is spoken
    const n = lineAt(t), L = lineWords(n);
    if (L.length && t < L.at(-1).te + .5) {
      const chunks = []; for (let i = 0; i < L.length; i += CAPTION.maxWords) chunks.push(L.slice(i, i + CAPTION.maxWords));
      const ch = chunks.findLast(c => c[0].t <= t + .05) || chunks[0];
      D.caption(g, ch.map(w => ({ w: w.w.replace(/[،.]$/, ''), on: (t - w.t + .08) / .18 })), CAPTION.y, CAPTION.size, isKey);
    }
  };
  return { duration: END, events, scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })), renderAt, sceneTime: (id, d) => byId[id].t0 + d };
}
