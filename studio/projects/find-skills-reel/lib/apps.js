// find-skills reel: the app screens, drawn in code with the layout and colours of the real apps (plain text names, no logos).
//   Instagram: Saved grid, comment sheet, DM inbox. A Claude Code-style terminal. The skills.sh directory page.
// Every screen draws inside a box (x, y, w, h).
import { C, FONTS } from './config.js';
import { clamp, lerp, ease, out, back, rr, dot, line, rnd } from './rig.js';
const TAU = Math.PI * 2, UI = FONTS.ui, MONO = FONTS.mono;
export function T(g, t, x, y, size, col = '#fff', o = {}) { g.save(); g.font = `${o.w ?? 500} ${size}px ${o.font ?? UI}`; g.fillStyle = col; g.textAlign = o.align ?? 'left'; g.textBaseline = 'middle';
  if (o.maxW) { const w = g.measureText(t).width; if (w > o.maxW) { g.translate(x, y); g.scale(o.maxW / w, o.maxW / w); g.translate(-x, -y); } } g.fillText(t, x, y); g.restore(); }
export const tw = (g, t, size, w = 500, font = UI) => { g.save(); g.font = `${w} ${size}px ${font}`; const m = g.measureText(t).width; g.restore(); return m; };
const box = (g, x, y, w, h, r, fill, st, lw = 2) => { rr(g, x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (st) { g.lineWidth = lw; g.strokeStyle = st; g.stroke(); } };
export const clipBox = (g, x, y, w, h, r = 0) => { rr(g, x, y, w, h, r); g.clip(); };
export const typed = (s, k) => s.slice(0, Math.round(s.length * clamp(k)));

// ---------------------------------------------------------------- small icons
export function icBookmark(g, x, y, s, col = '#fff', fill = false) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-9, -12); g.lineTo(9, -12); g.lineTo(9, 13); g.lineTo(0, 5); g.lineTo(-9, 13); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = col; if (fill) { g.fillStyle = col; g.fill(); } g.stroke(); g.restore(); }
export function icReel(g, x, y, s, col = '#fff') { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -11, -11, 22, 22, 6); g.lineWidth = 2.4; g.strokeStyle = col; g.stroke();
  g.beginPath(); g.moveTo(-11, -4); g.lineTo(11, -4); g.stroke(); g.beginPath(); g.moveTo(-3, 0); g.lineTo(5, 4); g.lineTo(-3, 8); g.closePath(); g.fillStyle = col; g.fill(); g.restore(); }
export function icSend(g, x, y, s, col = '#fff') { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-12, -10); g.lineTo(12, -1); g.lineTo(-12, 9); g.lineTo(-7, -1); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 2.4; g.strokeStyle = col; g.stroke(); g.restore(); }
export function icHeart(g, x, y, s, col = '#fff', fill = false) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-18, -2, -10, -16, 0, -6); g.bezierCurveTo(10, -16, 18, -2, 0, 10); g.closePath();
  g.lineWidth = 2.4; g.strokeStyle = col; if (fill) { g.fillStyle = col; g.fill(); } g.stroke(); g.restore(); }
