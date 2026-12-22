// The stickman rig shared with the earlier reels (Anass in a suit, black hair), copied from desktop-pet-reel/draw.js.
// Pure Canvas 2D: works in the browser (render) and in @napi-rs/canvas (quick local stills).
import { C, FONTS } from './config.js';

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
export function line(g, pts, w, col = C.ink) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
export function dot(g, x, y, r, col) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); }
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
  hacker: { shirt: '#3A3F4B', sleeve: 'long', hood: true },
  simo:   { shirt: '#E8743B', sleeve: 'long', hoodie: true, cap: true },
  engineer: { shirt: '#2E2E33', sleeve: 'long', glasses: true },
  guy:    { shirt: '#4DA3FF', sleeve: 'short' },
  girl:   { shirt: '#FF6B8A', sleeve: 'short', bun: true },
  boss:   { shirt: '#5B5F6B', sleeve: 'long', stache: true },
  mom:    { shirt: '#B07CFF', sleeve: 'long', bun: true },
  kid:    { shirt: '#FFC93C', sleeve: 'short' },
  gold:   { shirt: '#F2B02E', sleeve: 'long', suit: true, hair: true, lapel: '#D9931A', tie: '#7A3E12' },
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
    if (O.sleeve === 'long') line(g, [A[0], A[1], [lerp(A[1][0], A[2][0], .82), lerp(A[1][1], A[2][1], .82)]], 30, C.ink), line(g, [A[0], A[1], [lerp(A[1][0], A[2][0], .82), lerp(A[1][1], A[2][1], .82)]], 22, who === 'seller' ? C.sellerShirt : who === 'anass' ? C.anassSuit : O.shirt);
    if (O.hoodie) { const c = [lerp(A[1][0], A[2][0], .82), lerp(A[1][1], A[2][1], .82)]; line(g, [[c[0] - 1, c[1] - 1], c], 30, '#C95A25'); }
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
    g.beginPath(); g.moveTo(sh[0] - 7, sh[1] + 8); g.lineTo(sh[0] + 7, sh[1] + 8); g.lineTo(sh[0] + 9, vb - 22); g.lineTo(sh[0], vb - 8); g.lineTo(sh[0] - 9, vb - 22); g.closePath(); g.fillStyle = O.tie ?? C.anassTie; g.fill(); g.lineWidth = 3; g.stroke();
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(sh[0] + d * 24, sh[1] - 1); g.lineTo(sh[0] + d * 36, sh[1] + 34); g.lineTo(sh[0] + d * 20, sh[1] + 40); g.lineTo(sh[0] + d * 2, vb); g.fillStyle = O.lapel ?? C.anassLapel; g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); }
    for (const k of [.68, .84]) dot(g, sh[0] + 4, lerp(sh[1], hip[1], k), 4.5, '#C9CED9');
    g.beginPath(); g.moveTo(sh[0] + 18, lerp(sh[1], hip[1], .3)); g.lineTo(sh[0] + 34, lerp(sh[1], hip[1], .3)); g.lineTo(sh[0] + 30, lerp(sh[1], hip[1], .22)); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill();
  }
  if (O.hoodie) { // hood bunched behind the neck, two drawstrings, front pocket
    g.beginPath(); g.ellipse(sh[0], sh[1] - 2, 44, 20, 0, Math.PI, 0); g.fillStyle = '#C95A25'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    line(g, [[sh[0] - 10, sh[1] + 6], [sh[0] - 13, sh[1] + 56]], 4, '#F7F1E8'); line(g, [[sh[0] + 10, sh[1] + 6], [sh[0] + 13, sh[1] + 50]], 4, '#F7F1E8');
    rr(g, hip[0] - 34, hip[1] - 64, 68, 40, 10); g.fillStyle = 'rgba(0,0,0,.14)'; g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); }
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
  if (P.bags) for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(ex[i], ey + 12, 11, .15 * Math.PI, .85 * Math.PI); g.lineWidth = 3.5; g.strokeStyle = 'rgba(110,80,150,.75)'; g.stroke(); }
  if (O.glasses) { for (let i = 0; i < 2; i++) { rr(g, ex[i] - 17, ey - 12, 34, 28, 8); g.lineWidth = 4.5; g.strokeStyle = C.ink; g.stroke(); } line(g, [[ex[0] + 17, ey - 2], [ex[1] - 17, ey - 2]], 4); }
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
  if (O.hood) { g.save(); g.beginPath(); g.ellipse(0, -4, R * 1.22, ry * 1.22, 0, Math.PI * 1.02, Math.PI * 1.98); g.lineTo(R * 1.2, ry * .5); g.lineTo(R * .95, ry * .55); g.ellipse(0, -4, R * .98, ry * .98, 0, -0.05, Math.PI + .05, true); g.lineTo(-R * 1.2, ry * .5); g.closePath(); g.fillStyle = '#2A2E38'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.restore(); }
  if (O.bun) { g.save(); g.scale(f, 1); dot(g, -R * .55, -ry * .95, 30, C.hair); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
    g.beginPath(); g.moveTo(-R * 1.0, 0); g.bezierCurveTo(-R * 1.05, -ry * 1.1, R * .9, -ry * 1.25, R * 1.0, -ry * .1); g.bezierCurveTo(R * .6, -ry * .65, -R * .5, -ry * .7, -R * .8, ry * .2); g.closePath(); g.fillStyle = C.hair; g.fill(); g.stroke(); g.restore(); }
  if (O.cap) { g.save(); g.scale(f, 1);
    g.beginPath(); g.moveTo(-R * .98, -ry * .18); g.bezierCurveTo(-R * 1.02, -ry * 1.2, R * 1.0, -ry * 1.22, R * .98, -ry * .2); g.closePath(); g.fillStyle = '#1F6FD1'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    g.beginPath(); g.moveTo(R * .3, -ry * .26); g.quadraticCurveTo(R * 1.3, -ry * .4, R * 1.62, -ry * .12); g.quadraticCurveTo(R * 1.25, -ry * .02, R * .6, -ry * .1); g.closePath(); g.fillStyle = '#17549F'; g.fill(); g.stroke();
    line(g, [[0, -ry * 1.12], [-R * .1, -ry * .25]], 3, 'rgba(0,0,0,.25)'); dot(g, 0, -ry * 1.12, 7, '#17549F'); g.restore(); }
  // beanie
  if (O.hat) { g.save(); g.translate(0, -hatUp * 120); g.rotate(-hatUp * .5 * f);
    g.beginPath(); g.moveTo(-R * .98, -18); g.quadraticCurveTo(-R * .95, -ry * 1.2, 0, -ry * 1.22); g.quadraticCurveTo(R * .95, -ry * 1.2, R * .98, -18); g.closePath(); g.fillStyle = C.hamzaHat; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    rr(g, -R * 1.02, -34, R * 2.04, 26, 12); g.fillStyle = '#C42C2C'; g.fill(); g.stroke();
    for (let i = -3; i <= 3; i++) line(g, [[i * 19, -31], [i * 19, -12]], 3, 'rgba(0,0,0,.18)');
    dot(g, 0, -ry * 1.24, 13, '#F2F2F2'); g.lineWidth = 4; g.stroke(); g.restore(); }
  g.restore();
}

