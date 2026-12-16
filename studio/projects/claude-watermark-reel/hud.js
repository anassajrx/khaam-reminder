// Claude watermark reel: neon purple set, HUD overlays in the explainer's style (outlined token chips, orange probability bars,
// white dice, orange/blue cell grid, golden key) and the drawn screens (phone + keyboard, browser, chat windows, detector, repo page, comment box).
// Generic UIs only: no real logos. Pure Canvas 2D.
import { COLORS as C, FONTS, TEXT } from './config.js';
import { clamp, lerp, seg, ease, out, back, rnd, rr, line, dot, ink } from './draw.js';
export const TAU = Math.PI * 2;
const ORANGE = C.orange, BLUE = C.cell, GOLD = C.gold;

// ------------------------------------------------------------------ set
let BG = null;
export function neonBG(g, mk, t) {
  if (!BG) { BG = mk(1080, 1920); const q = BG.getContext('2d');
    const gr = q.createRadialGradient(540, 760, 80, 540, 900, 1300); gr.addColorStop(0, '#3A0F6E'); gr.addColorStop(.55, '#1C0838'); gr.addColorStop(1, '#07020F'); q.fillStyle = gr; q.fillRect(0, 0, 1080, 1920);
    q.strokeStyle = 'rgba(199,125,255,.10)'; q.lineWidth = 2; for (let x = 0; x <= 1080; x += 60) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 1920); q.stroke(); } for (let y = 0; y <= 1920; y += 60) { q.beginPath(); q.moveTo(0, y); q.lineTo(1080, y); q.stroke(); }
    q.fillStyle = 'rgba(214,110,255,.22)'; for (let x = 0; x <= 1080; x += 60) for (let y = 0; y <= 1920; y += 60) q.fillRect(x - 2, y - 2, 4, 4);
    // floor glow where Anass stands
    const fl = q.createRadialGradient(540, 1500, 40, 540, 1500, 620); fl.addColorStop(0, 'rgba(199,125,255,.28)'); fl.addColorStop(1, 'rgba(199,125,255,0)'); q.fillStyle = fl; q.fillRect(0, 1000, 1080, 920); }
  g.drawImage(BG, 0, 0);
  const sy = (t * 380) % 2300 - 160; const sl = g.createLinearGradient(0, sy, 0, sy + 160); sl.addColorStop(0, 'rgba(191,64,255,0)'); sl.addColorStop(.5, 'rgba(191,64,255,.07)'); sl.addColorStop(1, 'rgba(191,64,255,0)'); g.fillStyle = sl; g.fillRect(0, sy, 1080, 160);
}
// soft light behind the stickman so his dark suit reads on the dark set
export function spot(g, x, y, r = 300, a = 1) { const s = g.createRadialGradient(x, y, 20, x, y, r); s.addColorStop(0, `rgba(226,190,255,${.42 * a})`); s.addColorStop(1, 'rgba(226,190,255,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
export function vignette(g) { const r = g.createRadialGradient(540, 900, 520, 540, 960, 1300); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = r; g.fillRect(0, 0, 1080, 1920); }

// ------------------------------------------------------------------ HUD pieces
// token chip: thin white outline, one word, semi-transparent; state: 'n' | 'win' (orange) | 'blue' | 'green' | 'grey' | 'gap'
export function tok(g, x, y, text, k = 1, o = {}) {
  if (k <= 0) return 0; const size = o.size ?? 54, font = o.font ?? (/[A-Za-z]/.test(text) ? FONTS.ui : FONTS.ar);
  g.save(); g.font = `${o.weight ?? 700} ${size}px ${font}`; const w = o.w ?? Math.max(size * 1.6, g.measureText(text).width + size * .9), h = size * 1.55;
  g.translate(x, y); const sc = o.noPop ? 1 : .6 + .4 * back(k); g.scale(sc, sc); g.globalAlpha = clamp(k * 3) * (o.a ?? 1);
  const st = o.state ?? 'n', fill = { n: 'rgba(255,255,255,.08)', win: 'rgba(255,138,61,.30)', blue: 'rgba(61,139,255,.30)', green: 'rgba(70,220,130,.30)', grey: 'rgba(160,160,175,.16)', gap: 'rgba(255,255,255,.03)' }[st];
  const stroke = { n: 'rgba(255,255,255,.9)', win: ORANGE, blue: BLUE, green: '#46DC82', grey: 'rgba(190,190,205,.55)', gap: 'rgba(255,255,255,.6)' }[st];
  if (st === 'win' || st === 'green') { g.shadowColor = stroke; g.shadowBlur = 26; }
  rr(g, -w / 2, -h / 2, w, h, h * .32); g.fillStyle = fill; g.fill(); g.lineWidth = o.lw ?? 3.5; g.strokeStyle = stroke; if (st === 'gap') g.setLineDash([12, 10]); g.stroke(); g.setLineDash([]); g.shadowBlur = 0;
  g.fillStyle = st === 'grey' ? 'rgba(220,220,230,.75)' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, size * .05);
  g.restore(); return w;
}
// lay out chips right-to-left (Arabic) centred on cx; returns their centres
export function rowRTL(g, words, cx, size, gap = 18) {
  g.save(); const ws = words.map(w => { g.font = `700 ${size}px ${/[A-Za-z]/.test(w) ? FONTS.ui : FONTS.ar}`; return Math.max(size * 1.6, g.measureText(w).width + size * .9); }); g.restore();
  const tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); let x = cx + tot / 2; return ws.map(w => { const c = x - w / 2; x -= w + gap; return { x: c, w }; });
}
// orange probability bar growing left → right, with a % label
export function probBar(g, x, y, w, frac, label, k = 1, o = {}) {
  if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 3); const h = o.h ?? 34;
  rr(g, x, y - h / 2, w, h, h / 2); g.fillStyle = 'rgba(255,255,255,.07)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke();
  const fw = Math.max(h, w * clamp(frac)); g.shadowColor = o.col ?? ORANGE; g.shadowBlur = 16; rr(g, x, y - h / 2, fw, h, h / 2); g.fillStyle = o.col ?? ORANGE; g.fill(); g.shadowBlur = 0;
  g.font = `800 ${Math.round(h * .95)}px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(label, x + w + 18, y + 2);
  g.restore();
}
// white dice (rounded square, pips); face 1..6
export function dice(g, x, y, s, face = 5, rot = 0, a = 1, crack = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = clamp(a);
  g.shadowColor = 'rgba(255,255,255,.55)'; g.shadowBlur = 24; rr(g, -60, -60, 120, 120, 24); g.fillStyle = '#F7F5FF'; g.fill(); g.shadowBlur = 0; g.lineWidth = 5; g.strokeStyle = '#2A1B40'; g.stroke();
  const P = { 1: [[0, 0]], 2: [[-28, -28], [28, 28]], 3: [[-28, -28], [0, 0], [28, 28]], 4: [[-28, -28], [28, -28], [-28, 28], [28, 28]], 5: [[-28, -28], [28, -28], [0, 0], [-28, 28], [28, 28]], 6: [[-28, -30], [28, -30], [-28, 0], [28, 0], [-28, 30], [28, 30]] }[face];
  for (const [px, py] of P) dot(g, px, py, 11, '#2A1B40');
  if (crack > 0) { g.lineWidth = 5; g.strokeStyle = '#2A1B40'; g.beginPath(); const n = Math.ceil(crack * 6); const pts = [[-8, -60], [6, -30], [-10, -6], [12, 16], [-4, 38], [8, 60]]; g.moveTo(...pts[0]); for (let i = 1; i < n; i++) g.lineTo(...pts[i]); g.stroke(); }
  g.restore();
}
// golden key
export function goldKey(g, x, y, s, rot = 0, a = 1, glow = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = clamp(a);
  const gr = g.createLinearGradient(-60, -40, 120, 40); gr.addColorStop(0, '#FFE58A'); gr.addColorStop(.5, GOLD); gr.addColorStop(1, '#C98A12');
  g.shadowColor = 'rgba(255,200,61,.9)'; g.shadowBlur = 34 * glow;
  g.beginPath(); g.arc(-60, 0, 42, 0, TAU); g.arc(-60, 0, 18, 0, TAU, true); g.fillStyle = gr; g.fill('evenodd');
  rr(g, -22, -11, 150, 22, 6); g.fill(); rr(g, 90, 8, 14, 34, 3); g.fill(); rr(g, 112, 8, 14, 24, 3); g.fill();
  g.shadowBlur = 0; g.lineWidth = 3; g.strokeStyle = '#7A4E00'; g.beginPath(); g.arc(-60, 0, 42, 0, TAU); g.stroke(); g.beginPath(); g.arc(-60, 0, 18, 0, TAU); g.stroke();
  g.restore();
}
// grid of word cells flipping orange / blue (seeded), k = how many are flipped (0..1)
export function cellGrid(g, x, y, cols, rows, cs, k, t, a = .55) {
  g.save(); g.globalAlpha = a;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, on = rnd(i * 3.1) < k * 1.05, half = rnd(i * 7.7) < .5;
    const flip = clamp((k * 1.05 - rnd(i * 3.1)) * 8), sx = Math.abs(Math.cos(flip * Math.PI)), col = flip > .5 ? (half ? ORANGE : BLUE) : 'rgba(255,255,255,.1)';
    g.save(); g.translate(x + c * cs + cs / 2, y + r * cs + cs / 2); g.scale(on ? Math.max(.08, sx) : 1, 1); rr(g, -cs * .42, -cs * .42, cs * .84, cs * .84, 6);
    g.fillStyle = on ? col : 'rgba(255,255,255,.06)'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.25)'; g.stroke(); g.restore(); }
  g.restore();
}
export function magnifier(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.fillStyle = 'rgba(200,230,255,.18)'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#F2F2F8'; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#2A1B40'; g.stroke();
  g.save(); g.rotate(Math.PI / 4); rr(g, 74, -14, 110, 28, 12); g.fillStyle = '#2A1B40'; g.fill(); g.restore();
  g.beginPath(); g.arc(-22, -22, 26, Math.PI * 1.05, Math.PI * 1.5); g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,.7)'; g.stroke(); g.restore(); }
export function hand(g, x, y, s = 1, press = 0) { g.save(); g.translate(x, y); g.scale(s * (1 - press * .06), s * (1 - press * .06)); // pointing fingertip (stick hand)
  line(g, [[0, 0], [30, 110]], 26, '#fff'); line(g, [[0, 0], [30, 110]], 18, '#F6F2FA'); dot(g, 0, 0, 13, '#fff'); g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
  g.beginPath(); g.moveTo(-13, 3); g.lineTo(18, 112); g.moveTo(13, -3); g.lineTo(43, 106); g.lineWidth = 4; g.stroke(); g.restore(); }
export function fingerprint(g, x, y, s, k, a = 1) { // fingerprint made of short text-like dashes on arcs
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = clamp(a);
  for (let i = 0; i < 11; i++) { const r = 24 + i * 17, n = Math.floor(6 + i * 2.2); for (let j = 0; j < n; j++) { const a0 = -Math.PI * .95 + j * (Math.PI * 1.9 / n) + rnd(i * 9 + j) * .08, a1 = a0 + Math.PI * 1.9 / n * (.45 + rnd(i + j * 3) * .35);
    if (rnd(i * 13 + j) > k * 1.1) continue; g.beginPath(); g.ellipse(0, 10, r * .8, r, 0, a0, a1); g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = i % 3 ? '#FF8A3D' : '#FFD9B8'; g.stroke(); } }
  g.restore(); }
export function meter(g, x, y, r, v, label, a = 1) { // half-gauge: v 0..1
  g.save(); g.translate(x, y); g.globalAlpha = clamp(a);
  g.beginPath(); g.arc(0, 0, r, Math.PI, TAU); g.lineWidth = r * .2; g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineCap = 'round'; g.stroke();
  const col = v > .66 ? '#FF4D5E' : v > .33 ? ORANGE : '#46DC82'; g.beginPath(); g.arc(0, 0, r, Math.PI, Math.PI + Math.PI * clamp(v)); g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 20; g.stroke(); g.shadowBlur = 0;
  const an = Math.PI + Math.PI * clamp(v); line(g, [[0, 0], [Math.cos(an) * r * .8, Math.sin(an) * r * .8]], 8, '#fff'); dot(g, 0, 0, 12, '#fff');
  g.font = `800 ${Math.round(r * .32)}px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, r * .38); g.restore(); }