export function icChat(g, x, y, s, col = '#fff') { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.arc(0, 0, 11, .75 * Math.PI, 2.6 * Math.PI); g.lineTo(-11, 11); g.closePath(); g.lineWidth = 2.4; g.strokeStyle = col; g.lineJoin = 'round'; g.stroke(); g.restore(); }
export function icBack(g, x, y, s, col = '#fff') { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(6, -11); g.lineTo(-5, 0); g.lineTo(6, 11); g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(); g.restore(); }
export function icCheck(g, x, y, r, k = 1, col = '#22C55E') { if (k <= 0) return; g.save(); g.translate(x, y); const s = back(clamp(k)); g.scale(s, s); dot(g, 0, 0, r, col);
  g.beginPath(); g.moveTo(-r * .42, 0); g.lineTo(-r * .1, r * .32); g.lineTo(r * .45, -r * .3); g.lineWidth = r * .22; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
export function avatar(g, x, y, r, col, letter, ring = false) {
  if (ring) { const gr = g.createLinearGradient(x - r, y + r, x + r, y - r); gr.addColorStop(0, '#FEC564'); gr.addColorStop(.5, '#F24E6E'); gr.addColorStop(1, '#A23CCB'); dot(g, x, y, r + 5, gr); dot(g, x, y, r + 2, '#000'); }
  dot(g, x, y, r, col); T(g, letter, x, y + 1, r * 1.0, '#fff', { align: 'center', w: 700 }); }

// a reel thumbnail: coloured scene with a little stickman/laptop and a text label ("comment skill")
const THUMB = [['#3B1C6E', '#E8743B'], ['#0F3D3E', '#39FF88'], ['#41142A', '#FF6B8A'], ['#1B2E5A', '#4DA3FF'], ['#3A2A0A', '#FFC23D'], ['#22103F', '#B07CFF'], ['#0B2A22', '#2DD4BF'], ['#3D0F12', '#FF5A5A']];
export function thumb(g, x, y, w, h, i, o = {}) {
  const [c1, c2] = THUMB[i % THUMB.length]; g.save(); clipBox(g, x, y, w, h, 2);
  const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, c1); gr.addColorStop(1, '#07060C'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  // a subject: glowing card / laptop / face, varied by i
  const cx = x + w / 2, cy = y + h * .44, k = i % 3;
  if (k === 0) { box(g, cx - w * .3, cy - h * .14, w * .6, h * .26, 6, c2); box(g, cx - w * .22, cy - h * .07, w * .44, 5, 2, 'rgba(0,0,0,.35)'); box(g, cx - w * .22, cy + h * .01, w * .3, 5, 2, 'rgba(0,0,0,.35)'); }
  else if (k === 1) { dot(g, cx, cy - h * .03, w * .2, '#fff'); dot(g, cx - w * .06, cy - h * .05, w * .025, '#111'); dot(g, cx + w * .06, cy - h * .05, w * .025, '#111'); line(g, [[cx - w * .07, cy + h * .02], [cx + w * .07, cy + h * .02]], 3, '#111'); box(g, cx - w * .22, cy + h * .1, w * .44, h * .2, 6, c2); }
  else { box(g, cx - w * .3, cy - h * .14, w * .6, h * .22, 5, '#111', c2, 3); T(g, '>_', cx - w * .2, cy - h * .03, w * .14, c2, { font: MONO, w: 700 }); box(g, cx - w * .36, cy + h * .09, w * .72, h * .03, 2, '#888'); }
  // label
  const lab = o.label ?? 'comment "skill"'; g.font = `800 ${w * .1}px ${UI}`; const lw = Math.min(w * .9, g.measureText(lab).width + w * .1);
  box(g, cx - lw / 2, y + h * .72, lw, w * .16, w * .04, '#fff'); T(g, lab, cx, y + h * .72 + w * .08, w * .1, '#111', { align: 'center', w: 800, maxW: lw - w * .06 });
  icReel(g, x + w - 16, y + 16, .6, '#fff'); T(g, '▶ ' + (o.views ?? ['1.2M', '480K', '2.4M', '96K', '730K', '3.1M'][i % 6]), x + 8, y + h - 14, 11, '#fff', { w: 600 });
  g.restore();
}

// ---------------------------------------------------------------- Instagram: Saved grid (dark mode)
// o.n = thumbnails shown (they pop in one by one, o.pop = 0..1 for the newest), o.scroll, o.del = 0..1 swipe-away of everything
export function igSaved(g, x, y, w, h, o = {}) {
  g.save(); clipBox(g, x, y, w, h); g.fillStyle = '#000'; g.fillRect(x, y, w, h);
  const hh = 64; icBack(g, x + 28, y + hh / 2, 1.1); T(g, 'Saved', x + w / 2, y + hh / 2, 24, '#fff', { align: 'center', w: 700 }); T(g, '+', x + w - 34, y + hh / 2, 32, '#fff', { align: 'center', w: 400 });
  // collection tabs
  const ty = y + hh + 8; ['All posts', 'Skills', 'Later', 'AI'].forEach((t, i) => { const bx = x + 20 + i * 150; box(g, bx, ty, 138, 40, 10, i === 0 ? '#fff' : '#262626'); T(g, t, bx + 69, ty + 20, 16, i === 0 ? '#000' : '#fff', { align: 'center', w: 600 }); });
  const gy = ty + 56, cols = 3, gap = 3, cw = (w - gap * 2) / cols, ch = cw * 1.5; const n = o.n ?? 12, sc = o.scroll ?? 0, del = o.del ?? 0;
  g.save(); clipBox(g, x, gy, w, h - (gy - y));
  for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols, tx = x + c * (cw + gap), tyy = gy + r * (ch + gap) - sc;
    if (tyy > y + h || tyy + ch < gy) continue; const isNew = i === n - 1, k = isNew ? (o.pop ?? 1) : 1; if (k <= 0) continue;
    g.save(); const dx = del > 0 ? -ease(clamp(del * 1.6 - (r * .08 + c * .04))) * (w + 40) : 0; g.translate(tx + cw / 2 + dx, tyy + ch / 2); const s = lerp(.4, 1, back(k)); g.scale(s, s); g.globalAlpha = clamp(k * 2);
    thumb(g, -cw / 2, -ch / 2, cw, ch, i + (o.seed ?? 0)); if (isNew && k < 1) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(-cw / 2, -ch / 2, cw, ch); }
    g.restore(); }
  g.restore();
  if (o.empty > 0) { g.save(); g.globalAlpha = clamp(o.empty); icBookmark(g, x + w / 2, y + h * .55, 3, '#fff'); T(g, 'No saved posts', x + w / 2, y + h * .55 + 70, 24, '#fff', { align: 'center', w: 700 }); g.restore(); }
  g.restore();
}

