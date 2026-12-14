// 2D scenes (Canvas2D, drawn on a transparent 1080×1920 overlay that goes through the same grade as the 3D).
import { COLORS as C, TEXT, PACKETS } from './config.js';
import { clamp, seg, lerp, smooth, spring } from './s3d.js';
const NUM = '"Barlow Condensed"', LAB = 'Inter', AR = 'Cairo';
const h32 = n => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const zoomAt = (g, s, cx = 540, cy = 960) => { g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy); };
const font = (g, w, px, fam) => { g.font = `${w} ${px}px ${fam}`; };
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const pad4 = n => String(n).padStart(4, '0');
const HEX = '0123456789abcdef';

// ---------------- assets ----------------
export function makeAssets(img) {
  const A = { img };
  const c = document.createElement('canvas'); c.width = 36; c.height = 45; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 36, 45);
  const d = g.getImageData(0, 0, 36, 45).data; A.cells = []; for (let i = 0; i < 36 * 45; i++) A.cells.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
  // sepia paper for 1858
  const p = document.createElement('canvas'); p.width = 1080; p.height = 1920; const q = p.getContext('2d');
  const gr = q.createRadialGradient(540, 900, 200, 540, 960, 1200); gr.addColorStop(0, '#e6d3a8'); gr.addColorStop(1, '#8a6a3c'); q.fillStyle = gr; q.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 26000; i++) { const r = h32(i * 3 + 1); q.fillStyle = `rgba(${r < .5 ? '60,40,10' : '255,240,200'},${h32(i * 7) * .09})`; q.fillRect(h32(i) * 1080, h32(i * 5 + 2) * 1920, 1 + h32(i * 11) * 3, 1 + h32(i * 13) * 3); }
  for (let i = 0; i < 40; i++) { q.strokeStyle = `rgba(90,60,20,${.05 + h32(i * 17) * .06})`; q.lineWidth = 1; q.beginPath(); const y = h32(i * 19) * 1920; q.moveTo(0, y); q.bezierCurveTo(300, y + 40, 700, y - 40, 1080, y + 10); q.stroke(); }
  A.paper = p; return A;
}

// ---------------- phone + generic chat UI (no real app look, no logos) ----------------
const PW = 600, PH = 1240;
function phone(g, cx, cy, s, inner) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-PW / 2, -PH / 2);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 60; g.shadowOffsetY = 30; rr(g, -22, -22, PW + 44, PH + 44, 92); g.fillStyle = '#0b0f18'; g.fill(); g.shadowColor = 'transparent';
  const eg = g.createLinearGradient(-22, 0, PW + 22, 0); eg.addColorStop(0, '#3a4256'); eg.addColorStop(.5, '#151a26'); eg.addColorStop(1, '#3a4256'); g.lineWidth = 5; g.strokeStyle = eg; g.stroke();
  rr(g, 0, 0, PW, PH, 72); g.save(); g.clip(); inner(g); g.restore();
  rr(g, PW / 2 - 70, 22, 140, 40, 20); g.fillStyle = '#000'; g.fill();
  g.restore();
}
function chat(g, st) { // st: { t, tap, fly, light, glow, delivered, reply }
  g.fillStyle = '#0a1226'; g.fillRect(0, 0, PW, PH);
  g.fillStyle = 'rgba(77,163,255,.05)'; for (let y = 160; y < PH; y += 46) for (let x = (y / 46 % 2) * 23; x < PW; x += 46) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
  // header
  g.fillStyle = '#101c3a'; g.fillRect(0, 0, PW, 168); g.fillStyle = 'rgba(77,163,255,.25)'; g.fillRect(0, 167, PW, 1);
  font(g, 600, 22, LAB); g.fillStyle = '#cfe0ff'; g.textAlign = 'left'; g.fillText('13:42', 40, 52);
  g.strokeStyle = '#9fc0ff'; g.lineWidth = 4; g.beginPath(); g.moveTo(52, 104); g.lineTo(38, 118); g.lineTo(52, 132); g.stroke();
  const av = g.createLinearGradient(70, 90, 130, 150); av.addColorStop(0, '#4DA3FF'); av.addColorStop(1, '#1d4fa8'); g.fillStyle = av; g.beginPath(); g.arc(102, 118, 30, 0, 7); g.fill();
  font(g, 700, 30, AR); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('و', 102, 128);
  g.textAlign = 'left'; g.direction = 'rtl'; font(g, 700, 30, AR); g.fillStyle = '#f3f6ff'; g.textAlign = 'right'; g.fillText(TEXT.chatName, 330, 112); font(g, 500, 20, LAB); g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = '#4DA3FF'; g.fillText('online', 150, 146);
  // incoming message from the son
  g.direction = 'rtl'; font(g, 700, 30, AR); const msg = TEXT.chatIncoming, mw = g.measureText(msg).width + 52;
  rr(g, 30, 220, mw, 74, 26); g.fillStyle = '#16244a'; g.fill(); g.fillStyle = '#e8efff'; g.textAlign = 'right'; g.fillText(msg, 30 + mw - 26, 268); g.direction = 'ltr';
  // composer
  g.fillStyle = '#0d1832'; g.fillRect(0, PH - 130, PW, 130); rr(g, 28, PH - 106, 440, 72, 36); g.fillStyle = '#16244a'; g.fill();
  const press = 1 - .12 * Math.exp(-Math.pow((st.t - st.tap) / .08, 2)); g.save(); g.translate(530, PH - 70); g.scale(press, press);
  g.fillStyle = C.blue; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-14, -16); g.lineTo(18, 0); g.lineTo(-14, 16); g.lineTo(-8, 0); g.closePath(); g.fill(); g.restore();
  // the photo: attached preview (before tap) → bubble in the chat (after)
  const f = smooth(seg(st.t, st.tap + .02, st.tap + .42)), pv = { x: 90, y: 380, w: 420, h: 525 }, bb = { x: PW - 30 - 380, y: 330, w: 380, h: 475 };
  const R = { x: lerp(pv.x, bb.x, f), y: lerp(pv.y, bb.y, f) - 40 * Math.sin(Math.PI * f), w: lerp(pv.w, bb.w, f), h: lerp(pv.h, bb.h, f) };
  if (f < 1) { g.fillStyle = `rgba(5,8,18,${.75 * (1 - f)})`; g.fillRect(0, 168, PW, PH - 298); }
  rr(g, R.x - 8, R.y - 8, R.w + 16, R.h + 16 + 44 * f, 30); g.fillStyle = f > .5 ? '#1d4fa8' : '#16244a'; g.fill();
  g.save(); rr(g, R.x, R.y, R.w, R.h, 22); g.clip(); g.drawImage(st.img, R.x, R.y, R.w, R.h);
  if (st.glow > 0) { g.fillStyle = `rgba(255,176,32,${.55 * st.glow})`; g.globalCompositeOperation = 'lighter'; g.fillRect(R.x, R.y, R.w, R.h); g.globalCompositeOperation = 'source-over'; }
  g.restore();
  if (f > .6) { font(g, 500, 20, LAB); g.fillStyle = 'rgba(220,235,255,.8)'; g.textAlign = 'right'; g.fillText('13:42', R.x + R.w - 50, R.y + R.h + 34); g.fillStyle = st.delivered ? '#5CF2FF' : 'rgba(220,235,255,.7)';
    font(g, 700, 22, LAB); g.fillText(st.delivered ? '✓✓' : '✓', R.x + R.w - 6, R.y + R.h + 34); g.textAlign = 'left'; }
  return { x: R.x, y: R.y, w: R.w, h: R.h };
}
function thumb(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(-.5); g.scale(s, s);
  const sk = g.createLinearGradient(-70, 0, 70, 0); sk.addColorStop(0, '#8a5a40'); sk.addColorStop(.45, '#d9a27c'); sk.addColorStop(1, '#9c6748');
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; g.shadowOffsetY = 20; rr(g, -70, -40, 140, 520, 70); g.fillStyle = sk; g.fill(); g.shadowColor = 'transparent';
  rr(g, -40, -26, 80, 92, 34); g.fillStyle = 'rgba(255,225,205,.55)'; g.fill(); g.restore(); }