// ------------------------------------------------------------------ windows
// a window card: dark or light chrome, title bar with three dots
export function windowCard(g, x, y, w, h, o = {}) {
  g.save(); g.shadowColor = o.glow ?? 'rgba(160,80,255,.55)'; g.shadowBlur = 40; rr(g, x, y, w, h, o.r ?? 26); g.fillStyle = o.bg ?? '#FFFFFF'; g.fill(); g.shadowBlur = 0;
  g.lineWidth = 3; g.strokeStyle = o.stroke ?? 'rgba(255,255,255,.35)'; g.stroke(); g.restore();
  const th = o.bar ?? 64; g.save(); rr(g, x, y, w, h, o.r ?? 26); g.clip(); g.fillStyle = o.barBg ?? '#ECEAE4'; g.fillRect(x, y, w, th);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => dot(g, x + 34 + i * 30, y + th / 2, 9, c));
  if (o.title) { g.font = `600 26px ${FONTS.ui}`; g.fillStyle = o.barFg ?? '#55524C'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.title, x + w / 2, y + th / 2 + 1); }
  g.restore(); return { x, y: y + th, w, h: h - th };
}
// browser chrome: tab + address bar; content(x,y,w,h) draws inside (clipped)
export function browser(g, x, y, w, h, url, content, o = {}) {
  g.save(); g.shadowColor = 'rgba(160,80,255,.55)'; g.shadowBlur = 40; rr(g, x, y, w, h, 22); g.fillStyle = '#FAF9F5'; g.fill(); g.shadowBlur = 0; g.restore();
  g.save(); rr(g, x, y, w, h, 22); g.clip();
  const sc = o.scale ?? 1, tb = 50 * sc, ab = 60 * sc; g.fillStyle = '#DEE1E6'; g.fillRect(x, y, w, tb + ab);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => dot(g, x + 28 * sc + i * 24 * sc, y + tb / 2, 7 * sc, c));
  rr(g, x + 110 * sc, y + 10 * sc, 300 * sc, tb, 12 * sc); g.fillStyle = '#FAF9F5'; g.fill();
  g.font = `600 ${Math.round(20 * sc)}px ${FONTS.ui}`; g.fillStyle = '#3C4043'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(o.tab ?? 'How Claude’s text watermark…', x + 130 * sc, y + tb / 2 + 5 * sc);
  g.fillStyle = '#FAF9F5'; g.fillRect(x, y + tb, w, ab); rr(g, x + 110 * sc, y + tb + 10 * sc, w - 140 * sc, ab - 20 * sc, (ab - 20 * sc) / 2); g.fillStyle = '#F1F3F4'; g.fill();
  // nav arrows + lock
  g.strokeStyle = '#5F6368'; g.lineWidth = 3 * sc; for (const [ax, d] of [[x + 30 * sc, -1], [x + 64 * sc, 1]]) { g.beginPath(); g.moveTo(ax + 6 * d * sc, y + tb + ab / 2 - 9 * sc); g.lineTo(ax - 4 * d * sc, y + tb + ab / 2); g.lineTo(ax + 6 * d * sc, y + tb + ab / 2 + 9 * sc); g.stroke(); }
  const lx = x + 134 * sc, ly = y + tb + ab / 2; rr(g, lx - 8 * sc, ly - 3 * sc, 16 * sc, 13 * sc, 3 * sc); g.fillStyle = '#5F6368'; g.fill(); g.beginPath(); g.arc(lx, ly - 4 * sc, 6 * sc, Math.PI, TAU); g.lineWidth = 2.5 * sc; g.stroke();
  g.font = `500 ${Math.round(22 * sc)}px ${FONTS.ui}`; g.fillStyle = '#202124'; g.fillText(url, lx + 20 * sc, ly + 1);
  const cy = y + tb + ab; g.fillStyle = '#E3E3E3'; g.fillRect(x, cy - 1, w, 1);
  g.save(); g.beginPath(); g.rect(x, cy, w, h - tb - ab); g.clip(); content(x, cy, w, h - tb - ab); g.restore();
  g.restore();
}
// generic assistant mark: rounded square with a chat-sparkle (not any brand's logo)
export function assistantIcon(g, x, y, r, col = '#7C5CFF') { g.save(); g.translate(x, y); rr(g, -r, -r, 2 * r, 2 * r, r * .5); g.fillStyle = col; g.fill();
  g.beginPath(); for (let i = 0; i < 8; i++) { const rr2 = i % 2 ? r * .2 : r * .62, a = i * Math.PI / 4; g.lineTo(Math.sin(a) * rr2, -Math.cos(a) * rr2); } g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore(); }