// ---------------------------------------------------------------- Instagram: comment sheet (bottom sheet over a dimmed reel)
// rows [{u, c, col}], o.input = text typed, o.caret, o.post = 0..1 Post highlighted
export function igComments(g, x, y, w, h, rows, o = {}) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; box(g, x, y, w, h, 26, '#1C1C1E'); g.shadowBlur = 0; clipBox(g, x, y, w, h, 26);
  box(g, x + w / 2 - 30, y + 12, 60, 6, 3, '#5A5A5E'); T(g, 'Comments', x + w / 2, y + 44, 21, '#fff', { align: 'center', w: 700 });
  g.fillStyle = '#2C2C2E'; g.fillRect(x, y + 70, w, 1);
  rows.forEach((r, i) => { const ry = y + 100 + i * 70, k = r.k ?? 1; if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 2); g.translate(0, (1 - out(clamp(k))) * 30);
    avatar(g, x + 40, ry + 6, 20, r.col ?? '#555', r.u[0].toUpperCase()); T(g, r.u, x + 72, ry - 6, 15, '#A8A8A8', { w: 600 }); T(g, r.when ?? '2m', x + 78 + tw(g, r.u, 15, 600), ry - 6, 14, '#777');
    T(g, r.c, x + 72, ry + 18, 20, '#fff', { w: 500, maxW: w - 150 }); icHeart(g, x + w - 34, ry + 4, .8, '#A8A8A8'); g.restore(); });
  const iy = y + h - 74; g.fillStyle = '#2C2C2E'; g.fillRect(x, iy - 12, w, 1);
  avatar(g, x + 40, iy + 24, 20, o.meCol ?? '#E8743B', o.me ?? 'S'); box(g, x + 74, iy, w - 98, 48, 24, null, '#48484A', 2);
  const txt = o.input ?? ''; T(g, txt || 'Add a comment…', x + 96, iy + 24, 19, txt ? '#fff' : '#8E8E93', { w: 500 });
  if (txt && o.caret) { g.fillStyle = '#0A84FF'; g.fillRect(x + 98 + tw(g, txt, 19), iy + 12, 2.5, 24); }
  T(g, 'Post', x + w - 62, iy + 24, 19, txt ? (o.post ? '#fff' : '#0A84FF') : '#1D4A7A', { align: 'center', w: 700 });
  g.restore();
}

