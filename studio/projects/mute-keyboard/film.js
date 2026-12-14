// Mute-keyboard reel — renderAt(t) depends only on t. Texts, colours and scenes live in config.js; word times in timing.json; mouth from env.json.
// Everything is drawn here in Canvas 2D (B6 meme-story look). Generic video-call UI, no real logos.
import { LINES, SCENES, TEXT, CAPTION, KEYWORDS, COLORS as C, FONTS, LOOP, VOICE } from './config.js';
import * as D from './draw.js';
const { clamp, lerp, seg, ease, out, back, spring, rnd, rr, dot, line, ink } = D;
const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»]/g, '');
const TAU = Math.PI * 2;

function fakeTiming(dur = 64 * 1.2) {
  const ws = []; const tot = LINES.reduce((a, l) => a + l.text.length + 14, 0); let t = .2;
  LINES.forEach((L, i) => { const d = (L.text.length + 14) / tot * (dur - 1); const parts = L.text.split(/\s+/); const per = (d - .4) / parts.length;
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
    if (!q) return ws[0]; const w = ws.find(x => strip(x.w).toLowerCase().includes(strip(q).toLowerCase())); if (!w) throw new Error('no word ' + ref); return w; };
  const T = b => typeof b === 'number' ? b : Array.isArray(b) ? T(b[0]) + b[1] : find(b).t;
  const TE = b => find(b).te;
  const SC = SCENES.map((s, i) => ({ ...s, t0: i === 0 ? 0 : T(s.at) - .06 }));
  SC.forEach((s, i) => s.t1 = i < SC.length - 1 ? SC[i + 1].t0 : END);
  const byId = Object.fromEntries(SC.map(s => [s.id, s]));
  // punch-in cuts so a new framing comes at least every ~1.8 s, snapped to word starts
  SC.forEach(s => { s.cuts = [s.t0]; const d = s.t1 - s.t0, k = Math.ceil(d / 1.8);
    for (let i = 1; i < k; i++) { const want = s.t0 + d * i / k; const w = words.filter(x => x.t > s.t0 + .6 && x.t < s.t1 - .5).sort((a, b) => Math.abs(a.t - want) - Math.abs(b.t - want))[0];
      if (w && w.t - s.cuts.at(-1) > 1.0) s.cuts.push(w.t - .03); } });
  const talking = t => words.some(w => t >= w.t - .03 && t <= w.te + .05);
  const mouth = t => { if (!talking(t)) return 0;
    if (env) { const i = Math.floor(t * SP * env.fps); const v = Math.max(env.rms[i] ?? 0, env.rms[i + 1] ?? 0); return v < env.q[0] ? 0 : v < env.q[1] ? 1 : v < env.q[2] ? 2 : 3; }
    return [1, 2, 3, 2, 1, 2][Math.floor(t * 13) % 6]; };
  const blink = (t, o = 0) => ((t + o) % 3.1) < .11 ? 1 : 0;
  const bob = (t, o = 0, a = 5) => Math.sin((t + o) * 2.6) * a;
  const K = (t, b, d = .3) => { try { return seg(t, T(b), T(b) + d); } catch { return 0; } };   // 0→1 ramp starting at a spoken word
  const at = b => { try { return T(b); } catch { return 1e9; } };

  // ---------- sound events ----------
  const events = [];
  SC.forEach((s, i) => { if (i) events.push({ t: s.t0, type: 'whoosh' }); s.cuts.slice(1).forEach(c => events.push({ t: c, type: 'tick' })); });
  const ev = (b, v) => { const t = at(b); if (t < 1e8) events.push({ t, type: v }); };
  // keyboard clicks, pops on text, ding on the note, record scratch on "مستحيل"
  ev('L1/password', 'pop'); ev('L1/mute', 'beep'); ev(['L1/mute', .45], 'beep'); ev('L1/صاحبي', 'pop');
  for (let i = 0; i < 7; i++) ev(['L1/صوت', i * .11], 'key');
  ev('L2/boss', 'pop'); ev('L2/ناعس', 'snore'); ev('L2/Simo', 'sparkle'); ev(['L2/فايق', .1], 'boing');
  ev('L3/طفات', 'lock'); for (let i = 0; i < 12; i++) ev(['L3/كتبت', i * .085], 'key');
  ev('L4/الصباح', 'pop'); ev('L4/جا', 'step'); ev(['L4/جا', .25], 'step'); ev('L4/الورقة', 'slide'); ev('L4/Anass2024', 'ding'); ev(['L4/الـpassword', .1], 'boing');
  ev('L5/كيفاش', 'pop'); ev('L5/laptop', 'pop'); ev('L5/AI', 'robot'); ev('L5/خطير', 'hit');
  ev('L6/حرف', 'pop'); ev('L6/click', 'key'); ev(['L6/click', .12], 'pop'); ev('L6/mic', 'pop'); ev('L6/موجة', 'sparkle');
  ev('L7/كيقطع', 'chop'); ev(['L7/كيقطع', .22], 'chop'); ev(['L7/كيقطع', .44], 'chop'); ev('L7/كيحولها', 'sparkle'); ev('L7/spectrogram', 'ding');
  ev('L8/E', 'key'); ev('L8/R', 'key'); ev(['L8/R', .3], 'pop');
  ev('L9/كل', 'key'); ev('L9/كيهز', 'rattle'); ev('L9/بصمة', 'sparkle');
  ev('L10/قلت', 'pop'); ev('L10/مستحيل', 'scratch'); ev(['L10/مستحيل', .05], 'hit');
  ev('L11/عقلت', 'pop'); ev('L11/الجمعة', 'flash'); ev('L11/سلفتو', 'whoosh'); ev('L11/weather', 'pop');
  for (let i = 0; i < 8; i++) ev(['L12/صوت', i * .18], 'key'); ev('L12/بالتليفون', 'beep');
  ev('L13/mute', 'click'); ev(['L13/mute', .3], 'sad'); ev('L13/ونتا', 'pop');
  for (let i = 0; i < 8; i++) ev(['L14/keyboard', i * .07], 'key'); ev('L14/ونصيفط', 'whoosh');
  ev('L15/بروجي', 'sparkle'); ev('L16/follow', 'click'); ev(['L16/follow', .15], 'pop'); ev('L16/Tech', 'pop'); ev('L16/Business', 'pop');
  events.push({ t: 0, type: 'cue', v: 'start' }, { t: END, type: 'cue', v: 'end' });
  events.sort((a, b) => a.t - b.t);

  const g = canvas.getContext('2d');
  const isKey = w => KEYWORDS.some(k => strip(w) === strip(k) || (strip(k).length > 2 && strip(w).includes(strip(k))));
  

  // ======================================================= shared pieces
  function callBG(gg) { const bg = gg.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#20212A'); bg.addColorStop(1, '#14151B'); gg.fillStyle = bg; gg.fillRect(0, 0, 1080, 1920); }
  // a video tile with a person bust inside (clipped), a name chip and a mic state
  function tile(gg, x, y, w, h, who, P, opt = {}) {
    gg.save(); rr(gg, x, y, w, h, 18); gg.fillStyle = opt.bg ?? C.tile; gg.fill(); gg.clip();
    const wall = gg.createLinearGradient(0, y, 0, y + h); wall.addColorStop(0, opt.wall ?? '#3A3F52'); wall.addColorStop(1, opt.wall2 ?? '#2A2D3A'); gg.fillStyle = wall; gg.fillRect(x, y, w, h);
    if (opt.back) opt.back(gg, x, y, w, h);
    if (who) { const s = (P.s ?? 1) * h / 400, shY = y + h * (P.shY ?? .9); D.person(gg, who, { noShadow: true, noLegs: true, ...P, s, x: x + w * (P.fx ?? .5), y: shY + 372 * s }); }
    if (opt.front) opt.front(gg, x, y, w, h);
    gg.restore();
    if (opt.glow) { gg.save(); gg.shadowColor = opt.glowCol ?? '#46F08B'; gg.shadowBlur = 40 * opt.glow; rr(gg, x, y, w, h, 18); gg.lineWidth = 7; gg.strokeStyle = opt.glowCol ?? '#46F08B'; gg.globalAlpha = clamp(opt.glow); gg.stroke(); gg.restore(); }
    rr(gg, x, y, w, h, 18); gg.lineWidth = 4; gg.strokeStyle = 'rgba(0,0,0,.6)'; gg.stroke();
    if (opt.name) { gg.save(); gg.font = `700 ${opt.nameSize ?? 26}px ${FONTS.ui}`; const nw = gg.measureText(opt.name).width; const ch = (opt.nameSize ?? 26) * 1.5;
      rr(gg, x + 12, y + h - ch - 12, nw + ch + 22, ch, 10); gg.fillStyle = 'rgba(0,0,0,.6)'; gg.fill();
      const ms = opt.mic ?? 'on'; D.micIcon(gg, x + 12 + ch * .55, y + h - 12 - ch / 2, ch / 110, ms === 'off' ? '#FF5A5A' : ms === 'grey' ? '#8A8D99' : '#FFFFFF', ms === 'off' || ms === 'grey');
      gg.fillStyle = '#fff'; gg.textAlign = 'left'; gg.textBaseline = 'middle'; gg.fillText(opt.name, x + 12 + ch, y + h - 12 - ch / 2 + 1); gg.restore(); }
  }
  const simoLap = mic => (gg, x, y, w, h) => D.laptopBack(gg, x + w * .74, y + h + 6, h / 560, { mic });
  // the meeting toolbar: mic, camera, share, people, leave
  function toolbar(gg, x, y, w, h, opt = {}) {
    gg.save(); rr(gg, x, y, w, h, 22); gg.fillStyle = '#0F1015'; gg.fill(); gg.lineWidth = 2; gg.strokeStyle = 'rgba(255,255,255,.08)'; gg.stroke();
    const n = 5, bw = w / n; const s = h / 120;
    for (let i = 0; i < n; i++) { const cx = x + bw * (i + .5), cy = y + h * .42;
      if (i === 0) { const st = opt.mic ?? 'on', blinkOn = opt.blink ? (Math.floor(opt.t * 3.4) % 2 === 0) : true;
        const col = st === 'off' ? '#FF4040' : blinkOn ? '#FF4040' : '#7A1E1E';
        gg.save(); if (st === 'on' && blinkOn) { gg.shadowColor = '#FF4040'; gg.shadowBlur = 36 * s; } dot(gg, cx, cy, 38 * s, st === 'off' ? '#3A3C48' : col); gg.restore();
        D.micIcon(gg, cx, cy, .62 * s, st === 'off' ? '#FF5A5A' : '#FFFFFF', st === 'off');
        gg.font = `700 ${Math.round(20 * s)}px ${FONTS.ui}`; gg.fillStyle = st === 'off' ? '#FF7A7A' : '#FFFFFF'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(st === 'off' ? 'Unmute' : 'Mute', cx, y + h * .86); continue; }
      if (i === 4) { rr(gg, cx - 52 * s, cy - 26 * s, 104 * s, 52 * s, 16 * s); gg.fillStyle = '#E5383B'; gg.fill(); gg.font = `800 ${Math.round(22 * s)}px ${FONTS.ui}`; gg.fillStyle = '#fff'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('Leave', cx, cy + 1); continue; }
      dot(gg, cx, cy, 38 * s, '#2B2D38');
      if (i === 1) D.camIcon(gg, cx, cy, .62 * s);
      if (i === 2) { gg.save(); gg.translate(cx, cy); gg.scale(s, s); rr(gg, -22, -16, 44, 32, 5); gg.lineWidth = 5; gg.strokeStyle = '#fff'; gg.stroke(); line(gg, [[0, 8], [0, -8]], 5, '#46C37B'); line(gg, [[-7, -1], [0, -8], [7, -1]], 5, '#46C37B'); gg.restore(); }
      if (i === 3) { gg.save(); gg.translate(cx, cy); gg.scale(s, s); dot(gg, -8, -8, 9, '#fff'); dot(gg, 10, -6, 7, '#BFC3D0'); gg.beginPath(); gg.ellipse(-8, 14, 16, 10, 0, Math.PI, TAU); gg.fillStyle = '#fff'; gg.fill(); gg.restore(); }
      gg.font = `600 ${Math.round(18 * s)}px ${FONTS.ui}`; gg.fillStyle = '#C9CBD6'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(['', 'Video', 'Share', 'People', ''][i], cx, y + h * .86);
    }
    gg.restore();
  }
  function topbar(gg, x, y, w, title, t) {
    gg.save(); gg.font = `700 28px ${FONTS.ui}`; gg.fillStyle = '#E8E9F0'; gg.textAlign = 'left'; gg.textBaseline = 'middle'; gg.fillText(title, x, y);
    const mm = 12 + Math.floor(t / 60), ss = Math.floor(t) % 60; gg.textAlign = 'right'; gg.fillStyle = '#9EA2B3'; gg.fillText(`${mm}:${String(ss).padStart(2, '0')}`, x + w, y);
    dot(gg, x + w - 100, y, 8, '#FF4040'); gg.restore();
  }
  // bar chart the boss shares
  function chart(gg, x, y, w, h, k) {
    rr(gg, x, y, w, h, 14); gg.fillStyle = '#FFFFFF'; gg.fill(); ink(gg, 4);
    gg.font = `800 ${Math.round(h * .11)}px ${FONTS.ui}`; gg.fillStyle = C.ink; gg.textAlign = 'left'; gg.textBaseline = 'middle'; gg.fillText(TEXT.budget, x + w * .08, y + h * .14);
    const vals = [.45, .7, .38, .9, .62], cols = ['#4DA3FF', '#46C37B', '#FFB020', '#8B4DFF', '#FF6B8A'];
    vals.forEach((v, i) => { const bw = w * .12, bx = x + w * .1 + i * w * .165, bh = h * .62 * v * clamp(k * 1.6 - i * .15); rr(gg, bx, y + h * .9 - bh, bw, Math.max(1, bh), 5); gg.fillStyle = cols[i]; gg.fill(); ink(gg, 3); });
    line(gg, [[x + w * .07, y + h * .9], [x + w * .93, y + h * .9]], 3);
  }
  // laptop seen from the front with its screen toward camera (screen content drawn by fn in screen pixels)
  function laptopFront(gg, x, y, w, fn, opt = {}) {
    const h = w * .64, sx = x - w / 2, sy = y - h;
    gg.save(); D.shadowBlob(gg, x, y + 30, w * .6, .2);
    rr(gg, sx, sy, w, h, w * .03); gg.fillStyle = '#2A2C33'; gg.fill(); ink(gg, 6);
    const p = w * .035; gg.save(); rr(gg, sx + p, sy + p, w - 2 * p, h - 2 * p, 6); gg.clip(); gg.fillStyle = opt.scr ?? '#1C1D24'; gg.fillRect(sx, sy, w, h);
    if (fn) { gg.save(); gg.translate(sx + p, sy + p); fn(gg, w - 2 * p, h - 2 * p); gg.restore(); }
    gg.fillStyle = 'rgba(255,255,255,.06)'; gg.beginPath(); gg.moveTo(sx, sy); gg.lineTo(sx + w * .35, sy); gg.lineTo(sx, sy + h * .6); gg.closePath(); gg.fill(); gg.restore();
    gg.beginPath(); gg.moveTo(sx - w * .06, y + w * .07); gg.lineTo(sx + w * 1.06, y + w * .07); gg.lineTo(sx + w, y); gg.lineTo(sx, y); gg.closePath(); gg.fillStyle = '#A9B0BE'; gg.fill(); ink(gg, 6);
    rr(gg, x - w * .1, y + w * .025, w * .2, w * .025, 4); gg.fillStyle = '#8D95A5'; gg.fill();
    gg.restore(); return { sx: sx + p, sy: sy + p, sw: w - 2 * p, sh: h - 2 * p };
  }
  function robotFace(gg, w, h, k, t) {   // scary AI head on screen
    const bg = gg.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .7); bg.addColorStop(0, '#3A0A12'); bg.addColorStop(1, '#0A0508'); gg.fillStyle = bg; gg.fillRect(0, 0, w, h);
    gg.save(); gg.translate(w / 2, h * .55); const s = h / 300 * (0.6 + .4 * back(k)); gg.scale(s, s); gg.translate(Math.sin(t * 40) * 2 * k, 0);
    line(gg, [[0, -120], [0, -150]], 8, '#9AA3B2'); dot(gg, 0, -156, 12, '#FF3030');
    rr(gg, -120, -120, 240, 200, 40); gg.fillStyle = '#7C8596'; gg.fill(); ink(gg, 7, '#000');
    rr(gg, -100, -100, 200, 110, 26); gg.fillStyle = '#1A1C22'; gg.fill();
    for (const ex of [-48, 48]) { gg.save(); gg.shadowColor = '#FF2020'; gg.shadowBlur = 40; gg.beginPath(); gg.moveTo(ex - 32, -62 + (ex < 0 ? -8 : 0)); gg.lineTo(ex + 32, -62 + (ex > 0 ? -8 : 0)); gg.lineTo(ex + 22, -30); gg.lineTo(ex - 22, -30); gg.closePath(); gg.fillStyle = '#FF2A2A'; gg.fill(); gg.restore(); }
    rr(gg, -70, 24, 140, 40, 10); gg.fillStyle = '#1A1C22'; gg.fill(); for (let i = 0; i < 7; i++) line(gg, [[-60 + i * 20, 28], [-60 + i * 20, 60]], 5, '#C9CED9');
    rr(gg, -150, -60, 30, 70, 10); gg.fillStyle = '#5B6270'; gg.fill(); ink(gg, 5, '#000'); rr(gg, 120, -60, 30, 70, 10); gg.fill(); ink(gg, 5, '#000');
    gg.restore();
    gg.font = `900 ${Math.round(h * .12)}px ${FONTS.ui}`; gg.fillStyle = '#FF3B3B'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.globalAlpha = clamp(k * 2); gg.fillText('AI', w * .88, h * .14); gg.globalAlpha = 1;
  }
  function weatherApp(gg, w, h) {
    const bg = gg.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#5FA8FF'); bg.addColorStop(1, '#BFE0FF'); gg.fillStyle = bg; gg.fillRect(0, 0, w, h);
    gg.font = `700 ${Math.round(h * .07)}px ${FONTS.ui}`; gg.fillStyle = '#fff'; gg.textAlign = 'left'; gg.textBaseline = 'middle'; gg.fillText(TEXT.weather, w * .06, h * .1);
    dot(gg, w * .3, h * .45, h * .14, '#FFD23F'); gg.beginPath(); gg.arc(w * .3, h * .45, h * .14, 0, TAU); ink(gg, 4);
    gg.beginPath(); gg.ellipse(w * .38, h * .55, h * .16, h * .08, 0, 0, TAU); gg.ellipse(w * .3, h * .57, h * .1, h * .07, 0, 0, TAU); gg.fillStyle = '#fff'; gg.fill();
    gg.font = `800 ${Math.round(h * .22)}px ${FONTS.ui}`; gg.fillStyle = '#fff'; gg.textAlign = 'left'; gg.fillText('24°', w * .56, h * .48);
    for (let i = 0; i < 5; i++) { rr(gg, w * .06 + i * w * .18, h * .76, w * .16, h * .18, 10); gg.fillStyle = 'rgba(255,255,255,.35)'; gg.fill(); gg.font = `700 ${Math.round(h * .06)}px ${FONTS.ui}`; gg.fillStyle = '#fff'; gg.textAlign = 'center'; gg.fillText(`${20 + i}°`, w * .14 + i * w * .18, h * .85); }
  }
  function lockScreen(gg, w, h, n, k) {   // session locked + password field filling with dots
    const bg = gg.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#24305E'); bg.addColorStop(1, '#5B3E8F'); gg.fillStyle = bg; gg.fillRect(0, 0, w, h);
    dot(gg, w / 2, h * .3, h * .1, '#E9E6F2'); gg.save(); gg.translate(w / 2, h * .3); gg.scale(h / 600, h / 600); dot(gg, 0, -12, 22, '#9EA2B3'); gg.beginPath(); gg.ellipse(0, 34, 36, 22, 0, Math.PI, TAU); gg.fillStyle = '#9EA2B3'; gg.fill(); gg.restore();
    gg.font = `700 ${Math.round(h * .065)}px ${FONTS.ui}`; gg.fillStyle = '#fff'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(TEXT.locked, w / 2, h * .5);
    rr(gg, w * .2, h * .6, w * .6, h * .12, 10); gg.fillStyle = 'rgba(255,255,255,.92)'; gg.fill();
    if (n > 0) { for (let i = 0; i < n; i++) dot(gg, w * .25 + i * w * .045, h * .66, h * .018, '#1B1720'); }
    else { gg.font = `500 ${Math.round(h * .045)}px ${FONTS.ui}`; gg.fillStyle = '#8A8D99'; gg.textAlign = 'left'; gg.fillText(TEXT.pwd, w * .24, h * .66); }
    if (Math.floor(k * 6) % 2 === 0) line(gg, [[w * .25 + n * w * .045 + 6, h * .625], [w * .25 + n * w * .045 + 6, h * .695]], 3, '#4D7CFE');
  }
  // forearms + hands seen from behind the laptop (over the keyboard)
  function hands(gg, pts, t, frozen = 1, type = 0) {
    pts.forEach(([hx, hy, ax, ay], i) => {
      const tr = frozen ? Math.sin(t * 38 + i) * 1.6 : 0, typing = type ? Math.max(0, Math.sin(t * 26 + i * 2.1)) * 16 : 0;
      const X = hx + tr, Y = hy - typing;
      line(gg, [[ax, ay], [X, Y + 40]], 64, C.ink); line(gg, [[ax, ay], [X, Y + 40]], 52, C.anassSuit);
      line(gg, [[lerp(ax, X, .86), lerp(ay, Y + 40, .86)], [X, Y + 40]], 50, C.ink); line(gg, [[lerp(ax, X, .88), lerp(ay, Y + 40, .88)], [X, Y + 38]], 40, '#FFFFFF');
      if (i === 0) { dot(gg, lerp(ax, X, .8), lerp(ay, Y + 40, .8), 22, '#9097A3'); gg.lineWidth = 4; gg.strokeStyle = C.ink; gg.stroke(); }
      for (let f = 0; f < 4; f++) { const fx = X - 30 + f * 20, len = 46 - Math.abs(f - 1.5) * 8 - (type && (f + Math.floor(t * 9) + i) % 3 === 0 ? 14 : 0);
        line(gg, [[fx, Y + 4], [fx + (f - 1.5) * 3, Y - len]], 20, C.ink); line(gg, [[fx, Y + 4], [fx + (f - 1.5) * 3, Y - len]], 12, C.anassSkin); }
      gg.beginPath(); gg.ellipse(X, Y + 14, 44, 32, 0, 0, TAU); gg.fillStyle = C.anassSkin; gg.fill(); ink(gg, 5);
      line(gg, [[X + (i ? -40 : 40), Y + 18], [X + (i ? -58 : 58), Y - 4]], 20, C.ink); line(gg, [[X + (i ? -40 : 40), Y + 18], [X + (i ? -56 : 56), Y - 3]], 12, C.anassSkin);
    });
  }
  function whiteboard(gg) { const bg = gg.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#EDE3D2'); bg.addColorStop(1, '#D9C9AE'); gg.fillStyle = bg; gg.fillRect(0, 0, 1080, 1920);
    rr(gg, 50, 250, 980, 880, 16); gg.fillStyle = '#B9BEC8'; gg.fill(); ink(gg, 6); rr(gg, 70, 270, 940, 840, 8); gg.fillStyle = '#FBFCFE'; gg.fill(); ink(gg, 4);
    rr(gg, 300, 1130, 480, 26, 8); gg.fillStyle = '#9AA0AC'; gg.fill(); ink(gg, 4);
    gg.fillStyle = 'rgba(120,140,170,.06)'; gg.fillRect(70, 270, 940, 60); }
  // a hand-drawn marker stroke revealed by k (0..1) along a polyline
  function marker(gg, pts, k, w = 10, col = '#1F3A8A') { if (k <= 0) return; let L = 0; const seglen = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(d); L += d; }
    let left = L * clamp(k); gg.beginPath(); gg.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length && left > 0; i++) { const d = seglen[i - 1], r = Math.min(1, left / d); gg.lineTo(lerp(pts[i - 1][0], pts[i][0], r), lerp(pts[i - 1][1], pts[i][1], r)); left -= d; }
    gg.lineWidth = w; gg.strokeStyle = col; gg.lineCap = 'round'; gg.lineJoin = 'round'; gg.stroke(); }
  const wavePts = (x0, x1, y, amp, n = 220, seed = 0) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), x = lerp(x0, x1, u); const env = Math.exp(-Math.pow(((u * 5) % 1 - .25) * 6, 2)) * .9 + .1; return [x, y + Math.sin(i * 1.9 + seed) * amp * env * (.6 + .4 * Math.sin(i * .37))]; });
  function spectro(gg, x, y, w, h, cols, k, seed = 0) {   // heatmap columns (time) × rows (frequency)
    const rows = 14, cw = w / cols, rh = h / rows;
    for (let c = 0; c < cols; c++) { if (c / cols > k) break; const hitc = (c % 7) < 2;
      for (let r = 0; r < rows; r++) { const e = clamp((hitc ? .95 : .25) * (1 - r / rows * (hitc ? .5 : .9)) + rnd(c * 31 + r * 7 + seed) * .3);
        gg.fillStyle = heat(e); gg.fillRect(x + c * cw, y + h - (r + 1) * rh, cw + .5, rh + .5); } }
  }
  const heat = e => { const s = [[30, 10, 60], [90, 20, 140], [200, 40, 120], [255, 120, 40], [255, 230, 90]]; const p = clamp(e) * (s.length - 1), i = Math.min(s.length - 2, Math.floor(p)), f = p - i; const c = s[i].map((v, j) => Math.round(lerp(v, s[i + 1][j], f))); return `rgb(${c})`; };
  function fingerprint(gg, x, y, r, seed, col, k) {   // stripe pattern shaped like a fingerprint (different per key)
    gg.save(); gg.translate(x, y); gg.beginPath(); gg.ellipse(0, 0, r * .8, r, 0, 0, TAU); gg.fillStyle = '#FFFFFF'; gg.fill(); ink(gg, 5); gg.clip();
    for (let i = 0; i < 11; i++) { if (i / 11 > k) break; const rr2 = r * (.1 + i * .085), wob = seed * 1.7;
      gg.beginPath(); for (let a = 0; a <= 1; a += .02) { const an = Math.PI * (1.05 + a * (seed ? 1.6 : 1.9)) + Math.sin(a * 9 + wob + i) * .05; const px = Math.cos(an) * rr2 * (seed ? 1.1 : .8), py = Math.sin(an) * rr2 * (seed ? .8 : 1.15) + (seed ? 10 : -6); if (a === 0) gg.moveTo(px, py); else gg.lineTo(px, py); }
      gg.lineWidth = 7; gg.strokeStyle = heat(.4 + (i % 4) * .17 + (seed ? .1 : 0)); gg.lineCap = 'round'; gg.stroke(); }
    gg.restore(); gg.save(); gg.translate(x, y); gg.beginPath(); gg.ellipse(0, 0, r * .8, r, 0, 0, TAU); ink(gg, 6, col); gg.restore();
  }
  function cursor(gg, x, y, s = 1, press = 0) { gg.save(); gg.translate(x, y); gg.scale(s * (1 - press * .12), s * (1 - press * .12)); gg.beginPath(); gg.moveTo(0, 0); gg.lineTo(0, 64); gg.lineTo(16, 50); gg.lineTo(28, 76); gg.lineTo(40, 70); gg.lineTo(28, 46); gg.lineTo(48, 46); gg.closePath(); gg.fillStyle = '#fff'; gg.fill(); ink(gg, 5); gg.restore(); }
  function chip(gg, x, y, text, k, col = '#fff', bg = C.violet, size = 46) { if (k <= 0) return; D.label(gg, x, y, text, col, bg, size, clamp(k * 3), .6 + .4 * back(k)); }

  // ======================================================= scenes: one static office stage (big monitor above, stickmen standing in front), simple pop-ins
  const STAGE = mk(1080, 1920); { const sg = STAGE.getContext('2d');
    const wg = sg.createLinearGradient(0, 0, 0, 1330); wg.addColorStop(0, '#F6E9D6'); wg.addColorStop(1, '#EEDCC2'); sg.fillStyle = wg; sg.fillRect(0, 0, 1080, 1330);
    sg.fillStyle = 'rgba(160,110,70,.05)'; for (let x = 0; x < 1080; x += 90) sg.fillRect(x, 0, 40, 1330);
    // small window top-left, shelf + books + plant top-right
    const sky = sg.createLinearGradient(0, 230, 0, 420); sky.addColorStop(0, '#9FD3FF'); sky.addColorStop(1, '#FFE3B3'); sg.fillStyle = sky; rr(sg, 90, 230, 220, 190, 8); sg.fill();
    rr(sg, 90, 230, 220, 190, 8); sg.lineWidth = 14; sg.strokeStyle = '#fff'; sg.stroke(); ink(sg, 5); line(sg, [[200, 230], [200, 420]], 10, '#fff'); line(sg, [[90, 320], [310, 320]], 10, '#fff');
    rr(sg, 700, 380, 300, 18, 5); sg.fillStyle = '#9A6A44'; sg.fill(); ink(sg, 4);
    for (let i = 0; i < 5; i++) { const bh = 70 + rnd(i) * 40; rr(sg, 720 + i * 36, 380 - bh, 28, bh, 3); sg.fillStyle = ['#E4572E', '#29335C', '#F3A712', '#669BBC', '#8B4DFF'][i]; sg.fill(); ink(sg, 3.5); }
    for (let i = 0; i < 5; i++) { sg.save(); sg.translate(940, 320); sg.rotate(-1 + i * .5); sg.beginPath(); sg.ellipse(0, -36, 14, 38, 0, 0, TAU); sg.fillStyle = i % 2 ? '#3FA36B' : '#2F8A57'; sg.fill(); ink(sg, 3); sg.restore(); }
    rr(sg, 910, 320, 60, 60, 10); sg.fillStyle = '#E07A5F'; sg.fill(); ink(sg, 4);
    // wooden floor
    const fg = sg.createLinearGradient(0, 1330, 0, 1920); fg.addColorStop(0, '#E2BC92'); fg.addColorStop(1, '#C89A6C'); sg.fillStyle = fg; sg.fillRect(0, 1330, 1080, 590);
    line(sg, [[0, 1330], [1080, 1330]], 6, 'rgba(90,60,40,.55)'); sg.strokeStyle = 'rgba(120,80,50,.18)'; sg.lineWidth = 3; for (let i = 1; i < 6; i++) { const y = 1330 + Math.pow(i / 6, 1.5) * 590; sg.beginPath(); sg.moveTo(0, y); sg.lineTo(1080, y); sg.stroke(); }
  }
  const stage = () => g.drawImage(STAGE, 0, 0);
  // big monitor on a desk (screen 960×560 at x 60, y 470); fn draws the screen in its own pixels
  const SCR = { x: 60, y: 470, w: 960, h: 560 };
  function monitor(fn, opt = {}) {
    const { x, y, w, h } = SCR;
    if (!opt.noDesk) { rr(g, 30, 1250, 1020, 34, 8); g.fillStyle = C.desk; g.fill(); ink(g, 5); g.fillStyle = C.deskDark; g.fillRect(60, 1284, 26, 300); g.fillRect(994, 1284, 26, 300); g.beginPath(); g.rect(60, 1284, 26, 300); g.rect(994, 1284, 26, 300); ink(g, 4); }
    rr(g, 500, 1060, 80, 150, 6); g.fillStyle = '#3A3D48'; g.fill(); ink(g, 5); rr(g, 400, 1206, 280, 44, 14); g.fillStyle = '#3A3D48'; g.fill(); ink(g, 5);
    rr(g, x - 18, y - 18, w + 36, h + 36, 22); g.fillStyle = '#16171D'; g.fill(); ink(g, 6);
    g.save(); rr(g, x, y, w, h, 8); g.clip(); g.translate(x, y); fn(g, w, h); g.restore();
  }
  const anassNar = (t, P = {}) => D.person(g, 'anass', { x: 900, y: 1730, s: .95, face: -1, mouth: mouth(t), blink: blink(t), bob: bob(t, 0, 3), ...P });
  function callGrid(gg, w, h, t, o = {}) {   // the meeting UI inside a screen
    gg.fillStyle = C.call; gg.fillRect(0, 0, w, h);
    topbar(gg, 24, 30, w - 48, TEXT.meeting, t + 30);
    const tw = (w - 60) / 2, th = (h - 190) / 2;
    const T = o.tiles; T.forEach((tl, i) => tile(gg, 20 + (i % 2) * (tw + 20), 60 + Math.floor(i / 2) * (th + 14), tw, th, tl.who, tl.P, tl.o));
    toolbar(gg, w * .2, h - 104, w * .6, 92, { mic: o.mic ?? 'on', blink: o.blink, t });
  }
  const simoLap2 = mic => (gg, x, y, w, h) => D.laptopBack(gg, x + w * .75, y + h + 4, h / 520, { mic });
  const pop = (t, b, d = .35) => back(K(t, b, d));

  const SCN = {};
  SCN.hook = (t, s) => {
    stage();
    const kPwd = K(t, 'L1/password', .35), kMute = K(t, 'L1/mute', .35);
    monitor((gg, w, h) => {
      callGrid(gg, w, h, t, { mic: 'on', blink: true, tiles: [
        { who: 'boss', P: { mouth: Math.floor(t * 8) % 3 ? 0 : 2, blink: blink(t) }, o: { name: TEXT.names.boss } },
        { who: 'c1', P: { eyes: 'half', face: -1, blink: blink(t, 1) }, o: { name: TEXT.names.c1, mic: 'grey', wall: '#40525A' } },
        { who: 'simo', P: { fx: .34, eyes: 'half', mouth: 'smirk' }, o: { name: TEXT.names.simo, wall: '#4A3F55', front: simoLap2('#46F08B') } },
        { who: 'anass', P: { face: -1, blink: blink(t, 2) }, o: { name: TEXT.names.anass, wall: '#3D4A3F' } }] });
      if (kPwd > 0) { gg.save(); const k = back(kPwd); gg.translate(w / 2, h * .42); gg.scale(k, k); rr(gg, -250, -70, 500, 140, 16); gg.fillStyle = '#fff'; gg.fill(); ink(gg, 5);
        gg.font = `700 30px ${FONTS.ui}`; gg.fillStyle = C.ink; gg.textAlign = 'left'; gg.textBaseline = 'middle'; gg.fillText(TEXT.pwd, -220, -36);
        rr(gg, -224, -6, 448, 56, 10); gg.fillStyle = '#F1F2F6'; gg.fill(); ink(gg, 3); const n = Math.min(9, Math.floor(seg(t, T('L1/password'), T('L1/password') + 1.2) * 9)); for (let i = 0; i < n; i++) dot(gg, -190 + i * 34, 22, 9, C.ink); gg.restore(); }
    });
    // keyboard on the desk, Anass beside it, hands frozen up
    rr(g, 140, 1214, 440, 30, 8); g.fillStyle = '#4A505E'; g.fill(); ink(g, 4); for (let i = 0; i < 10; i++) { rr(g, 152 + i * 42, 1219, 34, 18, 4); g.fillStyle = '#ECEEF2'; g.fill(); }
    anassNar(t, { x: 820, eyes: kMute > 0 ? 'wide' : 'n', arms: [[-14, -8], [-120, -100]], sweat: kMute > 0 ? (t * 1.3) % 1 : 0 });
    if (kMute > 0) { D.burst(g, 60 + 960 * .2 + 60, 470 + 560 - 58, 110, 10, seg(t, T('L1/mute'), T('L1/mute') + .7), '#FF4040'); D.label(g, 330, 400, 'MIC ON 🔴', '#fff', '#E5383B', 50, 1, pop(t, 'L1/mute')); }
  };
  SCN.waves = (t, s) => {
    stage(); const kKey = K(t, 'L1/صوت', .3);
    monitor((gg, w, h) => { if (kKey <= 0) tile(gg, 0, 0, w, h, 'simo', { fx: .34, eyes: 'half', mouth: 'sneaky', look: [4, 2], blink: blink(t), brows: [12, -6] }, { name: TEXT.names.simo, nameSize: 34, wall: '#4A3F55', glow: 1, front: simoLap2('#46F08B') });
      else { gg.fillStyle = '#1C2A24'; gg.fillRect(0, 0, w, h); gg.save(); gg.shadowColor = '#46F08B'; gg.shadowBlur = 50; dot(gg, w / 2, h / 2, 140, '#1F4A36'); gg.restore(); D.micIcon(gg, w / 2, h / 2, 2.4, '#fff'); D.soundWave(gg, w / 2 + 90, h / 2, 1.3, t * 1.4, '#46F08B'); gg.save(); gg.scale(-1, 1); D.soundWave(gg, -w / 2 + 90, h / 2, 1.3, t * 1.4, '#46F08B'); gg.restore(); } });
    // keyboard on the desk with waves rising to the screen
    rr(g, 140, 1214, 440, 30, 8); g.fillStyle = '#4A505E'; g.fill(); ink(g, 4); for (let i = 0; i < 10; i++) { const dn = kKey > 0 && Math.sin(t * 14 - i) > .3 ? 3 : 0; rr(g, 152 + i * 42, 1219 + dn, 34, 18, 4); g.fillStyle = '#ECEEF2'; g.fill(); }
    if (kKey > 0) for (let i = 0; i < 6; i++) { const p = ((t - T('L1/صوت')) * 1.2 + i / 6) % 1; D.soundWave(g, 200 + i * 70, 1190 - p * 150, .5, 0, ['#7DF0FF', '#46F08B', '#FFD23F'][i % 3]); }
    anassNar(t, { eyes: K(t, 'L1/عرف') > 0 ? 'wide' : 'n', arms: [[-14, -8], [-150, -150]], point: 1 });
    if (kKey <= 0) D.label(g, 540, 400, '?!', C.ink, C.yellow, 60, 1, pop(t, 'L1/عرف'));
  };
  SCN.grid = (t, s) => {
    stage(); const kBud = K(t, 'L2/budget', 1.0), kSleep = K(t, 'L2/ناعس', .5), kSimo = K(t, 'L2/Simo', .35), kWide = K(t, 'L2/فايق', .35);
    const sleepy = o => ({ eyes: kSleep > 0 ? 'closed' : 'half', tilt: 14 * out(kSleep) * (o % 2 ? -1 : 1), mouth: kSleep > 0 && Math.sin(t * 1.7 + o) > .6 ? 'yawn' : 0, blink: blink(t, o) });
    monitor((gg, w, h) => { gg.fillStyle = C.call; gg.fillRect(0, 0, w, h); topbar(gg, 24, 30, w - 48, TEXT.meeting, t + 30);
      tile(gg, 20, 60, w - 40, 220, 'boss', { fx: .2, mouth: kSleep <= 0 && Math.floor(t * 8) % 3 === 0 ? 2 : 0, blink: blink(t), arms: [[-14, -8], [60, 120]], point: 1 }, { name: TEXT.names.boss, wall: '#454B5E', front: (g2, x, y, ww, hh) => chart(g2, x + ww * .4, y + 16, ww * .55, hh - 32, kBud) });
      const tw = (w - 70) / 4, th = h - 320;
      [['c1', 0, '#40525A'], ['c2', 1, '#584A3E'], ['c3', 2, '#3E4A58']].forEach(([who, i, wall]) => tile(gg, 20 + i * (tw + 10), 296, tw, th, who, { face: i % 2 ? -1 : 1, s: 1.2, ...sleepy(i) }, { name: TEXT.names[who], mic: 'grey', wall, nameSize: 18 }));
      tile(gg, 20 + 3 * (tw + 10), 296, tw, th, 'simo', kSimo > 0 ? { s: 1.2, eyes: 'wide', mouth: kWide > 0 ? 'sneaky' : 'smirk', face: -1, browUp: [8, 12] } : { s: 1.2, face: -1, eyes: 'half', blink: blink(t, 3) }, { name: TEXT.names.simo, wall: '#5A4870', nameSize: 18, glow: kSimo > 0 ? 1 : 0 });
      if (kSleep > 0) for (let i = 0; i < 3; i++) D.zzz(gg, 20 + i * (tw + 10) + tw * .8, 360, .7, t + i * .4);
    });
    anassNar(t, { eyes: kSleep > 0 && kSimo <= 0 ? 'half' : 'n', arms: [[-14, -8], [-130, -120]], point: kSimo > 0 ? 1 : 0 });
    D.label(g, 540, 400, 'البارح', C.ink, '#fff', 40, 1, back(seg(t - s.t0, 0, .35)));
    if (kSimo > 0) { const x = 60 + 20 + 3 * ((960 - 70) / 4 + 10) + (960 - 70) / 8; D.label(g, x, 400, '👀 ' + TEXT.names.simo, '#fff', '#2FA868', 40, 1, pop(t, 'L2/Simo')); }
  };
  SCN.typing = (t, s) => {
    stage(); const kOff = K(t, 'L3/طفات', .35), kType = K(t, 'L3/كتبت', .3);
    monitor((gg, w, h) => { if (kOff > 0) lockScreen(gg, w, h, Math.floor(seg(t, at('L3/كتبت'), at('L3/password') + .4) * 9), t); else callGrid(gg, w, h, t, { tiles: [
        { who: 'boss', P: { blink: blink(t) }, o: { name: TEXT.names.boss } }, { who: 'c2', P: { eyes: 'closed' }, o: { name: TEXT.names.c2, mic: 'grey' } },
        { who: 'simo', P: { fx: .34, eyes: 'wide', mouth: 'sneaky' }, o: { name: TEXT.names.simo, wall: '#5A4870', glow: 1, front: simoLap2('#46F08B') } }, { who: 'anass', P: { face: -1 }, o: { name: TEXT.names.anass } }] }); });
    rr(g, 140, 1214, 440, 30, 8); g.fillStyle = '#4A505E'; g.fill(); ink(g, 4); for (let i = 0; i < 10; i++) { const dn = kType > 0 && Math.sin(t * 30 - i * 1.7) > .5 ? 3 : 0; rr(g, 152 + i * 42, 1219 + dn, 34, 18, 4); g.fillStyle = '#ECEEF2'; g.fill(); }
    anassNar(t, { x: 690, face: -1, arms: kType > 0 ? [[-40 + 10 * Math.sin(t * 30), -60], [-60 + 10 * Math.sin(t * 30 + 2), -70]] : [[-14, -8], [14, 8]], eyes: kOff > 0 && kType <= 0 ? 'wide' : 'n' });
    if (kType > 0) ['tik', 'tak', 'tik', 'tak', 'tik'].forEach((w, i) => { const p = clamp((t - T('L3/كتبت') - i * .2) / .9); if (p <= 0 || p >= 1) return;
      g.save(); g.globalAlpha = Math.sin(p * Math.PI) * 1.3; g.translate(lerp(360, 900, p), lerp(1150, 460, p)); g.rotate((rnd(i) - .5) * .5); g.font = `900 64px ${FONTS.ui}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = C.ink; g.strokeText(w, 0, 0); g.fillStyle = ['#FFD23F', '#7DF0FF', '#FF8AD0'][i % 3]; g.fillText(w, 0, 0); g.restore(); });
    if (kType > 0) { g.save(); const k = back(kType); g.translate(890, 330); g.scale(k, k); tile(g, -150, -110, 300, 220, 'simo', { fx: .5, eyes: 'wide', mouth: 'sneaky', face: -1 }, { name: TEXT.names.simo, wall: '#5A4870', glow: 1, nameSize: 20 }); g.restore(); }
  };
  SCN.note = (t, s) => {
    stage(); const kCome = K(t, 'L4/جا', .8), kPaper = K(t, 'L4/الورقة', .4), kTxt = K(t, 'L4/Anass2024', .6), jaw = K(t, ['L4/الـpassword', -.15], .3) > 0;
    D.label(g, 540, 250, 'الصباح ☀', C.ink, '#FFE08A', 44, 1, back(seg(t - s.t0, 0, .35)));
    D.person(g, 'anass', { x: 300, y: 1680, s: 1.05, face: 1, mouth: jaw ? 'jaw' : mouth(t), eyes: jaw ? 'wide' : 'n', blink: blink(t), browUp: jaw ? [16, 16] : [0, 0], arms: jaw ? [[-150, -170], [150, 170]] : [[-14, -8], [14, 8]], bob: bob(t) });
    const walk = kCome > 0 && kCome < 1 ? Math.sin(t * 16) : 0;
    D.person(g, 'simo', { x: lerp(1250, 790, out(kCome)), y: 1680, s: 1.05, face: -1, mouth: 'sneaky', eyes: 'half', blink: blink(t, 1), legs: [[-18 * walk, 0], [18 * walk, 0]], arms: [[-10, -10], kPaper > 0 ? [-80, -90] : [10, 8]] });
    if (kPaper > 0) D.paperNote(g, 540, 760, 1.6 * back(kPaper), -.05, TEXT.note, kTxt);
    if (kTxt > .3) D.burst(g, 540, 760, 300, 12, seg(t, at('L4/Anass2024'), at('L4/Anass2024') + .6), '#FFD23F');
    if (jaw) { D.qmark(g, 230, 1000, .7, 1, '!', '#FF4040'); D.qmark(g, 380, 980, .55, 1, '!', '#FF4040'); }
  };
  SCN.robot = (t, s) => {
    stage(); const kShow = K(t, 'L5/laptop', .35), kAI = K(t, 'L5/AI', .4);
    D.person(g, 'anass', { x: 250, y: 1700, s: 1.05, face: 1, eyes: 'wide', mouth: mouth(t) || 'o', arms: kShow > 0 ? [[-14, -8], [14, 8]] : [[-150, -165], [150, 165]], sweat: (t * 1.4) % 1, browUp: [10, 14] });
    D.qmark(g, 560, 760, 1.8 * pop(t, 'L5/كيفاش'), 1); D.qmark(g, 820, 640, 1.2 * pop(t, ['L5/كيفاش', .15]), 1);
    if (kShow > 0) { D.person(g, 'simo', { x: 900, y: 1700, s: 1.05, face: -1, mouth: 'sneaky', eyes: 'half', point: 1, arms: [[-10, -10], [-60, -80]], blink: blink(t) });
      g.save(); const k = back(kShow); g.translate(560, 760); g.scale(k, k); laptopFront(g, 0, 0, 700, (gg, w, h) => { if (kAI > 0) robotFace(gg, w, h, kAI, t); else { gg.fillStyle = '#20222B'; gg.fillRect(0, 0, w, h); gg.font = `700 32px ${FONTS.mono}`; gg.fillStyle = '#46F08B'; gg.textAlign = 'left'; gg.textBaseline = 'middle'; ['> loading AI...', '> keys: 26', '> mic: ready'].forEach((l, i) => gg.fillText(l, 30, 60 + i * 52)); } }); g.restore();
      if (kAI > 0) D.label(g, 560, 900, 'AI خطير', '#fff', '#E5383B', 48, 1, pop(t, 'L5/خطير')); }
  };
  SCN.board = (t, s) => {
    stage(); const kKey = K(t, 'L6/حرف', .6), kClick = K(t, 'L6/click', .4), kMic = K(t, 'L6/mic', .6), kWave = K(t, 'L6/موجة', .9);
    // whiteboard on the wall
    rr(g, 50, 360, 980, 700, 14); g.fillStyle = '#B9BEC8'; g.fill(); ink(g, 6); rr(g, 68, 378, 944, 664, 8); g.fillStyle = '#FBFCFE'; g.fill(); ink(g, 4); rr(g, 300, 1060, 480, 22, 8); g.fillStyle = '#9AA0AC'; g.fill(); ink(g, 4);
    g.save(); g.globalAlpha = seg(t - s.t0, 0, .3); g.font = `800 64px ${FONTS.ar}`; g.fillStyle = '#1F3A8A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('كيفاش خدام؟', 540, 450); g.restore();
    if (kKey > 0) D.keycap(g, 230, 720, 1.5 * back(kKey), 'A');
    if (kClick > 0) { D.burst(g, 330, 600, 80, 9, .25, '#FFD23F'); g.save(); g.globalAlpha = clamp(kClick * 3); g.font = `900 50px ${FONTS.ui}`; g.fillStyle = '#E5383B'; g.textAlign = 'center'; g.fillText('click!', 340, 560); g.restore(); }
    marker(g, [[330, 720], [440, 720]], kMic * 2, 10, '#E5383B'); marker(g, [[420, 700], [442, 720], [420, 740]], kMic * 2 - .5, 10, '#E5383B');
    if (kMic > 0) D.micIcon(g, 540, 715, 1.6 * back(kMic), '#1F3A8A');
    marker(g, [[630, 720], [690, 720]], kWave * 3, 10, '#E5383B'); marker(g, [[670, 700], [692, 720], [670, 740]], kWave * 3 - .5, 10, '#E5383B');
    marker(g, wavePts(710, 980, 720, 80, 160), kWave, 7, '#0E7C66');
    D.person(g, 'simo', { x: 880, y: 1700, s: 1.0, face: -1, mouth: 'smirk', blink: blink(t), arms: [[-10, -10], [-150, -160]], hold: (gg, h) => line(gg, [h, [h[0] - 20, h[1] - 34]], 14, '#1F3A8A') });
    anassNar(t, { x: 200, face: 1, s: .95 });
  };
  SCN.slices = (t, s) => {
    stage(); const kCut = K(t, 'L7/كيقطع', .9), kSep = K(t, 'L7/صغار', .5), kTurn = K(t, 'L7/كيحولها', 1.1), kName = K(t, 'L7/spectrogram', .4);
    monitor((gg, w, h) => { gg.fillStyle = '#14121C'; gg.fillRect(0, 0, w, h);
      if (kTurn <= 0) { const N = 8, wv = wavePts(40, w - 40, h / 2, 140, 220, 2); for (let i = 0; i < N; i++) { const a = 40 + (w - 80) * i / N, b = 40 + (w - 80) * (i + 1) / N; gg.save(); gg.translate((i - (N - 1) / 2) * 16 * out(kSep), 0); line(gg, wv.filter(p => p[0] >= a && p[0] <= b), 7, '#7DF0FF'); gg.restore(); }
        if (kCut > 0) for (let i = 1; i < N; i++) { if (i / N > kCut) break; const x = 40 + (w - 80) * i / N + (i - N / 2) * 16 * out(kSep); gg.save(); gg.setLineDash([16, 12]); line(gg, [[x, 80], [x, h - 80]], 6, '#FFD23F'); gg.restore(); } }
      else { spectro(gg, 30, 30, w - 60, h - 60, 56, kTurn, 3); if (kName > 0) { rr(gg, 30, 30, w - 60, h - 60, 6); ink(gg, 8, '#FFD23F'); } } });
    if (kCut > 0 && kTurn <= 0) D.label(g, 330, 400, '✂️ ' + 'كيقطع', '#fff', C.ink, 40, 1, pop(t, 'L7/كيقطع'));
    if (kName > 0) D.label(g, 540, 400, TEXT.spectro, C.ink, '#FFD23F', 50, 1, back(kName));
    anassNar(t, { arms: [[-14, -8], [-140, -130]], point: 1 });
  };
  SCN.er = (t, s) => {
    stage(); const kE = K(t, 'L8/E', .35), kR = K(t, 'L8/R', .35);
    D.person(g, 'anass', { x: 540, y: 1720, s: 1.15, face: 1, eyes: 'squint', mouth: mouth(t), brows: [14, -12], tilt: -6, arms: [[-14, -8], [25, 172]], armLen: [80, 82], bob: bob(t, 0, 2) });
    D.qmark(g, 380, 930, back(seg(t - s.t0, .05, .4)) * .8, 1); D.qmark(g, 700, 900, back(seg(t - s.t0, .3, .65)), 1);
    if (kE > 0) D.keycap(g, 300, 600, 2.2 * back(kE), 'E', { glow: '#4DA3FF' });
    if (kR > 0) D.keycap(g, 780, 600, 2.2 * back(kR), 'R', { glow: '#FF6B8A' });
    if (kR > 0) D.qmark(g, 540, 600, .7 * pop(t, ['L8/R', .15]), 1, '≠', '#FFFFFF');
  };
  SCN.prints = (t, s) => {
    stage(); const kShake = K(t, 'L9/كيهز', .3), kPrint = K(t, 'L9/بصمة', 1.0);
    monitor((gg, w, h) => { gg.fillStyle = '#1E2030'; gg.fillRect(0, 0, w, h);
      if (kPrint <= 0) { const sx = kShake > 0 ? Math.sin(t * 50) * 5 : 0; gg.save(); gg.translate(sx, 0); const kb = D.keyboardTop(gg, 60, 150, 840, null, { 'E!': '#BFE0FF', 'R!': '#FFD0DA', E: Math.max(0, Math.sin(t * 9)), R: Math.max(0, Math.sin(t * 9 + 2)) }); gg.restore();
        for (const [ch, c] of [['E', '#4DA3FF'], ['R', '#FF6B8A']]) { const [x, y] = kb.pos(ch); gg.beginPath(); gg.arc(x + sx, y, 54, 0, TAU); gg.lineWidth = 8; gg.strokeStyle = c; gg.stroke(); }
        if (kShake > 0) { D.motionLines(gg, 40, h - 100, 3, 40, -1, .8, '#9EA2B3'); D.motionLines(gg, w - 40, h - 100, 3, 40, 1, .8, '#9EA2B3'); } }
      else { fingerprint(gg, w * .28, h / 2 + 20, 200, 0, '#4DA3FF', kPrint); fingerprint(gg, w * .72, h / 2 + 20, 200, 1, '#FF6B8A', clamp(kPrint * 1.2 - .1)); D.keycap(gg, w * .28, 70, .8, 'E'); D.keycap(gg, w * .72, 70, .8, 'R'); } });
    if (kShake > 0 && kPrint <= 0) D.label(g, 540, 400, '〰 laptop 〰', '#fff', C.ink, 40, 1, back(kShake));
    if (kPrint > 0) D.label(g, 540, 400, 'بصمة بوحدو', '#fff', C.violet, 44, 1, back(kPrint * 2));
    anassNar(t, { arms: [[-14, -8], [-140, -130]], point: 1 });
  };
  SCN.smug = (t, s) => {
    stage(); const kThink = K(t, 'L10/خاصو', .4), kNo = K(t, 'L10/مستحيل', .5);
    rr(g, 360, 1050, 300, 420, 50); g.fillStyle = '#3A3F52'; g.fill(); ink(g, 6); line(g, [[510, 1470], [510, 1640]], 14); line(g, [[420, 1650], [600, 1650]], 12);
    D.person(g, 'anass', { x: 510, y: 1700, s: 1.05, face: 1, lean: -10, eyes: 'half', mouth: talking(t) ? mouth(t) : 'smirk', blink: blink(t), brows: [6, -8], arms: [[55, 95], [-55, -95]], armLen: [80, 90], legs: [[-30, 10], [40, -10]] });
    if (kThink > 0) { const k = back(kThink); g.save(); g.translate(560, 650); g.scale(k, k);
      for (const [x, y, r] of [[-60, 300, 16], [-30, 250, 26]]) { dot(g, x, y, r, '#fff'); g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, 5); }
      g.beginPath(); g.ellipse(0, 0, 330, 200, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); ink(g, 6);
      g.save(); g.translate(-160, -20); g.scale(.6, .6); rr(g, -120, -120, 240, 200, 40); g.fillStyle = '#7C8596'; g.fill(); ink(g, 7); for (const ex of [-48, 48]) dot(g, ex, -50, 22, '#FF3030'); g.restore();
      line(g, [[-40, -30], [20, -30]], 8); line(g, [[4, -46], [22, -30], [4, -14]], 8);
      g.save(); g.translate(150, -40); g.scale(.6, .6); D.keyboardTop(g, -170, -60, 340, ['QWER', 'ASD'], {}); g.restore();
      g.font = `800 40px ${FONTS.ar}`; g.fillStyle = C.ink; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('نفس الـkeyboard ديالي', 0, 120); g.restore(); }
    D.stamp(g, 540, 650, 1.1, TEXT.impossible, kNo);
  };
  SCN.flash = (t, s) => {
    stage(); const kRem = K(t, 'L11/عقلت', .3), kFri = K(t, 'L11/الجمعة', .35), kLend = K(t, 'L11/سلفتو', .8), kW = K(t, 'L11/weather', .4);
    if (kFri <= 0) { D.person(g, 'anass', { x: 540, y: 1760, s: 1.4, face: 1, eyes: 'wide', mouth: mouth(t) || 'o', browUp: [16, 16], arms: [[-14, -8], [14, 8]] }); D.qmark(g, 540, 620, 2.2 * back(kRem), 1, '!', '#FF4040'); return; }
    g.save(); g.translate(540, 520); g.scale(back(kFri), back(kFri)); g.rotate(-.04); rr(g, -150, -160, 300, 320, 16); g.fillStyle = '#fff'; g.fill(); ink(g, 6); rr(g, -150, -160, 300, 90, 16); g.fillStyle = '#E5383B'; g.fill(); ink(g, 6);
    g.font = `800 60px ${FONTS.ar}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(TEXT.friday, 0, -112); g.font = `900 140px ${FONTS.ui}`; g.fillStyle = C.ink; g.fillText('5', 0, 50); g.restore();
    D.person(g, 'anass', { x: 260, y: 1700, s: 1.05, face: 1, mouth: 'smirk', blink: blink(t), arms: [[-10, -10], [70, 80]] });
    D.person(g, 'simo', { x: 840, y: 1700, s: 1.05, face: -1, mouth: 'sneaky', eyes: 'half', blink: blink(t, 1), arms: [[-10, -10], [-70, -80]] });
    g.save(); g.translate(lerp(430, 640, out(kLend)), 1150); laptopFront(g, 0, 0, 300, (gg, w, h) => { if (kW > 0) weatherApp(gg, w, h); else { gg.fillStyle = '#2C4F8A'; gg.fillRect(0, 0, w, h); } }); g.restore();
    if (kW > 0) D.label(g, 640, 860, TEXT.weather + ' ☀', C.ink, '#BFE0FF', 40, 1, back(kW));
    return { grey: 1, flashIn: at('L11/الجمعة') };
  };
  SCN.record = (t, s) => {   // Simo alone at the PC, phone close to the keyboard, recording each key (screen = close-up)
    stage(); const lt = t - s.t0, order = 'RTYUFGHJVBN', ch = order[Math.floor(lt * 5) % order.length];
    monitor((gg, w, h) => { gg.fillStyle = '#2A2C36'; gg.fillRect(0, 0, w, h); const kb = D.keyboardTop(gg, 70, 240, 820, null, { [ch]: 1, [ch + '!']: '#FFE38A' }); const [kx, ky] = kb.pos(ch);
      D.phone(gg, kx + 30, ky - 120, 1.0, -.2, (Math.floor(t * 2) % 2) ? 1 : .3); const p = (lt * 5) % 1;
      gg.save(); gg.globalAlpha = 1 - p; gg.font = `900 100px ${FONTS.ui}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.lineWidth = 12; gg.strokeStyle = C.ink; gg.strokeText(ch, w * .2, 110 - p * 40); gg.fillStyle = '#FFD23F'; gg.fillText(ch, w * .2, 110 - p * 40); gg.restore(); });
    D.person(g, 'simo', { x: 880, y: 1730, s: .95, face: -1, eyes: 'half', mouth: 'sneaky', blink: blink(t), arms: [[-10, -10], [-130, -110]], hold: (gg, h) => D.phone(gg, h[0] - 6, h[1] - 40, .4, -.2, 1) });
    D.label(g, 330, 400, 'REC 🔴', '#fff', '#E5383B', 44, 1, back(seg(lt, 0, .35)));
    return { grey: 1 };
  };
  SCN.mute = (t, s) => {
    stage(); const kClick = K(t, 'L13/mute', .25), kSad = K(t, ['L13/mute', .3], .4), kYou = K(t, 'L13/ونتا', .35);
    if (kYou > 0) { D.person(g, 'anass', { x: 540, y: 1760, s: 1.35, face: 1, mouth: mouth(t) || 'smirk', look: [-2, -2], blink: blink(t), brows: [0, 10], browUp: [10, 0], arms: [[-14, -8], [120, 150]], point: 1 });
      D.qmark(g, 800, 760, 1.2 * back(kYou), 1); return; }
    monitor((gg, w, h) => { gg.fillStyle = C.call; gg.fillRect(0, 0, w, h);
      tile(gg, 20, 20, (w - 60) / 2, h - 150, 'anass', { face: 1, mouth: mouth(t), blink: blink(t) }, { name: TEXT.names.anass, mic: kClick > 0 ? 'off' : 'on', wall: '#3D4A3F' });
      tile(gg, 40 + (w - 60) / 2, 20, (w - 60) / 2, h - 150, 'simo', { fx: .34, face: -1, eyes: kSad > 0 ? 'n' : 'wide', mouth: kSad > 0 ? 'sad' : 'sneaky', brows: kSad > 0 ? [-18, -18] : [0, 0] }, { name: TEXT.names.simo, mic: kSad > 0 ? 'grey' : 'on', wall: kSad > 0 ? '#3A3A44' : '#5A4870', front: simoLap2(kSad > 0 ? '#7D808C' : '#46F08B') });
      toolbar(gg, w * .2, h - 110, w * .6, 96, { mic: kClick > 0 ? 'off' : 'on', t });
      const bx = w * .2 + w * .06, by = h - 70; const cp = clamp((t - s.t0) / Math.max(.3, at('L13/mute') - s.t0)); cursor(gg, lerp(w * .6, bx, ease(cp)), lerp(h * .5, by, ease(cp)), 1, kClick > 0 && kClick < 1 ? 1 : 0); });
    anassNar(t, { arms: [[-14, -8], [-140, -130]], point: 1 });
    if (kClick > 0) D.label(g, 330, 400, '🔇 mute', '#fff', '#E5383B', 44, 1, back(kClick));
    if (kSad > 0) D.label(g, 780, 400, TEXT.names.simo + ' 😢', '#fff', '#55505E', 40, 1, back(kSad));
  };
  SCN.comment = (t, s) => {
    stage(); const kType = K(t, 'L14/keyboard', 1.0), kSend = K(t, 'L14/ونصيفط', .6);
    monitor((gg, w, h) => { gg.fillStyle = '#F3EEF9'; gg.fillRect(0, 0, w, h);
      gg.font = `800 36px ${FONTS.ui}`; gg.fillStyle = C.ink; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('Comments', w / 2, 50);
      for (let i = 0; i < 3; i++) { dot(gg, 70, 130 + i * 80, 24, ['#FFB020', '#4DA3FF', '#46C37B'][i]); rr(gg, 110, 116 + i * 80, 380 - i * 60, 18, 9); gg.fillStyle = '#DDD8E6'; gg.fill(); }
      rr(gg, 40, h - 150, w - 80, 100, 50); gg.fillStyle = '#fff'; gg.fill(); ink(gg, 4);
      const txt = TEXT.comment.slice(0, Math.round(TEXT.comment.length * kType)); gg.font = `700 54px ${FONTS.ui}`; gg.textAlign = 'left'; gg.fillStyle = txt ? C.ink : '#A9A6B4'; gg.fillText(txt || 'Add a comment…', 90, h - 98);
      if (txt && Math.floor(t * 4) % 2) { const cw = gg.measureText(txt).width; line(gg, [[96 + cw, h - 128], [96 + cw, h - 68]], 4, C.violet); }
      dot(gg, w - 100, h - 100, 38, kType >= 1 ? C.violet : '#C9C5D4'); });
    if (kSend > 0) { const p = out(kSend); g.save(); g.translate(lerp(900, 780, p), lerp(930, 380, p)); g.rotate(-.5); g.scale(1.6, 1.6); g.beginPath(); g.moveTo(-30, -24); g.lineTo(34, 0); g.lineTo(-30, 24); g.lineTo(-18, 0); g.closePath(); g.fillStyle = C.violet; g.fill(); ink(g, 4); g.restore(); D.label(g, 400, 400, 'DM ✉', '#fff', C.violet, 44, 1, back(kSend)); }
    anassNar(t, { arms: [[-14, -8], [-140, -130]], point: 1 });
  };
  SCN.project = (t, s) => {
    stage(); const kP = K(t, 'L15/بروجي', .5), k0 = back(seg(t - s.t0, 0, .4));
    g.save(); g.translate(400, 720); g.scale(k0, k0); rr(g, -260, -220, 180, 60, 14); g.fillStyle = '#E8A93A'; g.fill(); ink(g, 6); rr(g, -260, -190, 520, 380, 26); g.fillStyle = '#FFCB5C'; g.fill(); ink(g, 6);
    D.micIcon(g, -90, 0, 1.6, C.ink); D.soundWave(g, 0, 0, 1, t, C.violet); g.restore();
    if (kP > 0) { D.label(g, 400, 1020, 'بروجي ديالك', '#fff', C.violet, 46, 1, back(kP)); for (let i = 0; i < 5; i++) D.sparkle(g, 400 + Math.cos(i * 1.3) * 330, 720 + Math.sin(i * 1.3) * 250, 22, .6 + .4 * Math.sin(t * 6 + i)); }
    anassNar(t, { arms: [[-14, -8], [-140, -130]], point: 1 });
  };
  SCN.follow = (t, s) => {
    stage(); const kF = K(t, 'L16/follow', .3), kT = K(t, 'L16/Tech', .35), k0 = back(seg(t - s.t0, 0, .4)), done = kF >= 1;
    g.save(); g.translate(540, 640); g.scale(k0 * (kF > 0 && kF < 1 ? .93 : 1), k0 * (kF > 0 && kF < 1 ? .93 : 1)); g.shadowColor = C.violet; g.shadowBlur = 40;
    rr(g, -300, -80, 600, 160, 40); g.fillStyle = done ? '#fff' : C.violet; g.fill(); g.shadowBlur = 0; ink(g, 6);
    g.font = `900 80px ${FONTS.ui}`; g.fillStyle = done ? C.violet : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(done ? 'Following ✓' : TEXT.follow, 0, 5); g.restore();
    if (kF > 0) cursor(g, 640, 670, 1.3, kF < 1 ? 1 : 0);
    if (kT > 0) D.label(g, 540, 860, TEXT.niche, C.ink, '#FFD23F', 54, 1, back(kT));
    D.person(g, 'anass', { x: 540, y: 1720, s: 1.05, face: 1, mouth: mouth(t) || 'grin', eyes: kF > 0 ? 'happy' : 'n', blink: blink(t), arms: [[-14, -8], [150 + Math.sin(t * 10) * 18, 150]], bob: bob(t) });
  };

  // ======================================================= render
  const camState = { z: 1, x: 540, y: 960 };
  async function renderAt(t) {
    const s = SC.find(x => t >= x.t0 && t < x.t1) ?? SC.at(-1);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
    // static framing; a tiny punch-in on each cut keeps something new on screen without heavy moves
    const ci = s.cuts.filter(c => c <= t).length - 1, Z = [1, 1.03, 1.015, 1.035][ci % 4];
    g.save(); g.setTransform(Z, 0, 0, Z, 540 - 540 * Z, 960 - 960 * Z); const cam0 = SCN[s.id](t, s) || {}; g.restore();
    // flashback filter: grey + warm tint + soft vignette
    if (cam0.grey) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, 1080, 1920); g.restore();
      g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(235,225,205,1)'; g.fillRect(0, 0, 1080, 1920); g.restore(); D.vignette(g, .55);
      chip(g, 170, 250, 'FLASHBACK', 1, '#fff', '#55505E', 30); }
    if (cam0.flashIn && t >= cam0.flashIn && t < cam0.flashIn + .3) { g.save(); g.globalAlpha = 1 - (t - cam0.flashIn) / .3; g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    // scene-cut flash
    const fl = 1 - seg(t, s.t0, s.t0 + .12); if (fl > 0 && s.t0 > 0) { g.save(); g.globalAlpha = fl * .35; g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    D.grain(g, mk, .05);
    // captions: the current phrase, word by word
    const cw = words.filter(w => t >= w.t - .02);
    if (cw.length && t < END - .1 && !opt.noCaptions) {
      const last = cw.at(-1); const lw = lineWords(last.line);
      // phrases: split the line at punctuation, max 4 words
      const ph = []; let cur = []; lw.forEach((w, i) => { cur.push(w); if (/[،.؟?!:]$/.test(w.w) || cur.length >= 4 || i === lw.length - 1) { ph.push(cur); cur = []; } });
      const P = ph.find(p => p.includes(last)); const gap = t - last.te;
      if (P && gap < .9) { const show = P.filter(w => t >= w.t - .02).map(w => ({ w: w.w.replace(/[،.:]$/, ''), on: seg(t, w.t - .02, w.t + .14) }));
        D.caption(g, show, CAPTION.y, CAPTION.size, isKey, CAPTION.maxW); }
    }
    g.restore();
  }
  return { duration: END, events, scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })), renderAt, sceneTime: id => byId[id] };
}