// warm "assistant chat" window (cream, serif-ish body), lines of the answer; opt.sel = selection 0..1, opt.shimmer
export function chatWindow(g, x, y, w, h, o = {}) {
  const c = windowCard(g, x, y, w, h, { bg: '#F7F5EF', barBg: '#EDEAE1', title: o.title ?? 'Assistant' });
  const pad = 34; let yy = c.y + 34;
  // user bubble
  g.save(); g.font = `500 27px ${FONTS.ui}`; const q = o.q ?? TEXT.chatQ; const qw = Math.min(w - 160, g.measureText(q).width + 44);
  const qLines = wrap(g, q, qw - 44); const qh = qLines.length * 36 + 26; rr(g, x + w - pad - qw, yy, qw, qh, 20); g.fillStyle = '#E6E1D6'; g.fill();
  g.fillStyle = '#2A2724'; g.textAlign = 'left'; g.textBaseline = 'top'; qLines.forEach((l, i) => g.fillText(l, x + w - pad - qw + 22, yy + 14 + i * 36)); yy += qh + 34; g.restore();
  assistantIcon(g, x + pad + 22, yy + 20, 22, o.icon ?? '#7C5CFF');
  g.save(); g.font = `500 ${o.size ?? 29}px ${FONTS.ui}`; g.textAlign = 'left'; g.textBaseline = 'top';
  const lines = o.lines ?? TEXT.chatA, lh = (o.size ?? 29) * 1.45, tx = x + pad + 62;
  lines.forEach((l, i) => { const ly = yy + 4 + i * lh, n = o.typed != null ? Math.floor(clamp(o.typed * lines.length - i) * l.length) : l.length; if (n <= 0) return;
    if (o.sel > 0) { const sw = g.measureText(l).width * clamp(o.sel * lines.length - i); if (sw > 0) { g.fillStyle = 'rgba(66,133,244,.32)'; g.fillRect(tx - 2, ly - 4, sw + 4, lh - 2); } }
    g.fillStyle = '#2B2926'; g.fillText(l.slice(0, n), tx, ly);
    if (o.shimmer != null) { const p = (o.shimmer * 1.4 - i * .12) % 1.6, lw = g.measureText(l).width; const sx = tx + (p - .2) * lw; const sg = g.createLinearGradient(sx - 120, 0, sx + 120, 0);
      sg.addColorStop(0, 'rgba(170,90,255,0)'); sg.addColorStop(.5, 'rgba(170,90,255,.33)'); sg.addColorStop(1, 'rgba(170,90,255,0)'); g.fillStyle = sg; g.fillRect(tx, ly - 4, lw, lh - 2); } });
  g.restore(); return { x: tx, y: yy, lh, bottom: yy + lines.length * lh };
}
export function wrap(g, text, maxW) { const ws = text.split(' '), L = ['']; for (const w of ws) { const tst = (L.at(-1) ? L.at(-1) + ' ' : '') + w; if (g.measureText(tst).width > maxW && L.at(-1)) L.push(w); else L[L.length - 1] = tst; } return L; }
// generic right-click menu
export function contextMenu(g, x, y, hi, k = 1) {
  if (k <= 0) return; const items = ['Cut', 'Copy', 'Paste', '—', 'Select All']; g.save(); g.globalAlpha = clamp(k * 3); g.translate(x, y); g.scale(.85 + .15 * out(k), .85 + .15 * out(k));
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; rr(g, 0, 0, 300, 250, 14); g.fillStyle = '#FBFBFD'; g.fill(); g.shadowBlur = 0; g.lineWidth = 1.5; g.strokeStyle = '#D0D0D8'; g.stroke();
  let yy = 12; for (const it of items) { if (it === '—') { g.fillStyle = '#DADAE0'; g.fillRect(14, yy + 8, 272, 2); yy += 18; continue; }
    if (it === hi) { rr(g, 8, yy, 284, 50, 8); g.fillStyle = '#2F7BF5'; g.fill(); }
    g.font = `500 28px ${FONTS.ui}`; g.fillStyle = it === hi ? '#fff' : '#1F1F24'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(it, 26, yy + 26);
    g.font = `500 22px ${FONTS.ui}`; g.fillStyle = it === hi ? 'rgba(255,255,255,.8)' : '#8A8A94'; g.textAlign = 'right'; g.fillText({ Cut: 'Ctrl+X', Copy: 'Ctrl+C', Paste: 'Ctrl+V', 'Select All': 'Ctrl+A' }[it], 280, yy + 26); yy += 52; }
  g.restore(); }