// ---------------------------------------------------------------- Instagram: DM inbox
// o.count = unread count in the header, rows [{u, msg, col, unread}], o.scroll
export function igDMs(g, x, y, w, h, rows, o = {}) {
  g.save(); clipBox(g, x, y, w, h); g.fillStyle = '#000'; g.fillRect(x, y, w, h);
  icBack(g, x + 26, y + 34, 1.1); T(g, o.user ?? 'simo.saves', x + 52, y + 34, 22, '#fff', { w: 700 }); T(g, '⌄', x + 60 + tw(g, o.user ?? 'simo.saves', 22, 700), y + 30, 18, '#fff');
  // edit icon
  g.save(); g.translate(x + w - 34, y + 34); rr(g, -11, -11, 22, 22, 4); g.lineWidth = 2.4; g.strokeStyle = '#fff'; g.stroke(); line(g, [[-2, 4], [9, -8]], 2.6, '#fff'); g.restore();
  box(g, x + 18, y + 66, w - 36, 40, 12, '#262626'); T(g, 'Search', x + 44, y + 86, 17, '#8E8E93');
  T(g, 'Messages', x + 22, y + 132, 19, '#fff', { w: 700 }); T(g, `Requests (${o.req ?? 0})`, x + w - 22, y + 132, 17, '#0A84FF', { align: 'right', w: 600 });
  if (o.count != null) { const s = 1 + .25 * (o.bump ?? 0), bx = x + 140, by = y + 132; g.save(); g.translate(bx, by); g.scale(s, s); const t = String(o.count); const bw = Math.max(30, tw(g, t, 15, 800) + 18); box(g, -bw / 2, -13, bw, 26, 13, '#FF3040'); T(g, t, 0, 1, 15, '#fff', { align: 'center', w: 800 }); g.restore(); }
  g.save(); clipBox(g, x, y + 156, w, h - 156); const sc = o.scroll ?? 0;
  rows.forEach((r, i) => { const ry = y + 196 + i * 76 - sc, k = r.k ?? 1; if (k <= 0 || ry > y + h + 40) return; g.save(); g.globalAlpha = clamp(k * 2); g.translate((1 - out(clamp(k))) * 80, 0);
    avatar(g, x + 48, ry, 28, r.col ?? '#555', r.u[0].toUpperCase(), r.story); T(g, r.u, x + 90, ry - 13, 18, '#fff', { w: r.unread === false ? 500 : 700 });
    T(g, r.msg ?? 'Sent a reel by ai.tools', x + 90, ry + 13, 16, r.unread === false ? '#8E8E93' : '#fff', { w: r.unread === false ? 400 : 600, maxW: w - 170 });
    if (r.unread !== false) dot(g, x + w - 30, ry, 7, '#0A84FF'); g.restore(); });
  g.restore(); g.restore();
}

