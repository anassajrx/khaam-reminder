// Virus series drawing kit: series chrome (terminal grid, title card, hook, SAFE TIP badge, captions, CTA), screens and props, and the 10 virus characters.
// Pure Canvas 2D (works in @napi-rs/canvas). Everything drawn in code; no real logos.
import { C, FONTS, CAPTION } from './config.js';
import { clamp, lerp, ease, out, back, spring, rnd, rr, line, dot, stick } from './rig.js';
export { clamp, lerp, ease, out, back, spring, rnd, rr, line, dot, stick };
export const TAU = Math.PI * 2;
export const k01 = (t, a, d = .35) => clamp((t - a) / d);           // 0→1 from time a over d seconds
export const popK = (t, a, d = .35) => back(k01(t, a, d));

// ------------------------------------------------------------- chrome
let GRID = null;
export function bg(g, mk, t, mode = 'green', shake = 0) {
  if (!GRID) { GRID = mk(1080, 1920); const q = GRID.getContext('2d');
    const gr = q.createRadialGradient(540, 820, 100, 540, 900, 1250); gr.addColorStop(0, '#2A0B4F'); gr.addColorStop(1, '#06020E'); q.fillStyle = gr; q.fillRect(0, 0, 1080, 1920);
    q.strokeStyle = C.grid; q.lineWidth = 2; for (let x = 0; x <= 1080; x += 60) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 1920); q.stroke(); } for (let y = 0; y <= 1920; y += 60) { q.beginPath(); q.moveTo(0, y); q.lineTo(1080, y); q.stroke(); }
    q.fillStyle = 'rgba(214,110,255,.22)'; for (let x = 0; x <= 1080; x += 60) for (let y = 0; y <= 1920; y += 60) q.fillRect(x - 2, y - 2, 4, 4);
    q.font = `400 22px ${FONTS.mono}`; q.fillStyle = 'rgba(214,110,255,.06)'; for (let i = 0; i < 40; i++) q.fillText(((rnd(i) * 0xffffffff) >>> 0).toString(16).padStart(8, '0'), rnd(i + 3) * 1000, rnd(i + 7) * 1900); }
  g.drawImage(GRID, 0, 0);
  if (mode === 'red' || mode > 0) { const a = typeof mode === 'number' ? mode : 1; g.save(); g.globalAlpha = .55 * a; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#FF2A3A'; g.fillRect(0, 0, 1080, 1920); g.restore();
    g.save(); g.globalAlpha = .25 * a; const r = g.createRadialGradient(540, 900, 200, 540, 900, 1100); r.addColorStop(0, 'rgba(255,40,60,0)'); r.addColorStop(1, 'rgba(255,40,60,.9)'); g.fillStyle = r; g.fillRect(0, 0, 1080, 1920); g.restore(); }
  // moving scanline
  const sy = (t * 420) % 2200 - 140; const sl = g.createLinearGradient(0, sy, 0, sy + 140); sl.addColorStop(0, 'rgba(191,64,255,0)'); sl.addColorStop(.5, 'rgba(191,64,255,.08)'); sl.addColorStop(1, 'rgba(191,64,255,0)'); g.fillStyle = sl; g.fillRect(0, sy, 1080, 140);
}
export function vignette(g) { const r = g.createRadialGradient(540, 900, 500, 540, 960, 1250); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = r; g.fillRect(0, 0, 1080, 1920); }