export function cursor(g, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 40); g.lineTo(10, 31); g.lineTo(18, 48); g.lineTo(25, 45); g.lineTo(17, 28); g.lineTo(30, 28); g.closePath();
  g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#111'; g.stroke(); g.restore(); }

// ------------------------------------------------------------------ phone with a messaging app and a dark keyboard
// st: { msgs:[{me,text}], input, sugg:[a,b,c], hiSugg, keyDown, contact }
export function phoneUI(g, x, y, s, st) {
  const W = 470, H = 960; g.save(); g.translate(x, y); g.scale(s, s); g.translate(-W / 2, -H / 2);
  g.shadowColor = 'rgba(170,90,255,.6)'; g.shadowBlur = 50; rr(g, 0, 0, W, H, 62); g.fillStyle = '#0E0E12'; g.fill(); g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = '#3A3A44'; g.stroke();
  const sx = 16, sy = 16, sw = W - 32, sh = H - 32; g.save(); rr(g, sx, sy, sw, sh, 48); g.clip(); g.fillStyle = '#FFFFFF'; g.fillRect(sx, sy, sw, sh);
  // status bar + notch
  g.font = `700 22px ${FONTS.ui}`; g.fillStyle = '#111'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('9:41', sx + 40, sy + 32);
  rr(g, sx + sw / 2 - 64, sy + 12, 128, 36, 18); g.fillStyle = '#0E0E12'; g.fill();
  for (let i = 0; i < 4; i++) { rr(g, sx + sw - 110 + i * 9, sy + 38 - i * 5 - 8, 6, 8 + i * 5, 2); g.fillStyle = '#111'; g.fill(); } rr(g, sx + sw - 62, sy + 22, 38, 20, 5); g.lineWidth = 2; g.strokeStyle = '#111'; g.stroke(); rr(g, sx + sw - 59, sy + 25, 28, 14, 3); g.fillStyle = '#111'; g.fill();
  // chat header
  g.fillStyle = '#F6F6F8'; g.fillRect(sx, sy + 56, sw, 84); g.fillStyle = '#E2E2E8'; g.fillRect(sx, sy + 139, sw, 1.5);
  g.strokeStyle = '#2F7BF5'; g.lineWidth = 4; g.beginPath(); g.moveTo(sx + 36, sy + 84); g.lineTo(sx + 24, sy + 98); g.lineTo(sx + 36, sy + 112); g.stroke();
  dot(g, sx + sw / 2, sy + 86, 22, '#B7A6F7'); g.font = `700 22px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText((st.contact ?? 'Yassine')[0], sx + sw / 2, sy + 87);
  g.font = `600 17px ${FONTS.ui}`; g.fillStyle = '#111'; g.fillText(st.contact ?? 'Yassine', sx + sw / 2, sy + 124);
  // keyboard area (dark), suggestion bar above keys
  const kbY = sy + sh - 330, sugY = kbY - 56;
  // messages
  let my = sy + 170; for (const m of st.msgs ?? []) { g.font = `500 24px ${FONTS.ui}`; const tw = g.measureText(m.text).width + 36, bx = m.me ? sx + sw - 20 - tw : sx + 20;
    rr(g, bx, my, tw, 50, 24); g.fillStyle = m.me ? '#2F7BF5' : '#E9E9EF'; g.fill(); g.fillStyle = m.me ? '#fff' : '#111'; g.textAlign = 'left'; g.fillText(m.text, bx + 18, my + 26); my += 64; }
  // input field
  const iy = sugY - 74; rr(g, sx + 70, iy, sw - 140, 54, 27); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#D2D2DA'; g.stroke();
  dot(g, sx + 38, iy + 27, 20, '#E9E9EF'); line(g, [[sx + 30, iy + 27], [sx + 46, iy + 27]], 3, '#666'); line(g, [[sx + 38, iy + 19], [sx + 38, iy + 35]], 3, '#666');
  dot(g, sx + sw - 38, iy + 27, 22, st.input ? '#2F7BF5' : '#CFCFD8'); line(g, [[sx + sw - 38, iy + 37], [sx + sw - 38, iy + 17]], 4, '#fff'); line(g, [[sx + sw - 46, iy + 25], [sx + sw - 38, iy + 17], [sx + sw - 30, iy + 25]], 4, '#fff');
  g.font = `500 25px ${FONTS.ui}`; g.textAlign = 'left'; g.fillStyle = st.input ? '#111' : '#9A9AA4'; const it = st.input || 'Message'; g.fillText(it, sx + 92, iy + 28);
  if (st.caret) { const cw = st.input ? g.measureText(st.input).width : 0; g.fillStyle = '#2F7BF5'; g.fillRect(sx + 92 + cw + 2, iy + 12, 3, 32); }
  // dark keyboard
  g.fillStyle = '#2B2B30'; g.fillRect(sx, sugY, sw, sh - (sugY - sy));
  // suggestion bar: 3 suggestions with separators
  const sg = st.sugg ?? ['', '', '']; for (let i = 0; i < 3; i++) { const cx = sx + sw * (i + .5) / 3;
    if (st.hiSugg === i) { rr(g, sx + sw * i / 3 + 6, sugY + 6, sw / 3 - 12, 44, 10); g.fillStyle = '#4A4A52'; g.fill(); }
    g.font = `${i === 1 ? 600 : 500} 23px ${FONTS.ui}`; g.fillStyle = '#F2F2F6'; g.textAlign = 'center'; g.fillText(sg[i] ? (i === 1 ? sg[i] : sg[i]) : '', cx, sugY + 29);
    if (i) { g.fillStyle = '#55555C'; g.fillRect(sx + sw * i / 3, sugY + 14, 1.5, 28); } }
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], kw = (sw - 22) / 10, kh = 62; const keyPos = {};
  rows.forEach((r, ri) => { const off = ri === 1 ? kw / 2 : ri === 2 ? kw * 1.5 : 0; [...r].forEach((ch, ci) => { const kx = sx + 11 + off + ci * kw, ky = kbY + 10 + ri * (kh + 14), dn = st.keyDown === ch;
    rr(g, kx + 3, ky, kw - 6, kh, 9); g.fillStyle = dn ? '#8A8A94' : '#6B6B73'; g.fill(); g.font = `400 30px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(ch, kx + kw / 2, ky + kh / 2 + 1);
    keyPos[ch] = [kx + kw / 2, ky + kh / 2];
    if (dn) { rr(g, kx - 6, ky - 84, kw + 12, 90, 14); g.fillStyle = '#8A8A94'; g.fill(); g.font = `500 44px ${FONTS.ui}`; g.fillStyle = '#fff'; g.fillText(ch, kx + kw / 2, ky - 40); } }); });
  const r3 = kbY + 10 + 2 * (kh + 14); rr(g, sx + 14, r3, kw * 1.3, kh, 9); g.fillStyle = '#47474E'; g.fill(); rr(g, sx + sw - 14 - kw * 1.3, r3, kw * 1.3, kh, 9); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx + 14 + kw * .65, r3 + 18); g.lineTo(sx + 14 + kw * .45, r3 + 34); g.lineTo(sx + 14 + kw * .85, r3 + 34); g.closePath(); g.stroke();
  const r4 = r3 + kh + 14; rr(g, sx + 14, r4, kw * 2.4, kh, 9); g.fillStyle = '#47474E'; g.fill(); g.font = `500 24px ${FONTS.ui}`; g.fillStyle = '#fff'; g.fillText('123', sx + 14 + kw * 1.2, r4 + kh / 2);
  rr(g, sx + 18 + kw * 2.5, r4, kw * 5, kh, 9); g.fillStyle = st.keyDown === ' ' ? '#8A8A94' : '#6B6B73'; g.fill(); g.fillStyle = '#fff'; g.fillText('space', sx + 18 + kw * 5, r4 + kh / 2); keyPos[' '] = [sx + 18 + kw * 5, r4 + kh / 2];
  rr(g, sx + sw - 14 - kw * 2.4, r4, kw * 2.4, kh, 9); g.fillStyle = '#47474E'; g.fill(); g.fillStyle = '#fff'; g.fillText('return', sx + sw - 14 - kw * 1.2, r4 + kh / 2);
  rr(g, sx + sw / 2 - 70, sy + sh - 22, 140, 6, 3); g.fillStyle = '#E8E8EE'; g.fill();
  g.restore(); g.restore();
  const map = ([px, py]) => [x + (px - W / 2) * s, y + (py - H / 2) * s];
  return { key: ch => keyPos[ch] ? map(keyPos[ch]) : null, sugg: i => map([sx + sw * (i + .5) / 3, sugY + 28]) };
}