// ---------------------------------------------------------------- Claude Code-style terminal
// lines: [{t, col, kind:'prompt'|'tool'|'out'|'ok'|'text'|'dim', k}] ; o.input = text in the prompt box, o.caret
export const CC = { bg: '#1A1A1A', fg: '#E8E6E3', dim: '#8B8880', orange: '#D97757', green: '#4EBA65', red: '#E5534B', blue: '#6CB6FF', box: '#3B3A37' };
export function ccTerm(g, x, y, w, h, lines, o = {}) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; box(g, x, y, w, h, 16, CC.bg); g.shadowBlur = 0; clipBox(g, x, y, w, h, 16);
  // macOS style title bar
  g.fillStyle = '#2A2A2A'; g.fillRect(x, y, w, 40); [['#FF5F57', 0], ['#FEBC2E', 1], ['#28C840', 2]].forEach(([c, i]) => dot(g, x + 24 + i * 22, y + 20, 7, c));
  T(g, o.title ?? 'my-app — claude', x + w / 2, y + 20, 15, '#B8B5AE', { align: 'center', w: 500 });
  const fs = o.size ?? 21, lh = fs * 1.55, px = x + 22; let ly = y + 40 + 26;
  if (o.welcome !== false) { // welcome box
    box(g, px, ly, w - 44, 100, 10, null, CC.orange, 2); T(g, '✻', px + 22, ly + 30, 24, CC.orange, { w: 700, font: 'DejaVu Sans' }); T(g, 'Welcome to Claude Code!', px + 50, ly + 30, fs, CC.fg, { font: MONO, w: 700 });
    T(g, '/help for help, /status for your current setup', px + 50, ly + 62, fs * .72, CC.dim, { font: MONO });
    T(g, 'cwd: ~/projects/my-app', px + 50, ly + 84, fs * .62, CC.dim, { font: MONO }); ly += 122; }
  ly += lh * .2; g.save(); clipBox(g, x, ly - lh * .6, w, y + h - 92 - ly + lh * .6); g.translate(0, -(o.scroll ?? 0));
  for (const L of lines) { const k = L.k ?? 1; if (k <= 0) { ly += lh * (L.gap ?? 1); continue; } g.save(); g.globalAlpha = clamp(k * 3); const txt = L.type != null ? typed(L.t, L.type) : L.t;
    if (L.kind === 'prompt') { T(g, '>', px, ly, fs, CC.dim, { font: MONO, w: 700 }); T(g, txt, px + fs * 1.1, ly, fs, CC.fg, { font: MONO, maxW: w - 80 }); }
    else if (L.kind === 'tool') { dot(g, px + 7, ly, 7, L.dot ?? CC.green); g.save(); const head = txt.split('(')[0]; T(g, head, px + 24, ly, fs, CC.fg, { font: MONO, w: 700 }); const rest = txt.slice(head.length); T(g, rest, px + 24 + tw(g, head, fs, 700, MONO), ly, fs, CC.fg, { font: MONO, maxW: w - 80 - tw(g, head, fs, 700, MONO) }); g.restore(); }
    else if (L.kind === 'out') { T(g, '⎿', px + 22, ly - 4, fs, CC.dim, { font: 'DejaVu Sans' }); T(g, txt, px + 50, ly, fs * .9, L.col ?? CC.dim, { font: MONO, maxW: w - 100 }); if (L.check) icCheck(g, px + 60 + tw(g, txt, fs * .9, 500, MONO) + 18, ly, 13, L.check); }
    else if (L.kind === 'bar') { T(g, L.label, px + 50, ly, fs * .9, CC.fg, { font: MONO, maxW: 360 }); const bx = px + 420, bw = w - 44 - 420 - 70; box(g, bx, ly - 9, bw, 18, 9, '#2E2D2A'); if (L.p > 0) box(g, bx, ly - 9, Math.max(18, bw * clamp(L.p)), 18, 9, L.p >= 1 ? CC.green : CC.orange); icCheck(g, bx + bw + 34, ly, 16, L.check ?? 0); }
    else T(g, txt, px + (L.indent ?? 0), ly, fs * (L.scale ?? 1), L.col ?? CC.fg, { font: MONO, w: L.w ?? 500, maxW: w - 60 });
    g.restore(); ly += lh * (L.gap ?? 1); }
  g.restore();
  // prompt box at the bottom
  const by = y + h - 82; box(g, x + 18, by, w - 36, 54, 10, null, '#5A5853', 2); T(g, '>', x + 38, by + 27, fs, CC.fg, { font: MONO, w: 700 });
  const inp = o.input ?? ''; T(g, inp, x + 64, by + 27, fs, CC.fg, { font: MONO, maxW: w - 110 });
  if (o.caret && Math.floor((o.t ?? 0) * 3) % 2 === 0) { g.fillStyle = CC.fg; g.fillRect(x + 66 + Math.min(w - 110, tw(g, inp, fs, 500, MONO)), by + 14, fs * .55, 27); }
  T(g, o.hint ?? '? for shortcuts', x + 24, y + h - 14, 13, CC.dim, { font: MONO });
  g.restore();
}