// ---------------- S2: mom's phone, she sends the photo; it turns into light ----------------
export function sPhone(g, lt, t, k, A) {
  const push = smooth(seg(lt, k.push, k.end)), sc = lerp(1, 1.06, seg(lt, 0, k.push));
  // where the bubble lands, in screen space, at scale s: phone centre (540, 980)
  const s0 = 1.24 * sc, bb = { x: PW - 30 - 380, y: 330, w: 380, h: 475 };
  const tgt = { w: 1080, x: 0, y: 285 }, sT = tgt.w / bb.w, s = lerp(s0, sT, push);
  const bcx = (bb.x + bb.w / 2 - PW / 2), bcy = (bb.y + bb.h / 2 - PH / 2);
  const cx = lerp(540, 540 - bcx * sT, push), cy = lerp(980, 960 - bcy * sT, push);
  const glow = smooth(seg(lt, k.light - .1, k.light + .4)) * (1 - .6 * push);
  let R; phone(g, cx, cy, s, gg => { R = chat(gg, { t: lt, tap: k.tap, img: A.img, glow, delivered: lt > k.tap + .9 }); });
  // the thumb comes in, taps send, leaves
  const tin = smooth(seg(lt, k.tap - .9, k.tap - .1)), tout = smooth(seg(lt, k.tap + .15, k.tap + .7)), pr = Math.exp(-Math.pow((lt - k.tap) / .09, 2));
  if (tin > 0 && tout < 1) { const bx = cx + (530 - PW / 2) * s, by = cy + (PH - 70 - PH / 2) * s; thumb(g, bx + 30 + 600 * (1 - tin) + 600 * tout, by + 60 + 700 * (1 - tin) + 700 * tout - 18 * pr, s * (1 - .05 * pr)); }
  // light leaving the photo: gold motes streaming up out of the bubble
  if (lt > k.light - .1) { const L = seg(lt, k.light - .1, k.end); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 160; i++) { const a = h32(i), b = h32(i + 999), ph = (a + L * 1.6) % 1, px = cx + (bb.x - PW / 2 + b * bb.w) * s, py0 = cy + (bb.y - PH / 2 + bb.h * (.2 + .8 * a)) * s;
      const py = py0 - ph * 900 * (1 - push), al = Math.sin(Math.PI * ph) * smooth(seg(lt, k.light - .1, k.light + .3)) * (1 - push);
      if (al < .01) continue; const r = 2 + 6 * h32(i + 7); const gr = g.createRadialGradient(px, py, 0, px, py, r * 4); gr.addColorStop(0, rgba(C.gold, al)); gr.addColorStop(1, rgba(C.gold, 0)); g.fillStyle = gr; g.fillRect(px - r * 4, py - r * 4, r * 8, r * 8); }
    g.globalCompositeOperation = 'source-over'; }
}

// ---------------- S3: photo → 0/1 tiles → padlock → too big for one go ----------------
const COLS = 36, ROWS = 45, CS = 30, GX = 0, GY = 285;
function grid(g, lt, k, A, enc, cellAlpha = 1) {
  const f = seg(lt, k.bin[0], k.bin[1]), step = Math.floor(lt * 12);
  font(g, 700, 22, NUM); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c, n = h32(i * 7 + 3), p = clamp((f * 1.6 - r / ROWS - n * .5) / .25); if (p <= 0) continue;
    const [R, G, B] = A.cells[i], x = GX + c * CS, y = GY + r * CS;
    const e = enc ? clamp((enc.r - Math.hypot(x + 15 - 540, y + 15 - 960) + n * 120) / 120) : 0;
    g.fillStyle = `rgba(${R * .28 + e * 4 | 0},${G * .28 + e * 10 | 0},${B * .28 + e * 30 | 0},${p * cellAlpha})`; g.fillRect(x + 1, y + 1, CS - 2, CS - 2);
    let ch, col;
    if (e < .5) { ch = h32(i + step * 131) > .5 ? '1' : '0'; const m = .55 + .45 * p; col = `rgba(${Math.min(255, R * 1.4 + 40) | 0},${Math.min(255, G * 1.3 + 30) | 0},${Math.min(255, B * 1.1 + 20) | 0},${p * m * cellAlpha})`; }
    else { ch = HEX[Math.floor(h32(i * 3 + step * 977) * 16)]; col = h32(i * 5) < .25 ? rgba(C.cyan, cellAlpha) : rgba(C.gold, (.65 + .35 * h32(i + step)) * cellAlpha); }
    g.fillStyle = col; g.fillText(ch, x + CS / 2, y + CS / 2 + 1);
  }
  g.textBaseline = 'alphabetic';
}
function padlock(g, x, y, s, open, col = C.cyan) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 22; g.strokeStyle = col; g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = 40;
  g.beginPath(); g.arc(open * 70, -60 - open * 60, 62, Math.PI, 0); g.lineTo(62 + open * 70, -60 - open * 60 + 20 * (1 - open)); g.moveTo(-62 + open * 70, -60 - open * 60); g.lineTo(-62 + open * 70, 0 - open * 60); g.stroke();
  rr(g, -110, -40, 220, 180, 34); g.fillStyle = '#081226'; g.fill(); g.lineWidth = 10; g.stroke(); g.shadowBlur = 0;
  g.fillStyle = col; g.beginPath(); g.arc(0, 30, 20, 0, 7); g.fill(); g.fillRect(-8, 30, 16, 50); g.restore();
}
export function sBinary(g, lt, t, k, A) {
  const push = lerp(1, 1.05, seg(lt, 0, k.prob));
  const sq = smooth(seg(lt, k.prob, k.prob + .7)), sc = lerp(1, .5, sq);
  // the block heads for the narrow gate and bounces off it at each jam
  let dy = lerp(0, 260, sq); for (const j of k.jam) { const a = lt - j; if (a > -.35 && a < 1.2) dy -= a < 0 ? 80 * smooth((a + .35) / .35) : 80 * (1 - spring(a / .55)); }
  const shake = k.jam.reduce((s, j) => s + (lt > j ? Math.exp(-(lt - j) * 9) : 0), 0);
  g.save(); zoomAt(g, push); g.translate(Math.sin(lt * 90) * 14 * shake, dy); zoomAt(g, sc, 540, 960);
  const f = seg(lt, k.bin[0], k.bin[1]); g.globalAlpha = 1 - smooth(clamp(f * 1.4)) * .0; g.drawImage(A.img, GX, GY, 1080, 1350); g.globalAlpha = 1;
  const enc = lt > k.lock ? { r: (lt - k.lock) * 2600 } : null; grid(g, lt, k, A, enc);
  if (shake > .05) { g.strokeStyle = rgba(C.red, Math.min(1, shake)); g.lineWidth = 10; g.strokeRect(GX, GY, 1080, 1350); }
  g.restore();
  // padlock slam + cyan shockwave
  const la = lt - k.lock, lout = smooth(seg(lt, k.prob - .2, k.prob + .3));
  if (la > -.25 && lout < 1) { const s = la < 0 ? lerp(2.2, 1.3, smooth((la + .25) / .25)) : lerp(1.3, 1, spring(la / .5)); g.globalAlpha = smooth(seg(la, -.25, -.1)) * (1 - lout); padlock(g, 540, 960, s, 0); g.globalAlpha = 1; }
  if (la > 0 && la < 1.2) { g.strokeStyle = rgba(C.cyan, .9 * (1 - la / 1.2)); g.lineWidth = 30 * (1 - la / 1.2) + 2; g.shadowColor = C.cyan; g.shadowBlur = 30; g.beginPath(); g.arc(540, 960, la * 1500, 0, 7); g.stroke(); g.shadowBlur = 0; }
  // the gate: the network takes small pieces only
  const gi = smooth(seg(lt, k.prob + .2, k.prob + .7));
  if (gi > 0) { g.globalAlpha = gi; const gy = 520; g.fillStyle = '#0d1832'; g.fillRect(60, gy - 26, 380, 52); g.fillRect(640, gy - 26, 380, 52); g.strokeStyle = C.blue; g.lineWidth = 4; g.shadowColor = C.blue; g.shadowBlur = 20;
    g.strokeRect(60, gy - 26, 380, 52); g.strokeRect(640, gy - 26, 380, 52); g.shadowBlur = 0; font(g, 700, 46, NUM); g.fillStyle = '#cfe6ff'; g.textAlign = 'center'; g.fillText(TEXT.gateLabel, 540, gy - 60);
    const red = k.jam.some(j => lt > j && lt < j + .6); if (red) { font(g, 800, 64, NUM); g.fillStyle = C.red; g.shadowColor = C.red; g.shadowBlur = 30; g.fillText(TEXT.tooBig, 540, 1430); g.shadowBlur = 0; }
    g.globalAlpha = 1; }
}