// ------------------------------------------------------------------ detector dashboard
export function detector(g, x, y, w, h, st, t) {
  const c = windowCard(g, x, y, w, h, { bg: '#121022', barBg: '#1C1932', barFg: '#CFC8F0', title: 'Watermark Detector', stroke: 'rgba(199,125,255,.6)' });
  goldKey(g, c.x + 80, c.y + 62, .42, -.2, 1, st.keyQ ? .2 : 1);
  g.font = `700 26px ${FONTS.ui}`; g.fillStyle = '#E6DFFF'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('secret key loaded', c.x + 150, c.y + 52);
  g.font = `500 21px ${FONTS.mono}`; g.fillStyle = 'rgba(200,190,240,.6)'; g.fillText('k = 9f3a·71c2·e08b', c.x + 150, c.y + 84);
  if (st.keyQ) { g.font = `900 48px ${FONTS.ui}`; g.fillStyle = '#FFD23F'; g.fillText('?', c.x + 120, c.y + 40); }
  // scan line
  if (st.scan != null && st.scan < 1) { const sy = c.y + 130 + (h - 330) * st.scan; const sg = g.createLinearGradient(0, sy - 30, 0, sy + 30); sg.addColorStop(0, 'rgba(70,220,130,0)'); sg.addColorStop(.5, 'rgba(70,220,130,.45)'); sg.addColorStop(1, 'rgba(70,220,130,0)'); g.fillStyle = sg; g.fillRect(c.x + 20, sy - 30, w - 40, 60); }
  return c;
}

