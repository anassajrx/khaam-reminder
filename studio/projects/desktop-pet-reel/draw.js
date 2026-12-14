// Drawing kit for the laptop stickman reel: one parametric stickman rig (three outfits), the market alley, props, captions.
// Pure Canvas 2D: works in the browser (render) and in @napi-rs/canvas (quick local stills).
import { COLORS as C, FONTS, TEXT } from './config.js';

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const out = k => 1 - Math.pow(1 - k, 3);
export const back = k => { const c = 1.9; k = clamp(k); return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const spring = (k, f = 3, d = 5) => k <= 0 ? 0 : 1 - Math.exp(-d * k) * Math.cos(f * Math.PI * k);
const D2R = Math.PI / 180;
let rs = 7; export const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- helpers
export function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function line(g, pts, w, col = C.ink) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
function dot(g, x, y, r, col) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); }
function limb(p, a1, l1, a2, l2) { const e = [p[0] + Math.sin(a1 * D2R) * l1, p[1] + Math.cos(a1 * D2R) * l1]; const h = [e[0] + Math.sin(a2 * D2R) * l2, e[1] + Math.cos(a2 * D2R) * l2]; return [p, e, h]; }

// ---------------------------------------------------------------- the stickman rig
// pose: { x, y (feet), s (scale), face (1 right / -1 left), lean (deg), bob,
//   arms: [[shoulder°, elbow°], [shoulder°, elbow°]]  (0 = straight down, + = toward face direction... absolute: + right),
//   legs: [[hip°, knee°], [hip°, knee°]], eyes: 'n'|'wide'|'half'|'closed'|'happy', brows: [l, r] (deg tilt, + = angry), browUp,
//   mouth: 0..3 (closed, small, open, wide) or 'grin'|'smirk'|'o', look: [dx, dy], sweat, beanieUp, hold: fn(g, handR, handL) }
const OUTFIT = {
  hamza:  { shirt: C.hamzaShirt, sleeve: 'short', hat: true },
  anass:  { shirt: C.anassSuit, sleeve: 'long', suit: true, hair: true },
  seller: { shirt: C.sellerShirt, sleeve: 'long', vest: C.sellerVest, stache: true },
};
export function stick(g, who, P) {
  const s = P.s ?? 1, f = P.face ?? 1, O = OUTFIT[who];
  g.save(); g.translate(P.x, P.y); g.scale(s, s);
  // soft ground shadow
  g.save(); g.scale(1, .22); g.beginPath(); g.ellipse(0, 0, 110 * (P.shadowW ?? 1), 110, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(60,30,20,.22)'; g.fill(); g.restore();
  const bob = P.bob ?? 0, sq = P.squash ?? 0;                // squash > 0 = squashed, < 0 = stretched
  g.translate(0, -(P.lift ?? 0)); g.scale(1 + sq * .12, 1 - sq * .12);
  const hipY = -200 + bob, shY = -360 + bob, lean = (P.lean ?? 0) * f;
  const hip = [0, hipY], sh = [Math.sin(lean * D2R) * 160, shY + (1 - Math.cos(lean * D2R)) * 160];
  const neck = [sh[0] + Math.sin(lean * D2R) * 30, sh[1] - 30];
  const head = [neck[0] + Math.sin(lean * D2R) * 70 + (P.headX ?? 0), neck[1] - 78 + (P.headY ?? 0)];
  const lw = 13;
  // legs
  const legs = P.legs ?? [[-10, 0], [10, 0]];
  const L = legs.map(([a, b]) => limb(hip, a, 100, b, 100));
  for (const l of L) line(g, l, lw);
  for (const l of L) { g.beginPath(); g.ellipse(l[2][0] + 14 * f, l[2][1] + 2, 22, 10, 0, 0, Math.PI * 2); g.fillStyle = C.ink; g.fill(); }
  // arms (computed now, drawn after the torso)
  const AL = P.armLen ?? [92, 88]; const arms = (P.arms ?? [[-20, -10], [20, 10]]).map(([a, b], i) => limb([sh[0] + (i ? 8 : -8), sh[1] + 14], a, AL[0], b, AL[1]));
  // the back arm first (behind the body) = the one away from the viewer: we draw arm 0 behind
  const drawArm = (A, i) => {
    if (O.sleeve === 'long') line(g, [A[0], A[1], [lerp(A[1][0], A[2][0], .82), lerp(A[1][1], A[2][1], .82)]], 30, C.ink), line(g, [A[0], A[1], [lerp(A[1][0], A[2][0], .82), lerp(A[1][1], A[2][1], .82)]], 22, who === 'seller' ? C.sellerShirt : C.anassSuit);
    else { line(g, A, lw); line(g, [A[0], [lerp(A[0][0], A[1][0], .55), lerp(A[0][1], A[1][1], .55)]], 34, C.ink); line(g, [A[0], [lerp(A[0][0], A[1][0], .55), lerp(A[0][1], A[1][1], .55)]], 26, O.shirt); }
    if (O.sleeve === 'long') line(g, [[lerp(A[1][0], A[2][0], .8), lerp(A[1][1], A[2][1], .8)], A[2]], lw);
    dot(g, A[2][0], A[2][1], 15, C.ink);
  };
  drawArm(arms[0], 0);
  // torso
  const tw = 40, tb = 46, hb = hip[1] + (O.suit ? 26 : 12);
  g.beginPath(); g.moveTo(sh[0] - tw + 14, sh[1] - 2); g.lineTo(sh[0] + tw - 14, sh[1] - 2); g.quadraticCurveTo(sh[0] + tw + 2, sh[1] - 2, sh[0] + tw + 2, sh[1] + 22);
  g.lineTo(hip[0] + tb, hb - 10); g.quadraticCurveTo(hip[0] + tb, hb, hip[0] + tb - 10, hb); g.lineTo(hip[0] - tb + 10, hb); g.quadraticCurveTo(hip[0] - tb, hb, hip[0] - tb, hb - 10);
  g.lineTo(sh[0] - tw - 2, sh[1] + 22); g.quadraticCurveTo(sh[0] - tw - 2, sh[1] - 2, sh[0] - tw + 14, sh[1] - 2); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = O.shirt; g.fill();
  g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(sh[0] - 6 * (P.face ?? 1) - (P.face ?? 1) < 0 ? sh[0] : sh[0] - 60, sh[1] - 10, 60, 220); g.restore();
  if (O.vest) { // vest panels over the white shirt
    g.beginPath(); g.moveTo(sh[0] - tw, sh[1] + 4); g.lineTo(sh[0] - 12, sh[1] + 4); g.lineTo(hip[0] - 8, hip[1] + 6); g.lineTo(hip[0] - tb, hip[1] + 12); g.closePath(); g.fillStyle = O.vest; g.fill(); g.lineWidth = 5; g.stroke();
    g.beginPath(); g.moveTo(sh[0] + tw, sh[1] + 4); g.lineTo(sh[0] + 12, sh[1] + 4); g.lineTo(hip[0] + 8, hip[1] + 6); g.lineTo(hip[0] + tb, hip[1] + 12); g.closePath(); g.fill(); g.stroke();
    for (const k of [.35, .6, .85]) dot(g, lerp(sh[0] + 14, hip[0] + 10, k), lerp(sh[1], hip[1], k), 4, '#E8C27A');
  }
  if (O.suit) { // white shirt V, tie, lapels, buttons, pocket square
    const vb = lerp(sh[1], hip[1], .55);
    g.beginPath(); g.moveTo(sh[0] - 24, sh[1] - 1); g.lineTo(sh[0] + 24, sh[1] - 1); g.lineTo(sh[0], vb); g.closePath(); g.fillStyle = '#F7F7F2'; g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
    g.beginPath(); g.moveTo(sh[0] - 7, sh[1] + 8); g.lineTo(sh[0] + 7, sh[1] + 8); g.lineTo(sh[0] + 9, vb - 22); g.lineTo(sh[0], vb - 8); g.lineTo(sh[0] - 9, vb - 22); g.closePath(); g.fillStyle = C.anassTie; g.fill(); g.lineWidth = 3; g.stroke();
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(sh[0] + d * 24, sh[1] - 1); g.lineTo(sh[0] + d * 36, sh[1] + 34); g.lineTo(sh[0] + d * 20, sh[1] + 40); g.lineTo(sh[0] + d * 2, vb); g.fillStyle = C.anassLapel; g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); }
    for (const k of [.68, .84]) dot(g, sh[0] + 4, lerp(sh[1], hip[1], k), 4.5, '#C9CED9');
    g.beginPath(); g.moveTo(sh[0] + 18, lerp(sh[1], hip[1], .3)); g.lineTo(sh[0] + 34, lerp(sh[1], hip[1], .3)); g.lineTo(sh[0] + 30, lerp(sh[1], hip[1], .22)); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill();
  }
  if (who === 'hamza') { // small tee collar
    g.beginPath(); g.arc(sh[0], sh[1] + 2, 16, 0, Math.PI); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); }
  // neck
  line(g, [[sh[0], sh[1] + 4], neck], lw);
  drawArm(arms[1], 1);
  // head
  drawHead(g, who, head, f, P, O);
  // held props
  if (P.hold) P.hold(g, arms[1][2], arms[0][2], { head, sh, hip });
  g.restore();
  return { hand: arms[1][2], handB: arms[0][2], head, s };
}