// ---------------- S4: the grid shatters into numbered gold packets; hero #0847 ----------------
const NC = 180; // 12 × 15 big cards
export function sPackets(g, lt, t, k, A) {
  const sh = lt - k.shat, push = lerp(1, 1.06, seg(lt, k.hero + 1, k.end));
  const zoom = smooth(seg(lt, k.hero - .1, k.hero + .9));
  g.save(); zoomAt(g, push);
  // before the shatter: the encrypted block, as left at the gate
  if (sh < .05) { g.save(); g.translate(0, 260); zoomAt(g, .5, 540, 960); grid(g, 99, { bin: [0, 1] }, A, { r: 9e9 }); g.restore(); }
  // background swarm (hundreds of small packets in depth)
  g.globalAlpha = 1 - zoom * .7;
  for (let i = 0; i < 420; i++) { const z = .25 + .75 * h32(i * 13), sp = (h32(i * 3) - .5) * 2, a = clamp(sh / .7);
    const x = (h32(i * 5) * 1600 - 260 + (lt * 60 * z) * (i % 2 ? 1 : -1)) % 1600 - 260, y = 330 + h32(i * 7) * 1150 + Math.sin(lt + i) * 10 * z;
    if (a <= 0) continue; const w = 44 * z, hgt = 28 * z; g.fillStyle = rgba(C.gold, (.15 + .5 * z) * a); rr(g, x, y, w, hgt, 5 * z); g.fill(); }
  g.globalAlpha = 1;
  // the 180 cards: from their place in the grid → scattered in a slow-moving cloud
  for (let i = 0; i < NC; i++) {
    const c = i % 12, r = Math.floor(i / 12), x0 = 540 + (c * 90 - 495) * .5, y0 = 960 + 260 + (r * 90 - 630) * .5;
    const ang = h32(i * 9) * 6.283, d = 300 + 520 * h32(i * 11), x1 = 540 + Math.cos(ang) * d * .95, y1 = 900 + Math.sin(ang) * d * 1.25;
    const p = sh < 0 ? 0 : spring(clamp(sh - h32(i) * .25) / .9), x = lerp(x0, x1, p) + Math.sin(lt * .7 + i) * 18 * p, y = lerp(y0, y1, p) + Math.cos(lt * .6 + i) * 18 * p;
    const s = lerp(.5, .9 + .5 * h32(i * 17), p) * (1 + zoom * 1.4), rot = (h32(i * 23) - .5) * .5 * p;
    if (sh < 0 || i === 87) continue;
    const zx = lerp(x, 540 + (x - 540) * 2.6, zoom), zy = lerp(y, 960 + (y - 960) * 2.6, zoom);
    g.save(); g.translate(zx, zy); g.rotate(rot); g.scale(s, s); g.globalAlpha = 1 - zoom * .75;
    rr(g, -60, -38, 120, 76, 12); const cg = g.createLinearGradient(0, -38, 0, 38); cg.addColorStop(0, '#ffcc55'); cg.addColorStop(1, '#ff9a10'); g.fillStyle = cg; g.fill();
    font(g, 700, 34, NUM); g.fillStyle = '#2a1600'; g.textAlign = 'center'; g.fillText('#' + pad4(PACKETS.ids[i]), 0, 12); g.restore();
  }
  g.globalAlpha = 1; g.restore();
  // counter: hundreds → 1,500 packets
  const cn = smooth(seg(lt, k.count[0], k.count[1])), ci = smooth(seg(lt, k.count[0] - .2, k.count[0] + .2)) * (1 - zoom);
  if (ci > 0) { g.globalAlpha = ci; g.fillStyle = 'rgba(5,7,15,.72)'; rr(g, 250, 330, 580, 260, 40); g.fill(); font(g, 700, 180, NUM); g.textAlign = 'center'; g.fillStyle = C.gold; g.shadowColor = C.gold; g.shadowBlur = 40;
    g.fillText(Math.round(cn * PACKETS.total).toLocaleString('en-US'), 540, 500); g.shadowBlur = 0; font(g, 600, 40, LAB); g.fillStyle = '#ffe2a0'; g.fillText('P A C K E T S', 540, 560); g.globalAlpha = 1; }
  // hero card
  if (sh > 0) { const i = 87, c = i % 12, r = Math.floor(i / 12), ang = h32(i * 9) * 6.283, d = 300 + 520 * h32(i * 11);
    const x1 = 540 + Math.cos(ang) * d * .95, y1 = 900 + Math.sin(ang) * d * 1.25, p = spring(clamp(sh) / .9), xs = lerp(540 + (c * 90 - 495) * .5, x1, p), ys = lerp(960 + 260 + (r * 90 - 630) * .5, y1, p);
    const x = lerp(xs, 540, zoom), y = lerp(ys, 900, zoom), s = lerp(.9, 6.4, zoom) * push; hero(g, x, y, s, lt, k, zoom); }
}
function hero(g, x, y, s, lt, k, zoom) {
  g.save(); g.translate(x, y); g.scale(s / 6.4, s / 6.4); // card is authored at full size 760 × 520
  const W = 760, H = 520; g.shadowColor = C.gold; g.shadowBlur = 50 + 30 * Math.sin(lt * 4) * smooth(seg(lt, k.hold, k.hold + .5));
  rr(g, -W / 2, -H / 2, W, H, 40); g.fillStyle = zoom < .5 ? '#ffb020' : `rgba(10,16,34,${.92 * smooth((zoom - .3) / .7)})`; g.fill(); g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = C.gold; g.stroke();
  if (zoom < .5) { font(g, 700, 34 * 6.4 / .9 * .14, NUM); } // small state: text drawn below as for the others
  const a = smooth((zoom - .35) / .5); g.globalAlpha = a;
  font(g, 600, 30, LAB); g.fillStyle = 'rgba(255,226,160,.8)'; g.textAlign = 'left'; g.fillText('P A C K E T', -W / 2 + 50, -H / 2 + 74);
  font(g, 600, 26, LAB); g.textAlign = 'right'; g.fillStyle = rgba(C.cyan, .9); g.fillText('🔒 ENCRYPTED', W / 2 - 50, -H / 2 + 74);
  const sg = smooth(seg(lt, k.seq, k.seq + .35)), pul = 1 + .04 * Math.sin(lt * 5) * smooth(seg(lt, k.hold, k.hold + .5));
  g.save(); g.translate(-W / 2 + 46, -H / 2 + 238); g.scale(pul * (1 + .08 * sg), pul * (1 + .08 * sg)); font(g, 700, 190, NUM); g.textAlign = 'left'; g.fillStyle = C.gold; g.shadowColor = C.gold; g.shadowBlur = 20 + 50 * sg; g.fillText('#0847', 0, 0); g.restore(); g.shadowBlur = 0;
  font(g, 600, 30, NUM); g.textAlign = 'left'; g.fillStyle = sg > 0 ? rgba('#ffe2a0', .55 + .45 * sg) : 'rgba(255,226,160,.5)'; g.fillText(`SEQUENCE NUMBER  0847 / ${PACKETS.total.toLocaleString('en-US')}`, -W / 2 + 52, -H / 2 + 300);
  g.fillStyle = 'rgba(77,163,255,.25)'; g.fillRect(-W / 2 + 50, -H / 2 + 330, W - 100, 2);
  font(g, 600, 34, LAB); g.fillStyle = '#9fc0ff'; g.fillText('FROM', -W / 2 + 52, -H / 2 + 390); g.fillText('TO', -W / 2 + 52, -H / 2 + 446);
  g.fillStyle = '#f3f6ff'; g.fillText('Casablanca', -W / 2 + 200, -H / 2 + 390); g.fillText('Paris', -W / 2 + 200, -H / 2 + 446);
  font(g, 600, 26, NUM); g.fillStyle = 'rgba(92,242,255,.55)'; g.textAlign = 'right'; const step = Math.floor(lt * 10);
  for (let l = 0; l < 2; l++) g.fillText(Array.from({ length: 6 }, (_, j) => Array.from({ length: 2 }, (_, q) => HEX[Math.floor(h32(l * 99 + j * 7 + q + step) * 16)]).join('')).join(' '), W / 2 - 50, -H / 2 + 390 + l * 56);
  g.globalAlpha = 1; g.restore();
}

