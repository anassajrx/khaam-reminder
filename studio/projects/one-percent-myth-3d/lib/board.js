// The Excalidraw-style board: real single-stroke handwriting (EMS Tech, SIL OFL), so every formula is written stroke by stroke.
// drawBoard(g, S) is a pure function of the progress table S (0..1 per item); the page keeps everything written on it.
export const BW = 1800, BH = 3150;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const INK = '#26242B', OR = '#D9622F', RED = '#D93A2B', GREY = '#8D8A86', BLUE = '#3A62B5';
let F = null; export const setFont = j => { F = j;
  F['×'] = [560, [[[120, 420], [420, 120]], [[410, 430], [125, 110]]]]; F['−'] = [560, [[[90, 262], [280, 272], [450, 260]]]]; F['+'] = [560, [[[90, 262], [280, 272], [460, 260]], [[275, 440], [268, 270], [280, 90]]]];
  F['→'] = [900, [[[70, 260], [300, 275], [560, 258], [790, 266]], [[600, 420], [700, 330], [795, 266], [690, 190], [610, 110]]]];
  F['≤'] = [560, [[[430, 540], [110, 340], [440, 170]], [[110, 60], [440, 70]]]]; F['.'] = [230, [[[110, 20], [112, 24]]]]; };
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function layout(text, x, y, size) { const out = []; let i = 0, sup = false, seed = text.length;
  while (i < text.length) { const c = text[i++]; if (c === '^') { sup = true; continue; } if (c === '{') continue; if (c === '}') { sup = false; continue; }
    const G = F[c] || F['?'], s = size / 1000 * (sup ? .62 : 1), dy = sup ? -size * .42 : 0, r = (rnd(seed + i) - .5) * .05, jy = (rnd(seed + i * 3) - .5) * size * .03, w = G[0] * s;
    for (const st of G[1]) { const P = st.map(([a, b]) => { const u = a * s, v = -b * s; return [x + u + v * r * .6, y + dy + jy + v + u * r]; }); let L = 0; for (let k = 1; k < P.length; k++) L += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); out.push({ P, L: Math.max(L, size * .12), dot: L < size * .06 }); }
    x += w; }
  return { st: out, end: x, L: out.reduce((a, b) => a + b.L, 0) }; }
const CACHE = {}; let PEN = null; export const pen = () => PEN;
// smooth stroke through points, up to length `upto`
function stroke(g, P, upto) { g.beginPath(); g.moveTo(P[0][0], P[0][1]); let d = 0, q = P[0];
  for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; if (d + l >= upto) { const u = (upto - d) / l; q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; g.lineTo(q[0], q[1]); break; } g.lineTo(b[0], b[1]); q = b; d += l; }
  g.stroke(); return q; }
export function ink(g, text, x, y, size, k, o = {}) { if (k <= 0) return; const key = text + x + '|' + y + '|' + size; const Q = CACHE[key] ||= layout(text, x, y, size);
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = o.col ?? INK; g.lineWidth = o.w ?? size * .075; let left = k * Q.L;
  for (const s of Q.st) { if (left <= 0) break; if (s.dot) { g.beginPath(); g.arc(s.P[0][0], s.P[0][1], g.lineWidth * .72, 0, 7); g.fill(); if (k < 1) PEN = s.P[0]; } else { const q = stroke(g, s.P, Math.min(left, s.L)); if (k < 1) PEN = q; } left -= s.L; }
  g.restore(); return Q.end; }
export const widthOf = (text, size) => layout(text, 0, 0, size).end;
// hand-drawn line: two wobbly passes, like Excalidraw
export function rough(g, pts, k, o = {}) { if (k <= 0) return; g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = o.col ?? INK; g.lineWidth = o.w ?? 7; const a = o.amp ?? 5;
  for (let pass = 0; pass < (o.passes ?? 2); pass++) { const P = []; for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < 6; s++) { const u = s / 6; P.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]); } P.push(pts.at(-1));
    const J = P.map((p, i) => { const e = (i === 0 || i === P.length - 1) ? .5 : 1, n = i * 13.7 + pass * 91 + pts[0][0]; return [p[0] + (rnd(n) - .5) * a * e, p[1] + (rnd(n + 7) - .5) * a * e]; });
    let L = 0; for (let i = 1; i < J.length; i++) L += Math.hypot(J[i][0] - J[i - 1][0], J[i][1] - J[i - 1][1]); const kk = clamp(k * 2 - pass * (o.passes === 1 ? 0 : 1)) || (o.passes === 1 ? k : 0); if (kk > 0) { const q = stroke(g, J, L * (o.passes === 1 ? k : kk)); if (k < 1) PEN = q; } }
  g.restore(); }
