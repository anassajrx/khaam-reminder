// Porsche Doppler reel: 21 scenes, one per spoken line. Canvas 2D only.
// init(canvas, io) → { duration, renderAt(t), events }   (io: mk, load(json), img(file))
import { COLORS as C, FONTS as F, CAPTION, KEYWORDS, LINES } from './config.js';
import { stick, clamp, lerp, seg, ease, out, rr, rnd } from './draw.js';

const INK = C.ink, OR = C.orange, TAU = Math.PI * 2;
const back = k => { k = clamp(k); return 1 - Math.pow(1 - k, 4); };
const dir = t => { const m = String(t).match(/[A-Za-z\u0600-\u06FF]/); return m && /[\u0600-\u06FF]/.test(m[0]) ? 'rtl' : 'ltr'; };

// ------------------------------------------------------------ sketch kit (Excalidraw-like)
function path(g, pts, k, w = 6, col = INK) {
  if (k <= 0 || pts.length < 2) return;
  let L = 0; const d = [0]; for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(L); }
  const lim = L * clamp(k);
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    if (d[i] <= lim) g.lineTo(pts[i][0], pts[i][1]);
    else { const r = (lim - d[i - 1]) / (d[i] - d[i - 1] || 1); g.lineTo(lerp(pts[i - 1][0], pts[i][0], r), lerp(pts[i - 1][1], pts[i][1], r)); break; }
  }
  g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
}
function sl(g, x1, y1, x2, y2, k, o = {}) {           // sketchy line, two passes
  const sd = o.seed ?? (x1 * 3 + y2), w = o.w ?? 6, col = o.col ?? INK, len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / (len || 1), ny = (x2 - x1) / (len || 1);
  for (let p = 0; p < (o.single ? 1 : 2); p++) {
    const bow = (rnd(sd + p * 7) - .5) * Math.min(10, len * .03), off = (rnd(sd + p * 11) - .5) * 3, pts = [];
    for (let i = 0; i <= 20; i++) { const u = i / 20, b = Math.sin(u * Math.PI) * bow; pts.push([lerp(x1, x2, u) + nx * (b + off), lerp(y1, y2, u) + ny * (b + off)]); }
    path(g, pts, clamp(k * 1.15 - p * .15), p ? w * .55 : w, col);
  }
}
function sc(g, cx, cy, rx, ry, k, o = {}) {            // sketchy ellipse / circle, a bit over one turn
  const sd = o.seed ?? cx, pts = [], a0 = -2.2 + rnd(sd) * .6;
  for (let i = 0; i <= 64; i++) { const u = i / 64, a = a0 + u * TAU * 1.08, wob = 1 + (rnd(sd + i * .37) - .5) * .03 + u * .04; pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob]); }
  path(g, pts, k, o.w ?? 7, o.col ?? INK);
}
function sa(g, x1, y1, x2, y2, k, o = {}) {            // sketchy arrow
  sl(g, x1, y1, x2, y2, clamp(k / .8), o);
  if (k > .8) { const kk = seg(k, .8, 1), a = Math.atan2(y2 - y1, x2 - x1), L = o.head ?? 26;
    for (const s of [1, -1]) sl(g, x2, y2, x2 - Math.cos(a + s * .5) * L * kk, y2 - Math.sin(a + s * .5) * L * kk, 1, { ...o, single: true, seed: (o.seed ?? 1) + s }); }
}
function wr(g, text, x, y, size, k, o = {}) {         // handwriting: revealed along the writing direction, pen dot at the edge
  if (k <= 0) return 0;
  g.save(); g.font = `${o.weight ?? 700} ${size}px ${o.font ?? F.hand}`; g.textBaseline = 'middle';
  const w = g.measureText(text).width, al = o.align ?? 'center', rtl = o.rtl ?? dir(text) === 'rtl';
  const x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  g.textAlign = 'left'; g.direction = rtl ? 'rtl' : 'ltr';
  g.beginPath(); const rw = w * clamp(k) + 4; if (rtl) g.rect(x0 + w - rw, y - size, rw + 6, size * 2); else g.rect(x0 - 6, y - size, rw + 6, size * 2); g.clip();
  g.fillStyle = o.col ?? INK; g.fillText(text, x0, y + (o.dy ?? 0)); g.restore();
  return w;
}
function hl(g, x, y, w, h, k, col = C.hl) {             // highlighter swipe
  if (k <= 0) return; g.save(); g.fillStyle = col; g.beginPath(); const ww = w * out(k);
  g.moveTo(x, y + 4); g.lineTo(x + ww, y); g.lineTo(x + ww + 4, y + h - 3); g.lineTo(x - 2, y + h); g.closePath(); g.fill(); g.restore();
}
function shadowCard(g, x, y, w, h, r, fill, a = 1, sh = .14) {
  g.save(); g.globalAlpha *= a; g.shadowColor = `rgba(60,40,20,${sh})`; g.shadowBlur = 44; g.shadowOffsetY = 14; rr(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); g.restore();
}
function board(g, x, y, w, h, a = 1) {
  shadowCard(g, x, y, w, h, 34, '#FFFFFF', a);
  g.save(); g.globalAlpha *= a * .5; g.fillStyle = '#D9D2C6';
  for (let yy = y + 36; yy < y + h - 20; yy += 36) for (let xx = x + 36; xx < x + w - 20; xx += 36) { g.beginPath(); g.arc(xx, yy, 1.6, 0, TAU); g.fill(); }
  g.restore();
}
function pill(g, text, x, y, o = {}) {
  const size = o.size ?? 46; g.save(); g.font = `800 ${size}px ${o.font ?? F.ar}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.direction = dir(text);
  const w = g.measureText(text).width + size * 1.1, h = size * 1.7, sc_ = o.sc ?? 1;
  g.globalAlpha *= o.a ?? 1; g.translate(x, y); g.scale(sc_, sc_);
  g.shadowColor = 'rgba(40,20,10,.22)'; g.shadowBlur = 24; g.shadowOffsetY = 8; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = o.bg ?? C.dark; g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = o.fg ?? '#fff'; g.fillText(text, 0, size * .06); g.restore(); return w;
}
function txt(g, text, x, y, size, col = INK, o = {}) {
  g.save(); g.font = `${o.weight ?? 700} ${size}px ${o.font ?? F.ui}`; g.textAlign = o.align ?? 'center'; g.direction = dir(text); g.textBaseline = 'middle'; g.globalAlpha *= o.a ?? 1; g.fillStyle = col; g.fillText(text, x, y); g.restore();
}
function cross(g, x, y, r, k, col = C.red) { sl(g, x - r, y - r, x + r, y + r, seg(k, 0, .5), { w: 10, col, seed: x }); sl(g, x + r, y - r, x - r, y + r, seg(k, .5, 1), { w: 10, col, seed: y }); }

// ------------------------------------------------------------ props
function radarIcon(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 7; g.strokeStyle = INK; g.lineCap = 'round';
  g.beginPath(); g.arc(-10, 10, 46, -Math.PI * .95, -Math.PI * .05); g.stroke(); g.beginPath(); g.moveTo(-10, 10); g.lineTo(24, -24); g.stroke();
  for (const r of [18, 32]) { g.beginPath(); g.arc(24, -24, r, -Math.PI * .45, Math.PI * .05); g.stroke(); } g.restore(); }
function gpsIcon(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-40, 0, -40, -46, 0, -46); g.bezierCurveTo(40, -46, 40, 0, 0, 46);
  g.fillStyle = OR; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, -14, 13, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.restore(); }
function carTop(g, x, y, s, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  for (const [wx, wy] of [[-46, -34], [46, -34], [-46, 34], [46, 34]]) { rr(g, wx - 16, wy - 9, 32, 18, 6); g.fillStyle = INK; g.fill(); }
  rr(g, -80, -36, 160, 72, 30); g.fillStyle = '#C9CDD3'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  rr(g, -22, -28, 56, 56, 16); g.fillStyle = '#2B3140'; g.fill(); rr(g, -84, -38, 14, 76, 6); g.fillStyle = INK; g.fill();   // cabin + rear wing
  g.fillStyle = OR; rr(g, 60, -30, 10, 14, 4); g.fill(); rr(g, 60, 16, 10, 14, 4); g.fill(); g.restore(); }
function carSide(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-200, 10); g.quadraticCurveTo(-205, -40, -160, -48); g.lineTo(-90, -58); g.quadraticCurveTo(-40, -120, 40, -112); g.quadraticCurveTo(110, -100, 150, -56);
  g.quadraticCurveTo(210, -46, 212, -10); g.lineTo(210, 10); g.closePath(); g.fillStyle = '#C9CDD3'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.moveTo(-70, -60); g.quadraticCurveTo(-30, -104, 34, -100); g.quadraticCurveTo(90, -92, 118, -60); g.closePath(); g.fillStyle = '#2B3140'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-190, -52); g.lineTo(-200, -88); g.lineTo(-130, -88); g.lineTo(-140, -56); g.fillStyle = INK; g.fill();                     // wing
  for (const wx of [-120, 128]) { g.beginPath(); g.arc(wx, 12, 40, 0, TAU); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(wx, 12, 18, 0, TAU); g.fillStyle = '#8A9099'; g.fill(); }
  g.fillStyle = OR; rr(g, 196, -40, 14, 10, 4); g.fill(); g.restore(); }
function laptop(g, x, y, w, h) {   // screen rect = returned
  shadowCard(g, x, y, w, h, 26, '#1D1B22'); const sx = x + 16, sy = y + 16, sw = w - 32, shh = h - 32;
  g.beginPath(); g.moveTo(x - 50, y + h); g.lineTo(x + w + 50, y + h); g.lineTo(x + w + 20, y + h + 34); g.lineTo(x - 20, y + h + 34); g.closePath(); g.fillStyle = '#C8C3BB'; g.fill();
  rr(g, x + w / 2 - 70, y + h + 2, 140, 12, 6); g.fillStyle = '#A9A39A'; g.fill();
  rr(g, sx, sy, sw, shh, 10); g.fillStyle = '#FBFAF7'; g.fill(); return [sx, sy, sw, shh];
}
function thermo(g, x, y, h, k) { rr(g, x - 22, y, 44, h, 22); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(x, y + h + 18, 38, 0, TAU); g.fillStyle = C.red; g.fill(); g.stroke();
  const fh = (h - 30) * k + 20; rr(g, x - 11, y + h - fh, 22, fh + 10, 11); g.fillStyle = C.red; g.fill(); }
function gauge(g, x, y, r, k) { g.save(); g.translate(x, y);
  g.beginPath(); g.arc(0, 0, r, Math.PI * .8, Math.PI * 2.2); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(0, 0, r - 14, Math.PI * 1.85, Math.PI * 2.2); g.lineWidth = 14; g.strokeStyle = C.red; g.stroke();
  for (let i = 0; i <= 8; i++) { const a = Math.PI * .8 + i / 8 * Math.PI * 1.4; sl(g, Math.cos(a) * (r - 8), Math.sin(a) * (r - 8), Math.cos(a) * (r - 30), Math.sin(a) * (r - 30), 1, { w: 5, single: true, seed: i });
    txt(g, String(i + 1), Math.cos(a) * (r - 58), Math.sin(a) * (r - 58), 30, INK, { font: F.hand }); }
  const a = Math.PI * .8 + k * Math.PI * 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (r - 24), Math.sin(a) * (r - 24)); g.lineWidth = 9; g.strokeStyle = OR; g.lineCap = 'round'; g.stroke();
  g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fillStyle = INK; g.fill(); txt(g, 'rpm ×1000', 0, r * .45, 30, '#777', { font: F.hand }); g.restore(); }
function plate(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.ellipse(0, 0, 70, 24, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(0, -2, 44, 13, 0, 0, TAU); g.lineWidth = 3; g.stroke(); g.beginPath(); g.ellipse(0, -10, 30, 16, 0, Math.PI, TAU); g.fillStyle = OR; g.fill(); g.lineWidth = 5; g.stroke();
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 4, -30); g.quadraticCurveTo(d * 12, -44, d * 4, -58); g.lineWidth = 4; g.strokeStyle = '#999'; g.stroke(); } g.restore(); }

// ------------------------------------------------------------ init
export async function init(c, io) {
  const g = c.getContext('2d');
  const TM = await io.load('timing.json'), ENV = await io.load('env.json');
  const words = TM.words, NL = LINES.length;
  const lineStart = [], lineEnd = [];
  for (let l = 1; l <= NL; l++) { const ws = words.filter(w => w.line === l); lineStart.push(ws[0].s); lineEnd.push(ws.at(-1).e); }
  const VD = ENV.rms.length / 30;
  const duration = Math.max(lineEnd.at(-1) + 1.4, VD + .6);
  const S = i => i === 0 ? 0 : Math.max(lineStart[i] - .25, lineEnd[i - 1] + .02);   // scene i (0-based) starts a beat before its line
  const E = i => i + 1 < NL ? S(i + 1) : duration;
  // word time inside a line: first word of line l containing str
  const W_ = (l, str, off = 0) => { const w = words.find(x => x.line === l && x.w.includes(str)); return (w ? w.s : lineStart[l - 1]) + off; };
  const frames = []; for (let i = 1; i <= 239; i++) frames.push(await io.img(`.rec/frames/${String(i).padStart(4, '0')}.jpg`));
  const spec = await io.img('.rec/spec.png');

  const events = [];
  const ev = (type, t, x = {}) => events.push({ type, t: +t.toFixed(3), ...x });
  for (let i = 1; i < NL; i++) if (![1, 4, 16].includes(i)) ev('whoosh', S(i) + .05);

  // ---------- clip + spectrogram drawing
  function clip(x, y, w, h, ct, a = 1, o = {}) {
    const fi = frames[clamp(Math.floor(ct * 30), 0, frames.length - 1)];
    g.save(); g.globalAlpha *= a; g.shadowColor = 'rgba(40,20,10,.3)'; g.shadowBlur = 50; g.shadowOffsetY = 18; rr(g, x, y, w, h, 34); g.fillStyle = '#000'; g.fill(); g.shadowColor = 'transparent';
    g.clip(); const ir = fi.width / fi.height, r = w / h; let dw = w, dh = h; if (ir > r) dw = h * ir; else dh = w / ir; g.drawImage(fi, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    if (o.rec !== false) { g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, x + 22, y + 22, 128, 46, 23); g.fill(); g.beginPath(); g.arc(x + 48, y + 45, 9, 0, TAU); g.fillStyle = Math.floor(ct * 2) % 2 ? '#FF4B4B' : '#B23'; g.fill(); txt(g, `0:0${Math.floor(ct)}`, x + 104, y + 46, 26, '#fff', { font: F.ui }); }
    g.restore(); g.save(); g.globalAlpha *= a; rr(g, x, y, w, h, 34); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); g.restore();
  }
  // spectrogram card: view = [t0, t1, f0, f1]; returns mappers
  function specCard(x, y, w, h, view, a = 1, reveal = 1, o = {}) {
    const [t0, t1, f0, f1] = view, pad = 64, ix = x + pad + 8, iy = y + 26, iw = w - pad - 30, ih = h - 26 - 58;
    g.save(); g.globalAlpha *= a; shadowCard(g, x, y, w, h, 30, C.dark);
    g.save(); rr(g, ix, iy, iw * reveal, ih, 10); g.clip();
    const sx = t0 / 8 * 900, sw = (t1 - t0) / 8 * 900, sy = (1 - (f1 - 60) / 1040) * 600, sh = (f1 - f0) / 1040 * 600;
    g.drawImage(spec, sx, sy, sw, sh, ix, iy, iw, ih); g.restore();
    const X = t => ix + (t - t0) / (t1 - t0) * iw, Y = f => iy + (f1 - f) / (f1 - f0) * ih;
    const fstep = (f1 - f0) > 600 ? 200 : 100;
    for (let f = Math.ceil(f0 / fstep) * fstep; f <= f1; f += fstep) if (Y(f) > iy + 14 && Y(f) < iy + ih - 6) txt(g, String(f), ix - 12, Y(f), 22, '#B9B3C4', { align: 'right', font: F.ui, weight: 500 });
    const tstep = (t1 - t0) > 4 ? 1 : .5;
    for (let t = Math.ceil(t0 / tstep) * tstep; t <= t1 + 1e-6; t += tstep) if (X(t) > ix + 10 && X(t) < ix + iw - 10) txt(g, (tstep < 1 ? t.toFixed(1) : String(t)) + 's', X(t), iy + ih + 26, 22, '#B9B3C4', { font: F.ui, weight: 500 });
    txt(g, 'Hz', ix - 30, iy - 2 + 8, 20, '#8D86A0', { font: F.ui }); if (o.title !== false) txt(g, o.title ?? 'spectrogram · gt3rs.wav', x + w - 26, y + h - 22, 22, '#8D86A0', { align: 'right', font: F.mono, weight: 400 });
    g.restore(); return { X, Y, ix, iy, iw, ih };
  }
  const lerpView = (A, B, k) => A.map((v, i) => lerp(v, B[i], k));

  // ---------- presenter
  const mouthAt = t => { const r = ENV.rms[Math.floor(t * 30)] ?? 0, q = ENV.q; return r < q[0] ? 0 : r < q[1] ? 1 : 2; };
  function anass(t, P) { const blink = (t % 3.7) < .12 ? 1 : 0;
    stick(g, 'anass', { x: P.x, y: P.y ?? 1300, s: P.s ?? .5, face: P.face ?? 1, arms: P.arms, mouth: P.mouth ?? mouthAt(t), blink, eyes: P.eyes, bob: Math.sin(t * 2.2) * 3, lean: P.lean ?? Math.sin(t * 1.3) * 1.5, brows: P.brows, tilt: P.tilt, look: P.look }); }
  const POSE = {
    idle: [[-18, -8], [18, 8]], explain: [[-55, -95], [55, 95]], point: [[-18, -8], [125, 120]], pointUp: [[-18, -8], [150, 160]],
    scratch: [[-18, -8], [155, -150]], wag: [[-18, -8], [165, 185]], cam: [[-18, -8], [95, 80]], shrug: [[-70, -150], [70, 150]],
  };
  const armsMix = (A, B, k) => A.map((p, i) => [lerp(p[0], B[i][0], k), lerp(p[1], B[i][1], k)]);
  // gesture loop: alternates between two poses every ~1.6 s with smooth blends
  const gest = (t, A, B, per = 1.8) => { const ph = (t % (per * 2)) / per; const k = ph < 1 ? ease(seg(ph, 0, .35)) : 1 - ease(seg(ph - 1, 0, .35)); return armsMix(A, B, k); };

  // ---------- scenes (lt = local time from scene start, D = scene length, T = absolute time)
  const SC = [];
  // 1 hook: friend wags finger
  // the real clip pops in on «الطوموبيل» and keeps playing into scene 2 (one continuous play)
  const TCAR = W_(1, 'الطوموبيل', -.05), CR1 = [375, 430, 330, 468], CR2 = [270, 280, 540, 790];
  SC[0] = (lt, D, T) => {
    pill(g, 'سرعة من الصوت؟', 540, 360, { size: 58, sc: back(seg(lt, .1, .6)), a: seg(lt, .1, .4) });
    const ka = out(seg(lt, 0, .6));
    const kx = ease(seg(T, TCAR - .25, TCAR + .35));
    anass(T, { x: lerp(200, 330, ka) - 140 * kx, y: 1270, s: .86, arms: gest(T, POSE.idle, POSE.explain), brows: [-6, -6] });
    const tw = W_(1, 'مستحيل'), wag = T > tw - .2;
    stick(g, 'hamza', { x: lerp(900, 760, ka) + 150 * kx, y: 1270, s: .86, face: -1, arms: wag ? [[-18, -8], [-160, -185 + Math.sin(T * 14) * 18]] : POSE.idle, mouth: T > W_(1, 'العشا') ? 'grin' : 'smirk', bob: Math.sin(T * 2) * 3, brows: [8, -4] });
    const kb = seg(T, W_(1, 'العشا', -.1), W_(1, 'العشا', .4));
    const kc = seg(T, TCAR, TCAR + .45); if (kc > 0) clip(CR1[0], CR1[1] + (1 - out(kc)) * 30, CR1[2], CR1[3], T - TCAR, kc);
    if (kb > 0) { g.save(); g.globalAlpha = kb; shadowCard(g, 760, 470, 280, 180, 28, '#fff'); plate(g, 900, 580, 1.2 * back(kb)); txt(g, 'العشا عليا', 900, 510, 36, INK, { font: F.ar }); g.restore(); }
  };
  ev('pop', TCAR);
  ev('pop', 0.15);
  // 2 the clip + crossed radar / GPS
  SC[1] = (lt, D, T) => {
    const km = ease(seg(lt, .4, 1.1)); const R = CR1.map((v, i) => lerp(v, CR2[i], km)); clip(R[0], R[1], R[2], R[3], Math.min(7.9, T - TCAR), 1);
    const tr = W_(2, 'radar', -.1), tg = W_(2, 'GPS', -.1);
    for (const [x, t0, ic] of [[420, tr, radarIcon], [660, tg, gpsIcon]]) { const kk = seg(T, t0, t0 + .4); if (kk <= 0) continue;
      g.save(); g.globalAlpha = kk; shadowCard(g, x - 95, 1095, 190, 170, 30, '#fff'); ic(g, x, 1185, .95 * back(kk)); cross(g, x, 1180, 62, seg(T, t0 + .3, t0 + .7)); g.restore(); }
  };
  // 3 top view of the Doppler effect
  SC[2] = (lt, D, T) => {
    board(g, 60, 280, 960, 900, seg(lt, 0, .3));
    wr(g, 'Doppler effect', 540, 360, 84, seg(T, W_(3, 'Doppler', -.3), W_(3, 'Doppler', .6)), { col: INK });
    const cy = 760, vx = 760 / D, tt = lt, carX = 160 + tt * vx;  // car moves right across the scene
    g.save(); rr(g, 60, 400, 960, 760, 0); g.clip();
    for (let i = 0; i < 9; i++) { const te = Math.floor(tt / .45) * .45 - i * .45; if (te < 0) continue; const age = tt - te, ex = 160 + te * vx, r = age * 190;
      if (ex > carX + 2) continue; g.beginPath(); g.arc(ex, cy, r, 0, TAU); g.lineWidth = 5; g.strokeStyle = `rgba(217,119,87,${clamp(1 - age / 3.6) * .9})`; g.stroke(); }
    g.restore();
    carTop(g, carX, cy, .9);
    const ka = seg(T, W_(3, 'كتقرب', -.2), W_(3, 'كتقرب', .5)), kb = seg(T, W_(3, 'كتبعد', -.2), W_(3, 'كتبعد', .5));
    if (ka > 0) { pill(g, 'الصوت كيطلع ↑', 790, 1040, { bg: OR, size: 40, a: ka, sc: back(ka) }); }
    if (kb > 0) { pill(g, 'كيهبط ↓', 260, 1040, { bg: '#3F4A63', size: 40, a: kb, sc: back(kb) }); }
    txt(g, 'squeezed', 900, 560, 40, '#9A928A', { font: F.hand, a: seg(lt, 1, 1.5) }); txt(g, 'stretched', 180, 560, 40, '#9A928A', { font: F.hand, a: seg(lt, 1, 1.5) });
  };
  // 4 wave → number
  SC[3] = (lt, D, T) => {
    board(g, 60, 300, 960, 760, 1);
    const km = ease(seg(T, W_(4, 'رقم', -.4), W_(4, 'رقم', .4)));
    g.save(); g.beginPath(); for (let x = 0; x <= 820; x += 4) { const fr = .02 + x * .00004, y = 560 + Math.sin(x * fr * (1 + lt * .2) - lt * 6) * 90 * (1 - km); x ? g.lineTo(130 + x, y) : g.moveTo(130 + x, y); }
    g.lineWidth = 8; g.strokeStyle = OR; g.lineCap = 'round'; g.stroke(); g.restore();
    if (km > 0) { const n = Math.round(lerp(0, 522, out(seg(T, W_(4, 'رقم', 0), W_(4, 'رقم', 1.2))))); txt(g, `${n} Hz`, 540, 840, 150 * (.6 + .4 * back(km)), INK, { font: F.hand, a: km });
      hl(g, 330, 880, 420, 40, seg(T, W_(4, 'نقيسوه', -.2), W_(4, 'نقيسوه', .4))); }
    wr(g, 'إحساس ≠ رقم', 540, 380, 56, seg(lt, .4, 1.4), { font: F.label });
  };
  // 5 clip again, camera parked
  SC[4] = (lt, D, T) => {
    clip(270, 280, 540, 790, clamp(lt + 1.2, 0, 7.9), seg(lt, 0, .3));
    pill(g, 'camera parked', 540, 1160, { font: F.ui, size: 42, a: seg(T, W_(5, 'واقف', -.3), W_(5, 'واقف', .1)), sc: back(seg(T, W_(5, 'واقف', -.3), W_(5, 'واقف', .3))) });
    pill(g, 'Porsche 992 GT3 RS', 540, 300 - 0, { font: F.ui, size: 34, bg: OR, a: seg(T, W_(5, 'Porsche', -.2), W_(5, 'Porsche', .2)) });
  };
  // 6 laptop, notebook, FFT
  const CODE = ['import numpy as np', 'from scipy.signal import stft', '', 'x, sr = load("gt3rs.wav")', 'f, t, Z = stft(x, sr, nperseg=sr//4)', 'plot(t, f, 20*np.log10(abs(Z)))'];
  SC[5] = (lt, D, T) => {
    const [sx, sy, sw, sh] = laptop(g, 100, 290, 880, 600);
    g.fillStyle = '#EFECE6'; rr(g, sx, sy, sw, 44, 10); g.fill(); txt(g, 'doppler.ipynb', sx + 24, sy + 22, 22, '#555', { align: 'left', font: F.ui });
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(sx + sw - 30 - i * 24, sy + 22, 7, 0, TAU); g.fillStyle = ['#E0483E', '#E9B23A', '#3FA36B'][i]; g.fill(); }
    const typeEnd = Math.min(D * .45, 5.5), chars = Math.floor(seg(lt, .3, typeEnd) * CODE.join('\n').length);
    let left = chars; rr(g, sx + 20, sy + 60, sw - 40, 190, 10); g.fillStyle = '#F4F2EE'; g.fill(); txt(g, '[1]', sx + 52, sy + 82, 18, '#999', { font: F.mono, weight: 400 });
    CODE.forEach((ln, i) => { const s = ln.slice(0, Math.max(0, left)); left -= ln.length + 1; if (s) txt(g, s, sx + 80, sy + 82 + i * 30, 21, i < 2 ? '#7A3EB0' : '#1F1D24', { align: 'left', font: F.mono, weight: 400 }); });
    const run = typeEnd + .3;   // run button
    const kr = seg(lt, run, run + .25); g.beginPath(); g.moveTo(sx + 30, sy + 88); g.lineTo(sx + 30, sy + 108); g.lineTo(sx + 46, sy + 98); g.closePath(); g.fillStyle = kr > 0 ? C.green : '#AAA'; g.fill();
    const ko = seg(T, W_(6, 'spectrogram', -1.2), W_(6, 'spectrogram', -.2)) || seg(lt, run + .3, run + 1.2);
    if (ko > 0) { g.save(); g.globalAlpha = ko; txt(g, 'Out[1]:', sx + 30, sy + 276, 18, '#C0582F', { align: 'left', font: F.mono, weight: 400 });
      g.restore(); specCard(sx + 20, sy + 292, sw - 40, sh - 304, [0, 8, 60, 1100], ko, ko, { title: false }); }
    // small board: one sound → notes
    const kb = seg(T, W_(6, 'نوطة', -1.2), W_(6, 'نوطة', -.4));
    if (kb > 0) { board(g, 470, 1000, 540, 260, kb); g.save(); g.globalAlpha = kb;
      g.beginPath(); for (let x = 0; x <= 150; x += 3) { const y = 1130 + (Math.sin(x * .2) * 30 + Math.sin(x * .53) * 18 + Math.sin(x * .9) * 10) * .9; x ? g.lineTo(500 + x, y) : g.moveTo(500 + x, y); } g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
      sa(g, 670, 1130, 760, 1130, seg(kb, .3, .7), { w: 5, seed: 3 });
      [[1060 + 20, '#3F4A63'], [1130, OR], [1190, C.green]].forEach(([yy, col], i) => { g.beginPath(); for (let x = 0; x <= 200; x += 3) { const y = yy + Math.sin(x * (.08 + i * .1)) * 16; x ? g.lineTo(790 + x, y) : g.moveTo(790 + x, y); } g.lineWidth = 5; g.strokeStyle = col; g.stroke(); });
      g.restore(); }
    anass(T, { x: 200, y: 1300, s: .5, arms: gest(T, POSE.idle, POSE.point) });
  };
  // 7 zoom on the line: f1, f2
  const FULL = [0, 8, 60, 1100], ZOOM = [2.2, 4.4, 300, 700];
  SC[6] = (lt, D, T) => {
    const kz = ease(seg(lt, .2, 1.4)), M = specCard(60, 300, 960, 760, lerpView(FULL, ZOOM, kz), 1);
    const t1 = W_(7, 'خمسمية', -.3), t2 = W_(7, 'ربعمية', -.3);
    const k1 = seg(T, t1, t1 + .7), k2 = seg(T, t2, t2 + .7);
    if (kz > .9) { sc(g, M.X(2.95), M.Y(518), 120, 34, k1, { col: C.yellow, w: 6, seed: 4 }); sc(g, M.X(3.55), M.Y(436), 70, 30, k2, { col: '#7FD3FF', w: 6, seed: 9 }); }
    if (k1 > 0) pill(g, 'f1 = 522 Hz', 450, 1150, { font: F.ui, size: 44, bg: OR, sc: back(k1), a: clamp(k1 * 3) });
    if (k2 > 0) pill(g, 'f2 = 436 Hz', 830, 1150, { font: F.ui, size: 44, bg: '#3F4A63', sc: back(k2), a: clamp(k2 * 3) });
    if (kz > .95) { txt(g, 'قبل ما يدوز', M.X(2.7), M.Y(560), 34, '#fff', { font: F.label, a: k1 }); txt(g, 'من بعد', M.X(3.75), M.Y(395), 34, '#fff', { font: F.label, a: k2 }); }
  };
  // 8–12 maths on the board
  const BOARD = (lt) => board(g, 50, 280, 980, 1000, seg(lt, 0, .25));
  SC[7] = (lt, D, T) => {
    BOARD(lt); wr(g, 'Doppler', 540, 350, 60, seg(lt, .2, .8), { col: '#9A928A' });
    const ta = W_(8, 'المعادلات', -.2), tb = W_(8, 'ووحدة', -.3);
    wr(g, 'f1 = f0 · c / (c − v)', 540, 560, 84, seg(T, ta, ta + 1.3)); pill(g, 'ملي كتقرب', 540, 660, { size: 34, bg: OR, a: seg(T, ta + .8, ta + 1.1) });
    wr(g, 'f2 = f0 · c / (c + v)', 540, 840, 84, seg(T, tb, tb + 1.3)); pill(g, 'ملي كتبعد', 540, 940, { size: 34, bg: '#3F4A63', a: seg(T, tb + .8, tb + 1.1) });
    txt(g, 'c = speed of sound', 600, 1120, 40, '#8A8278', { font: F.hand, a: seg(lt, 1.5, 2) }); txt(g, 'v = car speed', 600, 1170, 40, '#8A8278', { font: F.hand, a: seg(lt, 1.7, 2.2) });
  };
  SC[8] = (lt, D, T) => {
    BOARD(lt);
    wr(g, 'f1 / f2 = (c + v) / (c − v)', 540, 420, 76, seg(lt, .1, 1.4));
    const tc = W_(9, 'تحيد', -.5); txt(g, 'f0', 300, 560, 80, INK, { font: F.hand }); txt(g, 'f0', 780, 560, 80, INK, { font: F.hand }); txt(g, '÷', 540, 560, 70, INK, { font: F.hand });
    cross(g, 300, 560, 40, seg(T, tc, tc + .5)); cross(g, 780, 560, 40, seg(T, tc + .2, tc + .7));
    const tv = W_(9, 'السرعة', -.6); sa(g, 540, 640, 540, 760, seg(T, tv - .3, tv + .2), { w: 7, seed: 5 });
    hl(g, 150, 800, 780, 110, seg(T, tv + .5, tv + 1.2));
    wr(g, 'v = c · (f1 − f2) / (f1 + f2)', 540, 855, 80, seg(T, tv, tv + 1.3));
  };
  SC[9] = (lt, D, T) => {
    BOARD(lt);
    wr(g, 'v = c · (f1 − f2) / (f1 + f2)', 540, 360, 60, 1, { col: '#9A928A' });
    const a = W_(10, 'تلتمية', -.3), b = W_(10, 'ستة', -.4), cc = W_(10, 'تسعمية', -.4), d = W_(10, 'تلاتين', -.5);
    wr(g, 'c = 343 m/s', 300, 500, 66, seg(T, a, a + .8), { align: 'center' });
    wr(g, '522 − 436 = 86', 540, 620, 72, seg(T, b - .2, b + .7));
    wr(g, '522 + 436 = 958', 540, 740, 72, seg(T, cc - .2, cc + .7));
    wr(g, '343 × 86 / 958', 540, 880, 78, seg(T, cc + .7, d - .1));
    hl(g, 250, 950, 580, 100, seg(T, d + .2, d + .8)); wr(g, 'v = 30.8 m/s', 540, 1000, 96, seg(T, d, d + .9), { col: INK });
  };
  SC[10] = (lt, D, T) => {
    BOARD(lt);
    const a = W_(11, 'ضرب', -.3), b = W_(11, 'مية', -.3), c2 = W_(11, 'لميتين', -.4);
    wr(g, '30.8 × 3.6', 540, 450, 96, seg(T, a, a + .9));
    wr(g, '= 110.8 km/h', 540, 650, 120, seg(T, b, b + 1.1), { col: INK });
    sc(g, 540, 650, 340, 100, seg(T, b + 1, b + 1.7), { col: OR, w: 9, seed: 21 });
    const kt = seg(T, c2, c2 + .4); if (kt > 0) pill(g, 'top speed 296 km/h', 540, 880, { font: F.ui, size: 38, bg: '#3F4A63', a: kt, sc: .8 + .2 * back(kt) });
    const km = seg(T, W_(11, 'اللحظة', -.3), W_(11, 'اللحظة', .3)); if (km > 0) wr(g, 'فهاد اللحظة ←', 540, 1080, 56, km, { font: F.label, col: OR });
  };
  SC[11] = (lt, D, T) => {
    BOARD(lt);
    const a = W_(12, 'ربعمية', -1.4);
    wr(g, 'f0 = 2 · f1 · f2 / (f1 + f2)', 540, 400, 70, seg(lt, .1, 1.5));
    hl(g, 330, 490, 420, 96, seg(T, a + 1.2, a + 1.8)); wr(g, '= 475 Hz', 540, 540, 100, seg(T, a + .5, a + 1.4));
    const kc = seg(T, W_(12, 'كيسمعو', -.8), W_(12, 'كيسمعو', -.2));
    if (kc > 0) { g.save(); g.globalAlpha = kc; carSide(g, 600, 1020, 1.25);
      g.beginPath(); g.arc(625, 935, 24, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
      shadowCard(g, 690, 690, 280, 110, 55, '#fff'); g.beginPath(); g.moveTo(720, 790); g.lineTo(670, 860); g.lineTo(770, 798); g.fillStyle = '#fff'; g.fill();
      txt(g, '475 Hz', 830, 746, 66, OR, { font: F.hand }); g.restore(); }
  };
  // 13 doubt
  SC[12] = (lt, D, T) => {
    txt(g, '110.8 ?', 540, 470, 170 * (.7 + .3 * back(seg(lt, 0, .5))), INK, { font: F.hand, a: seg(lt, 0, .3) });
    const k3 = seg(T, W_(13, 'تلاتة', -.3), W_(13, 'تلاتة', .3)); if (k3 > 0) pill(g, '3 reasons', 540, 690, { font: F.ui, size: 50, bg: OR, sc: back(k3), a: k3 });
    anass(T, { x: 540, y: 1300, s: .8, arms: POSE.scratch.map((p, i) => i ? [p[0], p[1] + Math.sin(T * 9) * 8] : p), brows: [-10, 10], tilt: 6, eyes: 'n' });
    for (let i = 0; i < 3; i++) txt(g, '?', 700 + i * 60, 800 - i * 50 + Math.sin(T * 3 + i) * 8, 60 + i * 10, OR, { font: F.hand, a: seg(lt, .5 + i * .2, .8 + i * .2) });
  };
  // 14 resolution
  SC[13] = (lt, D, T) => {
    board(g, 50, 280, 980, 940, 1); wr(g, '1 · resolution', 540, 350, 66, seg(lt, .1, .8));
    const kf = ease(seg(T, W_(14, 'window', -.3), W_(14, 'harmonics', .3))), n = Math.round(lerp(8, 40, kf)), x0 = 120, x1 = 960;
    sl(g, x0, 560, x1, 560, 1, { w: 6, seed: 2 }); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); sl(g, x, 560, x, 560 - (i % 4 === 0 ? 50 : 30), 1, { w: 4, single: true, seed: i }); }
    txt(g, kf < .5 ? 'bin = 10.8 Hz' : '8 harmonics → finer', 540, 640, 50, kf < .5 ? INK : OR, { font: F.hand });
    const ke = seg(T, W_(14, 'والخطأ', -.2), W_(14, 'والخطأ', .6));
    if (ke > 0) { g.save(); g.globalAlpha = ke; sl(g, 300, 860, 780, 860, ke, { w: 8, seed: 8 }); sl(g, 300, 820, 300, 900, ke, { w: 8, seed: 1 }); sl(g, 780, 820, 780, 900, ke, { w: 8, seed: 6 });
      g.beginPath(); g.arc(540, 860, 16, 0, TAU); g.fillStyle = OR; g.fill(); txt(g, '110.8 ± 3 km/h', 540, 980, 78, INK, { font: F.hand }); g.restore(); }
    const kb = seg(T, W_(14, 'خانة', -.3), W_(14, 'خانة', .3)); if (kb > 0) hl(g, x0, 505, (x1 - x0) / 8, 60, kb * (1 - kf));
  };
  // 15 temperature
  SC[14] = (lt, D, T) => {
    board(g, 50, 280, 980, 940, 1); wr(g, '2 · الحرارة', 540, 350, 62, seg(lt, .1, .8), { font: F.label });
    const k = (Math.sin((lt - .8) * 1.4 - Math.PI / 2) + 1) / 2 * seg(lt, .6, 1.2);
    thermo(g, 230, 470, 520, k); txt(g, `${Math.round(k * 30)} °C`, 230, 1080, 50, INK, { font: F.hand });
    const cS = lerp(331, 349, k), v = lerp(107, 113, k);
    txt(g, `c = ${cS.toFixed(0)} m/s`, 640, 560, 70, INK, { font: F.hand }); txt(g, `v = ${v.toFixed(0)} km/h`, 640, 760, 84, OR, { font: F.hand });
    const kr = seg(T, W_(15, 'بين', -.2), W_(15, 'بين', .6)); if (kr > 0) pill(g, '107 → 113 km/h', 640, 920, { font: F.ui, size: 42, a: kr, sc: back(kr) });
  };
  // 16 rpm climbing
  SC[15] = (lt, D, T) => {
    board(g, 50, 280, 980, 940, 1); wr(g, '3 · rpm', 540, 350, 66, seg(lt, .1, .8));
    gauge(g, 540, 720, 260, .45 + .35 * ease(seg(lt, .3, D - .3)) + Math.sin(T * 23) * .005);
    const kd = seg(T, W_(16, 'كينقص', -.3), W_(16, 'كينقص', .3)); if (kd > 0) pill(g, 'result a bit low ↓', 540, 1100, { font: F.ui, size: 42, bg: '#3F4A63', a: kd, sc: back(kd) });
  };
  // 17–19 the gear change
  const GEAR = [2.4, 5.0, 150, 900];
  SC[16] = (lt, D, T) => {
    const kz = ease(seg(lt, 0, 1)), M = specCard(40, 300, 1000, 760, lerpView(FULL, GEAR, kz), 1);
    const tf = W_(17, 'بدل', -.6), kc = seg(T, tf, tf + .7);
    const tc0 = W_(17, 'شوية', -1.6), ph = 2.7 + (T - tc0); if (T > tc0 && ph < 4.9) { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(M.X(Math.min(ph, 4.9)), M.iy, 3, M.ih); }
    sc(g, M.X(3.72), M.Y(470), 90, 190, kc, { col: C.yellow, w: 8, seed: 31 });
    if (kc > 0) pill(g, 'بدل الفيتاس', M.X(3.72) + 210, 1150, { size: 50, bg: OR, sc: back(kc), a: clamp(kc * 3) });
    if (kc > 0) sa(g, M.X(3.72) + 150, 1110, M.X(3.72) + 40, M.Y(330), kc, { w: 6, col: OR, seed: 2 });
  };
  SC[17] = (lt, D, T) => {
    const M = specCard(40, 300, 1000, 760, GEAR, 1);
    const kg = seg(T, W_(18, 'Doppler', -.6), W_(18, 'Doppler', .2)); g.save(); g.globalAlpha = .28 * kg; g.fillStyle = C.green; g.fillRect(M.X(2.4), M.iy, M.X(3.62) - M.X(2.4), M.ih); g.restore();
    if (kg > 0) pill(g, 'Doppler OK', (M.X(2.4) + M.X(3.62)) / 2, 380, { font: F.ui, size: 36, bg: C.green, a: kg });
    sc(g, M.X(3.72), M.Y(470), 90, 190, 1, { col: C.yellow, w: 8, seed: 31 });
    const ks = seg(T, W_(18, 'ماشي', -.3), W_(18, 'ماشي', .1));
    if (ks > 0) { g.save(); g.translate(M.X(4.45), 860); g.rotate(-.12); const s = 1.6 - .6 * out(ks); g.scale(s, s); g.globalAlpha = clamp(ks * 2);
      rr(g, -190, -55, 380, 110, 16); g.lineWidth = 9; g.strokeStyle = C.red; g.stroke(); txt(g, 'NOT Doppler', 0, 4, 60, C.red, { font: F.ui, weight: 700 }); g.restore(); }
    const kt = seg(T, W_(18, 'الموتور', -.2), W_(18, 'الموتور', .4)); if (kt > 0) pill(g, 'الموتور تبدل', 540, 1150, { size: 44, a: kt, sc: back(kt) });
  };
  SC[18] = (lt, D, T) => {
    const M = specCard(40, 300, 1000, 760, GEAR, 1);
    const kw = seg(T, W_(19, 'ربع', -.3), W_(19, 'ربع', .4));
    g.save(); g.globalAlpha = .3 * clamp(seg(lt, .2, .8)); g.fillStyle = OR; g.fillRect(M.X(3.3), M.iy, (M.X(3.55) - M.X(3.3)) * (.3 + .7 * kw), M.ih); g.restore();
    sl(g, M.X(3.3), M.iy, M.X(3.3), M.iy + M.ih, seg(lt, .2, .8), { col: OR, w: 6, seed: 4 }); if (kw > 0) { sl(g, M.X(3.55), M.iy, M.X(3.55), M.iy + M.ih, kw, { col: OR, w: 6, seed: 9 }); txt(g, '+0.25 s', M.X(3.42), M.iy + 36, 34, '#fff', { font: F.hand, a: kw }); }
    const kr = seg(T, W_(19, 'قريبة', -.3), W_(19, 'قريبة', .4)); if (kr > 0) pill(g, '≈ 120 km/h', 540, 1160, { font: F.ui, size: 66, bg: OR, sc: back(kr), a: clamp(kr * 3) });
    wr(g, 'قست هنا', M.X(3.42), M.Y(250), 40, seg(lt, .6, 1.3), { font: F.label, col: '#fff' });
  };
  // 20 dinner paid
  SC[19] = (lt, D, T) => {
    const tm = W_(20, 'mic', -.2), td = W_(20, 'والعشا', -.2);
    const kmic = seg(T, tm, tm + .4); if (kmic > 0) pill(g, '🎤 mic = speedometer'.replace('🎤 ', ''), 540, 380, { font: F.ui, size: 44, a: kmic, sc: back(kmic) });
    anass(T, { x: 330, y: 1280, s: .82, arms: T < td ? POSE.cam : POSE.shrug, mouth: T > td + 1 ? 'grin' : undefined, eyes: T > td + 1 ? 'happy' : undefined });
    const kp = seg(T, td, td + .6);
    stick(g, 'hamza', { x: 770, y: 1280, s: .82, face: -1, arms: kp > 0 ? [[-18, -8], [-80, -70]] : POSE.idle, mouth: kp > 0 ? 1 : 0, brows: kp > 0 ? [-8, 8] : [0, 0], sweat: kp > 0 ? seg(T, td + .3, td + 1.4) : 0, bob: Math.sin(T * 2) * 3 });
    if (kp > 0) { g.save(); g.globalAlpha = kp; g.translate(lerp(700, 560, out(kp)), 700); g.rotate(-.08); shadowCard(g, -120, -150, 240, 300, 16, '#fff');
      txt(g, 'العشا', 0, -100, 44, INK, { font: F.ar }); for (let i = 0; i < 3; i++) sl(g, -80, -40 + i * 46, 80, -40 + i * 46, 1, { w: 4, col: '#BBB', single: true, seed: i });
      txt(g, 'PAID', 0, 110, 50, C.green, { font: F.ui }); g.restore(); }
  };
  // 21 CTA
  SC[20] = (lt, D, T) => {
    const kc = seg(lt, .1, .6); g.save(); g.globalAlpha = kc; g.translate(540, 640); g.rotate(-.04); shadowCard(g, -400, -250, 800, 500, 30, '#1D1B22');
    CODE.forEach((ln, i) => txt(g, ln, -360, -190 + i * 52, 30, i < 2 ? '#C9A6FF' : '#E9E6F0', { align: 'left', font: F.mono, weight: 400 })); g.restore();
    const kp = seg(T, W_(21, 'DOPPLER', -.4), W_(21, 'DOPPLER', .2)); if (kp > 0) pill(g, 'Comment DOPPLER', 540, 990, { font: F.ui, size: 64, sc: back(kp), a: clamp(kp * 3) });
    anass(T, { x: 170, y: 1300, s: .5, arms: POSE.point });
  };

  // ---------- presenter placement for board scenes (small, bottom-left)
  const SMALL = new Set([1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18]);
  const SMALL_POSE = { 1: 'point', 4: 'point', 6: 'pointUp', 9: 'explain', 10: 'pointUp', 16: 'pointUp', 17: 'explain', 18: 'point' };

  // ---------- events
  ev('tick', W_(4, 'رقم', 0)); for (let i = 1; i < 10; i++) ev('tick', W_(4, 'رقم', i * .11));
  ev('clip', TCAR, { from: 0, len: Math.min(7.9, E(1) - TCAR), vol: .9 });
  ev('cross', W_(2, 'radar', .2)); ev('cross', W_(2, 'GPS', .2));
  { const D4 = E(4) - S(4); ev('clip', S(4), { from: 1.2, len: Math.min(6.6, D4), vol: .8 }); }
  ev('type', S(5) + .3, { len: Math.min((E(5) - S(5)) * .45, 5.5) - .3 }); ev('click', S(5) + Math.min((E(5) - S(5)) * .45, 5.5) + .3);
  ev('pop', W_(7, 'خمسمية', .2)); ev('pop', W_(7, 'ربعمية', .2));
  for (const [l, s] of [[8, 'المعادلات'], [8, 'ووحدة'], [9, 'السرعة'], [10, 'تلتمية'], [10, 'ستة'], [10, 'تسعمية'], [10, 'تلاتين'], [11, 'ضرب'], [11, 'مية'], [12, 'ربعمية'], [14, 'والخطأ']]) ev('squeak', W_(l, s, -.5));
  ev('cross', W_(9, 'تحيد', -.3)); for (const [l, s] of [[10, 'ستة'], [10, 'تسعمية'], [10, 'تلاتين']]) ev('tick', W_(l, s, .4));
  ev('ding', W_(11, 'مية', .9)); ev('pop', W_(11, 'لميتين'));
  ev('pop', W_(13, 'تلاتة')); ev('whoosh', W_(16, 'التالت', 0));
  ev('clip', W_(17, 'شوية', -1.6), { from: 2.7, len: 1.9, vol: 1 });
  ev('stamp', W_(18, 'ماشي', -.1)); ev('ding', W_(19, 'قريبة', .2)); ev('cash', W_(20, 'والعشا', .1)); ev('pop', W_(21, 'DOPPLER', -.2));
  for (let i = 0; i < NL; i++) ev('cue', S(i), { v: 's' + (i + 1) });

  // ---------- captions: one word at a time
  const KW = KEYWORDS.map(k => k.toLowerCase());
  function captions(t) {
    const w = words.find(x => t >= x.s - .03 && t < Math.max(x.e, x.s + .18)) || (() => { const p = [...words].reverse().find(x => x.s <= t); return p && t - p.e < .25 ? p : null; })();
    if (!w) return; const raw = w.w.replace(/[،,.؟?!:…]/g, ''); if (!raw) return;
    const key = KW.some(k => raw.toLowerCase().includes(k)), k = out(seg(t, w.s - .03, w.s + .12));
    g.save(); g.translate(540, CAPTION.y); g.scale(.9 + .1 * k, .9 + .1 * k); g.font = `800 ${CAPTION.size}px ${F.ar}`; g.textAlign = 'center'; g.direction = dir(raw); g.textBaseline = 'middle';
    let s = CAPTION.size; while (g.measureText(raw).width > 920 && s > 40) { s -= 4; g.font = `800 ${s}px ${F.ar}`; }
    g.shadowColor = 'rgba(20,12,6,.55)'; g.shadowBlur = 22; g.shadowOffsetY = 6; g.lineWidth = 7; g.strokeStyle = 'rgba(31,29,36,.85)'; g.lineJoin = 'round'; g.strokeText(raw, 0, 0);
    g.shadowColor = 'transparent'; g.fillStyle = key ? C.yellow : '#fff'; g.fillText(raw, 0, 0); g.restore();
  }

  function renderAt(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = C.paper; g.fillRect(0, 0, 1080, 1920);
    const sg = g.createRadialGradient(540, 760, 100, 540, 760, 1100); sg.addColorStop(0, 'rgba(255,255,255,.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(0, 0, 1080, 1920);
    let i = 0; while (i + 1 < NL && t >= S(i + 1)) i++;
    const lt = t - S(i), D = E(i) - S(i), TR = .35;
    const drawScene = (j, a, dy) => { g.save(); g.globalAlpha = a; g.translate(0, dy); SC[j](t - S(j), E(j) - S(j), t);
      if (SMALL.has(j)) anass(t, { x: 150, y: 1310, s: .46, arms: gest(t, POSE.idle, POSE[SMALL_POSE[j] ?? 'explain']) }); g.restore(); };
    if (i > 0 && lt < TR) { const k = ease(lt / TR); drawScene(i - 1, 1 - k, -24 * k); drawScene(i, k, 30 * (1 - k)); }
    else drawScene(i, 1, 0);
    captions(t);
  }
  events.sort((a, b) => a.t - b.t);
  return { duration, renderAt, events, S, E, lineStart };
}