// ---------------- S6: top-down network map; routers read the address; a link breaks, reroute ----------------
const NODES = (() => { const n = []; for (let i = 0; i < 64; i++) n.push([60 + h32(i * 3 + 1) * 960, 300 + h32(i * 5 + 2) * 1300]); return n; })();
const PATH = [[170, 1500], [360, 1290], [560, 1110], [720, 900], [430, 880], [620, 650], [820, 430]]; // 0 Casa … 6 Nador; 3 = broken next hop
export function sNetwork(g, lt, t, k) {
  const ends = smooth(seg(lt, k.nador, k.end)), push = lerp(1, 1.06, seg(lt, 0, k.nador)) * lerp(1, 3.2, ends * ends);
  const cx = lerp(540, PATH[6][0], ends), cy = lerp(960, PATH[6][1], ends);
  g.save(); g.translate(540, 960); g.scale(push, push); g.translate(-cx, -cy);
  // faint street grid
  g.strokeStyle = 'rgba(77,163,255,.06)'; g.lineWidth = 1; for (let x = -200; x < 1300; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 80, 1920); g.stroke(); } for (let y = 0; y < 1920; y += 60) { g.beginPath(); g.moveTo(-200, y); g.lineTo(1300, y - 40); g.stroke(); }
  // mesh of routers
  const all = NODES.concat(PATH), E = []; all.forEach((a, i) => all.map((b, j) => [j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2]).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 3).forEach(([j]) => { if (i < j) E.push([i, j]); }));
  g.lineWidth = 2; E.forEach(([i, j]) => { g.strokeStyle = 'rgba(77,163,255,.18)'; g.beginPath(); g.moveTo(...all[i]); g.lineTo(...all[j]); g.stroke(); });
  // background traffic
  g.fillStyle = rgba(C.gold, .55); E.forEach(([i, j], e) => { const f = (lt * (.3 + h32(e) * .4) + h32(e * 3)) % 1; g.beginPath(); g.arc(lerp(all[i][0], all[j][0], f), lerp(all[i][1], all[j][1], f), 3, 0, 7); g.fill(); });
  // the route: hops at given times; the planned link 2→3 breaks, packet reroutes 2→4→5→6
  const hops = k.hops, route = [0, 1, 2, 4, 5, 6];
  const brk = lt - k.brk; // link 2→3 (planned) shown blue, then red & cut
  if (lt > k.hops[1]) { const a = PATH[2], b = PATH[3]; const red = brk > 0; g.strokeStyle = red ? rgba(C.red, .5 + .5 * Math.abs(Math.sin(lt * 14))) : rgba(C.blue, .9); g.lineWidth = 6; g.setLineDash(red ? [18, 16] : []);
    g.beginPath(); g.moveTo(...a); g.lineTo(...(red ? [lerp(a[0], b[0], .42), lerp(a[1], b[1], .42)] : b)); g.stroke(); if (red) { g.beginPath(); g.moveTo(lerp(a[0], b[0], .58), lerp(a[1], b[1], .58)); g.lineTo(...b); g.stroke(); } g.setLineDash([]);
    if (red) { font(g, 800, 70, NUM); g.fillStyle = C.red; g.textAlign = 'center'; g.fillText('✕', lerp(a[0], b[0], .5), lerp(a[1], b[1], .5) + 24); } }
  g.lineWidth = 7; g.strokeStyle = C.gold; g.shadowColor = C.gold; g.shadowBlur = 24; g.beginPath(); let pp = PATH[0]; g.moveTo(...pp);
  for (let h = 0; h < route.length - 1; h++) { const f = smooth(seg(lt, hops[h], hops[h + 1])); if (f <= 0) break; const a = PATH[route[h]], b = PATH[route[h + 1]]; pp = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; g.lineTo(...pp); }
  g.stroke(); g.shadowBlur = 0;
  // route nodes
  PATH.forEach((p, i) => { if (i === 3) return; const on = route.indexOf(i) >= 0 && lt > hops[route.indexOf(i)] - .05, fl = on ? Math.exp(-(lt - hops[route.indexOf(i)]) * 3) : 0;
    g.fillStyle = on ? C.gold : C.blue; g.shadowColor = g.fillStyle; g.shadowBlur = 20 + 40 * fl; g.beginPath(); g.arc(...p, 16 + 10 * fl, 0, 7); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = rgba(on ? C.gold : C.blue, .5); g.lineWidth = 3; g.beginPath(); g.arc(...p, 30 + 50 * (1 - fl), 0, 7); g.globalAlpha = fl; g.stroke(); g.globalAlpha = 1; });
  g.fillStyle = 'rgba(77,163,255,.35)'; NODES.forEach(p => { g.beginPath(); g.arc(...p, 7, 0, 7); g.fill(); });
  // packet head
  g.fillStyle = '#fff'; g.shadowColor = C.gold; g.shadowBlur = 40; g.beginPath(); g.arc(...pp, 14, 0, 7); g.fill(); g.shadowBlur = 0;
  // the router card: a rack reads the IP address
  const rc = smooth(seg(lt, k.router - .1, k.router + .3)) * (1 - smooth(seg(lt, k.brk - .2, k.brk + .2)));
  if (rc > 0) { const [x, y] = PATH[1]; g.save(); g.translate(x + 60, y - 300); g.scale(lerp(.85, 1, spring(seg(lt, k.router - .1, k.router + .5))), lerp(.85, 1, spring(seg(lt, k.router - .1, k.router + .5)))); g.globalAlpha = rc;
    rr(g, 0, 0, 470, 250, 24); g.fillStyle = 'rgba(8,14,32,.94)'; g.fill(); g.strokeStyle = C.blue; g.lineWidth = 3; g.stroke();
    for (let u = 0; u < 3; u++) { rr(g, 24, 24 + u * 44, 170, 34, 6); g.fillStyle = '#16244a'; g.fill(); for (let l = 0; l < 6; l++) { g.fillStyle = h32(u * 9 + l + Math.floor(lt * 8)) > .4 ? '#3bd17a' : '#1e3a2a'; g.fillRect(36 + l * 18, 37 + u * 44, 9, 9); } }
    font(g, 700, 30, LAB); g.fillStyle = '#cfe0ff'; g.textAlign = 'left'; g.fillText('ROUTER', 214, 56); const ip = smooth(seg(lt, k.ip - .05, k.ip + .25));
    font(g, 600, 24, LAB); g.fillStyle = '#9fc0ff'; g.fillText('READ: IP ADDRESS', 214, 96); g.fillStyle = rgba(C.gold, ip); font(g, 700, 30, NUM); g.fillText('DST → PARIS', 214, 136);
    g.fillStyle = 'rgba(77,163,255,.25)'; g.fillRect(24, 170, 422, 2); font(g, 600, 24, LAB); g.fillStyle = rgba('#cfe0ff', ip); g.fillText('NEXT HOP  ➜', 24, 214); g.restore(); g.globalAlpha = 1;
    g.strokeStyle = rgba(C.blue, .6 * rc); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60, y - 50); g.stroke(); }
  // Nador node label
  const nl = smooth(seg(lt, k.nador - .6, k.nador)); if (nl > 0) { const [x, y] = PATH[6]; font(g, 700, 34 / Math.max(1, push * .7), LAB); g.fillStyle = rgba('#ffe2a0', nl); g.textAlign = 'center'; g.fillText('NADOR', x, y - 40); }
  g.restore();
}