// ------------------------------------------------------------------ repo page (dark, code-hosting style, no logo)
export function repoPage(g, x, y, w, h, pulse = 0, o = {}) {
  g.save(); rr(g, x, y, w, h, 18); g.fillStyle = '#0D1117'; g.fill(); g.clip();
  const sc = w / 900; g.translate(x, y); g.scale(sc, sc); const W = 900;
  g.fillStyle = '#010409'; g.fillRect(0, 0, W, 64); dot(g, 36, 32, 16, '#30363D'); g.font = `600 20px ${FONTS.ui}`; g.fillStyle = '#E6EDF3'; g.textAlign = 'left'; g.textBaseline = 'middle';
  rr(g, 70, 16, 240, 32, 6); g.strokeStyle = '#30363D'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#7D8590'; g.font = `400 16px ${FONTS.ui}`; g.fillText('Search or jump to…', 84, 33);
  // repo title
  g.font = `400 26px ${FONTS.ui}`; g.fillStyle = '#7D8590'; g.fillText('▢', 30, 104); g.fillStyle = '#4493F8'; g.fillText(TEXT.owner, 62, 104); const ow = g.measureText(TEXT.owner).width; g.fillStyle = '#7D8590'; g.fillText(' / ', 62 + ow, 104);
  const tx = 62 + ow + g.measureText(' / ').width; g.save(); g.translate(tx, 104); const ps = 1 + .1 * pulse; g.scale(ps, ps); if (pulse > 0) { g.shadowColor = '#C77DFF'; g.shadowBlur = 30 * pulse; } g.font = `700 26px ${FONTS.ui}`; g.fillStyle = '#4493F8'; g.fillText(TEXT.repo, 0, 0); g.restore();
  rr(g, tx + 252, 90, 62, 26, 13); g.strokeStyle = '#30363D'; g.lineWidth = 1.5; g.stroke(); g.font = `500 15px ${FONTS.ui}`; g.fillStyle = '#7D8590'; g.fillText('Public', tx + 262, 104);
  // star / fork buttons
  for (const [bx, lab, n] of [[560, 'Fork', '312'], [700, (o.starred ? '★ Starred' : '☆ Star'), o.stars ?? '4.8k']]) { rr(g, bx, 86, 128, 36, 6); g.fillStyle = '#21262D'; g.fill(); g.strokeStyle = '#30363D'; g.stroke(); g.font = `600 16px ${FONTS.ui}`; g.fillStyle = o.starred && lab.includes('Star') ? '#E3B341' : '#E6EDF3'; g.fillText(lab, bx + 14, 104); g.fillStyle = '#7D8590'; g.fillText(n, bx + 92, 104); }
  // tabs
  g.font = `500 18px ${FONTS.ui}`; ['Code', 'Issues 23', 'Pull requests 6', 'Actions', 'Security'].forEach((tb, i) => { g.fillStyle = i ? '#7D8590' : '#E6EDF3'; g.fillText(tb, 30 + i * 150, 156); }); g.fillStyle = '#F78166'; g.fillRect(24, 172, 64, 3); g.fillStyle = '#30363D'; g.fillRect(0, 175, W, 1);
  // branch + code button
  rr(g, 30, 196, 140, 36, 6); g.fillStyle = '#21262D'; g.fill(); g.fillStyle = '#E6EDF3'; g.font = `600 16px ${FONTS.ui}`; g.fillText('⑂ main ▾', 46, 214); rr(g, 760, 196, 110, 36, 6); g.fillStyle = '#238636'; g.fill(); g.fillStyle = '#fff'; g.fillText('<> Code ▾', 776, 214);
  // file list
  const files = [['▸', 'src', 'paraphrase pipeline'], ['▸', 'examples', 'before / after samples'], ['▫', 'README.md', 'usage'], ['▫', 'remover.py', 'swap words, keep meaning'], ['▫', 'requirements.txt', 'deps'], ['▫', 'LICENSE', 'MIT']];
  rr(g, 30, 248, 840, 56 + files.length * 46, 8); g.strokeStyle = '#30363D'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#161B22'; g.fillRect(31, 249, 838, 54);
  dot(g, 58, 276, 13, '#8957E5'); g.fillStyle = '#E6EDF3'; g.font = `600 16px ${FONTS.ui}`; g.fillText('user  Update README', 80, 276); g.fillStyle = '#7D8590'; g.textAlign = 'right'; g.fillText('2 days ago', 856, 276); g.textAlign = 'left';
  files.forEach(([ic, n, m], i) => { const fy = 304 + i * 46; g.fillStyle = '#30363D'; g.fillRect(31, fy, 838, 1); g.fillStyle = ic === '▸' ? '#7D8590' : '#7D8590'; g.font = `500 17px ${FONTS.ui}`; g.fillText(ic === '▸' ? '📁' : '📄', 48, fy + 24);
    g.fillStyle = '#E6EDF3'; g.fillText(n, 84, fy + 24); g.fillStyle = '#7D8590'; g.fillText(m, 330, fy + 24); });
  // README
  const ry = 304 + files.length * 46 + 30; rr(g, 30, ry, 840, 330, 8); g.strokeStyle = '#30363D'; g.stroke(); g.fillStyle = '#E6EDF3'; g.font = `600 16px ${FONTS.ui}`; g.fillText('☰ README', 50, ry + 26); g.fillStyle = '#30363D'; g.fillRect(31, ry + 48, 838, 1);
  g.font = `700 34px ${FONTS.ui}`; g.fillStyle = '#E6EDF3'; g.fillText(TEXT.repo, 54, ry + 94); g.fillStyle = '#30363D'; g.fillRect(54, ry + 120, 790, 1);
  g.font = `400 19px ${FONTS.ui}`; g.fillStyle = '#C9D1D9'; wrap(g, TEXT.repoDesc, 780).forEach((l, i) => g.fillText(l, 54, ry + 150 + i * 30));
  rr(g, 54, ry + 220, 790, 80, 6); g.fillStyle = '#161B22'; g.fill(); g.font = `400 18px ${FONTS.mono}`; g.fillStyle = '#C9D1D9'; g.fillText('$ python remover.py input.txt --model other-ai', 72, ry + 260);
  g.restore();
}