// ---------------------------------------------------------------- skills.sh directory page (dark), in a browser window
// rows [{name, by, installs}], o.scroll, o.hi = set of row indexes lifted/highlighted (0..1 each), o.query
export function skillsPage(g, x, y, w, h, rows, o = {}) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; box(g, x, y, w, h, 14, '#0A0A0A'); g.shadowBlur = 0; clipBox(g, x, y, w, h, 14);
  // browser bar
  g.fillStyle = '#1F1F1F'; g.fillRect(x, y, w, 56); [['#FF5F57', 0], ['#FEBC2E', 1], ['#28C840', 2]].forEach(([c, i]) => dot(g, x + 22 + i * 20, y + 28, 6.5, c));
  box(g, x + 96, y + 12, w - 120, 32, 16, '#2B2B2B'); T(g, 'skills.sh' + (o.path ?? ''), x + 122, y + 28, 16, '#E5E5E5', { w: 500 });
  // site header
  const sy = y + 56; T(g, 'skills.sh', x + 28, sy + 42, 26, '#fff', { w: 800, font: MONO }); ['Leaderboard', 'Docs', 'Submit'].forEach((t, i) => T(g, t, x + w - 30 - (2 - i) * 120, sy + 42, 15, '#A3A3A3', { align: 'right' }));
  g.fillStyle = '#262626'; g.fillRect(x, sy + 78, w, 1);
  const sc = o.scroll ?? 0; g.save(); clipBox(g, x, sy + 79, w, h - 135); g.translate(0, -sc);
  let cy = sy + 128; T(g, 'The Open Agent Skills Directory', x + 28, cy, 30, '#fff', { w: 800, maxW: w - 56 }); cy += 40; T(g, 'Reusable skills for coding agents. Install with one command.', x + 28, cy, 16, '#A3A3A3', { maxW: w - 56 }); cy += 46;
  box(g, x + 28, cy - 22, w - 56, 46, 10, '#171717', '#333', 2); T(g, '⌕', x + 50, cy + 1, 22, '#888', { font: 'DejaVu Sans' }); T(g, o.query || 'Search skills…', x + 78, cy + 1, 18, o.query ? '#fff' : '#737373', { font: o.query ? MONO : UI }); cy += 50;
  T(g, '#', x + 34, cy, 14, '#737373'); T(g, 'SKILL', x + 74, cy, 14, '#737373', { w: 600 }); T(g, 'INSTALLS', x + w - 34, cy, 14, '#737373', { align: 'right', w: 600 }); cy += 18;
  const rh = 64;
  rows.forEach((r, i) => { const ry = cy + i * rh, hk = (o.hi ?? [])[i] ?? 0; g.save();
    if (hk > 0) { g.translate(0, -8 * hk); g.shadowColor = `rgba(57,255,136,${.6 * hk})`; g.shadowBlur = 30 * hk; box(g, x + 18, ry + 2, w - 36, rh - 6, 10, `rgba(30,60,40,${.95 * hk})`, `rgba(57,255,136,${hk})`, 3); g.shadowBlur = 0; }
    else { g.fillStyle = '#1C1C1C'; g.fillRect(x + 28, ry + rh - 1, w - 56, 1); }
    T(g, String(i + 1), x + 34, ry + rh / 2, 17, '#737373', { font: MONO }); T(g, r.name, x + 74, ry + rh / 2 - 10, 20, '#fff', { w: 700, font: MONO, maxW: w - 300 }); T(g, r.by, x + 74, ry + rh / 2 + 14, 14, '#8A8A8A', { maxW: w - 300 });
    T(g, r.installs, x + w - 34, ry + rh / 2, 17, '#D4D4D4', { align: 'right', font: MONO }); g.restore(); });
  g.restore(); g.restore();
}