// ---------------- S7: the Western Mediterranean; Nador pin; MEDUSA drawn to Marseille ----------------
const COAST = [
  [[-11, 28], [-9.6, 30.4], [-9.8, 31.5], [-9.3, 32.5], [-8.5, 33.3], [-7.6, 33.6], [-6.8, 34], [-6.3, 35], [-5.9, 35.8], [-5.3, 35.9], [-4.6, 35.2], [-3.9, 35.2], [-2.9, 35.3], [-2.2, 35.1], [-1.2, 35.6], [-.6, 35.8], [.5, 36.1], [1.5, 36.5], [3, 36.8], [4.5, 36.9], [5.5, 36.8], [7, 37], [8.6, 36.9], [9.8, 37.3], [10.3, 36.8], [11, 37.1], [10.6, 36.4], [10.9, 35.6], [11.1, 34], [10, 33.6], [11.5, 33], [15, 32.3], [16, 31], [16, 26], [-11, 26]],
  [[-1.8, 43.4], [-3.8, 43.5], [-5.8, 43.6], [-8, 43.7], [-9.3, 43], [-8.9, 42], [-8.7, 41], [-9.5, 38.8], [-8.8, 38], [-8.9, 37], [-7.4, 37.2], [-6.3, 36.6], [-5.6, 36], [-4.4, 36.7], [-2.5, 36.8], [-1.6, 37.5], [-.7, 37.6], [-.4, 38.3], [.2, 38.8], [-.3, 39.5], [.5, 40.5], [1.2, 41.1], [2.2, 41.4], [3.2, 42], [3.2, 42.4], [3, 42.9], [3.5, 43.3], [4.3, 43.5], [5, 43.4], [5.4, 43.3], [6, 43.1], [6.6, 43.2], [7.3, 43.7], [7.7, 43.8], [8.5, 44.4], [9.8, 44.1], [10.5, 43], [11.2, 42.4], [12.5, 41.7], [13.5, 41.2], [14.3, 40.8], [15.6, 40], [16, 38.5], [15.7, 38], [16.6, 38.9], [17.1, 39.4], [18.5, 40.1], [17, 40.6], [16, 41.4], [14.2, 42.5], [13.6, 43.5], [12.4, 44.5], [12.3, 45.4], [13.7, 45.6], [16, 53], [-6, 53], [-5, 48.5], [-4.5, 47.8], [-2.2, 47.2], [-1.2, 46], [-1.4, 44.5]],
  [[8.6, 41.4], [9.2, 41.4], [9.5, 42], [9.4, 43], [8.6, 42.4], [8.6, 41.9]], [[8.4, 39], [9, 39.1], [9.6, 39.6], [9.8, 40.6], [9.2, 41.2], [8.2, 40.9], [8.4, 40]],
  [[2.4, 39.5], [3.2, 39.3], [3.5, 39.7], [3.1, 39.9], [2.5, 39.7]], [[12.4, 37.8], [13.4, 38.2], [15.6, 38.3], [15.1, 37], [14.3, 36.7], [12.6, 37.6]],
];
export const CITY = { Casablanca: [-7.59, 33.57], Nador: [-2.93, 35.17], Marseille: [5.37, 43.3], Paris: [2.35, 48.86] };
const MEDUSA = [[-2.93, 35.17], [-2.4, 35.7], [-1.2, 36.6], [1.2, 38.4], [3.4, 40.8], [4.6, 42.4], [5.37, 43.3]];
const mapView = (lon0, lat0, s) => ([lon, lat]) => [540 + (lon - lon0) * s * .77, 900 - (lat - lat0) * s];
function cableLen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
function polyPart(g, P, f) { const L = cableLen(P) * f; let acc = 0; g.moveTo(...P[0]); for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  if (acc + d >= L) { const q = (L - acc) / d; g.lineTo(lerp(P[i - 1][0], P[i][0], q), lerp(P[i - 1][1], P[i][1], q)); return [lerp(P[i - 1][0], P[i][0], q), lerp(P[i - 1][1], P[i][1], q)]; } acc += d; g.lineTo(...P[i]); } return P.at(-1); }
export function sMap(g, lt, t, k) {
  // k.view: list of [time, lon, lat, scale] keyframes
  let v = k.view[0]; for (let i = 1; i < k.view.length; i++) { const a = k.view[i - 1], b = k.view[i]; if (lt >= a[0]) { const f = smooth(seg(lt, a[0], b[0])); v = [0, lerp(a[1], b[1], f), lerp(a[2], b[2], f), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), f))]; } }
  const P = mapView(v[1], v[2], v[3]);
  // graticule
  g.strokeStyle = 'rgba(77,163,255,.08)'; g.lineWidth = 1; for (let lo = -20; lo <= 30; lo += 2) { g.beginPath(); g.moveTo(...P([lo, 20])); g.lineTo(...P([lo, 60])); g.stroke(); } for (let la = 20; la <= 60; la += 2) { g.beginPath(); g.moveTo(...P([-20, la])); g.lineTo(...P([30, la])); g.stroke(); }
  // land
  COAST.forEach(poly => { g.beginPath(); poly.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, ...P(p))); g.closePath(); g.fillStyle = '#0c1836'; g.fill(); g.strokeStyle = rgba(C.blue, .75); g.lineWidth = 2.5; g.shadowColor = C.blue; g.shadowBlur = 14; g.stroke(); g.shadowBlur = 0; });
  // sea dots
  g.fillStyle = 'rgba(77,163,255,.10)'; for (let lo = -12; lo < 18; lo += .5) for (let la = 30; la < 46; la += .5) { const [x, y] = P([lo, la]); if (x > -10 && x < 1090 && y > -10 && y < 1930) g.fillRect(x, y, 2, 2); }
  // cities
  const pin = (name, at, col, sz = 1) => { const a = lt - at; if (a < -.1) return; const s = spring(clamp(a / .6)), [x, y] = P(CITY[name]);
    g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 30; g.beginPath(); g.arc(x, y, 13 * s * sz, 0, 7); g.fill(); g.shadowBlur = 0;
    if (a > 0 && a < 1.6) { g.strokeStyle = rgba(col, 1 - a / 1.6); g.lineWidth = 4; g.beginPath(); g.arc(x, y, 20 + a * 160, 0, 7); g.stroke(); }
    font(g, 700, 34 * sz, LAB); g.fillStyle = rgba('#f3f6ff', smooth(clamp(a / .4))); g.textAlign = x > 700 ? 'right' : 'left'; g.fillText(name.toUpperCase(), x + (x > 700 ? -28 : 28), y + 12); };
  if (k.casa !== undefined) pin('Casablanca', k.casa, C.blue, .8);
  pin('Nador', k.pin, C.gold, 1.2);
  // MEDUSA
  if (k.medusa !== undefined && lt > k.medusa - .1) { const f = smooth(seg(lt, k.medusa, k.km[1] + .4)); const pts = MEDUSA.map(P);
    g.lineCap = 'round'; g.strokeStyle = C.gold; g.lineWidth = 8; g.shadowColor = C.gold; g.shadowBlur = 30; g.beginPath(); const head = polyPart(g, pts, f); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = '#fff'; g.shadowColor = C.gold; g.shadowBlur = 40; g.beginPath(); g.arc(...head, 12, 0, 7); g.fill(); g.shadowBlur = 0;
    if (k.mrs !== undefined) pin('Marseille', k.mrs, C.gold, 1.1);
    // card
    const ca = smooth(seg(lt, k.medusa - .1, k.medusa + .35)), sc = lerp(.85, 1, spring(seg(lt, k.medusa - .1, k.medusa + .6)));
    g.save(); g.translate(540, 1080); g.scale(sc, sc); g.globalAlpha = ca; rr(g, -420, -110, 840, 220, 30); g.fillStyle = 'rgba(8,14,32,.9)'; g.fill(); g.strokeStyle = C.gold; g.lineWidth = 3; g.stroke();
    font(g, 700, 92, NUM); g.textAlign = 'left'; g.fillStyle = C.gold; g.shadowColor = C.gold; g.shadowBlur = 20; g.fillText('MEDUSA', -380, 0); g.shadowBlur = 0;
    const km = Math.round(smooth(seg(lt, k.km[0], k.km[1])) * 1416); font(g, 700, 92, NUM); g.textAlign = 'right'; g.fillStyle = '#f3f6ff'; g.fillText(km.toLocaleString('en-US'), 300, 0); font(g, 600, 40, NUM); g.fillStyle = '#9fc0ff'; g.fillText('KM', 380, 0);
    font(g, 600, 32, LAB); g.textAlign = 'center'; g.fillStyle = '#cfe0ff'; g.fillText('NADOR  →  MARSEILLE', 0, 70); g.restore(); g.globalAlpha = 1; }
}