export function titleCard(g, name, year, k = 1, n = 0) {
  g.save(); g.globalAlpha = clamp(k * 2); g.translate(-(1 - out(clamp(k))) * 300, 0);
  const txt = `${name} · ${year}`; g.font = `700 34px ${FONTS.mono}`; const w = g.measureText(txt).width + 92, x = 56, y = 236, h = 66;
  rr(g, x, y, w, h, 14); g.fillStyle = 'rgba(16,5,34,.86)'; g.fill(); g.lineWidth = 3; g.shadowColor = '#C04BFF'; g.shadowBlur = 18; g.strokeStyle = '#C77DFF'; g.stroke();
  dot(g, x + 32, y + h / 2, 9, (n * 2 | 0) % 2 ? C.red : '#FF6B7A');
  g.shadowBlur = 0; g.fillStyle = '#E4C2FF'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(txt, x + 56, y + h / 2 + 1);
  g.restore();
}
// big text with a dark outline, centred; returns its width. Mixed Arabic/Latin is fine in Cairo. A trailing ❤ is drawn as a heart.
export function bigText(g, text, x, y, size, col = '#fff', opts = {}) {
  let heartAfter = false; if (text.includes('❤')) { heartAfter = true; text = text.replace(/\s*❤️?/g, ''); }
  g.save(); g.font = `${opts.weight ?? 800} ${size}px ${opts.font ?? FONTS.ar}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  let w = g.measureText(text).width; const maxW = opts.maxW ?? 940; let s = 1; if (w + (heartAfter ? size : 0) > maxW) s = maxW / (w + (heartAfter ? size : 0));
  g.translate(x, y); g.scale(s, s); const hx = heartAfter ? -size * .45 : 0;
  g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = opts.stroke ?? 'rgba(8,10,12,.95)'; g.strokeText(text, hx, 0);
  if (opts.glow) { g.shadowColor = opts.glow; g.shadowBlur = 30; }
  g.fillStyle = col; g.fillText(text, hx, 0); g.shadowBlur = 0;
  if (heartAfter) heart(g, w / 2 + hx + size * .55, size * .02, size * .42, C.red);
  g.restore(); return w * s;
}
export function hookText(g, text, k, t) {   // the hook pops big in the centre (with a red underline bar)
  const sc = .35 + .65 * back(k), a = clamp(k * 3);
  g.save(); g.globalAlpha = a; g.translate(500, 1010); g.scale(sc, sc); g.rotate((1 - clamp(k)) * -.08);
  if (text.includes('=')) { const [a1, b1] = text.split('='); bigText(g, a1.trim(), 0, -110, 96, '#fff'); bigText(g, '=', 0, 0, 90, C.amber, { font: FONTS.ui, weight: 900 }); bigText(g, b1.trim(), 0, 110, 104, C.red); }
  else { const m = text.match(/^(.*?[…:؟?])\s*(.+)$/); if (m) { bigText(g, m[1].trim(), 0, -64, 92, '#fff'); bigText(g, m[2].trim(), 0, 64, 104, C.red); } else bigText(g, text, 0, 0, 110, '#fff'); }
  g.restore();
}
export function safeBadge(g, x, y, k, t = 0) {
  if (k <= 0) return; g.save(); g.translate(x, y); const s = back(clamp(k)); g.scale(s, s);
  g.font = `900 46px ${FONTS.ui}`; const w = g.measureText('SAFE TIP').width + 120;
  g.shadowColor = 'rgba(57,255,136,.8)'; g.shadowBlur = 30 + 10 * Math.sin(t * 6); rr(g, -w / 2, -42, w, 84, 42); g.fillStyle = C.green2; g.fill(); g.shadowBlur = 0;
  g.lineWidth = 5; g.strokeStyle = '#0B3A1E'; g.stroke();
  shield(g, -w / 2 + 48, 0, 26, '#fff', '#0B3A1E'); g.fillStyle = '#06210F'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('SAFE TIP', -w / 2 + 84, 3); g.restore();
}
export function shield(g, x, y, r, fill = C.green, st = C.ink, check = true) {
  g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * .9, -r * .75, r * .9, -r * .55); g.quadraticCurveTo(r * .9, r * .45, 0, r); g.quadraticCurveTo(-r * .9, r * .45, -r * .9, -r * .55); g.quadraticCurveTo(-r * .9, -r * .75, 0, -r); g.closePath();
  g.fillStyle = fill; g.fill(); g.lineWidth = r * .14; g.strokeStyle = st; g.stroke();
  if (check) { g.beginPath(); g.moveTo(-r * .38, 0); g.lineTo(-r * .08, r * .3); g.lineTo(r * .42, -r * .28); g.lineWidth = r * .2; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = st; g.stroke(); }
  g.restore();
}
export function stamp(g, x, y, text, col, k, rot = -.14, size = 74) {
  if (k <= 0) return; const s = 1 + 1.6 * (1 - out(clamp(k / .6))); g.save(); g.globalAlpha = clamp(k * 3); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.font = `900 ${size}px ${FONTS.label}`; const w = g.measureText(text).width + size * .9; g.textAlign = 'center'; g.textBaseline = 'middle';
  rr(g, -w / 2, -size * .72, w, size * 1.44, 14); g.lineWidth = size * .11; g.strokeStyle = col; g.stroke(); rr(g, -w / 2 + 10, -size * .72 + 10, w - 20, size * 1.44 - 20, 8); g.lineWidth = 3; g.stroke();
  g.fillStyle = col; g.fillText(text, 0, 4); g.restore();
}
export function counter(g, x, y, text, size, col, label = '', k = 1) {
  if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 3); g.translate(x, y); const s = .6 + .4 * back(clamp(k)); g.scale(s, s);
  bigText(g, text, 0, 0, size, col, { font: FONTS.ui, weight: 900, glow: col, maxW: 900 });
  if (label) bigText(g, label, 0, size * .78, size * .36, '#fff', { maxW: 900 });
  g.restore();
}
export const fmt = n => Math.round(n).toLocaleString('en-US');

// ------------------------------------------------------------- captions (RTL, word pop, safe zone)
export function caption(g, ws, isKey) {
  if (!ws.length) return; const size = CAPTION.size;
  g.save(); g.font = `800 ${size}px ${FONTS.ar}`; g.textBaseline = 'middle';
  const sp = size * .3, list = ws.map(o => ({ ...o, wd: g.measureText(o.w).width }));
  const lines = [[]]; let acc = 0; for (const o of list) { if (acc + o.wd > CAPTION.maxW && lines.at(-1).length) { lines.push([]); acc = 0; } lines.at(-1).push(o); acc += o.wd + sp; }
  lines.forEach((L, li) => { const tot = L.reduce((a, o) => a + o.wd, 0) + sp * (L.length - 1); let x = CAPTION.cx + tot / 2; const yy = CAPTION.y + (li - (lines.length - 1) / 2) * size * 1.22;
    // each line reads right to left, but a run of Latin words keeps its own left-to-right order
    const order = []; let run = []; for (const o of L) { if (/^[A-Za-z0-9.$,'’\-]+$/.test(o.w)) run.push(o); else { order.push(...run.reverse()); run = []; order.push(o); } } order.push(...run.reverse());
    for (const o of order) { const cx = x - o.wd / 2, kk = clamp(o.on), sc = .7 + .3 * back(kk);
      g.save(); g.translate(cx, yy); g.scale(sc, sc); g.globalAlpha = clamp(kk * 2.5); g.textAlign = 'center';
      g.lineWidth = size * .2; g.lineJoin = 'round'; g.strokeStyle = 'rgba(4,8,6,.95)'; g.strokeText(o.w, 0, 0);
      const key = isKey(o.w); g.fillStyle = key ? (key === 'red' ? '#FF5A6A' : key === 'green' ? C.green : C.yellow) : C.cap; g.fillText(o.w, 0, 0); g.restore(); x -= o.wd + sp; } });
  g.restore();
}

// ------------------------------------------------------------- generic screens
export function cursor(g, x, y, s = 1, press = 0) {
  g.save(); g.translate(x, y); g.scale(s * (1 - .12 * press), s * (1 - .12 * press));
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.lineTo(11, 35); g.lineTo(19, 54); g.lineTo(27, 50); g.lineTo(19, 32); g.lineTo(34, 32); g.closePath();
  g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.stroke();
  if (press > 0) { g.globalAlpha = press; g.beginPath(); g.arc(0, 0, 30 + 20 * press, 0, TAU); g.lineWidth = 4; g.strokeStyle = C.amber; g.stroke(); }
  g.restore();
}
export function finger(g, x, y, s = 1, press = 0, rot = 0) {   // cartoon pointing hand, tip at (x, y)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.translate(0, press * 10);
  g.fillStyle = '#FFE2C6'; g.strokeStyle = C.ink; g.lineWidth = 5; g.lineJoin = 'round';
  rr(g, -13, 0, 26, 74, 13); g.fill(); g.stroke();
  rr(g, -40, 52, 78, 86, 26); g.fill(); g.stroke();
  for (const [dx, h] of [[-26, 30], [-8, 34], [10, 30]]) { rr(g, dx - 2, 44, 18, h, 9); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(-13, 66); g.lineTo(13, 66); g.stroke();
  rr(g, -30, 132, 58, 60, 8); g.fillStyle = C.anassSuit; g.fill(); g.stroke();
  if (press > 0) { g.globalAlpha = press; g.beginPath(); g.arc(0, -4, 26 + 26 * press, 0, TAU); g.lineWidth = 5; g.strokeStyle = C.amber; g.stroke(); }
  g.restore();
}
// Windows 10 style dialog. buttons: [{t, hi}] (hi = highlighted/hovered). returns button centres.
export function dialog(g, x, y, w, h, o = {}) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 14;
  const dark = o.dark, r = o.r ?? 10;
  rr(g, x, y, w, h, r); g.fillStyle = o.bgc ?? (dark ? '#1E1E22' : '#F5F6F8'); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.lineWidth = 2; g.strokeStyle = o.edge ?? (dark ? '#3A3A44' : '#C9CDD6'); g.stroke();
  // title bar
  g.save(); rr(g, x, y, w, h, r); g.clip(); g.fillStyle = o.bar ?? (dark ? '#2A2A30' : '#FFFFFF'); g.fillRect(x, y, w, 62); g.restore();
  g.font = `600 28px ${FONTS.ui}`; g.fillStyle = o.titleCol ?? (dark ? '#EEE' : '#1C1C1C'); g.textAlign = 'left'; g.textBaseline = 'middle';
  if (o.icon) o.icon(g, x + 34, y + 31); g.fillText(o.title ?? '', x + (o.icon ? 62 : 24), y + 32);
  // close X
  const xb = x + w - 34; g.strokeStyle = dark ? '#ddd' : '#333'; g.lineWidth = 3; g.beginPath(); g.moveTo(xb - 10, y + 21); g.lineTo(xb + 10, y + 41); g.moveTo(xb + 10, y + 21); g.lineTo(xb - 10, y + 41); g.stroke();
  if (o.closeHi) { g.fillStyle = 'rgba(232,17,35,.9)'; g.fillRect(x + w - 68, y, 68, 62); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(xb - 10, y + 21); g.lineTo(xb + 10, y + 41); g.moveTo(xb + 10, y + 21); g.lineTo(xb - 10, y + 41); g.stroke(); }
  // body text lines
  let ty = y + 120; if (o.big) o.big(g, x + w / 2, y + 62, w, h - 62);
  for (const L of o.lines ?? []) { const sz = L.size ?? 34; g.font = `${L.w ?? 500} ${sz}px ${L.font ?? FONTS.ui}`; g.fillStyle = L.col ?? (dark ? '#EEE' : '#222'); g.textAlign = L.align ?? 'left';
    g.fillText(L.t, L.align === 'center' ? x + w / 2 : x + 40, ty); ty += sz * 1.45; }
  const B = []; const bs = o.buttons ?? []; const bw = o.bw ?? 240, bh = 68, gap = 22; let bx = x + w - 36 - (bw * bs.length + gap * (bs.length - 1));
  if (o.btnCenter) bx = x + (w - (bw * bs.length + gap * (bs.length - 1))) / 2;
  for (const b of bs) { const by = y + h - bh - 30; rr(g, bx, by, bw, bh, 8); g.fillStyle = b.primary ? (b.col ?? '#2A6FDB') : (dark ? '#33333B' : '#E3E6EC'); g.fill();
    if (b.hi) { g.lineWidth = 5; g.strokeStyle = b.hiCol ?? C.amber; g.stroke(); }
    g.font = `600 30px ${FONTS.ui}`; g.fillStyle = b.primary ? '#fff' : (dark ? '#EEE' : '#1C1C1C'); g.textAlign = 'center'; g.fillText(b.t, bx + bw / 2, by + bh / 2 + 1); B.push([bx + bw / 2, by + bh / 2]); bx += bw + gap; }
  g.restore(); return B;
}
export function monitor(g, x, y, w, h, scr, o = {}) {   // PC monitor centred at x, top y; scr(g, x0, y0, w, h) draws the screen
  g.save(); const bz = o.bezel ?? 18;
  rr(g, x - w / 2 - bz, y - bz, w + bz * 2, h + bz * 2, 14); g.fillStyle = o.frame ?? '#1A1D24'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#000'; g.stroke();
  g.save(); rr(g, x - w / 2, y, w, h, 6); g.clip(); g.fillStyle = o.scrBg ?? '#0B2A4A'; g.fillRect(x - w / 2, y, w, h); if (scr) scr(g, x - w / 2, y, w, h); g.restore();
  if (o.stand !== false) { g.fillStyle = '#2A2E38'; g.beginPath(); g.moveTo(x - 30, y + h + bz); g.lineTo(x + 30, y + h + bz); g.lineTo(x + 46, y + h + bz + 70); g.lineTo(x - 46, y + h + bz + 70); g.closePath(); g.fill(); rr(g, x - 110, y + h + bz + 64, 220, 20, 8); g.fill(); }
  g.restore();
}
export function phone(g, x, y, s, scr, o = {}) {   // centred phone, 300x600 at s = 1
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot ?? 0);
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 30; rr(g, -160, -320, 320, 640, 46); g.fillStyle = '#111318'; g.fill(); g.shadowBlur = 0; g.lineWidth = 5; g.strokeStyle = '#3A3F4B'; g.stroke();
  g.save(); rr(g, -146, -304, 292, 608, 36); g.clip(); g.fillStyle = o.scrBg ?? '#F4F5F8'; g.fillRect(-146, -304, 292, 608); if (scr) scr(g, -146, -304, 292, 608); g.restore();
  rr(g, -40, -296, 80, 20, 10); g.fillStyle = '#111318'; g.fill(); g.restore();
}
export function toggle(g, x, y, on, s = 1) {   // iOS/Windows style switch, on 0..1
  g.save(); g.translate(x, y); g.scale(s, s); rr(g, -50, -28, 100, 56, 28); g.fillStyle = `rgb(${lerp(90, 31, on)},${lerp(96, 203, on)},${lerp(110, 100, on)})`; g.fill();
  dot(g, lerp(-22, 22, ease(on)), 0, 22, '#fff'); g.restore();
}
export function checkbox(g, x, y, on, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); rr(g, -20, -20, 40, 40, 7); g.fillStyle = on > .5 ? '#2A6FDB' : '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#5B6270'; g.stroke();
  if (on > 0) { g.beginPath(); g.moveTo(-10, 0); g.lineTo(-3, 9); g.lineTo(lerp(-3, 12, clamp(on * 2 - .5)), lerp(9, -9, clamp(on * 2 - .5))); g.lineWidth = 5; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.stroke(); }
  g.restore();
}
export function panel(g, x, y, w, h, o = {}) { g.save(); rr(g, x, y, w, h, o.r ?? 22); g.fillStyle = o.fill ?? 'rgba(10,26,18,.92)'; g.fill(); g.lineWidth = o.lw ?? 4; g.strokeStyle = o.edge ?? C.panelEdge; g.stroke(); g.restore(); }
export function text(g, t, x, y, size, col = '#fff', o = {}) { g.save(); g.font = `${o.w ?? 700} ${size}px ${o.font ?? FONTS.ui}`; g.fillStyle = col; g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle';
  if (o.maxW) { const w = g.measureText(t).width; if (w > o.maxW) { g.translate(x, y); g.scale(o.maxW / w, o.maxW / w); g.translate(-x, -y); } }
  if (o.stroke) { g.lineWidth = size * .16; g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.strokeText(t, x, y); } g.fillText(t, x, y); g.restore(); }
// curved arrow from a to b, drawn up to k, dashes moving
export function arrow(g, ax, ay, bx, by, col, k = 1, bend = .25, w = 8) {
  if (k <= 0) return; const mx = (ax + bx) / 2 - (by - ay) * bend, my = (ay + by) / 2 + (bx - ax) * bend; const N = 30, kk = clamp(k);
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); let px, py;
  for (let i = 0; i <= N * kk; i++) { const u = i / N; px = (1 - u) ** 2 * ax + 2 * u * (1 - u) * mx + u * u * bx; py = (1 - u) ** 2 * ay + 2 * u * (1 - u) * my + u * u * by; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
  if (kk > .9) { const u = .97, qx = (1 - u) ** 2 * ax + 2 * u * (1 - u) * mx + u * u * bx, qy = (1 - u) ** 2 * ay + 2 * u * (1 - u) * my + u * u * by, an = Math.atan2(by - qy, bx - qx);
    g.translate(bx, by); g.rotate(an); g.beginPath(); g.moveTo(4, 0); g.lineTo(-24, -15); g.lineTo(-24, 15); g.closePath(); g.fillStyle = col; g.fill(); }
  g.restore();
}
export function pcIcon(g, x, y, s, scrCol = '#2B6FD6', o = {}) {   // small desktop PC: monitor + tower
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -70, -60, 140, 96, 8); g.fillStyle = '#2A2E38'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#000'; g.stroke();
  rr(g, -60, -50, 120, 76, 4); g.fillStyle = scrCol; g.fill();
  if (o.skull) skull(g, 0, -12, 26, '#fff');
  g.fillStyle = '#2A2E38'; g.fillRect(-12, 36, 24, 18); rr(g, -44, 52, 88, 10, 4); g.fill();
  g.restore();
}
export function heart(g, x, y, r, col = C.red, st = true) {
  g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.6, -r * .2, -r * .7, -r * 1.3, 0, -r * .45); g.bezierCurveTo(r * .7, -r * 1.3, r * 1.6, -r * .2, 0, r * .9); g.closePath();
  g.fillStyle = col; g.fill(); if (st) { g.lineWidth = Math.max(3, r * .12); g.strokeStyle = C.ink; g.stroke(); } g.restore();
}
export function envelope(g, x, y, s, col = '#FFF4D6', o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot ?? 0); rr(g, -60, -40, 120, 80, 8); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  g.beginPath(); g.moveTo(-58, -36); g.lineTo(0, 8); g.lineTo(58, -36); g.stroke(); if (o.heart) heart(g, 0, 10, 16, C.red); g.restore();
}
export function coin(g, x, y, r, sym = '₿', col = '#F7931A') {
  g.save(); g.translate(x, y); dot(g, 0, 0, r, col); g.lineWidth = r * .1; g.strokeStyle = C.ink; g.stroke(); dot(g, 0, 0, r * .75, 'rgba(255,255,255,.18)');
  g.font = `900 ${r * 1.2}px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sym === '₿' ? 'B' : sym, 0, r * .06);
  if (sym === '₿') { g.lineWidth = r * .1; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-r * .12, -r * .62); g.lineTo(-r * .12, -r * .42); g.moveTo(r * .12, -r * .62); g.lineTo(r * .12, -r * .42); g.moveTo(-r * .12, r * .42); g.lineTo(-r * .12, r * .62); g.moveTo(r * .12, r * .42); g.lineTo(r * .12, r * .62); g.stroke(); }
  g.restore();
}
export function moneyBag(g, x, y, s, sym = '$') {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-26, -70); g.lineTo(26, -70); g.lineTo(14, -48); g.bezierCurveTo(70, -30, 80, 60, 0, 62); g.bezierCurveTo(-80, 60, -70, -30, -14, -48); g.closePath();
  g.fillStyle = '#C9A15A'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.beginPath(); g.moveTo(-18, -50); g.lineTo(18, -50); g.lineWidth = 8; g.stroke();
  g.font = `900 60px ${FONTS.ui}`; g.fillStyle = '#3C6B2A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sym, 0, 12); g.restore();
}
export function lock(g, x, y, s, closed = 1, col = C.amber) {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.arc(0, -30 - (1 - closed) * 30, 34, Math.PI, 0); g.lineTo(34, -30 + (1 - closed) * -30 + 30 * closed); g.moveTo(-34, -30 - (1 - closed) * 30); g.lineTo(-34, -10); g.lineWidth = 14; g.strokeStyle = '#B9C1CF'; g.stroke();
  rr(g, -52, -16, 104, 86, 14); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); dot(g, 0, 18, 10, C.ink); g.fillRect(-4, 18, 8, 24); g.restore();
}
export function gear(g, x, y, r, a = 0, col = '#9AA3B2') {
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 16; i++) { const an = i * TAU / 16, rr2 = i % 2 ? r : r * 1.22; g.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); dot(g, 0, 0, r * .4, C.bg); g.restore();
}
export function calendar(g, x, y, s, month, day, year, flip = 0, col = C.red) {   // tear-off calendar page
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -150, -170, 300, 340, 20); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
  g.save(); rr(g, -150, -170, 300, 340, 20); g.clip(); g.fillStyle = col; g.fillRect(-150, -170, 300, 92); g.restore();
  for (const dx of [-80, 80]) { rr(g, dx - 9, -196, 18, 52, 9); g.fillStyle = '#9AA3B2'; g.fill(); g.lineWidth = 4; g.stroke(); }
  g.font = `800 50px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(month, 0, -122);
  g.font = `900 140px ${FONTS.ui}`; g.fillStyle = '#1C1C22'; g.fillText(day, 0, 10); g.font = `700 48px ${FONTS.ui}`; g.fillStyle = '#555'; g.fillText(year, 0, 118);
  if (flip > 0 && flip < 1) { g.save(); g.transform(1, 0, 0, 1 - flip, 0, 0); g.globalAlpha = 1 - flip; rr(g, -150, -78, 300, 248, 10); g.fillStyle = '#EEE'; g.fill(); g.restore(); }
  g.restore();
}

// ------------------------------------------------------------- world map (dot matrix, equirectangular 72x32)
export const WORLD = [
'........................................................................',
'..........#####.......##########.....................###...............',
'....#######################.......###....#..########################...',
'..##################.....###.......##..#############################...',
'....##################...##..........######################.######.....',
'......###############.................####################...###......',
'.......##############...............###.###################..##.......',
'........###########................##########################.........',
'.........#########.................#########################..........',
'..........######...................########.######..######...........',
'...........####...................##########..#####...####............',
'............###...................###########..##.....##.#............',
'.............###...................##########...#......##.#...........',
'..............######................#########...........###...........',
'................######...............#######.............#..##........',
'................########..............######..............####.......',
'................#########.............######...........##..##........',
'.................#######...............#####...........######.........',
'..................######...............####...........########........',
'..................#####.................###............#######........',
'..................####..................##...................##.......',
'..................###....................................................',
'..................##.....................................................',
'..................#......................................................',
'.......................................................................',
];
export function worldMap(g, cx, cy, w, litFn, t = 0) {   // litFn(lon01, lat01) → 0..1 red level
  const cols = 72, rows = WORLD.length, cell = w / cols, h = rows * cell, x0 = cx - w / 2, y0 = cy - h / 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (WORLD[r][c] !== '#') continue;
    const L = litFn ? litFn(c / cols, r / rows) : 0, x = x0 + c * cell + cell / 2, y = y0 + r * cell + cell / 2;
    g.fillStyle = L > 0 ? `rgba(${lerp(57, 255, L)},${lerp(140, 50, L)},${lerp(90, 70, L)},${.55 + .45 * L})` : 'rgba(57,255,136,.35)';
    g.beginPath(); g.arc(x, y, cell * (.36 + .1 * L), 0, TAU); g.fill();
    if (L > .8 && rnd(r * 99 + c) > .7) { g.save(); g.globalAlpha = .4 * (.5 + .5 * Math.sin(t * 6 + c)); g.beginPath(); g.arc(x, y, cell * 1.1, 0, TAU); g.fillStyle = C.red; g.fill(); g.restore(); } }
  return { x0, y0, cell, h };
}
// lon/lat of a few places in map cells (col, row)
export const PLACES = { uk: [35, 5], iran: [47, 10], ukraine: [41, 5], manila: [61, 13], usa: [14, 7], denmark: [37, 4], morocco: [33, 10] };

// ------------------------------------------------------------- the virus characters (one per reel)
export function eyesM(g, x, y, r, look = 0, mood = 'evil') {
  for (const d of [-1, 1]) { dot(g, x + d * r * 1.3, y, r, '#fff'); g.lineWidth = r * .22; g.strokeStyle = C.ink; g.stroke(); dot(g, x + d * r * 1.3 + look * r * .35, y + r * .15, r * .48, C.ink);
    if (mood === 'evil') { g.beginPath(); g.moveTo(x + d * r * .5, y - r * .7); g.lineTo(x + d * r * 2.3, y - r * 1.4); g.lineWidth = r * .35; g.lineCap = 'round'; g.strokeStyle = C.ink; g.stroke(); }
    if (mood === 'sad') { g.beginPath(); g.moveTo(x + d * r * .5, y - r * 1.4); g.lineTo(x + d * r * 2.2, y - r * .8); g.lineWidth = r * .3; g.lineCap = 'round'; g.strokeStyle = C.ink; g.stroke(); } }
}
function fangMouth(g, x, y, w, open = .5) {
  g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + w * (.4 + open), x + w, y); g.quadraticCurveTo(x, y + w * .2, x - w, y); g.fillStyle = '#4A0E18'; g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * w * .55, y + w * .08); g.lineTo(x + d * w * .38, y + w * .5); g.lineTo(x + d * w * .22, y + w * .12); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.stroke(); }
}
const legsWalk = (g, t, x, y, sp = 1, s = 1) => { for (const d of [-1, 1]) { const a = Math.sin(t * 9 * sp + (d > 0 ? Math.PI : 0)) * 18; line(g, [[x + d * 20 * s, y], [x + d * 20 * s + a * s, y + 60 * s]], 9 * s); } };
export const VIRUS = {
  // crying ransom note: paper with a lock, tears
  wannacry(g, x, y, s, t = 0, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); legsWalk(g, t, 0, 90, o.walk ? 1 : 0);
    g.rotate(Math.sin(t * 3) * .05); rr(g, -85, -110, 170, 210, 14); g.fillStyle = '#F2F2EA'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
    g.fillStyle = C.red2; g.fillRect(-85, -110, 170, 46); g.font = `900 30px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PAY $300', 0, -86);
    eyesM(g, 0, -12, 15, Math.sin(t * 2), 'sad');
    for (const d of [-1, 1]) { const k = (t * 1.6 + (d > 0 ? .5 : 0)) % 1; g.beginPath(); g.ellipse(d * 20, 8 + k * 50, 7, 11, 0, 0, TAU); g.fillStyle = '#7FD0FF'; g.globalAlpha = 1 - k; g.fill(); g.globalAlpha = 1; }
    g.beginPath(); g.arc(0, 52, 18, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    lock(g, 60, 70, .45, 1, C.amber); g.restore(); },
  // love letter with fangs
  iloveyou(g, x, y, s, t = 0, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); legsWalk(g, t, 0, 70, o.walk ? 1 : 0); g.rotate(Math.sin(t * 2.4) * .06);
    rr(g, -120, -80, 240, 160, 14); g.fillStyle = '#FFE3EC'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
    g.beginPath(); g.moveTo(-116, -76); g.lineTo(0, 10); g.lineTo(116, -76); g.lineWidth = 6; g.stroke();
    heart(g, 0, -6, 30, C.red); eyesM(g, 0, 30, 13, Math.sin(t * 2), 'evil'); fangMouth(g, 0, 58, 40, .4 + .3 * Math.abs(Math.sin(t * 4))); g.restore(); },
  // Trojan horse (wooden, wheels, mean eye)
  zeus(g, x, y, s, t = 0, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); const rk = Math.sin(t * 5) * (o.walk ? 6 : 0);
    g.fillStyle = '#8B5A34'; g.strokeStyle = C.ink; g.lineWidth = 7;
    rr(g, -120, -10, 220, 110, 20); g.fill(); g.stroke();
    for (const lx of [-95, -40, 30, 80]) { rr(g, lx - 12, 90, 24, 70, 8); g.fill(); g.stroke(); }
    rr(g, -150, 150, 280, 18, 8); g.fillStyle = '#5E3A22'; g.fill(); g.stroke(); for (const wx of [-120, 100]) { dot(g, wx, 172, 22, '#3D2616'); g.stroke(); }
    g.save(); g.translate(70, -10 + rk); g.rotate(-.35); g.fillStyle = '#8B5A34'; rr(g, -20, -140, 70, 160, 20); g.fill(); g.stroke(); rr(g, -10, -190, 130, 80, 30); g.fill(); g.stroke();
    g.fillStyle = '#3D2616'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(-20 + i * 4, -170 + i * 28, 16, 22, -.4, 0, TAU); g.fill(); }
    dot(g, 70, -165, 13, '#fff'); dot(g, 74, -163, 6, C.red); g.beginPath(); g.moveTo(55, -186); g.lineTo(88, -176); g.lineWidth = 6; g.stroke(); g.restore();
    g.fillStyle = '#5E3A22'; for (let i = 0; i < 4; i++) g.fillRect(-110 + i * 52, 0, 6, 90);
    rr(g, -60, 20, 70, 50, 6); g.fillStyle = '#2A1A10'; g.fill(); if (o.peek) { dot(g, -36, 44, 8, '#fff'); dot(g, -14, 44, 8, '#fff'); dot(g, -33, 46, 4, C.red); dot(g, -11, 46, 4, C.red); }
    g.restore(); },
  // USB stick with a lit fuse
  stuxnet(g, x, y, s, t = 0, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t * 3) * .05 + (o.rot ?? 0));
    rr(g, -60, -40, 120, 190, 18); g.fillStyle = '#2B3448'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
    rr(g, -40, -100, 80, 66, 6); g.fillStyle = '#C9CED9'; g.fill(); g.stroke(); g.fillStyle = '#2B3448'; g.fillRect(-24, -86, 16, 14); g.fillRect(8, -86, 16, 14);
    eyesM(g, 0, 40, 14, Math.sin(t * 2), 'evil'); g.beginPath(); g.moveTo(-26, 92); g.quadraticCurveTo(0, 110 + 6 * Math.sin(t * 5), 26, 92); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
    if (o.fuse !== false) { g.beginPath(); g.moveTo(0, 150); g.bezierCurveTo(20, 200, -30, 220, 10, 260); g.lineWidth = 8; g.strokeStyle = '#C9A15A'; g.stroke();
      for (let i = 0; i < 7; i++) { const a = t * 9 + i, rr2 = 8 + 18 * rnd(i + Math.floor(t * 12)); g.beginPath(); g.moveTo(10, 262); g.lineTo(10 + Math.cos(a) * rr2, 262 + Math.sin(a) * rr2); g.lineWidth = 5; g.strokeStyle = i % 2 ? C.amber : '#FF7A2A'; g.stroke(); }
      dot(g, 10, 262, 9, '#FFF1A8'); }
    g.restore(); },
  // Nyan-cat-like flying pixel cat (pop-tart body, rainbow trail)
  memz(g, x, y, s, t = 0, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); const P = 12;
    if (o.trail !== false) { const cols = ['#FF3B3B', '#FF9A2E', '#FFE94A', '#46D35B', '#3BA7FF', '#8A55FF']; for (let i = 0; i < 6; i++) for (let k = 0; k < 14; k++) { g.fillStyle = cols[i]; g.fillRect(-120 - k * 40, -36 + i * P + ((k + Math.floor(t * 8)) % 2 ? 0 : 6), 40, P); } }
    g.fillStyle = '#000'; g.fillRect(-122, -62, 164, 124); g.fillStyle = '#F7C9A0'; g.fillRect(-116, -56, 152, 112); g.fillStyle = '#FF9EE5'; g.fillRect(-104, -44, 128, 88);
    for (let i = 0; i < 9; i++) { g.fillStyle = '#E8327A'; g.fillRect(-96 + rnd(i) * 108, -36 + rnd(i + 5) * 70, P, P); }
    const hb = Math.floor(t * 8) % 2 ? 0 : 6; g.fillStyle = '#000'; g.fillRect(10, -30 + hb, 100, 80); g.fillStyle = '#9B9B9B'; g.fillRect(16, -24 + hb, 88, 68);
    g.fillRect(16, -42 + hb, 22, 20); g.fillRect(82, -42 + hb, 22, 20); g.fillStyle = '#000'; g.fillRect(34, -6 + hb, 12, 12); g.fillRect(76, -6 + hb, 12, 12); g.fillStyle = '#FF9EB8'; g.fillRect(24, 14 + hb, 12, 10); g.fillRect(86, 14 + hb, 12, 10);
    g.fillStyle = '#000'; g.fillRect(46, 24 + hb, 30, 6);
    g.fillStyle = '#9B9B9B'; for (const lx of [-110, -70, -10, 20]) g.fillRect(lx, 62 + (Math.floor(t * 8) % 2 ? 0 : 6), 18, 16);
    g.restore(); },
  // Word document with a grin
  melissa(g, x, y, s, t = 0, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); legsWalk(g, t, 0, 110, o.walk ? 1 : 0); g.rotate(Math.sin(t * 2.6) * .05);
    g.beginPath(); g.moveTo(-90, -120); g.lineTo(50, -120); g.lineTo(90, -80); g.lineTo(90, 120); g.lineTo(-90, 120); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
    g.beginPath(); g.moveTo(50, -120); g.lineTo(50, -80); g.lineTo(90, -80); g.stroke();
    rr(g, -110, -96, 84, 84, 10); g.fillStyle = '#2B5797'; g.fill(); g.stroke(); g.font = `900 60px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('W', -68, -52);
    for (let i = 0; i < 3; i++) { g.fillStyle = '#C9CED9'; g.fillRect(0, -100 + i * 22, 40, 8); }
    eyesM(g, 0, 10, 14, Math.sin(t * 2), 'evil');
    g.beginPath(); g.moveTo(-52, 52); g.quadraticCurveTo(0, 110, 52, 52); g.quadraticCurveTo(0, 74, -52, 52); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 18, 60 + Math.abs(i) * -3); g.lineTo(i * 18, 78 - Math.abs(i) * 6); g.lineWidth = 3; g.stroke(); }
    g.restore(); },
  // blinking skull
  petya(g, x, y, s, t = 0, o = {}) { skull(g, x, y, 120 * s, (Math.floor(t * 4) % 2) || o.steady ? C.red : '#fff', true); },
  // laughing smiley face
  youareanidiot(g, x, y, s, t = 0) { laughFace(g, x, y, 110 * s, t); },
  // creeping green worm
  creeper(g, x, y, s, t = 0, o = {}) { g.save(); g.translate(x, y); g.scale(s, s);
    for (let i = 5; i >= 0; i--) { const xx = -i * 50, yy = Math.sin(t * 8 - i * .9) * 14 - (i === 0 ? 10 : 0); dot(g, xx, yy, i === 0 ? 56 : 42 - i * 2, i % 2 ? '#2BD96B' : '#39FF88'); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); }
    eyesM(g, 12, -22, 12, 1, 'evil'); g.beginPath(); g.arc(18, 10, 22, .15 * Math.PI, .85 * Math.PI); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    if (o.sign) { g.font = `700 26px ${FONTS.mono}`; } g.restore(); },
  // purple gorilla assistant
  bonzibuddy(g, x, y, s, t = 0, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); const wave = Math.sin(t * 7) * .4;
    g.fillStyle = '#7E3FD6'; g.strokeStyle = C.ink; g.lineWidth = 7;
    g.beginPath(); g.ellipse(0, 110, 110, 120, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, 130, 66, 78, 0, 0, TAU); g.fillStyle = '#B98BEF'; g.fill();
    g.save(); g.translate(96, 60); g.rotate(-1.9 + (o.wave ? wave : .9)); g.fillStyle = '#7E3FD6'; rr(g, -22, 0, 44, 130, 22); g.fill(); g.stroke(); dot(g, 0, 132, 28, '#B98BEF'); g.stroke(); g.restore();
    g.save(); g.translate(-96, 60); g.rotate(.5); g.fillStyle = '#7E3FD6'; rr(g, -22, 0, 44, 130, 22); g.fill(); g.stroke(); g.restore();
    g.fillStyle = '#7E3FD6'; g.beginPath(); g.ellipse(0, -40, 92, 84, 0, 0, TAU); g.fill(); g.stroke();
    for (const d of [-1, 1]) { dot(g, d * 88, -40, 22, '#7E3FD6'); g.stroke(); dot(g, d * 88, -40, 11, '#B98BEF'); }
    g.beginPath(); g.ellipse(0, -18, 64, 56, 0, 0, TAU); g.fillStyle = '#D9BEF7'; g.fill();
    if (o.cam) { for (const d of [-1, 1]) { rr(g, d * 26 - 22, -70, 44, 34, 6); g.fillStyle = '#222'; g.fill(); dot(g, d * 26, -53, 12, '#333'); dot(g, d * 26, -53, 6, (Math.floor(t * 4) % 2) ? C.red : '#600'); } }
    else { for (const d of [-1, 1]) { dot(g, d * 26, -56, 13, '#fff'); g.lineWidth = 3; g.stroke(); dot(g, d * 26 + 3, -54, 6, C.ink); } }
    g.beginPath(); g.arc(0, 0, 30, .1 * Math.PI, .9 * Math.PI); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); dot(g, -10, -24, 5, C.ink); dot(g, 10, -24, 5, C.ink);
    g.restore(); },
};
export function skull(g, x, y, r, col = '#fff', pixel = false) {
  g.save(); g.translate(x, y); const s = r / 100; g.scale(s, s);
  if (pixel) { const P = 14, M = ['..######..', '.########.', '##########', '##..##..##', '##..##..##', '##########', '.###..###.', '..######..', '..#.##.#..', '..######..'];
    g.fillStyle = col; M.forEach((row, r2) => [...row].forEach((ch, c) => { if (ch === '#') g.fillRect(-70 + c * P, -70 + r2 * P, P, P); })); g.restore(); return; }
  g.beginPath(); g.arc(0, -20, 70, Math.PI * .85, Math.PI * .15); g.lineTo(40, 40); g.lineTo(-40, 40); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 28, -18, 18, 22, 0, 0, TAU); g.fillStyle = C.ink; g.fill(); }
  g.beginPath(); g.moveTo(0, 8); g.lineTo(-8, 22); g.lineTo(8, 22); g.closePath(); g.fill();
  for (let i = -1; i <= 1; i++) { g.fillRect(i * 18 - 3, 30, 6, 16); }
  g.restore();
}
export function laughFace(g, x, y, r, t = 0) {
  g.save(); g.translate(x, y); const b = Math.sin(t * 10) * .06; g.scale(1 + b, 1 - b);
  dot(g, 0, 0, r, '#FFE14A'); g.lineWidth = r * .07; g.strokeStyle = C.ink; g.stroke();
  for (const d of [-1, 1]) { g.beginPath(); g.arc(d * r * .36, -r * .2, r * .16, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = r * .08; g.lineCap = 'round'; g.stroke(); }
  g.beginPath(); g.moveTo(-r * .6, r * .1); g.quadraticCurveTo(0, r * .95, r * .6, r * .1); g.closePath(); g.fillStyle = '#5A1020'; g.fill(); g.stroke();
  g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-r * .6, r * .05, r * 1.2, r * .16); dot(g, 0, r * .62, r * .25, '#E86A7A'); g.restore();
  g.restore();
}
// ---------- keep-watching cues ----------
export function progressBar(g, p, t) {   // thin bar near the top that fills over the reel
  const x = 56, y = 196, w = 968, h = 10; g.save(); rr(g, x, y, w, h, 5); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill();
  const pw = Math.max(h, w * clamp(p)); rr(g, x, y, pw, h, 5); const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, C.green); gr.addColorStop(1, C.yellow); g.fillStyle = gr; g.fill();
  g.shadowColor = C.green; g.shadowBlur = 18 + 8 * Math.sin(t * 8); dot(g, x + pw - 4, y + h / 2, 9, '#fff'); g.restore();
}
export function pillNote(g, text, x, y, k, o = {}) {   // a pill with an icon dot, slides down and pulses
  if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 3); g.translate(x, y - (1 - out(clamp(k))) * 60);
  const pul = 1 + .035 * Math.sin((o.t ?? 0) * 7); g.scale(pul, pul);
  g.font = `800 ${o.size ?? 38}px ${FONTS.ar}`; const w = Math.min(o.maxW ?? 900, g.measureText(text).width + 110), h = (o.size ?? 38) * 1.9;
  g.shadowColor = o.glow ?? 'rgba(255,214,0,.7)'; g.shadowBlur = 26; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = o.bg ?? C.yellow; g.fill(); g.shadowBlur = 0;
  g.lineWidth = 4; g.strokeStyle = '#1A1300'; g.stroke();
  // icon: hourglass / eye
  g.save(); g.translate(w / 2 - 44, 0); g.fillStyle = '#1A1300'; g.beginPath(); g.moveTo(-13, -18); g.lineTo(13, -18); g.lineTo(-13, 18); g.lineTo(13, 18); g.closePath(); g.fill(); g.restore();
  g.fillStyle = o.ink ?? '#1A1300'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 1; const tw = g.measureText(text).width; if (tw > w - 110) s = (w - 110) / tw;
  g.translate(-28, 2); g.scale(s, s); g.fillText(text, 0, 0); g.restore();
}