// ------------------------------------------------------------------ comment box (photo-app style) with the dark keyboard
export function commentSheet(g, x, y, w, st) {
  g.save(); g.translate(x, y); const h = 980;
  g.shadowColor = 'rgba(160,80,255,.55)'; g.shadowBlur = 40; rr(g, 0, 0, w, h, 34); g.fillStyle = '#121214'; g.fill(); g.shadowBlur = 0; g.save(); rr(g, 0, 0, w, h, 34); g.clip();
  rr(g, w / 2 - 40, 14, 80, 7, 4); g.fillStyle = '#4A4A50'; g.fill(); g.font = `700 28px ${FONTS.ui}`; g.fillStyle = '#F5F5F5'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Comments', w / 2, 58); g.fillStyle = '#2A2A2E'; g.fillRect(0, 92, w, 1.5);
  const cm = st.list ?? []; cm.forEach((c, i) => { const cy = 140 + i * 104; dot(g, 54, cy, 28, ['#7C5CFF', '#FF8A3D', '#3D8BFF', '#46C37B'][i % 4]); g.textAlign = 'left'; g.font = `700 22px ${FONTS.ui}`; g.fillStyle = '#F5F5F5'; g.fillText(c.u, 100, cy - 16);
    g.font = `500 22px ${FONTS.ui}`; g.fillStyle = '#8E8E93'; g.fillText(c.when ?? '1m', 100 + g.measureText(c.u).width + 14, cy - 16); g.font = `500 26px ${FONTS.ui}`; g.fillStyle = '#E5E5EA'; g.fillText(c.text, 100, cy + 18);
    g.strokeStyle = '#8E8E93'; g.lineWidth = 2.5; g.beginPath(); const hx = w - 50, hy = cy; g.moveTo(hx, hy + 12); g.bezierCurveTo(hx - 22, hy - 4, hx - 12, hy - 20, hx, hy - 8); g.bezierCurveTo(hx + 12, hy - 20, hx + 22, hy - 4, hx, hy + 12); g.stroke(); });
  // input row
  const iy = h - 430; g.fillStyle = '#2A2A2E'; g.fillRect(0, iy - 20, w, 1.5); dot(g, 54, iy + 26, 26, '#7C5CFF');
  rr(g, 96, iy, w - 200, 54, 27); g.lineWidth = 2; g.strokeStyle = '#3A3A40'; g.stroke(); g.font = `500 26px ${FONTS.ui}`; g.textAlign = 'left'; g.fillStyle = st.input ? '#F5F5F5' : '#8E8E93'; g.fillText(st.input || `Add a comment for ${TEXT.handle}…`, 118, iy + 28);
  if (st.caret) { g.font = `500 26px ${FONTS.ui}`; const cw = st.input ? g.measureText(st.input).width : 0; g.fillStyle = '#3D8BFF'; g.fillRect(120 + cw, iy + 12, 3, 32); }
  rr(g, w - 92, iy + 4, 72, 46, 23); g.fillStyle = st.input ? '#3D8BFF' : '#2A2A2E'; g.fill(); line(g, [[w - 56, iy + 40], [w - 56, iy + 16]], 4, '#fff'); line(g, [[w - 66, iy + 26], [w - 56, iy + 15], [w - 46, iy + 26]], 4, '#fff');
  // keyboard
  const ky = h - 350; g.fillStyle = '#2B2B30'; g.fillRect(0, ky, w, 350); const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], kw = (w - 24) / 10, kh = 64, pos = {};
  rows.forEach((r, ri) => { const off = ri === 1 ? kw / 2 : ri === 2 ? kw * 1.5 : 0; [...r].forEach((ch, ci) => { const kx = 12 + off + ci * kw, kyy = ky + 18 + ri * (kh + 14), dn = st.keyDown === ch;
    rr(g, kx + 3, kyy, kw - 6, kh, 9); g.fillStyle = dn ? '#8A8A94' : '#6B6B73'; g.fill(); g.font = `400 30px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(ch, kx + kw / 2, kyy + kh / 2 + 1); pos[ch] = [x + kx + kw / 2, y + kyy + kh / 2];
    if (dn) { rr(g, kx - 6, kyy - 84, kw + 12, 90, 14); g.fillStyle = '#8A8A94'; g.fill(); g.font = `500 44px ${FONTS.ui}`; g.fillStyle = '#fff'; g.fillText(ch, kx + kw / 2, kyy - 40); } }); });
  const r4 = ky + 18 + 3 * (kh + 14); rr(g, 12 + kw * 2.5, r4, kw * 5, kh, 9); g.fillStyle = '#6B6B73'; g.fill(); g.fillStyle = '#fff'; g.font = `500 24px ${FONTS.ui}`; g.fillText('space', 12 + kw * 5, r4 + kh / 2);
  g.restore(); g.restore(); return { key: ch => pos[ch], send: [x + w - 56, y + iy + 27] };
}
// paper-plane DM icon and the guide card
export function dmIcon(g, x, y, s, k = 0) { g.save(); g.translate(x, y); g.scale(s * (1 + .2 * k), s * (1 + .2 * k)); g.rotate(-.35); g.beginPath(); g.moveTo(-40, -8); g.lineTo(44, -36); g.lineTo(14, 40); g.lineTo(2, 4); g.closePath();
  g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(); line(g, [[2, 4], [44, -36]], 8, '#fff'); g.restore();
  if (k > 0) { dot(g, x + 40 * s, y - 40 * s, 22 * s, '#FF3B4E'); g.font = `800 ${Math.round(26 * s)}px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', x + 40 * s, y - 39 * s); } }
export function guideCard(g, x, y, s, rot = 0, a = 1) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = clamp(a);
  g.shadowColor = 'rgba(199,125,255,.8)'; g.shadowBlur = 30; rr(g, -170, -110, 340, 220, 24); g.fillStyle = '#fff'; g.fill(); g.shadowBlur = 0;
  rr(g, -140, -80, 84, 84, 18); g.fillStyle = '#0D1117'; g.fill(); g.font = `700 40px ${FONTS.mono}`; g.fillStyle = '#C77DFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('</>', -98, -36);
  g.font = `800 44px ${FONTS.ui}`; g.fillStyle = '#1B1720'; g.textAlign = 'left'; g.fillText(TEXT.guide, -36, -52); g.font = `600 22px ${FONTS.ui}`; g.fillStyle = '#6B6680'; g.fillText('+ repository', -36, -12);
  for (let i = 0; i < 3; i++) { rr(g, -140, 30 + i * 24, 280 - i * 60, 10, 5); g.fillStyle = '#E3DEF2'; g.fill(); }
  g.restore(); }