// ---------------- S10: Paris; packets land on a board; 1,497 / 1,500 ----------------
const BC = 50, BR = 30, BW = 17, BX = 540 - BC * BW / 2, BY = 480;
export const ORDER = (() => { const a = Array.from({ length: BC * BR }, (_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(h32(i * 31 + 5) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
export const LOST = [312, 847, 1204];
function skyline(g, lt, a) {
  g.globalAlpha = a; const sky = g.createLinearGradient(0, 300, 0, 1500); sky.addColorStop(0, '#060a1c'); sky.addColorStop(1, '#1c2350'); g.fillStyle = sky; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = '#070b1a'; for (let i = 0; i < 40; i++) { const x = i * 30 - 20, h = 140 + h32(i * 7) * 160; g.fillRect(x, 1500 - h, 32, h + 420); }
  g.fillStyle = 'rgba(255,207,122,.7)'; for (let i = 0; i < 360; i++) { const x = h32(i) * 1080, y = 1500 - h32(i * 3) * 280; if (h32(i * 5) < .6) g.fillRect(x, y, 4, 5); }
  // a generic lattice tower silhouette with lights
  g.save(); g.translate(720, 1500); g.strokeStyle = '#c99a4a'; g.lineWidth = 3; g.shadowColor = '#ffb020'; g.shadowBlur = 16;
  const Ht = 720; const w = y => 130 * Math.pow(1 - y / Ht, 2.2) + 4; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * w(0), 0); for (let y = 0; y <= Ht; y += 10) g.lineTo(s * w(y), -y); } g.stroke();
  for (let y = 20; y < Ht - 40; y += 34) { g.beginPath(); g.moveTo(-w(y), -y); g.lineTo(w(y + 34), -y - 34); g.moveTo(w(y), -y); g.lineTo(-w(y + 34), -y - 34); g.globalAlpha = a * .5; g.stroke(); g.globalAlpha = a; }
  g.beginPath(); g.arc(0, 0, 70, Math.PI, 0); g.stroke(); g.fillStyle = '#ffd48a'; for (const y of [0, 240, 470]) g.fillRect(-w(y) - 10, -y - 6, 2 * w(y) + 20, 8); g.restore(); g.shadowBlur = 0; g.globalAlpha = 1;
}
export function sParis(g, lt, t, k) {
  const sk = 1 - smooth(seg(lt, k.board - .3, k.board + .4)); if (sk > 0) { g.save(); zoomAt(g, lerp(1.08, 1, smooth(seg(lt, 0, k.board))), 540, 1300); skyline(g, lt, sk);
    // the light arrives from the south and drops into a window
    const f = smooth(seg(lt, 0, k.board - .2)); g.strokeStyle = C.gold; g.lineWidth = 6; g.shadowColor = C.gold; g.shadowBlur = 30; g.globalAlpha = sk;
    g.beginPath(); g.moveTo(-40, 1560); g.quadraticCurveTo(300, 1200, lerp(-40, 400, f), lerp(1560, 1320, f)); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(lerp(-40, 400, f), lerp(1560, 1320, f), 12, 0, 7); g.fill(); g.shadowBlur = 0; g.globalAlpha = 1; g.restore(); }
  const ba = smooth(seg(lt, k.board - .2, k.board + .3)); if (ba <= 0) return;
  const push = lerp(1, 1.06, seg(lt, k.board, k.end)); g.save(); zoomAt(g, push); g.globalAlpha = ba;
  rr(g, BX - 30, BY - 120, BC * BW + 60, BR * BW + 170, 30); g.fillStyle = 'rgba(8,14,32,.88)'; g.fill(); g.strokeStyle = rgba(C.blue, .5); g.lineWidth = 2; g.stroke();
  font(g, 600, 26, LAB); g.fillStyle = '#9fc0ff'; g.textAlign = 'left'; g.fillText('RECEIVING · #0001 → #1500', BX, BY - 70);
  const n = Math.round(smooth(seg(lt, k.board + .1, k.lost - .25)) * (ORDER.length - 3)), lostOn = lt > k.lost - .25;
  let shown = 0; const isLost = new Set(LOST);
  for (let o = 0; o < ORDER.length && shown < n; o++) { const i = ORDER[o]; if (isLost.has(i)) continue; shown++; const c = i % BC, r = Math.floor(i / BC);
    g.fillStyle = (o > n - 60) ? '#ffe2a0' : C.gold; g.fillRect(BX + c * BW + 1, BY + r * BW + 1, BW - 3, BW - 3); }
  for (let i = 0; i < ORDER.length; i++) if (!isLost.has(i)) { /* empty slots stay dark */ }
  if (lostOn) { const bl = .5 + .5 * Math.sin(lt * 14); LOST.forEach(i => { const c = i % BC, r = Math.floor(i / BC); g.fillStyle = rgba(C.red, .25 + .5 * bl); g.fillRect(BX + c * BW + 1, BY + r * BW + 1, BW - 3, BW - 3);
      g.strokeStyle = C.red; g.lineWidth = 3; g.shadowColor = C.red; g.shadowBlur = 20; g.strokeRect(BX + c * BW - 2, BY + r * BW - 2, BW + 3, BW + 3); g.shadowBlur = 0; }); }
  font(g, 700, 120, NUM); g.textAlign = 'center'; g.fillStyle = lostOn ? C.red : '#f3f6ff'; g.shadowColor = g.fillStyle; g.shadowBlur = lostOn ? 30 : 0;
  g.fillText(`${(lostOn ? 1497 : n).toLocaleString('en-US')} / 1,500`, 540, BY + BR * BW + 140); g.shadowBlur = 0;
  // the sequence numbers of the missing three
  const sq = smooth(seg(lt, k.seq - .1, k.seq + .4)); if (sq > 0) LOST.forEach((i, j) => { const c = i % BC, r = Math.floor(i / BC), x = BX + c * BW + BW / 2, y = BY + r * BW + BW / 2, lx = 170 + j * 230, ly = BY - 150;
    g.globalAlpha = ba * sq; g.strokeStyle = C.red; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly + 10); g.stroke(); rr(g, lx - 110, ly - 48, 220, 70, 16); g.fillStyle = 'rgba(40,6,14,.95)'; g.fill(); g.strokeStyle = C.red; g.stroke();
    font(g, 700, 52, NUM); g.fillStyle = '#ffb0b8'; g.fillText('#' + pad4(i), lx, ly + 6); });
  g.restore(); g.globalAlpha = 1;
}

// ---------------- S11: re-request, reorder, decrypt, the tajine appears ----------------
const TC = 9, TR = 12, TS = 60, TX = (PW - TC * TS) / 2, TY = 250, LOSTT = [17, 52, 88];
const PERM = (() => { const a = Array.from({ length: TC * TR }, (_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(h32(i * 17 + 3) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
export function sReassemble(g, lt, t, k, A) {
  const pin = smooth(seg(lt, 0, .5)), push = lerp(1, 1.07, seg(lt, 0, k.end));
  const cx = 540, cy = lerp(1100, 960, pin), s = lerp(.7, 1.12, pin) * push;
  phone(g, cx, cy, s, gg => {
    gg.fillStyle = '#081024'; gg.fillRect(0, 0, PW, PH);
    font(gg, 600, 24, LAB); gg.fillStyle = '#9fc0ff'; gg.textAlign = 'center';
    const missing = lt < k.fly + .5; gg.fillStyle = missing ? C.red : '#3bd17a'; font(gg, 700, 30, NUM);
    gg.fillText(missing ? 'MISSING  #0312 · #0847 · #1204' : (lt < k.dec ? '1,500 / 1,500  ✓' : 'DECRYPTED  ✓'), PW / 2, 150);
    const sortF = i => clamp((lt - k.sort - (i % 13) * .03) / .7);
    for (let i = 0; i < TC * TR; i++) {
      const home = i, from = PERM[i], f = spring(sortF(i)), fx = from % TC, fy = Math.floor(from / TC), hx = home % TC, hy = Math.floor(home / TC);
      const x = TX + lerp(fx, hx, f) * TS, y = TY + lerp(fy, hy, f) * TS;
      const lostI = LOSTT.indexOf(i); let ok = true, fx2 = x, fy2 = y;
      if (lostI >= 0) { const a = lt - (k.fly + lostI * .12); if (a < 0) ok = false; else { const q = smooth(clamp(a / .45)); fx2 = lerp(PW / 2 + (lostI - 1) * 160, x, q); fy2 = lerp(-120, y, q); } }
      const flip = clamp((lt - k.flip[0] - ((hx + hy) / (TC + TR)) * (k.flip[1] - k.flip[0])) / .3), sx = Math.abs(Math.cos(flip * Math.PI));
      gg.save(); gg.translate(fx2 + TS / 2, fy2 + TS / 2); gg.scale(sx, 1);
      if (!ok) { const bl = .4 + .6 * Math.abs(Math.sin(lt * 12)); gg.strokeStyle = rgba(C.red, bl); gg.lineWidth = 3; gg.strokeRect(-TS / 2 + 3, -TS / 2 + 3, TS - 6, TS - 6); }
      else if (flip < .5) { gg.fillStyle = lostI >= 0 && lt < k.fly + 1 ? (lt < k.fly + .5 ? C.red : '#ffcc55') : '#1a2a50'; gg.fillRect(-TS / 2 + 2, -TS / 2 + 2, TS - 4, TS - 4);
        font(gg, 700, 22, NUM); gg.fillStyle = lostI >= 0 && lt < k.fly + 1 ? '#fff' : rgba(C.gold, .8); gg.textAlign = 'center'; gg.fillText(lt < k.sort ? pad4(Math.floor(h32(from + 5) * 1500)) : HEX[Math.floor(h32(i + Math.floor(lt * 10)) * 16)] + HEX[Math.floor(h32(i * 3 + Math.floor(lt * 10)) * 16)], 0, 8); }
      else { const iw = A.img.width, ih = A.img.height, cw = iw / TC, ch = ih * .9 / TR; gg.drawImage(A.img, hx * cw, ih * .05 + hy * ch, cw, ch, -TS / 2, -TS / 2, TS, TS); }
      gg.restore();
    }
    // request arrow
    const rq = smooth(seg(lt, k.req - .1, k.req + .3)) * (1 - smooth(seg(lt, k.fly + .4, k.fly + .8)));
    if (rq > 0) { gg.globalAlpha = rq; rr(gg, PW / 2 - 200, 1030, 400, 80, 40); gg.fillStyle = C.blue; gg.fill(); font(gg, 700, 34, NUM); gg.fillStyle = '#fff'; gg.textAlign = 'center'; gg.fillText('↑  RESEND × 3', PW / 2, 1082); gg.globalAlpha = 1; }
  });
  // padlock opens
  const d = lt - k.dec; if (d > -.2 && d < 1.3) { g.globalAlpha = smooth(seg(d, -.2, 0)) * (1 - smooth(seg(d, .8, 1.3))); padlock(g, 540, 900, 1.1, smooth(seg(d, 0, .35))); g.globalAlpha = 1;
    if (d > 0) { g.strokeStyle = rgba(C.cyan, Math.max(0, .9 * (1 - d / 1.1))); g.lineWidth = 20 * (1 - d / 1.1) + 2; g.beginPath(); g.arc(540, 900, d * 1400, 0, 7); g.stroke(); } }
}

// ---------------- S13: 1858 — the first transatlantic cable ----------------
const NFL = [[-59.4, 47.6], [-56, 51.6], [-55.4, 49.4], [-53.6, 49.3], [-52.6, 47.6], [-53.2, 46.7], [-55.9, 47], [-58.6, 47.8]];
const IRL = [[-10.4, 51.6], [-9.9, 53.4], [-10.1, 54.2], [-8.2, 55.2], [-6.1, 55.2], [-5.4, 54.5], [-6.1, 53.3], [-6.4, 52.2], [-8.4, 51.6]];
function ship(g, x, y, s, lt) { g.save(); g.translate(x, y + Math.sin(lt * 2) * 4); g.rotate(Math.sin(lt * 1.7) * .03); g.scale(s, s); g.fillStyle = '#3a2410';
  g.beginPath(); g.moveTo(-160, 0); g.lineTo(170, 0); g.lineTo(140, 34); g.lineTo(-140, 34); g.closePath(); g.fill(); g.fillRect(-100, -24, 170, 24);
  for (const mx of [-110, -20, 80]) { g.fillRect(mx - 3, -170, 6, 170); g.beginPath(); g.moveTo(mx, -160); g.lineTo(mx + 50, -40); g.lineTo(mx, -40); g.closePath(); g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; }
  g.fillRect(10, -80, 26, 56); g.fillStyle = 'rgba(60,40,20,.25)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(23 - i * 26, -96 - i * 18 + Math.sin(lt * 3 + i) * 6, 14 + i * 5, 0, 7); g.fill(); } g.restore(); }
export function s1858(g, lt, t, k, A) {
  const split = smooth(seg(lt, k.split, k.split + .5)), push = lerp(1, 1.06, seg(lt, 0, k.end));
  g.save(); zoomAt(g, push); g.drawImage(A.paper, 0, 0);
  const P = ([lon, lat]) => [540 + (lon + 31.5) * 19, 930 - (lat - 50) * 28];
  const land = poly => { g.beginPath(); poly.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, ...P(p))); g.closePath(); g.fillStyle = 'rgba(90,62,30,.55)'; g.fill(); g.strokeStyle = '#4a3014'; g.lineWidth = 3; g.stroke(); };
  land(NFL); land(IRL);
  font(g, 600, 28, LAB); g.fillStyle = '#4a3014'; g.textAlign = 'left'; g.fillText('NEWFOUNDLAND', P([-59, 46])[0] - 30, P([-59, 46])[1] + 50); g.textAlign = 'right'; g.fillText('IRELAND', P([-6, 51])[0] + 40, P([-6, 51])[1] + 60);
  const a = P([-53.5, 47.8]), b = P([-10.2, 51.9]), c = [540, 700];
  const f = smooth(seg(lt, .2, k.words[0] + 1)), pt = q => [lerp(lerp(a[0], c[0], q), lerp(c[0], b[0], q), q), lerp(lerp(a[1], c[1], q), lerp(c[1], b[1], q), q)];
  g.strokeStyle = '#3a2410'; g.lineWidth = 4; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(...a); for (let q = 0; q <= f; q += .01) g.lineTo(...pt(q)); g.stroke(); g.setLineDash([]);
  const sp = pt(f); ship(g, sp[0], sp[1] - 8, .55, lt);
  const ya = smooth(seg(lt, 0, .5)); font(g, 700, 260, NUM); g.textAlign = 'center'; g.fillStyle = rgba('#3a2410', ya); g.fillText('1858', 540, 600 + 30 * (1 - ya));
  // 98 words on a telegraph slip, then the clock: 16 hours
  const wa = smooth(seg(lt, k.words[0] - .2, k.words[0] + .3)); if (wa > 0) { g.globalAlpha = wa; rr(g, 120, 1010, 840, 120, 10); g.fillStyle = '#f2e6c6'; g.fill(); g.strokeStyle = '#6a4a20'; g.lineWidth = 3; g.stroke();
    font(g, 600, 28, NUM); g.fillStyle = '#6a4a20'; g.textAlign = 'left'; for (let i = 0; i < 26; i++) g.fillText(h32(i + 3) > .5 ? '—' : '•', 150 + i * 31, 1044);
    font(g, 700, 80, NUM); g.textAlign = 'center'; g.fillStyle = '#3a2410'; g.fillText(`${Math.round(smooth(seg(lt, k.words[0], k.words[1])) * 98)} WORDS`, 540, 1108); g.globalAlpha = 1; }
  const ha = smooth(seg(lt, k.hours[0] - .2, k.hours[0] + .3)); if (ha > 0) { g.globalAlpha = ha; const cx = 760, cy = 1400, R = 95; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = '#f2e6c6'; g.fill(); g.strokeStyle = '#3a2410'; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; g.beginPath(); g.moveTo(cx + Math.cos(an) * R * .82, cy + Math.sin(an) * R * .82); g.lineTo(cx + Math.cos(an) * R * .95, cy + Math.sin(an) * R * .95); g.stroke(); }
    const hr = smooth(seg(lt, k.hours[0], k.hours[1])) * 16; g.lineWidth = 8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(hr * 6.283) * R * .78, cy - Math.cos(hr * 6.283) * R * .78); g.stroke();
    g.lineWidth = 10; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(hr / 12 * 6.283) * R * .5, cy - Math.cos(hr / 12 * 6.283) * R * .5); g.stroke();
    font(g, 700, 70, NUM); g.fillStyle = '#3a2410'; g.textAlign = 'right'; g.fillText(`${Math.round(hr)} HOURS`, cx - R - 30, cy + 25); g.globalAlpha = 1; }
  g.restore();
  // split screen: then vs now
  if (split > 0) { const yb = lerp(1920, 960, split); g.fillStyle = '#060a18'; g.fillRect(0, yb, 1080, 1920 - yb); g.fillStyle = C.gold; g.fillRect(0, yb - 3, 1080, 6);
    g.save(); g.beginPath(); g.rect(0, yb, 1080, 1920 - yb); g.clip(); g.drawImage(A.img, 110, yb + 30, 160, 200); font(g, 700, 60, NUM); g.textAlign = 'left'; g.fillStyle = '#f3f6ff'; g.fillText('1 TAJINE PHOTO', 310, yb + 90);
    font(g, 700, 130, NUM); g.fillStyle = C.gold; g.shadowColor = C.gold; g.shadowBlur = 30; g.fillText('< 1 S', 310, yb + 215); g.shadowBlur = 0; g.restore();
    g.fillStyle = `rgba(230,211,168,${split})`; rr(g, 140, 700, 800, 160, 24); g.fill(); font(g, 700, 84, NUM); g.textAlign = 'center'; g.fillStyle = `rgba(58,36,16,${split})`; g.fillText('98 WORDS = 16 HOURS', 540, 810); }
}

// ---------------- S14 intro: not one app, not one company ----------------
export function sNotOne(g, lt, t, k) {
  const ic = (x, at, draw) => { const a = lt - at; if (a < -.15) return; const s = spring(clamp((a + .15) / .5)), out = 1 - smooth(seg(lt, k.end - .35, k.end));
    g.save(); g.translate(x, 860); g.scale(s * 1.4, s * 1.4); g.globalAlpha = out; draw(); const st = smooth(seg(a, .25, .5)); g.strokeStyle = C.red; g.lineWidth = 18; g.lineCap = 'round'; g.shadowColor = C.red; g.shadowBlur = 24;
    g.beginPath(); g.moveTo(-120, -120); g.lineTo(lerp(-120, 120, st), lerp(-120, 120, st)); g.stroke(); g.shadowBlur = 0; g.restore(); g.globalAlpha = 1; };
  ic(300, k.nowa, () => { g.fillStyle = '#16244a'; g.strokeStyle = C.blue; g.lineWidth = 8; g.beginPath(); g.roundRect(-110, -95, 220, 160, 50); g.moveTo(-60, 60); g.lineTo(-80, 110); g.lineTo(-20, 64); g.fill(); g.stroke();
    g.fillStyle = C.blue; for (const dx of [-45, 0, 45]) { g.beginPath(); g.arc(dx, -15, 12, 0, 7); g.fill(); } });
  ic(780, k.noco, () => { g.fillStyle = '#16244a'; g.strokeStyle = C.blue; g.lineWidth = 8; g.beginPath(); g.rect(-80, -110, 160, 220); g.fill(); g.stroke(); g.fillStyle = C.blue;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g.fillRect(-58 + c * 44, -90 + r * 46, 26, 26); });
}

// ---------------- S15: the phone again — share it ----------------
export function sCTA(g, lt, t, k, A) {
  const pin = spring(clamp(lt / .7)), s = lerp(.8, 1.08, pin) * lerp(1, 1.05, seg(lt, 0, k.end)), out = smooth(seg(lt, k.end - .5, k.end));
  g.globalAlpha = 1 - out; phone(g, 540, lerp(1150, 1000, pin), s, gg => { chat(gg, { t: 99, tap: 0, img: A.img, glow: .25 + .25 * Math.sin(lt * 4), delivered: true }); }); g.globalAlpha = 1;
  // light streak: the photo leaves again → loops into the opening shot
  const st = seg(lt, k.end - .5, k.end); if (st > 0) { g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, 1920 * (1 - st) + 200, 0, 1920 * (1 - st) - 600); gr.addColorStop(0, rgba(C.gold, 0)); gr.addColorStop(.5, rgba(C.gold, .9 * st)); gr.addColorStop(1, rgba(C.gold, 0)); g.fillStyle = gr; g.fillRect(500, 0, 80, 1920); g.globalCompositeOperation = 'source-over'; }
}