function drawHead(g, who, [hx, hy], f, P, O) {
  const R = 74, ry = R * .93;
  g.save(); g.translate(hx, hy); g.rotate((P.tilt ?? 0) * D2R * f);
  // beanie (behind the outline top)
  const hatUp = P.beanieUp ?? 0;
  g.beginPath(); g.ellipse(0, 0, R, ry, 0, 0, Math.PI * 2); g.fillStyle = C.skin; g.fill();
  // pale violet underside
  g.save(); g.clip(); g.beginPath(); g.ellipse(-8 * f, ry * .95, R * 1.05, ry * .5, 0, 0, Math.PI * 2); g.fillStyle = C.under; g.globalAlpha = .6; g.fill(); g.restore();
  g.beginPath(); g.ellipse(0, 0, R, ry, 0, 0, Math.PI * 2); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
  // face (shifted toward facing side)
  const fx = 18 * f + (P.look?.[0] ?? 0), fy = 4 + (P.look?.[1] ?? 0);
  const eyes = P.eyes ?? 'n', blink = P.blink ?? 0;
  const ex = [fx - 24, fx + 22], ey = fy - 8;
  for (let i = 0; i < 2; i++) {
    const x = ex[i];
    if (eyes === 'wide') { dot(g, x, ey, 17, '#fff'); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); dot(g, x + 2 * f, ey + 2, 7.5, C.ink); }
    else if (eyes === 'happy' || blink > .5 || eyes === 'closed') { g.beginPath(); g.arc(x, ey + (eyes === 'happy' ? 4 : 0), 10, eyes === 'happy' ? Math.PI * 1.1 : .15 * Math.PI, eyes === 'happy' ? Math.PI * 1.9 : .85 * Math.PI); g.lineWidth = 5.5; g.strokeStyle = C.ink; g.lineCap = 'round'; g.stroke(); }
    else { g.beginPath(); g.ellipse(x, ey + 3, 7.5, 9.5, 0, 0, Math.PI * 2); g.fillStyle = C.ink; g.fill();
      if (eyes === 'half') { g.beginPath(); g.rect(x - 12, ey - 14, 24, 14.5); g.fillStyle = C.skin; g.fill(); line(g, [[x - 11, ey + .5], [x + 11, ey + .5]], 5); } }
  }
  // brows
  const br = P.brows ?? [0, 0], bu = P.browUp ?? [0, 0];
  for (let i = 0; i < 2; i++) { const x = ex[i], y = ey - (eyes === 'wide' ? 34 : 25) - bu[i]; const a = (i ? -1 : 1) * br[i] * D2R;
    line(g, [[x - 11 * Math.cos(a), y - 11 * Math.sin(a)], [x + 11 * Math.cos(a), y + 11 * Math.sin(a)]], 5.5); }
  // mouth
  const m = P.mouth ?? 0, mx = fx + 2 * f, my = fy + 34;
  g.lineCap = 'round';
  if (O.stache) { g.beginPath(); g.moveTo(mx - 24, my - 6); g.quadraticCurveTo(mx - 12, my - 16, mx, my - 9); g.quadraticCurveTo(mx + 12, my - 16, mx + 24, my - 6); g.quadraticCurveTo(mx + 12, my - 4, mx, my - 5); g.quadraticCurveTo(mx - 12, my - 4, mx - 24, my - 6); g.fillStyle = C.ink; g.fill(); }
  if (m === 0) line(g, [[mx - 10, my], [mx + 10, my]], 5);
  else if (m === 'smirk') { g.beginPath(); g.moveTo(mx - 12, my + 2); g.quadraticCurveTo(mx + 2, my + 6, mx + 14, my - 5); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); }
  else if (m === 'grin' || m === 3) { g.beginPath(); g.moveTo(mx - 22, my - 4); g.quadraticCurveTo(mx, my - 2, mx + 22, my - 4); g.quadraticCurveTo(mx + 18, my + 26, mx, my + 27); g.quadraticCurveTo(mx - 18, my + 26, mx - 22, my - 4); g.closePath(); g.fillStyle = '#5A2230'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = C.ink; g.stroke();
    g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(mx - 24, my - 6, 48, 8); dot(g, mx, my + 26, 11, '#E86A7A'); g.restore(); }
  else if (m === 'o') { g.beginPath(); g.ellipse(mx, my + 6, 10, 13, 0, 0, Math.PI * 2); g.fillStyle = '#5A2230'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = C.ink; g.stroke(); }
  else { const w = m === 1 ? 9 : 14, h = m === 1 ? 5 : 13; g.beginPath(); g.ellipse(mx, my + h * .5, w, h, 0, 0, Math.PI * 2); g.fillStyle = '#5A2230'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = C.ink; g.stroke();
    if (m === 2) { g.save(); g.clip(); dot(g, mx, my + h * 1.3, 8, '#E86A7A'); g.restore(); } }
  // sweat drop
  if (P.sweat) { const k = P.sweat; g.save(); g.globalAlpha = clamp(k * 3); g.translate(-f * 62, -30 + 30 * k);
    g.beginPath(); g.moveTo(0, -16); g.quadraticCurveTo(12, 4, 0, 10); g.quadraticCurveTo(-12, 4, 0, -16); g.fillStyle = '#8FD3FF'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = C.ink; g.stroke(); g.restore(); }
  // neat black hair: a side-swept quiff over the top of the head
  if (O.hair) { g.save(); g.scale(f, 1);
    g.beginPath(); g.moveTo(-R * 1.0, -6); g.bezierCurveTo(-R * 1.08, -ry * .9, -R * .45, -ry * 1.28, R * .2, -ry * 1.22);
    g.bezierCurveTo(R * .75, -ry * 1.2, R * 1.12, -ry * .78, R * 1.02, -ry * .22);
    g.bezierCurveTo(R * .8, -ry * .62, R * .35, -ry * .7, R * .05, -ry * .58);
    g.bezierCurveTo(-R * .25, -ry * .5, -R * .55, -ry * .6, -R * .72, -ry * .3);
    g.quadraticCurveTo(-R * .86, -ry * .1, -R * .84, 8); g.closePath();
    g.fillStyle = C.hair; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-R * .35, -ry * 1.02); g.quadraticCurveTo(R * .1, -ry * 1.12, R * .5, -ry * 1.0); g.stroke();
    g.restore(); }
  // beanie
  if (O.hat) { g.save(); g.translate(0, -hatUp * 120); g.rotate(-hatUp * .5 * f);
    g.beginPath(); g.moveTo(-R * .98, -18); g.quadraticCurveTo(-R * .95, -ry * 1.2, 0, -ry * 1.22); g.quadraticCurveTo(R * .95, -ry * 1.2, R * .98, -18); g.closePath(); g.fillStyle = C.hamzaHat; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    rr(g, -R * 1.02, -34, R * 2.04, 26, 12); g.fillStyle = '#C42C2C'; g.fill(); g.stroke();
    for (let i = -3; i <= 3; i++) line(g, [[i * 19, -31], [i * 19, -12]], 3, 'rgba(0,0,0,.18)');
    dot(g, 0, -ry * 1.24, 13, '#F2F2F2'); g.lineWidth = 4; g.stroke(); g.restore(); }
  g.restore();
}

