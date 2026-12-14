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
  const OFFICE = D.officeBG(mk, true);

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

  // ======================================================= scenes  (lt = time in scene, t = global time)
  const SCN = {};
  SCN.hook = (t, s) => {   // POV: laptop screen with the meeting, mic button blinking red, Anass's fingers frozen over the keys
    callBG(g);
    const kMute = K(t, 'L1/mute', .4), kPwd = K(t, 'L1/password', .35), kMeet = K(t, 'L1/Zoom', .35);
    // the screen
    const X = 40, Y = 250, Wd = 1000, Hd = 640;
    rr(g, X - 14, Y - 14, Wd + 28, Hd + 28, 26); g.fillStyle = '#0B0C10'; g.fill(); ink(g, 6);
    g.save(); rr(g, X, Y, Wd, Hd, 12); g.clip(); g.fillStyle = C.call; g.fillRect(X, Y, Wd, Hd);
    topbar(g, X + 28, Y + 36, Wd - 56, TEXT.meeting, t + 30);
    const tw = (Wd - 70) / 2, th = 210;
    tile(g, X + 24, Y + 68, tw, th, 'boss', { mouth: Math.floor(t * 8) % 3 === 0 ? 2 : 0, blink: blink(t), face: 1 }, { name: TEXT.names.boss });
    tile(g, X + 46 + tw, Y + 68, tw, th, 'c1', { eyes: 'half', blink: blink(t, 1), face: -1, tilt: 8 }, { name: TEXT.names.c1, mic: 'grey', wall: '#40525A' });
    tile(g, X + 24, Y + 90 + th, tw, th, 'simo', { eyes: 'half', mouth: 'smirk', face: 1 }, { name: TEXT.names.simo, wall: '#4A3F55' });
    tile(g, X + 46 + tw, Y + 90 + th, tw, th, 'anass', { mouth: 0, eyes: 'n', blink: blink(t, 2), face: -1 }, { name: TEXT.names.anass + ' (you)', wall: '#3D4A3F' });
    toolbar(g, X + 150, Y + Hd - 120, Wd - 300, 104, { mic: 'on', blink: true, t });
    // the password box on screen
    if (kPwd > 0) { g.save(); g.globalAlpha = clamp(kPwd * 3); const pw = 560, ph = 150, px = X + Wd / 2 - pw / 2, py = Y + 220 + (1 - back(kPwd)) * 40;
      rr(g, px, py, pw, ph, 18); g.fillStyle = '#FFFFFF'; g.fill(); ink(g, 5); g.font = `700 30px ${FONTS.ui}`; g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(TEXT.pwd, px + 30, py + 38);
      rr(g, px + 26, py + 66, pw - 52, 58, 10); g.fillStyle = '#F1F2F6'; g.fill(); ink(g, 3); const n = Math.min(9, Math.floor(seg(t, T('L1/password'), T('L1/password') + 1.4) * 9)); for (let i = 0; i < n; i++) dot(g, px + 56 + i * 34, py + 95, 9, C.ink); g.restore(); }
    g.restore();
    // laptop base + keyboard + frozen fingers
    g.fillStyle = '#9AA3B2'; g.beginPath(); g.moveTo(0, 940); g.lineTo(1080, 940); g.lineTo(1080, 1920); g.lineTo(0, 1920); g.fill();
    line(g, [[0, 940], [1080, 940]], 8);
    const kb = D.keyboardTop(g, 120, 1010, 840, null, {});
    hands(g, [[330, 1170, 160, 1920], [760, 1170, 940, 1920]], t, 1, 0);
    // "MIC ON" warning on the mute word
    if (kMute > 0) { const bx = X + 150 + (Wd - 300) / 10, by = Y + Hd - 120 + 44; D.burst(g, bx, by, 120, 10, seg(t, T('L1/mute'), T('L1/mute') + .7), '#FF4040'); chip(g, bx + 120, by - 120, 'MIC ON', kMute, '#fff', '#E5383B', 44); }
    return { focus: [540, lerp(700, 900, kMute)], zoom: lerp(1, 1.14, out(kMeet)) + .18 * out(kMute), shake: 0 };
  };
  SCN.waves = (t, s) => {   // "حيت صاحبي عرف الـpassword" (Simo grins) → "غير من صوت ديال الـkeyboard" (waves fly from the keys into the mic)
    const kKey = K(t, 'L1/صوت', .3);
    if (kKey <= 0) { // Simo's tile, full frame, sneaky
      callBG(g); const k = seg(t - s.t0, 0, .35);
      tile(g, 60, 300, 960, 900, 'simo', { fx: .36, eyes: 'half', mouth: 'sneaky', face: 1, look: [4, 2], blink: blink(t), bob: bob(t, 0, 3), brows: [12, -6] }, { name: TEXT.names.simo, nameSize: 38, wall: '#4A3F55', glow: .6 + .4 * Math.sin(t * 6), front: simoLap('#46F08B') });
      chip(g, 540, 380, '?!', K(t, 'L1/عرف', .3), C.ink, C.yellow, 64);
      return { focus: [540, 700], zoom: 1 + .06 * k };
    }
    // keyboard close-up, waves fly into a big mic
    g.fillStyle = '#2A2C36'; g.fillRect(0, 0, 1080, 1920);
    const kb = D.keyboardTop(g, 90, 930, 900, null, Object.fromEntries('PASWORD'.split('').map((ch, i) => [ch, Math.max(0, Math.sin((t - T('L1/صوت')) * 14 - i * 1.3))])));
    const mx = 540, my = 470; const glow = .5 + .5 * Math.sin(t * 9);
    g.save(); g.shadowColor = '#46F08B'; g.shadowBlur = 50 * glow; dot(g, mx, my, 120, '#1B3A2C'); g.restore(); g.beginPath(); g.arc(mx, my, 120, 0, TAU); ink(g, 6, '#46F08B');
    D.micIcon(g, mx, my, 2, '#FFFFFF');
    const src = ['P', 'A', 'S', 'W', 'O', 'R', 'D'];
    src.forEach((ch, i) => { const [kx, ky] = kb.pos(ch); for (let j = 0; j < 3; j++) { const p = ((t - T('L1/صوت')) * 1.1 + i * .13 + j * .33) % 1; if (t < T('L1/صوت') + i * .08) continue;
      const x = lerp(kx, mx, ease(p)), y = lerp(ky, my + 110, ease(p)) - Math.sin(p * Math.PI) * 120;
      g.save(); g.globalAlpha = Math.sin(p * Math.PI); g.translate(x, y); g.rotate(Math.atan2(my - ky, mx - kx) + Math.PI / 2); D.soundWave(g, 0, 0, .55, .3, ['#7DF0FF', '#46F08B', '#FFD23F'][j]); g.restore(); } });
    chip(g, 540, 760, TEXT.names.simo + ' 🎧', 0, '#fff', C.ink, 1);
    return { focus: [540, 760], zoom: 1 + .05 * kKey };
  };
  SCN.grid = (t, s) => {   // the meeting grid: boss explains the budget, everyone asleep, Simo wide awake
    callBG(g);
    const kBoss = K(t, 'L2/boss', .4), kBud = K(t, 'L2/budget', 1.2), kSleep = K(t, 'L2/ناعس', .6), kOne = K(t, 'L2/واحد', .3), kSimo = K(t, 'L2/Simo', .35), kWide = K(t, 'L2/فايق', .4);
    topbar(g, 70, 300, 940, TEXT.meeting, t + 30);
    chip(g, 540, 236, 'البارح', seg(t - s.t0, 0, .35), C.ink, '#FFFFFF', 40);
    // boss wide tile with his budget chart beside him
    tile(g, 60, 340, 960, 380, 'boss', { fx: .26, mouth: talking(t) && kBoss > 0 ? [0, 2, 1, 3][Math.floor(t * 9) % 4] : 0, face: 1, blink: blink(t), arms: [[-14, -8], [60, 120]], point: kBoss > 0 ? 1 : 0, bob: bob(t, 0, 2) },
      { name: TEXT.names.boss, wall: '#454B5E', front: (gg, x, y, w, h) => chart(gg, x + w * .47, y + 34, w * .48, h - 80, kBud) });
    const tw = 470, th = 300, Y2 = 740;
    const sleepy = (o, tilt) => ({ eyes: kSleep > 0 ? 'closed' : 'half', tilt: tilt * out(kSleep), headY: 10 * out(kSleep), mouth: kSleep > 0 && Math.sin(t * 1.7 + o) > .6 ? 'yawn' : 0, blink: blink(t, o) });
    tile(g, 60, Y2, tw, th, 'c1', { face: 1, ...sleepy(0, 14) }, { name: TEXT.names.c1, mic: 'grey', wall: '#40525A' });
    tile(g, 550, Y2, tw, th, 'c2', { face: -1, ...sleepy(1.3, -16) }, { name: TEXT.names.c2, mic: 'grey', wall: '#584A3E' });
    tile(g, 60, Y2 + th + 20, tw, th, 'c3', { face: 1, ...sleepy(2.1, 18) }, { name: TEXT.names.c3, mic: 'grey', wall: '#3E4A58' });
    const simoP = kSimo > 0 ? { fx: .34, eyes: 'wide', mouth: kWide > 0 ? 'sneaky' : 'smirk', face: -1, look: [0, -2], brows: [-8, -14], browUp: [8, 12], bob: bob(t, 0, 3) } : { fx: .34, eyes: 'half', mouth: 0, face: -1, blink: blink(t, 3) };
    tile(g, 550, Y2 + th + 20, tw, th, 'simo', simoP, { name: TEXT.names.simo, wall: kSimo > 0 ? '#5A4870' : '#4A3F55', glow: kSimo > 0 ? .7 + .3 * Math.sin(t * 8) : 0, front: simoLap(kSimo > 0 ? '#46F08B' : null) });
    if (kSleep > 0) { D.zzz(g, 380, Y2 + 120, 1, t); D.zzz(g, 860, Y2 + 110, 1, t + .5); D.zzz(g, 380, Y2 + th + 140, 1, t + .9); }
    if (kWide > 0) { D.sparkle(g, 640, Y2 + th + 90, 26, kWide); D.sparkle(g, 960, Y2 + th + 70, 20, kWide); }
    // camera: wide → pan to Simo → push into his tile
    const fx = lerp(540, 785, out(kOne)), fy = lerp(780, Y2 + th + 20 + th / 2, out(kOne));
    return { focus: [fx, fy], zoom: 1 + .12 * out(kSleep) * (1 - kOne) + .55 * out(kSimo) + .35 * out(kWide) };
  };
  SCN.typing = (t, s) => {   // session expires; Anass types fast, "tik tak tik" letters fly toward Simo
    g.drawImage(OFFICE, -300, 0); D.vignette(g, .25);
    const kOff = K(t, 'L3/طفات', .35), kType = K(t, 'L3/كتبت', .3);
    // Anass behind his laptop
    D.person(g, 'anass', { x: 400, y: 1450, s: 1.35, face: 1, mouth: kType > 0 ? 'smirk' : mouth(t), blink: blink(t), eyes: kOff > 0 && kType <= 0 ? 'wide' : 'n', look: [6, 4],
      arms: kType > 0 ? [[-40 + Math.sin(t * 30) * 6, -110], [40 + Math.sin(t * 30 + 2) * 6, 110]].map(([a, b]) => [a * -1 + 20, b * -.2 + 60]) : [[30, 80], [30, 70]], bob: kType > 0 ? Math.sin(t * 30) * 2 : bob(t) });
    D.desk(g, 40, 1100, 1000, 460);
    // laptop back toward camera, screen shown as an inset bubble
    D.laptopBack(g, 560, 1100, .75, {});
    if (kType > 0) { const kt = t - T('L3/كتبت'); ['tik', 'tak', 'tik', 'tak', 'tik'].forEach((w, i) => { const p = clamp((kt - i * .22) / 1.1); if (p <= 0 || p >= 1) return;
      const x = lerp(400, 880, ease(p)), y = lerp(1000, 520, ease(p)) - Math.sin(p * Math.PI) * 140; g.save(); g.globalAlpha = Math.sin(p * Math.PI) * 1.2; g.translate(x, y); g.rotate((rnd(i) - .5) * .6); g.scale(.7 + p * .5, .7 + p * .5);
      g.font = `900 70px ${FONTS.ui}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = C.ink; g.strokeText(w, 0, 0); g.fillStyle = ['#FFD23F', '#7DF0FF', '#FF8AD0'][i % 3]; g.fillText(w, 0, 0); g.restore(); });
      for (let i = 0; i < 3; i++) D.motionLines(g, 420 + i * 40, 1050, 1, 30, -1, .6); }
    // inset: the screen (lock screen) — top left
    if (kOff > 0) { g.save(); const sc = back(kOff); g.translate(300, 560); g.scale(sc, sc); rr(g, -250, -170, 500, 330, 18); g.fillStyle = '#0B0C10'; g.fill(); ink(g, 6); g.save(); rr(g, -236, -156, 472, 302, 10); g.clip(); g.translate(-236, -156);
      lockScreen(g, 472, 302, Math.floor(seg(t, at('L3/كتبت'), at('L3/password') + .4) * 9), t); g.restore(); g.restore(); }
    // inset: Simo's tile listening — top right, glowing mic
    const kS = kType > 0 ? out(kType) : 0; if (kS > 0) { g.save(); g.translate(820, 470); g.scale(kS, kS);
      tile(g, -190, -150, 380, 300, 'simo', { fx: .34, eyes: 'wide', mouth: 'sneaky', face: -1, look: [-5, 0] }, { name: TEXT.names.simo, wall: '#5A4870', glow: 1, front: simoLap('#46F08B') }); g.restore();
      D.soundWave(g, 640, 470, .9, t * 1.5, '#46F08B'); }
    return { focus: [540, lerp(900, 800, kType)], zoom: 1 + .08 * out(kOff) };
  };
  SCN.note = (t, s) => {   // morning office: Simo slides a note "Anass2024", Anass's jaw drops
    const kCome = K(t, 'L4/جا', .9), kPaper = K(t, 'L4/الورقة', .7), kTxt = K(t, 'L4/Anass2024', .6), kDrop = K(t, ['L4/الـpassword', -.15], .3);
    g.drawImage(OFFICE, -620, 0);
    chip(g, 540, 250, 'الصباح ☀', seg(t - s.t0, 0, .35), C.ink, '#FFE08A', 44);
    const jaw = kDrop > 0;
    D.person(g, 'anass', { x: 360, y: 1520, s: 1.3, face: 1, mouth: jaw ? 'jaw' : mouth(t), eyes: jaw ? 'wide' : 'n', blink: blink(t), brows: jaw ? [-10, -10] : [0, 0], browUp: jaw ? [16, 16] : [0, 0], headY: jaw ? -10 * spring(kDrop) : 0,
      arms: jaw ? [[-40, -60], [60, 110]] : [[20, 60], [40, 110]], bob: bob(t) });
    const sx = lerp(1300, 820, out(kCome)); const walk = kCome > 0 && kCome < 1 ? Math.sin(t * 16) : 0;
    D.person(g, 'simo', { x: sx, y: 1560, s: 1.3, face: -1, mouth: 'sneaky', eyes: 'half', blink: blink(t, 1), legs: [[-18 * walk, 0], [18 * walk, 0]], bob: Math.abs(walk) * -6, arms: [[-10, -10], [-20 - 50 * out(kPaper) * (1 - kTxt * .6), -40 - 30 * out(kPaper)]] });
    D.desk(g, 0, 1180, 1080, 420);
    D.mug(g, 180, 1186, 1.2);
    D.laptopBack(g, 640, 1186, .72, {});
    if (kPaper > 0) { const px = lerp(780, 610, out(kPaper)); D.paperNote(g, px, 1235, .95, -.06, TEXT.note, kTxt); }
    if (kTxt > .3) D.burst(g, 610, 1235, 200, 12, seg(t, at('L4/Anass2024'), at('L4/Anass2024') + .6), '#FFD23F');
    if (jaw) { D.qmark(g, 250, 640, .8, kDrop, '!', '#FF4040'); D.qmark(g, 330, 610, .6, kDrop, '!', '#FF4040'); }
    // camera: wide, then onto the note, then onto Anass's face
    const f = jaw ? [360, 800] : kPaper > 0 ? [620, 1150] : [560, 1000];
    return { focus: f, zoom: jaw ? 1.45 : kPaper > 0 ? 1.3 : 1.05, ease: .25 };
  };
  SCN.robot = (t, s) => {   // "سولتو كيفاش؟" panic → Simo points at his laptop → scary AI robot head
    const kShow = K(t, 'L5/laptop', .4), kAI = K(t, 'L5/AI', .5), kBad = K(t, 'L5/خطير', .3);
    if (kShow <= 0) { // Anass panicking, big "?"
      g.drawImage(OFFICE, -150, -100); D.vignette(g, .3);
      D.person(g, 'anass', { x: 540, y: 1700, s: 1.8, face: 1, mouth: mouth(t) || 'o', eyes: 'wide', look: [0, 0], arms: [[-150, -165], [150, 165]], sweat: (t * 1.4) % 1, brows: [-12, -12], browUp: [10, 14], bob: Math.sin(t * 22) * 3 });
      D.qmark(g, 820, 560, 1.4 * back(K(t, 'L5/كيفاش', .4)), 1); D.qmark(g, 280, 520, 1 * back(K(t, ['L5/كيفاش', .15], .4)), 1);
      return { focus: [540, 820], zoom: 1.05 };
    }
    g.drawImage(OFFICE, -820, 0);
    D.person(g, 'simo', { x: 820, y: 1580, s: 1.35, face: -1, mouth: 'sneaky', eyes: 'half', point: 1, arms: [[-10, -10], [-70, -95]], blink: blink(t) });
    D.desk(g, 0, 1150, 1080, 420);
    laptopFront(g, 420, 1160, 560, (gg, w, h) => { if (kAI > 0) robotFace(gg, w, h, kAI, t); else { gg.fillStyle = '#20222B'; gg.fillRect(0, 0, w, h); gg.font = `700 30px ${FONTS.mono}`; gg.fillStyle = '#46F08B'; gg.textAlign = 'left'; gg.textBaseline = 'middle'; ['> loading model...', '> keys: 26', '> mic: ready'].forEach((l, i) => gg.fillText(l.slice(0, Math.floor((t - at('L5/laptop')) * 30)), 24, 50 + i * 46)); } });
    if (kBad > 0) { g.save(); g.globalAlpha = .25 * (1 - seg(t, at('L5/خطير'), at('L5/خطير') + .6)); g.fillStyle = '#FF2020'; g.fillRect(0, 0, 1080, 1920); g.restore(); chip(g, 420, 520, 'AI', kBad, '#fff', '#E5383B', 70); }
    return { focus: kAI > 0 ? [420, 980] : [560, 1000], zoom: kAI > 0 ? 1.45 + .1 * out(kBad) : 1.1, shake: kBad > 0 ? (1 - seg(t, at('L5/خطير'), at('L5/خطير') + .5)) * 14 : 0, ease: .3 };
  };
  SCN.board = (t, s) => {   // whiteboard: a key → a click → a mic → a sound wave
    whiteboard(g);
    const kKey = K(t, 'L6/حرف', .6), kClick = K(t, 'L6/click', .4), kMic = K(t, 'L6/mic', .6), kWave = K(t, 'L6/موجة', .9);
    marker(g, [[330, 360], [750, 360]], seg(t - s.t0, .05, .5), 6, '#9AA0AC');
    if (t - s.t0 > .1) { g.save(); g.globalAlpha = seg(t - s.t0, .1, .4); g.font = `800 64px ${FONTS.ar}`; g.fillStyle = '#1F3A8A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('كيفاش خدام؟', 540, 320); g.restore(); }
    // key (marker drawing)
    marker(g, [[150, 520], [330, 520], [330, 690], [150, 690], [150, 520]], kKey, 12); if (kKey > .6) { g.font = `800 90px ${FONTS.ui}`; g.fillStyle = '#1F3A8A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = clamp((kKey - .6) * 3); g.fillText('A', 240, 608); g.globalAlpha = 1; }
    if (kClick > 0) { D.burst(g, 380, 450, 90, 9, .2 + .3 * kClick, '#FFD23F'); g.save(); g.globalAlpha = clamp(kClick * 3); g.font = `900 56px ${FONTS.ui}`; g.fillStyle = '#E5383B'; g.textAlign = 'center'; g.fillText('click!', 390, 400); g.restore(); }
    marker(g, [[360, 605], [470, 605]], kMic * 2, 10, '#E5383B'); marker(g, [[450, 585], [472, 605], [450, 625]], kMic * 2 - .5, 10, '#E5383B');
    // mic
    if (kMic > 0) { g.save(); g.globalAlpha = clamp(kMic * 2); D.micIcon(g, 560, 600, 1.6 * back(kMic), '#1F3A8A'); g.restore(); }
    marker(g, [[640, 605], [700, 605]], kWave * 3, 10, '#E5383B'); marker(g, [[680, 585], [702, 605], [680, 625]], kWave * 3 - .5, 10, '#E5383B');
    marker(g, wavePts(720, 960, 605, 70, 160), kWave, 7, '#0E7C66');
    if (kWave > .8) chip(g, 840, 760, 'موجة', (kWave - .8) * 5, '#fff', '#0E7C66', 40);
    // Simo, the teacher, with a marker
    D.person(g, 'simo', { x: 200 + 40 * Math.sin(t * .8), y: 1330, s: .95, face: 1, mouth: 'smirk', eyes: 'n', blink: blink(t), arms: [[-10, -10], [120 + 15 * Math.sin(t * 6), 150]], hold: (gg, h) => { line(gg, [h, [h[0] + 30, h[1] - 30]], 14, '#1F3A8A'); } });
    const fx = kWave > 0 ? 780 : kMic > 0 ? 560 : 300;
    return { focus: [fx, 760], zoom: 1.0, ease: .35 };
  };
  SCN.slices = (t, s) => {   // the wave chopped into slices that line up into a glowing spectrogram
    g.fillStyle = '#14121C'; g.fillRect(0, 0, 1080, 1920);
    const kCut = K(t, 'L7/كيقطع', .9), kSep = K(t, 'L7/صغار', .6), kTurn = K(t, 'L7/كيحولها', 1.2), kName = K(t, 'L7/spectrogram', .4);
    const N = 9, x0 = 90, x1 = 990, y = 640, wv = wavePts(x0, x1, y, 110, 260, 2);
    for (let i = 0; i < N; i++) { const a = x0 + (x1 - x0) * i / N, b = x0 + (x1 - x0) * (i + 1) / N; const gap = out(kSep) * 18, cx = (a + b) / 2;
      const pts = wv.filter(p => p[0] >= a && p[0] <= b); const ty = lerp(0, 380, ease(clamp(kTurn * 1.4 - i * .05)));
      g.save(); g.translate((i - (N - 1) / 2) * gap, ty); g.globalAlpha = 1 - clamp(kTurn * 1.5 - i * .05) * .9;
      rr(g, a + 3, y - 150, b - a - 6, 300, 10); g.fillStyle = 'rgba(125,240,255,.06)'; g.fill(); line(g, pts, 7, '#7DF0FF'); g.restore(); }
    if (kCut > 0) { for (let i = 1; i < N; i++) { const x = x0 + (x1 - x0) * i / N, p = clamp(kCut * 1.6 - i * .07); if (p <= 0) continue; g.save(); g.setLineDash([18, 14]); line(g, [[x, y - 180], [x, y - 180 + 360 * p]], 6, '#FFD23F'); g.restore(); }
      const kx = lerp(x0, x1, clamp(kCut)); g.save(); g.translate(kx, y - 210); g.rotate(.3); g.fillStyle = '#E8ECF2'; g.beginPath(); g.moveTo(-14, -60); g.lineTo(14, -60); g.lineTo(10, 40); g.lineTo(0, 64); g.lineTo(-10, 40); g.closePath(); g.fill(); ink(g, 5); rr(g, -18, -110, 36, 54, 8); g.fillStyle = '#8B4DFF'; g.fill(); ink(g, 5); g.restore(); }
    // the spectrogram picture builds column by column
    if (kTurn > 0) { const sx = 90, sy = 900, sw = 900, sh = 420; g.save(); g.shadowColor = '#FF8A3D'; g.shadowBlur = 60 * kName; rr(g, sx - 12, sy - 12, sw + 24, sh + 24, 18); g.fillStyle = '#0B0A12'; g.fill(); g.restore();
      g.save(); rr(g, sx, sy, sw, sh, 10); g.clip(); spectro(g, sx, sy, sw, sh, 60, kTurn, 3); g.restore(); rr(g, sx - 12, sy - 12, sw + 24, sh + 24, 18); ink(g, 6, kName > 0 ? '#FFD23F' : '#4A4560');
      g.font = `600 26px ${FONTS.ui}`; g.fillStyle = '#9EA2B3'; g.textAlign = 'left'; g.fillText('Hz', sx - 4, sy - 34); g.textAlign = 'right'; g.fillText('time →', sx + sw, sy + sh + 46); }
    chip(g, 540, 1330 - 30, TEXT.spectro, kName, C.ink, '#FFD23F', 56);
    return { focus: [540, lerp(640, 1050, out(kTurn))], zoom: 1 + .1 * out(kName), ease: .3 };
  };
  SCN.er = (t, s) => {   // Anass squints, "?" over his head, E and R side by side
    g.drawImage(OFFICE, -500, -200); D.vignette(g, .35);
    const kE = K(t, 'L8/E', .4), kR = K(t, 'L8/R', .4);
    D.person(g, 'anass', { x: 540, y: 1850, s: 2.0, face: 1, eyes: 'squint', mouth: mouth(t), brows: [14, -12], browUp: [0, 8], look: [0, 0], tilt: -6, arms: [[-14, -8], [25, 172]], armLen: [80, 82], bob: bob(t, 0, 2) });
    D.qmark(g, 300, 520, .9 * back(seg(t - s.t0, .1, .5)), 1); D.qmark(g, 800, 480, 1.1 * back(seg(t - s.t0, .4, .8)), 1); D.qmark(g, 560, 380, .7 * back(seg(t - s.t0, .7, 1.1)), 1);
    if (kE > 0) D.keycap(g, 300, 1260, 1.7 * back(kE), 'E', { glow: '#4DA3FF' });
    if (kR > 0) D.keycap(g, 780, 1260, 1.7 * back(kR), 'R', { glow: '#FF6B8A' });
    if (kR > 0) D.qmark(g, 540, 1260, .7 * back(K(t, ['L8/R', .2], .3)), 1, '≠', '#FFFFFF');
    return { focus: [540, kE > 0 ? 1050 : 820], zoom: 1.0 + .06 * Math.sin((t - s.t0) * 1.3), ease: .4 };
  };
  SCN.prints = (t, s) => {   // keyboard: E and R sit in different places, the laptop shakes differently → two different stripe patterns
    g.fillStyle = '#1E2030'; g.fillRect(0, 0, 1080, 1920);
    const kShake = K(t, 'L9/كيهز', .3), kPrint = K(t, 'L9/بصمة', 1.0);
    const press = { 'E!': '#BFE0FF', 'R!': '#FFD0DA', E: Math.max(0, Math.sin(t * 9)) , R: Math.max(0, Math.sin(t * 9 + 2)) };
    const shx = kShake > 0 ? Math.sin(t * 50) * 6 * (1 - kPrint) : 0, shy = kShake > 0 ? Math.cos(t * 43) * 4 * (1 - kPrint) : 0;
    g.save(); g.translate(shx, shy); const kb = D.keyboardTop(g, 90, lerp(760, 460, out(kPrint)), 900, null, press); g.restore();
    const [ex, ey] = kb.pos('E'), [rx, ry] = kb.pos('R');
    for (const [x, y, c, ch] of [[ex, ey, '#4DA3FF', 'E'], [rx, ry, '#FF6B8A', 'R']]) { g.save(); g.shadowColor = c; g.shadowBlur = 30; g.beginPath(); g.arc(x + shx, y + shy, 56, 0, TAU); g.lineWidth = 8; g.strokeStyle = c; g.stroke(); g.restore(); }
    if (kShake > 0 && kPrint <= 0) { D.motionLines(g, 70, 900, 3, 50, -1, .8, '#9EA2B3'); D.motionLines(g, 1010, 900, 3, 50, 1, .8, '#9EA2B3'); chip(g, 540, 600, '〰 laptop 〰', kShake, '#fff', C.ink, 44); }
    // the two prints
    if (kPrint > 0) { fingerprint(g, 300, 1100, 170, 0, '#4DA3FF', kPrint); fingerprint(g, 780, 1100, 170, 1, '#FF6B8A', clamp(kPrint * 1.2 - .1));
      D.keycap(g, 300, 880, .9, 'E'); D.keycap(g, 780, 880, .9, 'R'); line(g, [[ex, ey + 50], [300, 830]], 4, 'rgba(77,163,255,.6)'); line(g, [[rx, ry + 50], [780, 830]], 4, 'rgba(255,107,138,.6)'); }
    return { focus: [540, kPrint > 0 ? 950 : 860], zoom: 1.0, ease: .35 };
  };
  SCN.smug = (t, s) => {   // Anass leans back, arms crossed, smug → IMPOSSIBLE stamp
    g.drawImage(OFFICE, -400, 0); D.vignette(g, .25);
    const kThink = K(t, 'L10/خاصو', .5), kNo = K(t, 'L10/مستحيل', .5);
    // office chair back
    rr(g, 330, 880, 380, 520, 60); g.fillStyle = '#3A3F52'; g.fill(); ink(g, 7);
    D.person(g, 'anass', { x: 540, y: 1700, s: 1.6, face: 1, lean: -10, eyes: 'half', mouth: talking(t) ? mouth(t) : 'smirk', blink: blink(t), brows: [6, -8], browUp: [0, 6], look: [4, 2], arms: [[55, 95], [-55, -95]], armLen: [80, 90], bob: bob(t, 0, 2) });
    D.desk(g, 0, 1420, 1080, 400);
    if (kThink > 0) { const k = back(kThink); g.save(); g.translate(690, 500); g.scale(k * .92, k * .92);
      for (const [x, y, r] of [[-200, 250, 18], [-150, 190, 28]]) { dot(g, x, y, r, '#fff'); g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, 5); }
      g.beginPath(); g.ellipse(0, 0, 230, 160, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); ink(g, 6);
      g.save(); g.translate(-90, -10); g.scale(.5, .5); rr(g, -120, -120, 240, 200, 40); g.fillStyle = '#7C8596'; g.fill(); ink(g, 7); for (const ex of [-48, 48]) dot(g, ex, -50, 22, '#FF3030'); g.restore();
      line(g, [[-10, -10], [40, -10]], 8); line(g, [[25, -24], [42, -10], [25, 4]], 8);
      g.save(); g.translate(120, -10); g.scale(.55, .55); D.keyboardTop(g, -150, -60, 300, ['QWER', 'ASD'], {}); g.restore();
      g.font = `800 34px ${FONTS.ar}`; g.fillStyle = C.ink; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText('نفس الـkeyboard ديالي', 0, 100); g.restore(); }
    D.stamp(g, 540, 760, 1, TEXT.impossible, kNo);
    return { focus: [540, kNo > 0 ? 800 : 900], zoom: 1, shake: kNo > 0 ? (1 - seg(t, at('L10/مستحيل'), at('L10/مستحيل') + .45)) * 22 : 0, ease: .3 };
  };
  SCN.flash = (t, s) => {   // "حتى عقلت" realisation → grey flashback: Friday, Anass lends Simo his PC, a weather app on screen
    const kRem = K(t, 'L11/عقلت', .3), kFri = K(t, 'L11/الجمعة', .4), kLend = K(t, 'L11/سلفتو', .8), kW = K(t, 'L11/weather', .4);
    if (kFri <= 0) { g.drawImage(OFFICE, -400, 0); D.person(g, 'anass', { x: 540, y: 1800, s: 1.9, face: 1, eyes: 'wide', mouth: mouth(t) || 'o', look: [0, -2], brows: [-10, -10], browUp: [16, 16], arms: [[-14, -8], [14, 8]] });
      D.qmark(g, 540, 430, 1.2 * back(kRem), 1, '!', '#FF4040'); return { focus: [540, 850], zoom: 1 + .15 * out(kRem) }; }
    g.drawImage(OFFICE, -620, 0);
    // calendar page on the wall
    g.save(); g.translate(250, 560); g.rotate(-.06); rr(g, -130, -150, 260, 300, 14); g.fillStyle = '#fff'; g.fill(); ink(g, 6); rr(g, -130, -150, 260, 80, 14); g.fillStyle = '#E5383B'; g.fill(); ink(g, 6);
    g.font = `800 56px ${FONTS.ar}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(TEXT.friday, 0, -108); g.font = `900 130px ${FONTS.ui}`; g.fillStyle = C.ink; g.fillText('5', 0, 40); g.restore();
    const hx = lerp(470, 640, out(kLend));
    D.person(g, 'anass', { x: 290, y: 1440, s: 1.3, face: 1, mouth: 'smirk', eyes: 'n', blink: blink(t), arms: [[-10, -10], [70, 80]] });
    D.person(g, 'simo', { x: 810, y: 1440, s: 1.3, face: -1, mouth: 'sneaky', eyes: 'half', blink: blink(t, 1), arms: [[-10, -10], [-60, -80]] });
    D.desk(g, 0, 1230, 1080, 380);
    laptopFront(g, hx, 1240, 300, (gg, w, h) => { if (kW > 0) weatherApp(gg, w, h); else { gg.fillStyle = '#2C4F8A'; gg.fillRect(0, 0, w, h); } });
    if (kW > 0) chip(g, hx, 900, TEXT.weather + ' ☀', kW, C.ink, '#BFE0FF', 40);
    return { focus: kW > 0 ? [hx, 1050] : [540, 1000], zoom: kW > 0 ? 1.3 : 1.05, ease: .35, grey: 1, flashIn: at('L11/الجمعة') };
  };
  SCN.record = (t, s) => {   // Simo alone at the PC, phone close to the keyboard, recording each key
    g.fillStyle = '#1C1E28'; g.fillRect(0, 0, 1080, 1920);
    const lt = t - s.t0; const order = 'RTYUFGHJVBN'; const ci = Math.floor(lt * 5.5) % order.length, ch = order[ci];
    const press = { [ch]: 1, [ch + '!']: '#FFE38A' };
    D.person(g, 'simo', { x: 540, y: 1000, s: 1.15, face: 1, eyes: 'half', mouth: 'sneaky', look: [4, 8], blink: blink(t), arms: [[-10, -10], [40, 60]], bob: bob(t, 0, 2) });
    g.fillStyle = 'rgba(28,30,40,.0)';
    const kb = D.keyboardTop(g, 90, 900, 900, null, press);
    const [kx, ky] = kb.pos(ch);
    D.phone(g, kx + 20, ky - 160, 1.25, -.15, (Math.floor(t * 2) % 2) ? 1 : .3);
    g.save(); g.font = `900 120px ${FONTS.ui}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const p = (lt * 5.5) % 1; g.globalAlpha = 1 - p; g.lineWidth = 14; g.strokeStyle = C.ink; g.strokeText(ch, kx, ky - 330 - p * 60); g.fillStyle = '#FFD23F'; g.fillText(ch, kx, ky - 330 - p * 60); g.restore();
    D.soundWave(g, kx + 60, ky - 40, .7, lt * 2, '#FF6B6B');
    // a grey night lamp glow
    const lg = g.createRadialGradient(540, 300, 20, 540, 300, 900); lg.addColorStop(0, 'rgba(255,230,160,.18)'); lg.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = lg; g.fillRect(0, 0, 1080, 1920);
    return { focus: [540, 900], zoom: 1.0, ease: .4, grey: 1 };
  };
  SCN.mute = (t, s) => {   // back in colour: Anass clicks mute, Simo's mic goes grey, Simo sad; "ونتا؟" to camera
    const kClick = K(t, 'L13/mute', .25), kSad = K(t, ['L13/mute', .3], .4), kYou = K(t, 'L13/ونتا', .35);
    if (kYou > 0) { g.drawImage(OFFICE, -400, -100); D.vignette(g, .3);
      D.person(g, 'anass', { x: 540, y: 1900, s: 2.1, face: 1, eyes: 'n', mouth: mouth(t) || 'smirk', look: [-2, -2], blink: blink(t), brows: [0, 10], browUp: [10, 0], arms: [[-14, -8], [150, 175]], point: 1, armLen: [94, 60] });
      D.qmark(g, 820, 520, 1.2 * back(kYou), 1); return { focus: [540, 860], zoom: 1 + .06 * out(kYou) }; }
    callBG(g);
    tile(g, 60, 290, 960, 500, 'anass', { face: 1, mouth: mouth(t), eyes: 'n', blink: blink(t), look: [4, 3], brows: [0, -6] }, { name: TEXT.names.anass + ' (you)', mic: kClick > 0 ? 'off' : 'on', wall: '#3D4A3F' });
    tile(g, 60, 810, 960, 370, 'simo', { fx: .34, face: -1, eyes: kSad > 0 ? 'n' : 'wide', mouth: kSad > 0 ? 'sad' : 'sneaky', brows: kSad > 0 ? [-18, -18] : [-8, -14], headY: 14 * out(kSad), tilt: -6 * out(kSad) },
      { name: TEXT.names.simo, mic: kSad > 0 ? 'grey' : 'on', wall: kSad > 0 ? '#3A3A44' : '#5A4870', front: simoLap(kSad > 0 ? '#7D808C' : '#46F08B') });
    toolbar(g, 160, 1196, 760, 100, { mic: kClick > 0 ? 'off' : 'on', t });
    const bx = 160 + 76, by = 1196 + 42; const cp = clamp((t - s.t0) / Math.max(.3, at('L13/mute') - s.t0));
    cursor(g, lerp(700, bx, ease(cp)), lerp(1100, by, ease(cp)), 1.2, kClick > 0 && kClick < 1 ? 1 : 0);
    if (kClick > 0) D.burst(g, bx, by, 80, 9, seg(t, at('L13/mute'), at('L13/mute') + .5), '#FFFFFF');
    if (kSad > 0) { g.save(); g.globalAlpha = clamp(kSad * 2); g.font = `700 60px ${FONTS.ui}`; g.fillStyle = '#9EA2B3'; g.textAlign = 'center'; g.fillText('🔇', 900, 900); g.restore(); }
    return { focus: kSad > 0 ? [540, 1000] : [540, 1000], zoom: kSad > 0 ? 1.12 : 1.04, ease: .35 };
  };
  SCN.comment = (t, s) => {   // comment box: "keyboard" typed in, then the reply flies out
    g.fillStyle = '#F3EEF9'; g.fillRect(0, 0, 1080, 1920);
    const kType = K(t, 'L14/keyboard', 1.0), kSend = K(t, 'L14/ونصيفط', .8);
    // a generic post card with a comment field
    rr(g, 80, 330, 920, 820, 34); g.fillStyle = '#fff'; g.fill(); ink(g, 5);
    dot(g, 160, 410, 44, C.violet); g.save(); g.translate(160, 430); g.scale(.36, .36); D.drawHead(g, 'anass', [0, -40], 1, { mouth: 'smirk' }); g.restore();
    g.font = `800 34px ${FONTS.ui}`; g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('anass.savvy', 225, 395); g.font = `500 26px ${FONTS.ui}`; g.fillStyle = '#8A8D99'; g.fillText('Comments', 225, 432);
    for (let i = 0; i < 3; i++) { dot(g, 150, 540 + i * 110, 30, ['#FFB020', '#4DA3FF', '#46C37B'][i]); rr(g, 200, 520 + i * 110, 420 - i * 80, 22, 11); g.fillStyle = '#E6E2EE'; g.fill(); rr(g, 200, 552 + i * 110, 300 - i * 40, 18, 9); g.fill(); }
    rr(g, 110, 900, 860, 120, 60); g.fillStyle = '#F4F2F8'; g.fill(); ink(g, 4);
    const txt = TEXT.comment.slice(0, Math.round(TEXT.comment.length * kType)); g.font = `700 56px ${FONTS.ui}`; g.fillStyle = C.ink; g.textAlign = 'left'; g.fillText(txt || 'Add a comment…', 160, 962); if (!txt) { g.fillStyle = '#A9A6B4'; g.fillText('Add a comment…', 160, 962); }
    if (kType > 0 && Math.floor(t * 4) % 2) { const w = g.measureText(txt).width; line(g, [[166 + w, 930], [166 + w, 994]], 4, C.violet); }
    dot(g, 900, 960, 44, kType >= 1 ? C.violet : '#C9C5D4'); g.save(); g.translate(900, 960); g.beginPath(); g.moveTo(-18, -18); g.lineTo(22, 0); g.lineTo(-18, 18); g.lineTo(-10, 0); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore();
    if (kSend > 0) { const p = out(kSend); g.save(); g.translate(lerp(900, 880, p), lerp(960, 300, p)); g.rotate(-.5); g.scale(1.6, 1.6); g.beginPath(); g.moveTo(-30, -24); g.lineTo(34, 0); g.lineTo(-30, 24); g.lineTo(-18, 0); g.closePath(); g.fillStyle = C.violet; g.fill(); ink(g, 4); g.restore();
      chip(g, 540, 1180, 'DM ✉', kSend, '#fff', C.violet, 46); }
    D.person(g, 'anass', { x: 540, y: 2330, s: 1.3, face: 1, mouth: mouth(t), eyes: 'n', blink: blink(t), point: 1, arms: [[-14, -8], [135, 150]], noShadow: true });
    return { focus: [540, kSend > 0 ? 800 : 960], zoom: kSend > 0 ? 1 : 1.12, ease: .35 };
  };
  SCN.project = (t, s) => {   // "you can use this system in your own project"
    g.drawImage(OFFICE, -300, 0); D.vignette(g, .25);
    const kP = K(t, 'L15/بروجي', .5), k0 = seg(t - s.t0, 0, .4);
    D.person(g, 'anass', { x: 540, y: 1640, s: 1.5, face: 1, mouth: mouth(t), eyes: 'n', blink: blink(t), arms: [[-60, -100], [60, 100]], bob: bob(t) });
    D.desk(g, 0, 1380, 1080, 420);
    laptopFront(g, 540, 1390, 420, (gg, w, h) => { gg.fillStyle = '#20222B'; gg.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) { rr(gg, 30, 30 + i * 52, 200 + rnd(i) * 160, 26, 8); gg.fillStyle = ['#8B4DFF', '#4DA3FF', '#46C37B', '#FFB020', '#FF6B8A'][i]; gg.fill(); }
      spectro(gg, w * .55, 30, w * .4, h * .6, 18, 1, 5); });
    // project folder pops above
    if (k0 > 0) { const k = back(k0); g.save(); g.translate(540, 560); g.scale(k, k);
      rr(g, -170, -130, 120, 40, 12); g.fillStyle = '#E8A93A'; g.fill(); ink(g, 6); rr(g, -170, -110, 340, 230, 20); g.fillStyle = '#FFCB5C'; g.fill(); ink(g, 6);
      D.micIcon(g, -60, 10, 1.1, C.ink); D.soundWave(g, 10, 10, .7, t, C.violet); g.restore(); }
    chip(g, 540, 330, 'بروجي ديالك', kP, '#fff', C.violet, 48);
    if (kP > 0) for (let i = 0; i < 5; i++) D.sparkle(g, 540 + Math.cos(i * 1.3) * 240, 560 + Math.sin(i * 1.3) * 160, 22, kP * (.6 + .4 * Math.sin(t * 6 + i)));
    return { focus: [540, 900], zoom: 1.05 + .06 * kP };
  };
  SCN.follow = (t, s) => {   // big Follow button + "Tech & Business", Anass waves
    const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#2B1B4E'); bg.addColorStop(1, '#5B3E8F'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 14; i++) D.sparkle(g, rnd(i) * 1080, 250 + rnd(i + 9) * 1100, 8 + rnd(i + 3) * 10, .3 + .3 * Math.sin(t * 3 + i));
    const kF = K(t, 'L16/follow', .3), kT = K(t, 'L16/Tech', .35), kB = K(t, 'L16/Business', .35), k0 = seg(t - s.t0, 0, .4);
    D.person(g, 'anass', { x: 540, y: 1300, s: 1.3, face: 1, mouth: mouth(t) || 'grin', eyes: kF > 0 ? 'happy' : 'n', blink: blink(t), arms: [[-14, -8], [150 + Math.sin(t * 10) * 18, 150]], bob: bob(t), noShadow: false });
    const done = kF >= 1; const bw = 520, bh = 130, by = 380;
    g.save(); g.translate(540, by); const sc = back(k0) * (1 - (kF > 0 && kF < 1 ? .08 : 0)); g.scale(sc, sc); g.shadowColor = C.violet; g.shadowBlur = 40;
    rr(g, -bw / 2, -bh / 2, bw, bh, 30); g.fillStyle = done ? '#FFFFFF' : C.violet; g.fill(); g.shadowBlur = 0; ink(g, 6);
    g.font = `900 66px ${FONTS.ui}`; g.fillStyle = done ? C.violet : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(done ? 'Following ✓' : TEXT.follow, 0, 4); g.restore();
    if (kF > 0) cursor(g, 600, by + 20, 1.3, kF < 1 ? 1 : 0);
    if (kT > 0 || kB > 0) chip(g, 540, 560, TEXT.niche, Math.max(kT, 0), C.ink, '#FFD23F', 54);
    return { focus: [540, 900], zoom: 1 };
  };

  // ======================================================= render
  const camState = { z: 1, x: 540, y: 960 };
  async function renderAt(t) {
    const s = SC.find(x => t >= x.t0 && t < x.t1) ?? SC.at(-1);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
    // draw the scene into the canvas with a camera: punch-ins on cuts + the scene's focus/zoom
    const ci = s.cuts.filter(c => c <= t).length - 1, cutT = s.cuts[ci];
    const punch = [[1, 0, 0], [1.06, -20, -14], [1.04, 24, 8], [1.07, 0, -20]][ci % 4];
    // dry-run the scene to learn its camera (draw happens below inside the transform)
    g.save(); const cam0 = SCN[s.id](t, s); g.restore();
    const zoom = (cam0.zoom ?? 1) * punch[0], [fx, fy] = cam0.focus ?? [540, 960];
    const pin = 1 + .06 * (1 - out(seg(t, s.t0, s.t0 + .25)));      // small zoom-out settle on each scene cut
    const sh = cam0.shake ? [Math.sin(t * 61) * cam0.shake, Math.cos(t * 53) * cam0.shake] : [0, 0];
    g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.translate(540 + punch[1] + sh[0], 860 + punch[2] + sh[1]); g.scale(zoom * pin, zoom * pin); g.translate(-fx, -fy);
    // clamp so the frame never shows outside the 1080×1920 art
    g.restore();
    const Z = zoom * pin; let ox = 540 + punch[1] - fx * Z, oy = 860 + punch[2] - fy * Z;
    ox = Math.min(0, Math.max(1080 - 1080 * Z, ox)); oy = Math.min(0, Math.max(1920 - 1920 * Z, oy));
    g.save(); g.setTransform(Z, 0, 0, Z, ox + sh[0], oy + sh[1]); SCN[s.id](t, s); g.restore();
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
    if (cw.length && t < END - .1) {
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