// ---------------------------------------------------------------- the Vercel logomark (official path, vercel.com/design/brands via simple-icons)
const VERCEL_PATH = 'M24 22.525H0l12-21.05 12 21.05z';
export function vercelMark(g, x, y, size, col = '#fff') { g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 24, size / 24); g.fillStyle = col; g.beginPath(); g.moveTo(24, 22.525); g.lineTo(0, 22.525); g.lineTo(12, 1.475); g.closePath(); g.fill(); g.restore(); }
export function vercelChip(g, x, y, s = 1, k = 1) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 1.5); g.translate(x, y); g.scale(s, s); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
  box(g, -92, -30, 184, 60, 30, '#000'); g.shadowBlur = 0; g.shadowOffsetY = 0; vercelMark(g, -52, -1, 26, '#fff'); T(g, 'Vercel', -30, 1, 26, '#fff', { w: 700 }); g.restore(); }

// ---------------------------------------------------------------- skills.sh, as the live site lays it out (dark, mono block logo, leaderboard)
const PIX = { S: ['01111', '10000', '01110', '00001', '11110'], K: ['10001', '10010', '11100', '10010', '10001'], I: ['11111', '00100', '00100', '00100', '11111'], L: ['10000', '10000', '10000', '10000', '11111'] };
const TOP = [['find-skills', 'vercel-labs/skills', '4.8M'], ['agent-browser', 'vercel-labs/agent-browser', '2.1M'], ['design-mobile-apps', 'designed-by-ai/skills', '2.0M'], ['hyperframes-cli', 'heygen-com/hyperframes', '2.0M'], ['hyperframes', 'heygen-com/hyperframes', '1.9M'], ['media-use', 'heygen-com/hyperframes', '1.8M'], ['reddit-automation', 'flowkit-labs/skills', '1.7M'], ['grill-me', 'mattpocock/skills', '1.7M']];
function spark(g, x, y, w, h, seed, col) { g.beginPath(); for (let i = 0; i <= 16; i++) { const v = .3 + .5 * rnd(seed * 31 + i) + i / 40; const px = x + i / 16 * w, py = y + h - v * h; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.lineWidth = 1.8; g.strokeStyle = col; g.stroke(); }
export function skillsReal(g, x, y, w, h, o = {}) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; g.shadowOffsetY = 14; box(g, x, y, w, h, 14, '#000'); g.shadowBlur = 0; g.shadowOffsetY = 0; clipBox(g, x, y, w, h, 14);
  // browser chrome (one tab + address bar)
  g.fillStyle = '#161616'; g.fillRect(x, y, w, 84); [['#FF5F57', 0], ['#FEBC2E', 1], ['#28C840', 2]].forEach(([c, i]) => dot(g, x + 20 + i * 19, y + 21, 6, c));
  box(g, x + 84, y + 6, 200, 34, 9, '#000'); vercelMark(g, x + 104, y + 23, 12, '#fff'); T(g, 'Skills', x + 120, y + 23, 13, '#EDEDED', { w: 500 }); T(g, '×', x + 266, y + 23, 15, '#777');
  box(g, x + 14, y + 48, w - 28, 28, 14, '#0B0B0B', '#2A2A2A', 1); T(g, 'skills.sh' + (o.query ? '/?q=' + o.query.replace(/ /g, '+') : ''), x + 34, y + 62, 13, '#A1A1A1', { maxW: w - 80 });
  g.save(); clipBox(g, x, y + 84, w, h - 84); g.translate(0, -(o.scroll ?? 0)); let cy = y + 84;
  // site header
  vercelMark(g, x + 30, cy + 30, 16, '#fff'); T(g, '/', x + 46, cy + 30, 16, '#555'); T(g, 'Skills', x + 60, cy + 30, 15, '#EDEDED', { w: 600 });
  ['Packs', 'Topics', 'Official', 'Audits', 'Docs'].forEach((n, i) => T(g, n, x + w - 26 - (4 - i) * 64, cy + 30, 12.5, '#A1A1A1', { align: 'right' }));
  g.fillStyle = '#1F1F1F'; g.fillRect(x, cy + 58, w, 1); cy += 84;
  // block letters SKILLS
  const ps = 7.5; let lx = x + 28; for (const ch of 'SKILLS') { PIX[ch].forEach((row, r) => [...row].forEach((b, cc) => { if (b === '1') { g.fillStyle = '#EDEDED'; g.fillRect(lx + cc * ps, cy + r * ps, ps - 1, ps - 1); } })); lx += 6 * ps; }
  cy += 5 * ps + 34; T(g, 'The Open Agent Skills Ecosystem', x + 28, cy, 23, '#EDEDED', { w: 700, maxW: w - 56 }); cy += 30;
  T(g, 'Skills are reusable capabilities for AI agents.', x + 28, cy, 13.5, '#A1A1A1', { maxW: w - 56 }); cy += 34;
  T(g, 'TRY IT NOW', x + 28, cy, 11, '#777', { w: 600 }); cy += 22; box(g, x + 28, cy - 2, Math.min(330, w - 56), 36, 8, '#0B0B0B', '#2A2A2A', 1); T(g, '$ npx skills add <owner/repo>', x + 42, cy + 16, 14, '#EDEDED', { font: MONO }); cy += 64;
  T(g, 'Skills Leaderboard', x + 28, cy, 19, '#EDEDED', { w: 700 }); cy += 30;
  box(g, x + 28, cy - 2, w - 56, 36, 8, '#0B0B0B', o.query ? '#555' : '#2A2A2A', 1); T(g, o.query || 'Search skills...', x + 44, cy + 16, 14, o.query ? '#fff' : '#666', { font: o.query ? MONO : UI });
  if (o.query && o.caret) { g.fillStyle = '#fff'; g.fillRect(x + 46 + tw(g, o.query, 14, 500, MONO), cy + 6, 2, 20); }
  box(g, x + w - 52, cy + 6, 18, 20, 4, null, '#444', 1); T(g, '/', x + w - 43, cy + 16, 12, '#888', { align: 'center' }); cy += 52;
  [o.query ? `Results (${(o.rows ?? []).length})` : 'All Time (1,739,734)', 'Trending (24h)', 'Hot'].forEach((t, i) => { const tx = x + 28 + [0, o.query ? 120 : 170, o.query ? 250 : 300][i]; T(g, t, tx, cy, 13, i ? '#777' : '#EDEDED', { w: i ? 500 : 600 }); if (!i) { g.fillStyle = '#EDEDED'; g.fillRect(tx, cy + 13, tw(g, t, 13, 600), 2); } });
  cy += 34; T(g, '#', x + 30, cy, 11, '#777'); T(g, 'SKILL', x + 60, cy, 11, '#777', { w: 600 }); T(g, '8W ACTIVITY', x + w - 210, cy, 11, '#777', { w: 600 }); T(g, 'INSTALLS', x + w - 28, cy, 11, '#777', { align: 'right', w: 600 }); cy += 16;
  const rows = o.rows ?? TOP;
  rows.forEach((r, i) => { const ry = cy + i * 54, hk = (o.hi ?? [])[i] ?? 0; g.save();
    if (hk > 0) { g.translate(0, -5 * hk); g.shadowColor = `rgba(217,119,87,${.5 * hk})`; g.shadowBlur = 24 * hk; box(g, x + 18, ry + 2, w - 36, 50, 10, `rgba(28,20,16,${hk})`, `rgba(217,119,87,${hk})`, 2); g.shadowBlur = 0; }
    else { g.fillStyle = '#1A1A1A'; g.fillRect(x + 28, ry + 53, w - 56, 1); }
    T(g, String(i + 1), x + 30, ry + 27, 13, '#777', { font: MONO }); T(g, r[0], x + 60, ry + 19, 15, '#EDEDED', { w: 700, maxW: w - 330 }); T(g, r[1], x + 60, ry + 37, 11.5, '#777', { maxW: w - 330 });
    spark(g, x + w - 210, ry + 14, 90, 24, i + (o.query ? 50 : 0), hk > 0 ? '#D97757' : '#555'); T(g, r[2], x + w - 28, ry + 27, 14, '#EDEDED', { align: 'right', font: MONO }); g.restore(); });
  g.restore(); g.restore();
}