export function circle(g, cx, cy, rx, ry, k, o = {}) { const P = []; for (let i = 0; i <= 44; i++) { const a = -2.2 + i / 44 * Math.PI * 2.16, r = 1 + i / 44 * .06; P.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } rough(g, P, k, { col: OR, w: 11, amp: 3, passes: 1, ...o }); }
export function marker(g, x0, x1, y, h, k) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.lineCap = 'butt'; g.strokeStyle = 'rgba(255,166,92,.62)'; g.lineWidth = h; g.beginPath(); g.moveTo(x0, y + 5); g.quadraticCurveTo((x0 + x1) / 2, y - 7, x0 + (x1 - x0) * k, y + 2); g.stroke(); g.restore(); if (k < 1) PEN = [x0 + (x1 - x0) * k, y]; }
const doodle = (g, x, y, w, on) => { g.fillStyle = on ? '#E9A27F' : 'rgba(0,0,0,0)'; g.fillRect(x, y, w, w * 1.1); g.strokeRect(x, y, w, w * 1.1); g.beginPath(); g.moveTo(x, y + w * .45); g.lineTo(x + w, y + w * .45); g.stroke(); };
export const X0 = 120;
// rows (baselines) used by the camera too
export const ROW = { l1: 250, l2: 700, l3: 1090, l4: 1290, l4b: 1460, l4c: 1660, l5: 1890, l5b: 2065, l6: 2290, l7: 2480, l7b: 2645, l7c: 2810, l8: 3035 };
export function drawBoard(g, S) { PEN = null; const s = k => clamp(S[k] ?? 0);
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, BW, BH); g.fillStyle = '#E9E6E1'; for (let x = 60; x < BW; x += 60) for (let y = 60; y < BH; y += 60) g.fillRect(x - 2, y - 2, 4, 4);
  const R = ROW, T = (t, x, y, z, k, o) => ink(g, t, x, y, z, s(k), o), E = (x, t, z, gap = 40) => x + widthOf(t, z) + gap;
  // 1: the wrong way
  T('1% + 1% + ...', X0, R.l1, 128, 'l1a'); { const a = E(X0, '1% + 1% + ...', 128, 45); T('(100 times)', a, R.l1 - 6, 82, 'l1b', { col: GREY }); T('= 100%', E(a, '(100 times)', 82), R.l1, 128, 'l1c'); }
  if (s('d') > 0) { g.save(); g.strokeStyle = INK; g.lineWidth = 2.5; const n = Math.floor(s('d') * 100); for (let i = 0; i < n; i++) doodle(g, X0 + i * 15.6, 318 + (rnd(i) - .5) * 3, 11.5, true); g.restore(); }
  if (s('bar') > 0) { g.fillStyle = '#F0A47F'; g.fillRect(X0 + 5, 374, 1546 * s('d'), 58); rough(g, [[X0, 370], [X0 + 1556, 370], [X0 + 1556, 436], [X0, 436], [X0, 370]], s('bar'), { w: 6 }); }
  // 2: 200% is impossible
  T('200 chests →', X0, R.l2, 132, 'l2a'); const x2 = E(X0, '200 chests →', 132, 60), x2e = E(x2, '200% ?', 132, 0); T('200% ?', x2, R.l2, 132, 'l2b', { col: RED }); T('probability ≤ 100%', X0, R.l2 + 165, 100, 'l2n', { col: BLUE });
  { const x = 1500, w = 130, y1 = 910, y0 = 640, k = s('ov'), h = (y1 - y0) * k * 1.62; if (s('box') > 0) { g.fillStyle = k > .62 ? '#E8816F' : '#F0A47F'; if (h > 0) { g.beginPath(); const top = y1 - h; g.moveTo(x + 4, y1); g.lineTo(x + 4, Math.max(top, y0)); if (top < y0) { g.lineTo(x - 26, top + 20); g.quadraticCurveTo(x + w / 2, top - 34, x + w + 24, top + 16); } g.lineTo(x + w - 4, Math.max(top, y0)); g.lineTo(x + w - 4, y1); g.fill(); }
      rough(g, [[x, y0], [x, y1], [x + w, y1], [x + w, y0]], s('box'), { w: 7 }); rough(g, [[x - 34, y0], [x + w + 34, y0]], s('box'), { w: 5, col: GREY });
      const c = clamp((k - .62) / .3); if (c > 0) { rough(g, [[x + 6, y0 + 20], [x + 48, y0 + 74], [x + 26, y0 + 118], [x + 74, y0 + 176]], c, { w: 6, col: '#7E1D12' }); rough(g, [[x + w - 4, y0 + 40], [x + w - 46, y0 + 88], [x + w - 20, y0 + 140]], c, { w: 6, col: '#7E1D12' }); } }
    rough(g, [[x2 - 10, R.l2 - 160], [x2e + 10, R.l2 + 50]], clamp(s('x') * 2), { w: 17, col: RED, amp: 8 }); rough(g, [[x2e, R.l2 - 170], [x2, R.l2 + 60]], clamp(s('x') * 2 - 1), { w: 17, col: RED, amp: 8 }); }
  if (s('sep') > 0) rough(g, [[X0, 958], [X0 + 1290, 952]], s('sep'), { w: 5, col: '#C9C5BE' });
  // 3-4: the right way starts from losing
  T('P(nothing in 1 chest) =', X0, R.l3, 122, 'l3a'); T('0.99', E(X0, 'P(nothing in 1 chest) =', 122), R.l3, 138, 'l3b', { col: OR });
  T('P(nothing in n chests)', X0, R.l4, 126, 'l4a'); T('= 0.99 × 0.99 × ... =', X0 + 60, R.l4b, 126, 'l4b'); T('0.99^{n}', E(X0 + 60, '= 0.99 × 0.99 × ... =', 126), R.l4b, 146, 'l4d', { col: OR });
  T('0.99^{100} = 36.6%', X0 + 200, R.l4c, 146, 'l4c'); { const a = E(X0 + 200, '0.99^{100} = ', 146, 0), b = E(a, '36.6%', 146, 0); circle(g, (a + b) / 2, R.l4c - 48, (b - a) / 2 + 60, 96, s('c1')); }
  // 5
  const x5 = E(X0 + 60, '= 1 − 0.366 =', 126), x5e = E(x5, '63.4%', 146, 0); marker(g, x5 - 22, x5e + 22, R.l5b - 46, 132, s('hl')); T('P(win) = 1 − 0.99^{n}', X0, R.l5, 132, 'l5a'); T('= 1 − 0.366 =', X0 + 60, R.l5b, 126, 'l5b'); T('63.4%', x5, R.l5b, 146, 'l5c');
  T('100%', X0 + 1270, R.l5, 112, 'no', { col: GREY }); rough(g, [[X0 + 1245, R.l5 + 10], [X0 + 1560, R.l5 - 98]], s('nox'), { w: 12, col: RED });
  // 6
  T('1 − 0.99^{69} = 50.02%', X0, R.l6, 116, 'l6a'); T('→ 69', E(X0, '1 − 0.99^{69} = 50.02%', 116, 50), R.l6, 128, 'l6b', { col: OR });
  // 7
  T('0.99^{n} = 0.05', X0, R.l7, 126, 'l7a'); T('n = ln(0.05) / ln(0.99)', X0 + 60, R.l7b, 126, 'l7b'); T('= 298.07 →', X0 + 60, R.l7c, 126, 'l7c'); { const a = E(X0 + 60, '= 298.07 →', 126, 90), b = E(a, '299', 150, 0); T('299', a, R.l7c, 150, 'l7d', { col: OR }); circle(g, (a + b) / 2, R.l7c - 50, (b - a) / 2 + 60, 94, s('c2')); }
  // 8
  T('average = 1 / 0.01 = 100', X0, R.l8, 138, 'l8'); rough(g, [[X0, R.l8 + 42], [X0 + widthOf('average', 138), R.l8 + 34]], s('u8'), { w: 11, col: OR });
  // the marker pen follows the nib
  if (PEN) { const [x, y] = PEN; g.save(); g.translate(x, y); g.rotate(.62); g.shadowColor = 'rgba(40,30,20,.25)'; g.shadowBlur = 24; g.shadowOffsetX = 22; g.shadowOffsetY = 16; g.fillStyle = '#2B2A30'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-13, -34); g.lineTo(13, -34); g.fill(); g.fillStyle = '#F5F2EC'; g.beginPath(); g.roundRect(-24, -70, 48, 40, 8); g.fill(); g.fillStyle = OR; g.beginPath(); g.roundRect(-29, -330, 58, 268, 16); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-18, -318, 10, 240); g.fillStyle = '#2B2A30'; g.beginPath(); g.roundRect(-29, -352, 58, 44, 14); g.fill(); g.restore(); } }
