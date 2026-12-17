// Paper look for the cyber reels: warm off-white paper with a faint grid, white cards with soft warm shadows,
// bold black section titles, black caption pills, Anass in a light-grey camera box, highlighter / orange outline / handwriting.
import { C, FONTS } from './config.js';
import * as K from './kit.js';
const { clamp, lerp, ease, out, back, rnd, rr, dot } = K;
export const ORANGE = '#D97757', INK = '#141414', HI = '#FFE15A', GREEN = '#22A55B', RED = '#E5484D', BLUE = '#2F6FEB', HAIR = 'rgba(31,30,29,.12)', GREY = '#6E6A64';
export const AR = 'Cairo, sans-serif', UI = 'Inter, Cairo, sans-serif', HAND = 'Caveat, cursive';
export const AREA = { x: 60, y: 360, w: 960, h: 640, cx: 540, cy: 680 };   // the UI card zone
export const CAPY = 1088;                                                   // caption pill centre
export const BOX = { x: 250, y: 1168, w: 580, h: 352 };                     // Anass camera box (bottom edge 1520 < 1536)
export const smooth = k => 1 - Math.pow(1 - clamp(k), 4);
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- background
let BG = null;
export function bg(g, mk) {
  if (!BG) { BG = mk(1080, 1920); const q = BG.getContext('2d'); const gr = q.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#EFE8DC'); gr.addColorStop(.5, '#F7F2E9'); gr.addColorStop(1, '#FBF8F2'); q.fillStyle = gr; q.fillRect(0, 0, 1080, 1920);
    q.strokeStyle = 'rgba(120,95,60,.075)'; q.lineWidth = 1.5; for (let x = 15; x < 1080; x += 70) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 1920); q.stroke(); } for (let y = 30; y < 1920; y += 70) { q.beginPath(); q.moveTo(0, y); q.lineTo(1080, y); q.stroke(); }
    for (let i = 0; i < 18000; i++) { q.fillStyle = rnd(i * 5.3) > .5 ? 'rgba(90,60,30,.03)' : 'rgba(255,255,255,.05)'; q.fillRect(rnd(i * 1.37) * 1080, rnd(i * 2.91 + 7) * 1920, 1.6, 1.6); } }
  g.drawImage(BG, 0, 0);
}
// ---------------------------------------------------------------- cards / chips / pills
export function card(g, x, y, w, h, o = {}) {
  g.save(); g.shadowColor = 'rgba(90,60,30,.16)'; g.shadowBlur = o.blur ?? 40; g.shadowOffsetY = o.dy ?? 14; rr(g, x, y, w, h, o.r ?? 32);
  if (o.grad) { const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, '#CFE6FA'); gr.addColorStop(1, '#FBDCC6'); g.fillStyle = gr; } else g.fillStyle = o.fill ?? '#FFFFFF';
  g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0; if (o.edge !== false) { g.lineWidth = 1.5; g.strokeStyle = o.edge ?? HAIR; g.stroke(); } g.restore();
}
export function pill(g, text, x, y, o = {}) {   // black (or o.bg) rounded pill, centred
  const size = o.size ?? 30; g.save(); g.font = `${o.w ?? 700} ${size}px ${o.font ?? UI}`; g.direction = /[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr'; const tw = g.measureText(text).width, pw = tw + size * 1.4 + (o.dot ? size : 0), ph = size * 1.9;
  const k = o.k ?? 1; if (k <= 0) { g.restore(); return pw; } const e = back(clamp(k)); g.translate(x, y); g.scale(lerp(.8, 1, e), lerp(.8, 1, e)); g.globalAlpha = clamp(k * 3);
  g.shadowColor = 'rgba(40,25,10,.22)'; g.shadowBlur = 18; g.shadowOffsetY = 6; rr(g, -pw / 2, -ph / 2, pw, ph, ph / 2); g.fillStyle = o.bg ?? INK; g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
  if (o.dot) dot(g, -pw / 2 + size * .95, 0, size * .22, o.dot);
  g.fillStyle = o.col ?? '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, o.dot ? size * .45 : 0, size * .04); g.restore(); return pw;
}
// ---------------------------------------------------------------- text
export function txt(g, t, x, y, size, col = INK, o = {}) {   // single line, Arabic-aware; returns width
  g.save(); g.font = `${o.w ?? 700} ${size}px ${o.font ?? (/[\u0600-\u06FF]/.test(t) ? AR : UI)}`; g.direction = o.dir ?? (/[\u0600-\u06FF]/.test(t) ? 'rtl' : 'ltr'); g.textAlign = o.align ?? 'center'; g.textBaseline = o.base ?? 'middle';
  let w = g.measureText(t).width; if (o.maxW && w > o.maxW) { g.translate(x, y); g.scale(o.maxW / w, o.maxW / w); g.translate(-x, -y); w = o.maxW; }
  g.fillStyle = col; if (o.alpha !== undefined) g.globalAlpha = o.alpha; g.fillText(t, x, y); g.restore(); return w;
}
export function measure(g, t, size, o = {}) { g.save(); g.font = `${o.w ?? 700} ${size}px ${o.font ?? (/[\u0600-\u06FF]/.test(t) ? AR : UI)}`; g.direction = /[\u0600-\u06FF]/.test(t) ? 'rtl' : 'ltr'; const w = g.measureText(t).width; g.restore(); return w; }
// highlighter swipe behind a box (k 0..1), right-to-left for Arabic
export function hilite(g, x, y, w, h, k, o = {}) { if (k <= 0) return; const kk = ease(clamp(k)); g.save(); g.globalAlpha = o.a ?? .9; g.fillStyle = o.col ?? HI; g.beginPath();
  const ww = w * kk, x0 = o.rtl === false ? x : x + w - ww; g.moveTo(x0 + 6, y + 4); g.lineTo(x0 + ww, y); g.lineTo(x0 + ww - 4, y + h - 2); g.lineTo(x0, y + h + 2); g.closePath(); g.fill(); g.restore(); }
// orange outline that draws itself around a rounded box
export function outline(g, x, y, w, h, k, o = {}) { if (k <= 0) return; const r = o.r ?? 18, per = 2 * (w + h) - 8 * r + TAU * r; g.save(); g.lineWidth = o.lw ?? 6; g.strokeStyle = o.col ?? ORANGE; g.lineCap = 'round';
  g.setLineDash([per * ease(clamp(k)), per + 10]); rr(g, x - 8, y - 8, w + 16, h + 16, r); g.stroke(); g.restore(); }
// handwritten line that writes on (left to right)
export function hand(g, t, x, y, size, k, o = {}) { if (k <= 0) return; g.save(); g.font = `700 ${size}px ${HAND}`; const w = g.measureText(t).width; g.textBaseline = 'middle'; g.textAlign = 'left'; const x0 = x - (o.align === 'left' ? 0 : w / 2);
  g.beginPath(); g.rect(x0 - 20, y - size, (w + 40) * ease(clamp(k)), size * 2); g.clip(); g.fillStyle = o.col ?? INK; g.translate(x0, y); g.rotate(o.rot ?? -.04); g.fillText(t, 0, 0);
  if (o.under) { g.beginPath(); g.moveTo(0, size * .5); g.quadraticCurveTo(w * .5, size * .62, w, size * .44); g.lineWidth = size * .07; g.strokeStyle = o.under; g.lineCap = 'round'; g.stroke(); } g.restore(); return w; }
// bold black section title with scale-fade on change. list: [[t0, text], ...] (sorted)
export function title(g, list, t, y = 262) { let j = -1; list.forEach(([a], i) => { if (t >= a) j = i; }); if (j < 0) return; const [a, text] = list[j]; const k = clamp((t - a) / .28), e = out(k);
  g.save(); g.globalAlpha = clamp(k * 1.6); g.translate(540, y); g.scale(lerp(1.12, 1, e), lerp(1.12, 1, e)); g.font = `900 66px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK;
  const w = g.measureText(text).width; if (w > 960) g.scale(960 / w, 960 / w); g.fillText(text, 0, 0); g.restore(); }
// ---------------------------------------------------------------- the shield-bot mascot (die-cut sticker), prop: 'magnifier'|'lock'|'hat'|'mega'|'none'
export function mascot(g, x, y, s, prop = 'none', t = 0, k = 1) {
  if (k <= 0) return; const e = back(clamp(k)); g.save(); g.translate(x, y + Math.sin(t * 3) * 4); g.rotate(.12 + Math.sin(t * 2) * .03); g.scale(s * e, s * e);
  const body = (q) => { q.beginPath(); q.moveTo(0, -58); q.quadraticCurveTo(50, -44, 52, -34); q.quadraticCurveTo(52, 34, 0, 62); q.quadraticCurveTo(-52, 34, -52, -34); q.quadraticCurveTo(-50, -44, 0, -58); q.closePath(); };
  g.save(); g.shadowColor = 'rgba(60,40,20,.25)'; g.shadowBlur = 12; g.shadowOffsetY = 5; body(g); g.lineWidth = 22; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.stroke(); g.restore();
  // antenna
  g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, -58); g.lineTo(0, -78); g.stroke(); dot(g, 0, -82, 8, ORANGE);
  body(g); const gr = g.createLinearGradient(0, -58, 0, 62); gr.addColorStop(0, '#F08A65'); gr.addColorStop(1, '#C8623F'); g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  rr(g, -34, -26, 68, 42, 18); g.fillStyle = '#1F1E1D'; g.fill();
  const bl = ((t + x * .01) % 3.3) < .12; if (bl) { g.fillStyle = '#9FF0C4'; g.fillRect(-21, -6, 14, 4); g.fillRect(7, -6, 14, 4); } else { dot(g, -14, -5, 7, '#9FF0C4'); dot(g, 14, -5, 7, '#9FF0C4'); }
  g.beginPath(); g.arc(0, 26, 10, .15 * Math.PI, .85 * Math.PI); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
  if (prop === 'magnifier') { g.save(); g.translate(48, 30); g.rotate(-.5); g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 18); g.lineTo(0, 46); g.stroke(); g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fillStyle = 'rgba(200,230,255,.8)'; g.fill(); g.lineWidth = 6; g.stroke(); g.restore(); }
  if (prop === 'lock') K.lock(g, 52, 40, .38, 1, HI);
  if (prop === 'hat') { g.save(); g.translate(0, -52); g.beginPath(); g.ellipse(0, 6, 58, 12, 0, 0, TAU); g.fillStyle = '#F5B82E'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, 4, 40, Math.PI, 0); g.fill(); g.stroke(); g.restore(); }
  if (prop === 'mega') { g.save(); g.translate(56, 18); g.rotate(-.35); g.beginPath(); g.moveTo(-8, -10); g.lineTo(26, -26); g.lineTo(26, 26); g.lineTo(-8, 10); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); }
  g.restore();
}
// ---------------------------------------------------------------- cursor: path [[t, x, y, clickDur?]]; eased glide, click squash .95
export function cursorAt(g, path, t, o = {}) {
  if (!path.length || t < path[0][0] - .25) return null; let x = path[0][1], y = path[0][2], press = 0;
  for (let i = 0; i < path.length; i++) { const [ti, xi, yi, cl] = path[i]; const prev = path[i - 1]; if (prev && t >= prev[0] && t < ti) { const k = ease(clamp((t - prev[0]) / Math.max(.05, Math.min(.6, ti - prev[0])))); x = lerp(prev[1], xi, k); y = lerp(prev[2], yi, k); }
    if (t >= ti) { x = xi; y = yi; if (cl && t < ti + .25) press = Math.sin(Math.PI * clamp((t - ti) / .25)); } }
  const a = clamp((t - path[0][0] + .25) / .25); g.save(); g.globalAlpha = a; g.translate(x, y); const sc = (o.s ?? 1.25) * (1 - .05 * press); g.scale(sc, sc);
  if (press > 0) { g.save(); g.globalAlpha = press * .5; g.beginPath(); g.arc(0, 0, 26 + 16 * press, 0, TAU); g.fillStyle = 'rgba(20,20,20,.18)'; g.fill(); g.restore(); }
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 40); g.lineTo(9.5, 31); g.lineTo(16.5, 47); g.lineTo(23, 44); g.lineTo(16, 28.5); g.lineTo(29, 28.5); g.closePath();
  g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = '#111'; g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(); g.restore();
  return [x, y];
}
// ---------------------------------------------------------------- toggle row (generic settings), on 0..1, state 'red' turns it red
export function toggleRow(g, x, y, w, label, on, o = {}) {
  const h = o.h ?? 92; g.save(); if (o.shake) g.translate(Math.sin(o.shake * 60) * 10 * (1 - o.shake), 0);
  rr(g, x, y, w, h, 22); g.fillStyle = o.red ? 'rgba(229,72,77,.1)' : on > .5 ? 'rgba(34,165,91,.08)' : '#F6F3EE'; g.fill(); if (o.red) { g.lineWidth = 3; g.strokeStyle = RED; g.stroke(); }
  txt(g, label, x + 36, y + h / 2, 34, INK, { align: 'left', w: 700 });
  const tx = x + w - 90, ty = y + h / 2, e = ease(clamp(on)); rr(g, tx - 42, ty - 25, 84, 50, 25); g.fillStyle = o.red ? RED : `rgb(${lerp(200, 34, e) | 0},${lerp(196, 165, e) | 0},${lerp(190, 91, e) | 0})`; g.fill();
  dot(g, tx + lerp(-17, 17, e), ty, 20, '#fff');
  if (on > .5 && !o.red) { const k = clamp((on - .5) * 2); check(g, x + w - 190, ty, 22, k); }
  if (o.red) { g.lineWidth = 7; g.strokeStyle = RED; g.lineCap = 'round'; const c = x + w - 190; g.beginPath(); g.moveTo(c - 14, ty - 14); g.lineTo(c + 14, ty + 14); g.moveTo(c + 14, ty - 14); g.lineTo(c - 14, ty + 14); g.stroke(); }
  g.restore();
}
export function check(g, x, y, r, k = 1, col = GREEN) { if (k <= 0) return; g.save(); dot(g, x, y, r * back(clamp(k * 1.4)), col); g.lineWidth = r * .28; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  const kk = clamp(k * 2 - .4); g.beginPath(); g.moveTo(x - r * .45, y); g.lineTo(x - r * .12, y + r * .35); if (kk > 0) g.lineTo(lerp(x - r * .12, x + r * .5, kk), lerp(y + r * .35, y - r * .38, kk)); g.stroke(); g.restore(); }
// padlock (paper style); open 0..1, crack 0..1
export function padlock(g, x, y, s, open = 0, crack = 0, col = '#F5B82E') {
  g.save(); g.translate(x, y); g.scale(s, s); const lift = ease(clamp(open)) * 26;
  g.lineWidth = 14; g.strokeStyle = '#8A8F98'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-28, -4); g.lineTo(-28, -34 - lift); g.arc(0, -34 - lift, 28, Math.PI, 0); g.lineTo(28, -34 - lift + (open > .5 ? -10 : 34 - 4)); g.stroke();
  rr(g, -46, -10, 92, 76, 16); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); dot(g, 0, 20, 9, INK); g.fillStyle = INK; g.fillRect(-3.5, 22, 7, 20);
  if (crack > 0) { const k = clamp(crack); g.lineWidth = 4.5; g.strokeStyle = INK; g.lineJoin = 'miter'; g.beginPath(); const P = [[-18, -10], [-6, 8], [-16, 22], [2, 40], [-8, 66]]; const n = Math.max(1, Math.round(k * (P.length - 1)));
    g.moveTo(...P[0]); for (let i = 1; i <= n; i++) g.lineTo(...P[i]); g.stroke(); if (k > .7) { g.save(); g.globalAlpha = (k - .7) / .3; g.translate(-6, 6); g.rotate(.18); g.restore(); } }
  g.restore();
}
// ---------------------------------------------------------------- Anass in the camera box (waist-up), or a big full-frame box
export function camBox(g, b) { g.save(); g.shadowColor = 'rgba(90,60,30,.14)'; g.shadowBlur = 30; g.shadowOffsetY = 10; rr(g, b.x, b.y, b.w, b.h, b.r ?? 40); const gr = g.createLinearGradient(0, b.y, 0, b.y + b.h); gr.addColorStop(0, '#ECECEC'); gr.addColorStop(1, '#DCDCDC'); g.fillStyle = gr; g.fill(); g.restore();
  // little "REC" dot like a camera frame
  g.save(); dot(g, b.x + 34, b.y + 34, 8, '#E5484D'); g.restore(); }
export function anassIn(g, b, P) {   // P: stick pose (x,y,s relative to the box are computed by the caller)
  camBox(g, b); g.save(); rr(g, b.x, b.y, b.w, b.h, b.r ?? 40); g.clip(); K.stick(g, 'anass', P); g.restore();
  g.save(); rr(g, b.x, b.y, b.w, b.h, b.r ?? 40); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.08)'; g.stroke(); g.restore();
}
// ---------------------------------------------------------------- props
export function vial(g, x, y, s, rot = 0) {   // vaccine vial wearing a shield
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rr(g, -34, -96, 68, 30, 8); g.fillStyle = '#9AA3B2'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  rr(g, -26, -70, 52, 16, 4); g.fillStyle = '#C9CED6'; g.fill(); g.stroke();
  rr(g, -46, -56, 92, 150, 22); g.fillStyle = 'rgba(220,238,255,.95)'; g.fill(); g.stroke();
  g.save(); rr(g, -46, -56, 92, 150, 22); g.clip(); g.fillStyle = 'rgba(80,190,140,.75)'; g.fillRect(-50, 10, 100, 90); g.restore();
  rr(g, -46, -30, 92, 44, 6); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.stroke(); txt(g, 'CYBER', 0, -8, 18, INK, { w: 900 });
  g.save(); g.translate(30, 52); K.shield(g, 0, 0, 34, GREEN, INK, true); g.restore();
  g.restore();
}
export function building(g, x, y, s, o = {}) {   // office tower (base centre at x,y)
  g.save(); g.translate(x, y); g.scale(s, s); const w = o.w ?? 200, h = o.h ?? 300;
  rr(g, -w / 2, -h, w, h, 10); g.fillStyle = o.col ?? '#3D4A5C'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  for (let r = 0; r < Math.floor((h - 40) / 44); r++) for (let c = 0; c < 4; c++) { const lit = rnd(r * 7 + c * 3 + (o.seed ?? 0)) > .45; rr(g, -w / 2 + 18 + c * (w - 36) / 4, -h + 22 + r * 44, (w - 36) / 4 - 12, 26, 4); g.fillStyle = lit ? '#FFE9A8' : '#6E7E95'; g.fill(); }
  rr(g, -26, -54, 52, 54, 6); g.fillStyle = '#1F2733'; g.fill(); g.restore();
}
export function newsCard(g, x, y, w, src, lines, o = {}) {   // iOS-News-style headline card. lines: [{t, key}] Arabic, right-aligned. returns key boxes
  const lh = o.lh ?? 74, size = o.size ?? 52, h = 150 + lines.length * lh + 40 + (o.imgH ?? 0); card(g, x, y, w, h, { r: 36 }); const boxes = [];
  // status bar + app chrome (generic)
  txt(g, '9:41', x + 50, y + 40, 22, INK, { align: 'left', w: 700 }); for (let i = 0; i < 4; i++) { g.fillStyle = INK; g.fillRect(x + w - 120 + i * 9, y + 46 - i * 5, 6, 6 + i * 5); } rr(g, x + w - 76, y + 30, 40, 20, 5); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fillRect(x + w - 73, y + 33, 28, 14);
  rr(g, x + 40, y + 78, 54, 54, 14); g.fillStyle = o.col ?? RED; g.fill(); txt(g, src[0].toUpperCase(), x + 67, y + 106, 30, '#fff', { w: 900 });
  txt(g, src, x + 112, y + 94, 26, INK, { align: 'left', w: 800 }); txt(g, o.when ?? 'Breaking · now', x + 112, y + 122, 20, GREY, { align: 'left', w: 500 });
  rr(g, x + w - 170, y + 84, 130, 40, 20); g.fillStyle = 'rgba(229,72,77,.12)'; g.fill(); txt(g, 'BREAKING', x + w - 105, y + 105, 17, RED, { w: 900 });
  lines.forEach((l, i) => { const ly = y + 190 + i * lh; const tw = Math.min(measure(g, l.t, size, { w: 800 }), w - 100); const bx = [x + w - 50 - tw - 10, ly - lh * .42, tw + 20, lh * .84];
    if (l.key && o.hi !== undefined) hilite(g, bx[0], bx[1], bx[2], bx[3], o.hi);
    txt(g, l.t, x + w - 50, ly, size, INK, { align: 'right', w: 800, dir: 'rtl', maxW: w - 100 }); if (l.key) boxes.push(bx); });
  if (o.imgH) { const iy = y + 160 + lines.length * lh; rr(g, x + 40, iy, w - 80, o.imgH, 22); const gr = g.createLinearGradient(x, iy, x + w, iy + o.imgH); gr.addColorStop(0, '#CFE6FA'); gr.addColorStop(1, '#FBDCC6'); g.fillStyle = gr; g.fill(); if (o.img) o.img(g, x + 40, iy, w - 80, o.imgH); }
  return { h, boxes };
}
// ---------------------------------------------------------------- captions (1-3 words, white bold in a black pill, current word yellow)
export function makeChunks(words, lines) { const ch = []; for (const L of lines) { const ws = words.filter(w => w.line === L); let cur = [];
  ws.forEach((w, k) => { cur.push(w); if (/[،…؟?.!:]$/.test(w.w) || cur.length >= 3 || k === ws.length - 1) { ch.push(cur); cur = []; } }); } return ch; }
export function captions(g, chunks, t, y = CAPY, END = 1e9) {
  const j = chunks.findIndex((c, i) => t >= c[0].t - .08 && t < Math.min((chunks[i + 1]?.[0].t ?? END + 1) - .08, c.at(-1).te + .7)); if (j < 0) return; const ws = chunks[j];
  const size = 60; g.save(); g.textBaseline = 'middle'; const sp = size * .34; const F = w => `800 ${size}px ${/[\u0600-\u06FF]/.test(w) ? AR : UI}`;
  const clean = w => w.replace(/[،.…:!?؟"«»]+/g, '');
  const list = ws.map(o => ({ ...o, txt: clean(o.w) })).filter(o => o.txt).map(o => { g.font = F(o.txt); g.direction = /[\u0600-\u06FF]/.test(o.txt) ? 'rtl' : 'ltr'; return { ...o, wd: g.measureText(o.txt).width }; });
  if (!list.length) { g.restore(); return; }
  const tot = list.reduce((a, o) => a + o.wd, 0) + sp * (list.length - 1); const sc0 = Math.min(1, 900 / tot); const order = []; let run = [];
  for (const o of list) { if (/^[A-Za-z0-9.$,'’\-%]+$/.test(o.txt)) run.push(o); else { order.push(...run.reverse()); run = []; order.push(o); } } order.push(...run.reverse());
  const ent = back(clamp((t - ws[0].t + .08) / .2)); g.translate(540, y); g.scale(sc0 * (.85 + .15 * ent), sc0 * (.85 + .15 * ent)); let x = tot / 2;
  g.save(); g.shadowColor = 'rgba(40,25,10,.28)'; g.shadowBlur = 22; g.shadowOffsetY = 8; rr(g, -tot / 2 - 42, -size * .8, tot + 84, size * 1.6, size * .8); g.fillStyle = INK; g.fill(); g.restore();
  for (const o of order) { const cur = t >= o.t - .04 && t < o.te + .06; const cx = x - o.wd / 2; g.save(); g.font = F(o.txt); g.translate(cx, 0); g.textAlign = 'center'; g.direction = /[\u0600-\u06FF]/.test(o.txt) ? 'rtl' : 'ltr';
    g.fillStyle = cur ? HI : '#fff'; g.fillText(o.txt, 0, size * .06); g.restore(); x -= o.wd + sp; }
  g.restore();
}