// ---------------------------------------------------------------- props
export function laptop(g, x, y, s, open = 1, opt = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(opt.rot ?? 0);
  // base
  rr(g, -110, -8, 220, 18, 6); g.fillStyle = opt.base ?? '#9AA3B2'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  // lid
  g.save(); g.transform(1, 0, 0, open, 0, 0); rr(g, -100, -150, 200, 142, 8); g.fillStyle = opt.lid ?? '#B9C1CF'; g.fill(); g.lineWidth = 5 / Math.max(.2, open); g.stroke();
  if (opt.screen !== false) { rr(g, -88, -140, 176, 120, 4); g.fillStyle = opt.scr ?? '#2B3A55'; g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(-88, -140); g.lineTo(-30, -140); g.lineTo(-88, -60); g.closePath(); g.fill(); }
  g.restore();
  if (opt.sticker) { rr(g, 52, -4, 34, 12, 3); g.fillStyle = '#5AA9FF'; g.fill(); }
  g.restore();
}
export function priceCard(g, x, y, s, text, rot = 0, col = '#FFF4D6') {   // card width follows the text, so the price always sits inside it
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.font = `800 46px ${FONTS.label}`; const w = g.measureText(text).width + 56;
  g.save(); g.translate(4, 6); rr(g, -w / 2, -44, w, 88, 12); g.fillStyle = 'rgba(60,30,20,.25)'; g.fill(); g.restore();
  rr(g, -w / 2, -44, w, 88, 12); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  dot(g, 0, -30, 5, C.ink);
  g.fillStyle = '#C0302B'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 5);
  g.restore();
}
export function sparkle(g, x, y, r, a = 1) {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.beginPath();
  for (let i = 0; i < 8; i++) { const rr2 = i % 2 ? r * .28 : r; const an = i * Math.PI / 4; g.lineTo(Math.sin(an) * rr2, -Math.cos(an) * rr2); }
  g.closePath(); g.fillStyle = '#FFF2A8'; g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke(); g.restore();
}
export function star(g, x, y, r, lit) {
  g.save(); g.translate(x, y); g.beginPath();
  for (let i = 0; i < 10; i++) { const rr2 = i % 2 ? r * .45 : r, an = i * Math.PI / 5; g.lineTo(Math.sin(an) * rr2, -Math.cos(an) * rr2); }
  g.closePath(); g.fillStyle = lit ? '#FFD23F' : '#8C7F72'; if (lit) { g.shadowColor = 'rgba(255,210,63,.9)'; g.shadowBlur = 30 * lit; } g.fill(); g.shadowBlur = 0; g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.restore();
}
export function motionLines(g, x, y, n, len, dir = 1, a = 1) {
  g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const yy = y + (i - (n - 1) / 2) * 34; line(g, [[x, yy], [x - dir * len * (i % 2 ? .7 : 1), yy]], 7, C.ink); } g.restore();
}
export function qmark(g, x, y, s, a = 1, ch = '?') {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); g.font = `900 130px ${FONTS.label}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeStyle = C.ink; g.lineJoin = 'round'; g.strokeText(ch, 0, 0); g.fillStyle = '#FFD23F'; g.fillText(ch, 0, 0); g.restore();
}

// ---------------------------------------------------------------- backgrounds
let grainC = null;
export function grain(g, mk, a = .07) {
  if (!grainC) { grainC = mk(540, 960); const gg = grainC.getContext('2d'); const id = gg.createImageData(540, 960);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gg.putImageData(id, 0, 0); }
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay'; g.drawImage(grainC, 0, 0, 1080, 1920); g.restore();
}

// Market alley, drawn once into an offscreen 1400x2100 canvas (camera pans over it).
export function marketBG(mk) {
  const Wd = 1400, Hd = 2100, c = mk(Wd, Hd), g = c.getContext('2d'), vx = 700, vy = 860;
  // sky strip
  const sk = g.createLinearGradient(0, 0, 0, vy + 200); sk.addColorStop(0, C.sky0); sk.addColorStop(.6, C.sky1); sk.addColorStop(1, '#FFD9A0'); g.fillStyle = sk; g.fillRect(0, 0, Wd, Hd);
  dot(g, vx + 40, vy - 140, 120, 'rgba(255,240,190,.55)'); dot(g, vx + 40, vy - 140, 70, '#FFF1C2');
  // far buildings at the end of the alley
  for (let i = 0; i < 7; i++) { const w = 90 + rnd(i) * 70, x = vx - 300 + i * 95, h = 160 + rnd(i + 9) * 160; g.fillStyle = ['#E7B884', '#DDA774', '#E9C08E'][i % 3]; g.fillRect(x, vy - h, w, h + 60);
    for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(120,70,40,.35)'; g.fillRect(x + 16 + k * 26, vy - h + 30, 14, 22); } }
  // ground (alley floor) with perspective
  const gr = g.createLinearGradient(0, vy, 0, Hd); gr.addColorStop(0, '#E8BC8A'); gr.addColorStop(1, C.groundDark); g.fillStyle = gr;
  g.beginPath(); g.moveTo(vx - 260, vy + 40); g.lineTo(vx + 260, vy + 40); g.lineTo(Wd, Hd); g.lineTo(0, Hd); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,70,40,.18)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = vy + 40 + Math.pow(i / 8, 1.8) * (Hd - vy); g.beginPath(); g.moveTo(0, y); g.lineTo(Wd, y); g.stroke(); }
  // side walls with stalls, near to far
  for (const side of [-1, 1]) {
    const wallCol = side < 0 ? C.wallB : C.wallA;
    g.beginPath(); g.moveTo(side < 0 ? 0 : Wd, 0); g.lineTo(vx + side * 260, vy - 420); g.lineTo(vx + side * 260, vy + 40); g.lineTo(side < 0 ? 0 : Wd, Hd - 300); g.closePath(); g.fillStyle = wallCol; g.fill();
    // stalls: 4 depths
    for (let d = 3; d >= 0; d--) {
      const k = [1, .62, .4, .26][d], x0 = vx + side * (260 + (1 - k) * 0) , xs = side < 0 ? lerp(vx - 260, 0, k) : lerp(vx + 260, Wd, k);
      const sx = side < 0 ? xs : xs - 380 * k * 1.0, sw = 380 * k, top = lerp(vy - 140, 520, k), sh2 = 560 * k;
      const X = side < 0 ? lerp(vx - 260, -40, k) : lerp(vx + 260, Wd + 40, k) - sw, Y = lerp(vy - 60, 940, k);
      // awning
      const aw = [C.awning1, C.awning2, C.awning3, C.awning2][(d + (side > 0 ? 1 : 0)) % 4];
      g.beginPath(); g.moveTo(X - 10 * k, Y - 260 * k); g.lineTo(X + sw + 10 * k, Y - 260 * k); g.lineTo(X + sw + 30 * k, Y - 180 * k); g.lineTo(X - 30 * k, Y - 180 * k); g.closePath(); g.fillStyle = aw; g.fill(); g.lineWidth = 5 * k; g.strokeStyle = 'rgba(40,25,30,.6)'; g.stroke();
      for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; const x1 = X + i * sw / 6; g.beginPath(); g.moveTo(x1, Y - 260 * k); g.lineTo(x1 + sw / 12, Y - 260 * k); g.lineTo(x1 + sw / 12 + 4 * k, Y - 180 * k); g.lineTo(x1 + 4 * k, Y - 180 * k); g.fill(); }
      // back shelf + laptops stacked
      g.fillStyle = C.woodDark; g.fillRect(X, Y - 180 * k, sw, 180 * k);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const lx = X + 30 * k + i * sw / 4.3, ly = Y - 110 * k + r * 70 * k;
        g.fillStyle = ['#9AA3B2', '#6F7787', '#B9C1CF', '#4E5666'][(i + r + d) % 4]; rr(g, lx, ly - 46 * k, 70 * k, 46 * k, 4 * k); g.fill(); g.fillStyle = 'rgba(40,58,85,.9)'; g.fillRect(lx + 6 * k, ly - 40 * k, 58 * k, 34 * k); }
      // counter
      g.fillStyle = C.wood; g.fillRect(X - 10 * k, Y, sw + 20 * k, 26 * k); g.fillStyle = '#7A4E33'; g.fillRect(X, Y + 26 * k, sw, 200 * k);
      g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 4; i++) g.fillRect(X + i * sw / 4, Y + 26 * k, 4 * k, 200 * k);
      // closed laptops + phone cases on the counter
      for (let i = 0; i < 3; i++) { g.fillStyle = ['#C9CFDA', '#8C95A6', '#5E6676'][(i + d) % 3]; g.fillRect(X + 20 * k + i * 70 * k, Y - 12 * k - (i % 2) * 10 * k, 90 * k, 12 * k); }
      for (let i = 0; i < 5; i++) { g.fillStyle = ['#FF6B8A', '#46C37B', '#4DA3FF', '#FFD23F', '#B07CFF'][(i + d) % 5]; rr(g, X + sw - 150 * k + i * 26 * k, Y - 44 * k, 20 * k, 40 * k, 5 * k); g.fill(); }
      // hanging cables
      g.strokeStyle = '#2B2B33'; g.lineWidth = 4 * k; for (let i = 0; i < 4; i++) { const cx = X + 40 * k + i * sw / 4; g.beginPath(); g.moveTo(cx, Y - 180 * k); g.bezierCurveTo(cx - 20 * k, Y - 120 * k, cx + 30 * k, Y - 110 * k, cx + 10 * k, Y - 70 * k); g.stroke(); }
      // hand-written price card
      if (d < 3) priceCard(g, X + sw * .55, Y - 150 * k, .55 * k, TEXT.priceCards[(d * 2 + (side > 0)) % 6], (rnd(d + side) - .5) * .2);
    }
    // wall shade toward the near edge
    const sh = g.createLinearGradient(side < 0 ? 0 : Wd, 0, vx + side * 260, 0); sh.addColorStop(0, 'rgba(120,60,40,.25)'); sh.addColorStop(1, 'rgba(120,60,40,0)'); g.fillStyle = sh; g.fillRect(0, 0, Wd, Hd);
  }
  // string lights across the alley
  for (let r = 0; r < 2; r++) { const y0 = 420 + r * 220; g.strokeStyle = '#3A2B2B'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(vx, y0 + 140, Wd, y0); g.stroke();
    for (let i = 1; i < 12; i++) { const k = i / 12, x = k * Wd, y = (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * (y0 + 140) + k * k * y0; dot(g, x, y + 10, 9, i % 2 ? '#FFE7A3' : '#FFC86B'); } }
  return c;
}

export function taxi(g, x, y, s) {   // red petit taxi, side view
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -120, -60, 240, 54, 16); g.fillStyle = C.taxi; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  g.beginPath(); g.moveTo(-70, -60); g.lineTo(-48, -100); g.lineTo(52, -100); g.lineTo(78, -60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#BFE3FF'; g.fillRect(-46, -92, 44, 30); g.fillRect(8, -92, 46, 30);
  rr(g, -18, -118, 36, 16, 4); g.fillStyle = '#F4F1EA'; g.fill(); g.stroke();
  for (const wx of [-72, 72]) { dot(g, wx, -6, 24, C.ink); dot(g, wx, -6, 10, '#9AA3B2'); }
  g.restore();
}

// ---------------------------------------------------------------- captions (canvas, RTL)
export function caption(g, words, y, size, keywords) {
  // words: [{ w, on (0..1 pop) }] in reading order (Arabic RTL with Latin chips inside)
  if (!words.length) return;
  g.save(); g.font = `800 ${size}px ${FONTS.ar}`; g.textBaseline = 'middle'; g.direction = 'rtl';
  const sp = size * .28, ws = words.map(o => ({ ...o, wd: g.measureText(o.w).width }));
  // break into lines of max ~880 px
  const lines = [[]]; let acc = 0; for (const o of ws) { if (acc + o.wd > 880 && lines.at(-1).length) { lines.push([]); acc = 0; } lines.at(-1).push(o); acc += o.wd + sp; }
  lines.forEach((L, li) => { const tot = L.reduce((a, o) => a + o.wd, 0) + sp * (L.length - 1); let x = 540 + tot / 2; const yy = y + (li - (lines.length - 1) / 2) * size * 1.25;
    for (const o of L) { const cx = x - o.wd / 2, k = clamp(o.on), sc = .6 + .4 * back(k);
      g.save(); g.translate(cx, yy); g.scale(sc, sc); g.globalAlpha = clamp(k * 2.5); g.textAlign = 'center';
      g.lineWidth = size * .16; g.lineJoin = 'round'; g.strokeStyle = 'rgba(26,22,32,.92)'; g.strokeText(o.w, 0, 0);
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowOffsetY = 5; g.shadowBlur = 10;
      g.fillStyle = keywords(o.w) ? C.yellow : C.cap; g.fillText(o.w, 0, 0); g.restore(); x -= o.wd + sp; } });
  g.restore();
}

export function label(g, x, y, text, col = '#fff', bg = C.ink, size = 40, a = 1, sc = 1) {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(sc, sc); g.font = `800 ${size}px ${FONTS.label}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + size * 1.1; rr(g, -w / 2, -size * .78, w, size * 1.56, size * .78); g.fillStyle = bg; g.fill(); g.fillStyle = col; g.fillText(text, 0, 2); g.restore();
}
