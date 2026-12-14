// Drawing kit for the mute-keyboard reel (B6 meme-story look): one parametric rig for Anass (copied from his sheet), Simo, the boss and three coworkers,
// pressure-weighted ink, heavy short eyelids, low pupils, uneven brows, off-centre mouths, pale-violet underside, soft grounded shadows; props; captions.
// Pure Canvas 2D: runs in @napi-rs/canvas (local render) and in the browser.
import { COLORS as C, FONTS } from './config.js';

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const out = k => 1 - Math.pow(1 - clamp(k), 3);
export const back = k => { const c = 1.9; k = clamp(k); return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const spring = (k, f = 3, d = 5) => k <= 0 ? 0 : 1 - Math.exp(-d * k) * Math.cos(f * Math.PI * k);
export const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const D2R = Math.PI / 180, TAU = Math.PI * 2;

// ---------------------------------------------------------------- helpers
export function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function line(g, pts, w, col = C.ink) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
export function dot(g, x, y, r, col) { g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, TAU); g.fillStyle = col; g.fill(); }
function limb(p, a1, l1, a2, l2) { const e = [p[0] + Math.sin(a1 * D2R) * l1, p[1] + Math.cos(a1 * D2R) * l1]; const h = [e[0] + Math.sin(a2 * D2R) * l2, e[1] + Math.cos(a2 * D2R) * l2]; return [p, e, h]; }
// ink outline with pressure: thin on top, heavier on the lower (shadow) side
export function ink(g, w = 6, col = C.ink) { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
function inkEll(g, x, y, rx, ry, w, a0 = .05, a1 = .95) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); ink(g, w); g.beginPath(); g.ellipse(x, y, rx, ry, 0, a0 * Math.PI, a1 * Math.PI); ink(g, w * 1.75); }
export function shadowBlob(g, x, y, w, a = .22) { g.save(); g.translate(x, y); g.scale(1, .2); const gr = g.createRadialGradient(0, 0, 0, 0, 0, w); gr.addColorStop(0, `rgba(50,28,40,${a})`); gr.addColorStop(1, 'rgba(50,28,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, w, 0, TAU); g.fill(); g.restore(); }

// ---------------------------------------------------------------- the rig
// pose: { x, y (feet), s, face (1 right / -1 left), lean (deg), bob, arms: [[sh°, el°], [sh°, el°]] (0 = down, + = toward +x),
//   legs, eyes: 'n'|'wide'|'half'|'closed'|'happy'|'squint'|'side', brows: [l, r] (+ = angry tilt), browUp: [l, r], mouth: 0..3|'smirk'|'grin'|'o'|'jaw'|'sad'|'sneaky'|'yawn',
//   look: [dx, dy] (pupils), tilt (deg), sweat 0..1, blush, hold(g, hand, handB, parts), point: 0|1 (index finger on front hand), noLegs }
const WHO = {
  anass: { skin: C.anassSkin, top: C.anassSuit, top2: C.anassSuit2, suit: true, tie: C.anassTie, pocket: C.anassPocket, watch: true, hair: 'curly', beard: true, legs: C.anassSuit },
  simo:  { skin: C.simoSkin, top: C.simoTop, hood: true, hair: 'cap', legs: '#3B4A63', stubble: true },
  boss:  { skin: C.bossSkin, top: C.bossSuit, top2: '#4A505C', suit: true, tie: C.bossTie, hair: 'bald', glasses: true, stache: true, legs: C.bossSuit },
  c1:    { skin: C.c1Skin, top: C.c1Top, hair: 'bun', legs: '#3B4A63' },
  c2:    { skin: C.c2Skin, top: C.c2Top, hair: 'short', glasses: true, legs: '#3B4A63' },
  c3:    { skin: C.c3Skin, top: C.c3Top, hood: true, hair: 'short', phones: true, legs: '#3B4A63' },
};
export function person(g, who, P) {
  const s = P.s ?? 1, f = P.face ?? 1, O = WHO[who];
  g.save(); g.translate(P.x, P.y); g.scale(s, s);
  if (!P.noShadow) shadowBlob(g, 0, 0, 150 * (P.shadowW ?? 1));
  const bob = P.bob ?? 0, sq = P.squash ?? 0;
  g.translate(0, -(P.lift ?? 0)); g.scale(1 + sq * .1, 1 - sq * .1);
  const hipY = -200 + bob, shY = -372 + bob, lean = (P.lean ?? 0) * f;
  const hip = [0, hipY], sh = [Math.sin(lean * D2R) * 172, shY + (1 - Math.cos(lean * D2R)) * 172];
  const neck = [sh[0] + Math.sin(lean * D2R) * 14, sh[1] - 14];
  const head = [neck[0] + Math.sin(lean * D2R) * 66 + (P.headX ?? 0), neck[1] - 66 + (P.headY ?? 0)];
  // legs: trousers + shoes
  if (!P.noLegs) {
    const L = (P.legs ?? [[-8, 0], [8, 0]]).map(([a, b]) => limb(hip, a, 100, b, 100));
    for (const l of L) { line(g, l, 34, C.ink); line(g, l, 25, O.legs); }
    for (const l of L) { g.beginPath(); g.ellipse(l[2][0] + 14 * f, l[2][1] + 4, 27, 13, 0, 0, TAU); g.fillStyle = '#121016'; g.fill(); }
  }
  const AL = P.armLen ?? [94, 90];
  const arms = (P.arms ?? [[-14, -8], [14, 8]]).map(([a, b], i) => limb([sh[0] + (i ? 26 : -26), sh[1] + 16], a, AL[0], b, AL[1]));
  const drawArm = (A, i) => {
    const cuff = [lerp(A[1][0], A[2][0], .8), lerp(A[1][1], A[2][1], .8)];
    line(g, [A[0], A[1], cuff], 29, C.ink); line(g, [A[0], A[1], cuff], 21, O.top);
    if (O.suit) { line(g, [cuff, [lerp(A[1][0], A[2][0], .9), lerp(A[1][1], A[2][1], .9)]], 15, C.ink); line(g, [cuff, [lerp(A[1][0], A[2][0], .88), lerp(A[1][1], A[2][1], .88)]], 9, '#FFFFFF'); }
    if (O.watch && i === 0) { const wp = [lerp(A[1][0], A[2][0], .74), lerp(A[1][1], A[2][1], .74)]; dot(g, wp[0], wp[1], 10, '#9097A3'); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke(); dot(g, wp[0], wp[1], 5, '#1E222A'); }
    const H = A[2]; dot(g, H[0], H[1], 14, O.skin); g.lineWidth = 4.5; g.strokeStyle = C.ink; g.stroke();
    if (P.point && i === 1) { const dx = H[0] - A[1][0], dy = H[1] - A[1][1], d = Math.hypot(dx, dy) || 1; line(g, [H, [H[0] + dx / d * 24, H[1] + dy / d * 24]], 11, C.ink); line(g, [H, [H[0] + dx / d * 22, H[1] + dy / d * 22]], 5, O.skin); }
  };
  drawArm(arms[0], 0);
  // torso
  const tw = 54, tb = 50, hb = hip[1] + (O.suit ? 30 : 18);
  g.beginPath(); g.moveTo(sh[0] - tw + 16, sh[1] - 4); g.lineTo(sh[0] + tw - 16, sh[1] - 4); g.quadraticCurveTo(sh[0] + tw + 4, sh[1] - 4, sh[0] + tw + 4, sh[1] + 26);
  g.lineTo(hip[0] + tb, hb - 12); g.quadraticCurveTo(hip[0] + tb, hb, hip[0] + tb - 12, hb); g.lineTo(hip[0] - tb + 12, hb); g.quadraticCurveTo(hip[0] - tb, hb, hip[0] - tb, hb - 12);
  g.lineTo(sh[0] - tw - 4, sh[1] + 26); g.quadraticCurveTo(sh[0] - tw - 4, sh[1] - 4, sh[0] - tw + 16, sh[1] - 4); g.closePath();
  g.fillStyle = O.top; g.fill(); ink(g, 8);
  g.save(); g.clip(); // matte paint: soft side shade + top light
  const sg = g.createLinearGradient(sh[0] - tw, 0, sh[0] + tw, 0); sg.addColorStop(0, f > 0 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.07)'); sg.addColorStop(1, f > 0 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.22)'); g.fillStyle = sg; g.fillRect(sh[0] - tw - 10, sh[1] - 10, tw * 2 + 20, 260);
  g.restore();
  if (O.suit) { // white shirt V, tie, lapels, buttons, pocket square
    const vb = lerp(sh[1], hip[1], .56);
    g.beginPath(); g.moveTo(sh[0] - 27, sh[1] - 3); g.lineTo(sh[0] + 27, sh[1] - 3); g.lineTo(sh[0], vb); g.closePath(); g.fillStyle = C.anassShirt; g.fill(); ink(g, 4);
    g.beginPath(); g.moveTo(sh[0] - 8, sh[1] + 9); g.lineTo(sh[0] + 8, sh[1] + 9); g.lineTo(sh[0] + 10, vb - 20); g.lineTo(sh[0], vb - 4); g.lineTo(sh[0] - 10, vb - 20); g.closePath(); g.fillStyle = O.tie; g.fill(); ink(g, 3.5);
    g.beginPath(); g.moveTo(sh[0] - 8, sh[1] + 1); g.lineTo(sh[0] + 8, sh[1] + 1); g.lineTo(sh[0] + 6, sh[1] + 12); g.lineTo(sh[0] - 6, sh[1] + 12); g.closePath(); g.fillStyle = O.tie; g.fill(); ink(g, 3);
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(sh[0] + d * 27, sh[1] - 3); g.lineTo(sh[0] + d * 42, sh[1] + 36); g.lineTo(sh[0] + d * 24, sh[1] + 44); g.lineTo(sh[0] + d * 2, vb + 2); g.fillStyle = O.top2; g.fill(); ink(g, 4); }
    for (const k of [.7, .86]) dot(g, sh[0] + 4, lerp(sh[1], hip[1], k), 4.5, '#3B3946');
    if (O.pocket) { const px = sh[0] - 32 * f, py = lerp(sh[1], hip[1], .3); line(g, [[px - 16, py], [px + 16, py]], 4, '#3B3946');
      g.beginPath(); g.moveTo(px - 13, py); g.lineTo(px - 7, py - 12); g.lineTo(px - 1, py - 4); g.lineTo(px + 6, py - 13); g.lineTo(px + 13, py); g.closePath(); g.fillStyle = O.pocket; g.fill(); ink(g, 2.5); }
  } else if (O.hood) { // hoodie: drawstrings + pocket
    g.beginPath(); g.arc(sh[0], sh[1] + 2, 26, 0, Math.PI); ink(g, 5);
    line(g, [[sh[0] - 9, sh[1] + 22], [sh[0] - 11, sh[1] + 62]], 4); line(g, [[sh[0] + 9, sh[1] + 22], [sh[0] + 11, sh[1] + 58]], 4);
    rr(g, hip[0] - 34, hip[1] - 62, 68, 40, 12); g.fillStyle = 'rgba(0,0,0,.12)'; g.fill(); ink(g, 4);
  } else { g.beginPath(); g.arc(sh[0], sh[1] + 2, 20, 0, Math.PI); ink(g, 5); }
  // neck
  line(g, [[sh[0], sh[1] + 2], neck], 24, C.ink); line(g, [[sh[0], sh[1] + 2], neck], 16, O.skin);
  drawArm(arms[1], 1);
  drawHead(g, who, head, f, P, O);
  if (P.hold) P.hold(g, arms[1][2], arms[0][2], { head, sh, hip });
  g.restore();
  return { hand: arms[1][2], handB: arms[0][2], head, s };
}

function headPath(g, R, ry, f) {   // asymmetric, slightly flattened: jaw heavier on the facing side
  g.beginPath(); g.moveTo(-R, -4);
  g.bezierCurveTo(-R * 1.02, -ry * .78, -R * .5, -ry * 1.04, R * .08, -ry * 1.02);
  g.bezierCurveTo(R * .7, -ry * 1.0, R * 1.04, -ry * .66, R * 1.03, -2);
  g.bezierCurveTo(R * 1.02, ry * .62, R * .62, ry * 1.04, R * .02, ry * 1.02);
  g.bezierCurveTo(-R * .6, ry * 1.0, -R * .99, ry * .6, -R, -4); g.closePath();
}
export function drawHead(g, who, [hx, hy], f, P, O = WHO[who]) {
  const R = 76, ry = R * .9, skin = O.skin;
  g.save(); g.translate(hx, hy); g.rotate((P.tilt ?? 0) * D2R * f);
  // ear on the back side
  g.save(); g.scale(f, 1); dot(g, -R * .96, 10, 15, skin); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.restore();
  if (O.hair === 'bun') { dot(g, -f * R * .55, -ry * 1.02, 30, '#5A3424'); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); }
  g.save(); g.scale(f, 1); headPath(g, R, ry, f); g.restore();
  g.fillStyle = skin; g.fill();
  g.save(); g.clip();
  // pale-violet underside + warm top light
  const ug = g.createLinearGradient(0, ry * .05, 0, ry * 1.05); ug.addColorStop(0, 'rgba(118,86,170,0)'); ug.addColorStop(1, 'rgba(118,86,170,.28)'); g.fillStyle = ug; g.fillRect(-R * 1.2, 0, R * 2.4, ry * 1.2);
  const tl = g.createRadialGradient(20 * f, -ry * .5, 4, 20 * f, -ry * .5, R * 1.1); tl.addColorStop(0, 'rgba(255,240,215,.35)'); tl.addColorStop(1, 'rgba(255,240,215,0)'); g.fillStyle = tl; g.fillRect(-R * 1.2, -ry * 1.2, R * 2.4, ry * 2.4);
  // face (shifted toward facing side, a little off-centre)
  const fx = 20 * f, fy = 6;
  if (O.beard || O.stubble) { // short beard along the jaw + chin, faded sides
    g.save(); g.beginPath(); g.rect(-R * 1.2, 14, R * 2.4, ry * 1.3); g.clip(); g.beginPath(); g.rect(-R * 1.2, -ry * 1.2, R * 2.4, ry * 2.5);
    g.ellipse(fx * .45, -18, R * .9, ry * .92, 0, 0, TAU, true); g.fillStyle = O.beard ? 'rgba(52,30,22,.42)' : 'rgba(58,34,26,.18)'; g.fill('evenodd'); g.restore();
    if (O.beard) { g.beginPath(); g.ellipse(fx + 6 * f, fy + 62, 20, 11, 0, 0, TAU); g.fillStyle = 'rgba(40,22,16,.55)'; g.fill(); }
  }
  g.restore();
  g.save(); g.scale(f, 1); headPath(g, R, ry, f); g.restore(); ink(g, 6.5);
  g.save(); g.scale(f, 1); g.beginPath(); g.ellipse(0, 0, R * 1.0, ry * 1.0, 0, .08 * Math.PI, .9 * Math.PI); g.restore(); ink(g, 10);   // heavier jaw stroke
  // nose: small side hook
  g.beginPath(); g.moveTo(fx + 4 * f, fy + 4); g.quadraticCurveTo(fx + 14 * f, fy + 18, fx + 2 * f, fy + 20); ink(g, 4.5);
  // eyes
  const eyes = P.blink > .5 && P.eyes !== 'wide' ? 'closed' : (P.eyes ?? 'n'), ex = [fx - 25, fx + 21], ey = fy - 12, lk = P.look ?? [3 * f, 0];
  for (let i = 0; i < 2; i++) {
    const x = ex[i], big = eyes === 'wide' ? 1.45 : 1;
    if (eyes === 'closed' || eyes === 'happy') { g.beginPath(); if (eyes === 'happy') g.arc(x, ey + 8, 11, Math.PI * 1.15, Math.PI * 1.85); else g.arc(x, ey - 2, 11, .15 * Math.PI, .85 * Math.PI); ink(g, 5.5); continue; }
    g.save(); g.beginPath(); g.ellipse(x, ey, 12 * big, (eyes === 'squint' ? 5 : 11) * big, 0, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill(); g.clip();
    dot(g, x + lk[0], ey + (eyes === 'wide' ? 1 : 4) + lk[1], eyes === 'wide' ? 6 : 6.8, C.ink);
    if (eyes === 'half' || eyes === 'n' || eyes === 'side') { g.fillStyle = skin; g.fillRect(x - 16, ey - 16, 32, eyes === 'half' ? 15 : 9.5); }
    g.restore();
    g.beginPath(); g.ellipse(x, ey, 12 * big, (eyes === 'squint' ? 5 : 11) * big, 0, 0, TAU); ink(g, 3.2);
    // heavy short lid
    const ly = eyes === 'half' ? ey - 1 : eyes === 'wide' ? ey - 16 : eyes === 'squint' ? ey - 5 : ey - 6.5;
    line(g, [[x - 14 * big, ly + 1.5], [x, ly - 1], [x + 14 * big, ly + 1.5]], eyes === 'wide' ? 4 : 6.5);
  }
  if (O.glasses) for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(ex[i], ey, 20, 17, 0, 0, TAU); ink(g, 4.5); if (!i) line(g, [[ex[0] + 20, ey - 2], [ex[1] - 20, ey - 2]], 4); }
  // brows: thick, uneven
  const br = P.brows ?? [0, 0], bu = P.browUp ?? [0, 0];
  for (let i = 0; i < 2; i++) { const x = ex[i] + (i ? 2 : -2), y = ey - (eyes === 'wide' ? 34 : 24) - bu[i] - (i ? 3 : 0); const a = (i ? -1 : 1) * (br[i] + (i ? 4 : -2)) * D2R;
    line(g, [[x - 14 * Math.cos(a), y - 14 * Math.sin(a)], [x + 14 * Math.cos(a), y + 14 * Math.sin(a)]], O.hair === 'curly' ? 8.5 : 7, O.hair === 'curly' ? C.hair : C.ink); }
  // mouth (off-centre toward the facing side)
  const m = P.mouth ?? 0, mx = fx + 6 * f, my = fy + 36;
  if (O.stache || O.beard) { g.beginPath(); g.moveTo(mx - 22, my - 5); g.quadraticCurveTo(mx, my - 17, mx + 22, my - 5); g.quadraticCurveTo(mx, my - 9, mx - 22, my - 5); g.fillStyle = O.stache ? '#5A3A2A' : 'rgba(30,16,12,.8)'; g.fill(); }
  const dark = '#4A1C2A', tongue = '#E86A7A';
  if (m === 0) { g.beginPath(); g.moveTo(mx - 12, my + 1); g.quadraticCurveTo(mx, my + 3, mx + 13, my - 2); ink(g, 5); }
  else if (m === 'smirk') { g.beginPath(); g.moveTo(mx - 14, my + 3); g.quadraticCurveTo(mx + 4, my + 8, mx + 17, my - 7); ink(g, 5.5); }
  else if (m === 'sad') { g.beginPath(); g.moveTo(mx - 14, my + 8); g.quadraticCurveTo(mx, my - 4, mx + 14, my + 8); ink(g, 5.5); }
  else if (m === 'sneaky') { g.beginPath(); g.moveTo(mx - 26, my - 6); g.quadraticCurveTo(mx - 2, my + 22, mx + 28, my - 14); g.quadraticCurveTo(mx + 6, my + 6, mx - 26, my - 6); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill(); ink(g, 4.5); line(g, [[mx - 18, my], [mx + 20, my - 6]], 2.5); }
  else if (m === 'grin' || m === 3) { g.beginPath(); g.moveTo(mx - 24, my - 4); g.quadraticCurveTo(mx, my - 1, mx + 24, my - 6); g.quadraticCurveTo(mx + 18, my + 26, mx, my + 27); g.quadraticCurveTo(mx - 18, my + 26, mx - 24, my - 4); g.closePath(); g.fillStyle = dark; g.fill(); ink(g, 4.5);
    g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(mx - 26, my - 8, 52, 9); dot(g, mx, my + 26, 11, tongue); g.restore(); }
  else if (m === 'o' || m === 'jaw' || m === 'yawn') { const h = m === 'jaw' ? 34 : m === 'yawn' ? 24 : 13, w = m === 'jaw' ? 17 : m === 'yawn' ? 15 : 10;
    g.beginPath(); g.ellipse(mx, my + h * .6, w, h, 0, 0, TAU); g.fillStyle = dark; g.fill(); ink(g, 4.5); g.save(); g.clip(); dot(g, mx, my + h * 1.4, w * .9, tongue); g.restore(); }
  else { const w = m === 1 ? 10 : 14, h = m === 1 ? 5 : 12; g.beginPath(); g.ellipse(mx, my + h * .5, w, h, 0, 0, TAU); g.fillStyle = dark; g.fill(); ink(g, 4.5);
    if (m === 2) { g.save(); g.clip(); dot(g, mx, my + h * 1.3, 8, tongue); g.restore(); } }
  if (P.blush) { g.globalAlpha = P.blush; dot(g, fx - 40, fy + 18, 12, 'rgba(255,110,120,.5)'); dot(g, fx + 40, fy + 18, 12, 'rgba(255,110,120,.5)'); g.globalAlpha = 1; }
  // hair
  if (O.hair === 'curly') { g.save(); g.scale(f, 1);
    const pts = []; for (let i = 0; i <= 11; i++) { const a = Math.PI * (1.14 + .72 * i / 11); pts.push([Math.cos(a) * R * .8 + 6, Math.sin(a) * ry * .92 - 22]); }
    g.beginPath(); g.moveTo(-R * .82, -ry * .55); for (const [x, y] of pts) g.lineTo(x, y); g.lineTo(R * .86, -ry * .55); g.quadraticCurveTo(R * .3, -ry * .66, -R * .82, -ry * .55); g.closePath(); g.fillStyle = C.hair; g.fill();
    g.beginPath(); for (const [x, y] of pts) { g.moveTo(x + 19, y); g.arc(x, y, 19, 0, TAU); } g.strokeStyle = C.ink; g.lineWidth = 3.5; g.stroke();
    pts.forEach(([x, y], i) => dot(g, x, y, 17 + (i % 3) * 2, C.hair));
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; for (let i = 1; i < pts.length - 1; i += 2) { g.beginPath(); g.arc(pts[i][0] - 3, pts[i][1] - 4, 9, Math.PI * 1.1, Math.PI * 1.7); g.stroke(); }
    g.restore(); }
  else if (O.hair === 'cap') { g.save(); g.scale(f, 1); // baseball cap, brim toward the face
    g.beginPath(); g.moveTo(-R * 1.0, -ry * .3); g.bezierCurveTo(-R * 1.02, -ry * 1.32, R * .9, -ry * 1.36, R * .98, -ry * .32); g.closePath(); g.fillStyle = C.simoCap; g.fill(); ink(g, 6);
    g.beginPath(); g.moveTo(R * .5, -ry * .34); g.quadraticCurveTo(R * 1.55, -ry * .42, R * 1.62, -ry * .2); g.quadraticCurveTo(R * 1.1, -ry * .14, R * .5, -ry * .22); g.closePath(); g.fillStyle = '#0F7F76'; g.fill(); ink(g, 5);
    dot(g, -R * .05, -ry * 1.22, 7, '#0F7F76'); line(g, [[-R * .05, -ry * 1.18], [-R * .3, -ry * .4]], 2.5, 'rgba(0,0,0,.3)'); line(g, [[-R * .05, -ry * 1.18], [R * .35, -ry * .4]], 2.5, 'rgba(0,0,0,.3)');
    g.restore(); }
  else if (O.hair === 'bald') { g.save(); g.scale(f, 1); for (const sx of [-1]) { g.beginPath(); g.ellipse(sx * R * .78, -ry * .28, 18, 26, 0, 0, TAU); g.fillStyle = '#8A8A8A'; g.fill(); } g.restore();
    g.beginPath(); g.ellipse(-8 * f, -ry * .7, 22, 8, -.3 * f, 0, TAU); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); }
  else if (O.hair === 'bun' || O.hair === 'short') { g.save(); g.scale(f, 1); const col = O.hair === 'bun' ? '#5A3424' : '#2A1E18';
    g.beginPath(); g.moveTo(-R * 1.0, 0); g.bezierCurveTo(-R * 1.06, -ry * 1.22, R * .9, -ry * 1.3, R * 1.0, -ry * .42); g.quadraticCurveTo(R * .3, -ry * .78, -R * .5, -ry * .5); g.quadraticCurveTo(-R * .78, -ry * .2, -R * .8, 6); g.closePath(); g.fillStyle = col; g.fill(); ink(g, 6); g.restore(); }
  if (O.phones) { g.save(); g.scale(f, 1); g.beginPath(); g.arc(0, -6, R * 1.04, Math.PI * 1.05, Math.PI * 1.95); ink(g, 10, '#2B2B33'); rr(g, -R * 1.12, -22, 26, 44, 10); g.fillStyle = '#2B2B33'; g.fill(); g.restore(); }
  // sweat drop
  if (P.sweat) { const k = P.sweat; g.save(); g.globalAlpha = clamp(k * 3); g.translate(-f * 66, -34 + 34 * k);
    g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(13, 4, 0, 11); g.quadraticCurveTo(-13, 4, 0, -18); g.fillStyle = '#8FD3FF'; g.fill(); ink(g, 3.5); g.restore(); }
  g.restore();
}

// ---------------------------------------------------------------- props
export function laptopBack(g, x, y, s, opt = {}) {   // seen from behind (lid toward camera), generic: no logo
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -150, -200, 300, 196, 14); g.fillStyle = opt.lid ?? '#B9C1CF'; g.fill(); ink(g, 6);
  g.beginPath(); g.moveTo(-150, -200 + 196); g.lineTo(150, -4); ink(g, 9);
  dot(g, 0, -104, 18, 'rgba(255,255,255,.35)');
  if (opt.mic) { // glowing mic sticker
    g.save(); g.shadowColor = opt.mic; g.shadowBlur = 30; micIcon(g, 0, -104, .9, opt.mic); g.restore(); }
  rr(g, -170, -8, 340, 18, 8); g.fillStyle = '#8D95A5'; g.fill(); ink(g, 5);
  g.restore();
}
export function micIcon(g, x, y, s, col = '#fff', muted = false, bg = null) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (bg) { dot(g, 0, 0, 46, bg); }
  rr(g, -12, -30, 24, 40, 12); g.fillStyle = col; g.fill();
  g.beginPath(); g.arc(0, -4, 21, .05 * Math.PI, .95 * Math.PI); g.lineWidth = 6; g.strokeStyle = col; g.lineCap = 'round'; g.stroke();
  line(g, [[0, 17], [0, 28]], 6, col); line(g, [[-11, 28], [11, 28]], 6, col);
  if (muted) line(g, [[-26, -30], [26, 30]], 7, col === '#fff' ? '#fff' : col);
  g.restore();
}
export function camIcon(g, x, y, s, col = '#fff') { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -26, -16, 36, 32, 7); g.fillStyle = col; g.fill(); g.beginPath(); g.moveTo(12, -4); g.lineTo(28, -14); g.lineTo(28, 14); g.lineTo(12, 4); g.closePath(); g.fill(); g.restore(); }
export function soundWave(g, x, y, s, k, col = '#7DF0FF') {   // 3 arcs pulsing outward
  g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 3; i++) { const p = (k + i / 3) % 1; g.globalAlpha = (1 - p) * .95; g.beginPath(); g.arc(0, 0, 20 + p * 70, -.45 * Math.PI, .45 * Math.PI); g.lineWidth = 9; g.strokeStyle = col; g.lineCap = 'round'; g.stroke(); }
  g.restore();
}
export function keycap(g, x, y, s, ch, opt = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); const d = opt.down ? 6 : 0;
  rr(g, -44, -40, 88, 88, 14); g.fillStyle = '#6E7484'; g.fill(); ink(g, 5);
  rr(g, -38, -38 + d, 76, 72, 12); g.fillStyle = opt.col ?? '#F2F3F6'; g.fill(); ink(g, 4.5);
  if (opt.glow) { g.save(); g.shadowColor = opt.glow; g.shadowBlur = 40; rr(g, -38, -38 + d, 76, 72, 12); g.strokeStyle = opt.glow; g.lineWidth = 6; g.stroke(); g.restore(); }
  g.font = `800 40px ${FONTS.ui}`; g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0, -2 + d);
  g.restore();
}
export function keyboardTop(g, x, y, w, rows, press = {}) {   // flat keyboard seen from above, letters on keys
  const R = rows ?? ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  const kw = w / 10.6, kh = kw * .92;
  rr(g, x - 16, y - 16, w + 32, kh * 3.5 + 32, 22); g.fillStyle = '#4A505E'; g.fill(); ink(g, 6);
  R.forEach((row, ri) => { [...row].forEach((ch, ci) => { const kx = x + ri * kw * .4 + ci * kw * 1.05, ky = y + ri * kh * 1.12, dn = press[ch] ?? 0;
    rr(g, kx, ky + dn * 5, kw * .94, kh * .9, 9); g.fillStyle = press[ch + '!'] ?? '#ECEEF2'; g.fill(); ink(g, 3.5);
    g.font = `700 ${Math.round(kw * .38)}px ${FONTS.ui}`; g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, kx + kw * .47, ky + kh * .45 + dn * 5); }); });
  // space bar
  rr(g, x + kw * 2.4, y + kh * 3.36, kw * 5.2, kh * .1 + 4, 4);
  return { kw, kh, pos: ch => { for (let ri = 0; ri < R.length; ri++) { const ci = R[ri].indexOf(ch); if (ci >= 0) return [x + ri * kw * .4 + ci * kw * 1.05 + kw * .47, y + ri * kh * 1.12 + kh * .45]; } return [x, y]; } };
}
export function paperNote(g, x, y, s, rot, text, k = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.save(); g.translate(6, 10); rr(g, -150, -95, 300, 190, 6); g.fillStyle = 'rgba(40,20,20,.22)'; g.fill(); g.restore();
  rr(g, -150, -95, 300, 190, 6); g.fillStyle = '#FFF6B8'; g.fill(); ink(g, 5);
  g.strokeStyle = 'rgba(80,120,200,.25)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-130, -55 + i * 34); g.lineTo(130, -55 + i * 34); g.stroke(); }
  if (text) { g.font = `800 54px ${FONTS.ui}`; g.fillStyle = '#1F3A8A'; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = Math.round(text.length * clamp(k)); g.fillText(text.slice(0, n), 0, 6); }
  g.restore();
}
export function mug(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -30, -64, 60, 64, 10); g.fillStyle = '#FFFFFF'; g.fill(); ink(g, 5); g.beginPath(); g.arc(32, -34, 16, -Math.PI / 2, Math.PI / 2); ink(g, 7);
  g.fillStyle = C.violet; g.fillRect(-26, -44, 52, 10);
  for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(-10 + i * 18, -78); g.bezierCurveTo(-20 + i * 18, -96, 0 + i * 18, -104, -10 + i * 18, -124); g.strokeStyle = 'rgba(120,110,130,.45)'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); }
  g.restore(); }
export function phone(g, x, y, s, rot = 0, rec = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rr(g, -46, -88, 92, 176, 16); g.fillStyle = '#1C1C22'; g.fill(); ink(g, 5); rr(g, -38, -76, 76, 150, 10); g.fillStyle = '#2E3140'; g.fill();
  if (rec) { dot(g, -14, -52, 9, rec > .5 ? '#FF3B3B' : '#7A2020'); g.font = `800 20px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('REC', -2, -51);
    for (let i = 0; i < 9; i++) { const h = 6 + Math.abs(Math.sin(i * 1.7 + rec * 9)) * 34; rr(g, -30 + i * 7, 6 - h / 2, 4, h, 2); g.fillStyle = '#FF6B6B'; g.fill(); } }
  g.restore(); }
export function qmark(g, x, y, s, a = 1, ch = '?', col = '#FFD23F') {
  g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.scale(s, s); g.font = `900 130px ${FONTS.label}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 16; g.strokeStyle = C.ink; g.lineJoin = 'round'; g.strokeText(ch, 0, 0); g.fillStyle = col; g.fillText(ch, 0, 0); g.restore();
}
export function stamp(g, x, y, s, text, k, col = '#E0302B', rot = -.18) {   // rubber stamp slamming in
  if (k <= 0) return; const sc = lerp(2.4, 1, out(seg(k, 0, .35))) * s;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = clamp(k * 4) * .95;
  g.font = `900 86px ${FONTS.ui}`; const w = g.measureText(text).width + 70;
  rr(g, -w / 2, -66, w, 132, 16); g.lineWidth = 12; g.strokeStyle = col; g.stroke(); rr(g, -w / 2 + 14, -52, w - 28, 104, 10); g.lineWidth = 4; g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4);
  g.restore();
}
export function burst(g, x, y, r, n, k, col = '#FFD23F') {   // comic impact star
  if (k <= 0 || k >= 1) return; g.save(); g.translate(x, y); g.globalAlpha = 1 - k; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const rr2 = (i % 2 ? r * .55 : r) * (.6 + .6 * out(k)); const a = i * Math.PI / n; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
  g.closePath(); g.fillStyle = col; g.fill(); ink(g, 5); g.restore();
}
export function zzz(g, x, y, s, t) { g.save(); g.font = `900 ${Math.round(46 * s)}px ${FONTS.ui}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) { const p = (t * .55 + i / 3) % 1; g.globalAlpha = Math.sin(p * Math.PI); const sc = .6 + p * .6;
    g.save(); g.translate(x + p * 40 * s, y - p * 110 * s); g.scale(sc, sc); g.lineWidth = 8; g.strokeStyle = C.ink; g.strokeText('Z', 0, 0); g.fillStyle = '#BFD8FF'; g.fillText('Z', 0, 0); g.restore(); }
  g.restore(); }
export function motionLines(g, x, y, n, len, dir = 1, a = 1, col = C.ink) { g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const yy = y + (i - (n - 1) / 2) * 30; line(g, [[x, yy], [x - dir * len * (i % 2 ? .7 : 1), yy]], 7, col); } g.restore(); }
export function sparkle(g, x, y, r, a = 1) { g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.beginPath();
  for (let i = 0; i < 8; i++) { const rr2 = i % 2 ? r * .28 : r; const an = i * Math.PI / 4; g.lineTo(Math.sin(an) * rr2, -Math.cos(an) * rr2); }
  g.closePath(); g.fillStyle = '#FFF2A8'; g.fill(); ink(g, 3); g.restore(); }

// ---------------------------------------------------------------- backgrounds
let grainC = null;
export function grain(g, mk, a = .06) {
  if (!grainC) { grainC = mk(540, 960); const gg = grainC.getContext('2d'); const id = gg.createImageData(540, 960);
    for (let i = 0; i < id.data.length; i += 4) { const v = rnd(i * .37) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gg.putImageData(id, 0, 0); }
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay'; g.drawImage(grainC, 0, 0, 1080, 1920); g.restore();
}
export function vignette(g, a = .35) { const v = g.createRadialGradient(540, 860, 300, 540, 960, 1250); v.addColorStop(0, 'rgba(30,15,30,0)'); v.addColorStop(1, `rgba(30,15,30,${a})`); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920); }
// office: warm wall, a big morning window, shelf + plant, desk edge (drawn into a wide offscreen canvas so the camera can track sideways)
export function officeBG(mk, morning = true) {
  const Wd = 2000, Hd = 1920, c = mk(Wd, Hd), g = c.getContext('2d');
  const wg = g.createLinearGradient(0, 0, 0, Hd); wg.addColorStop(0, C.wall); wg.addColorStop(1, C.wall2); g.fillStyle = wg; g.fillRect(0, 0, Wd, Hd);
  // wallpaper stripes, very soft
  g.fillStyle = 'rgba(160,110,70,.05)'; for (let x = 0; x < Wd; x += 90) g.fillRect(x, 0, 40, Hd);
  // window
  const wx = 1050, wy = 240, ww = 640, wh = 620;
  const sky = g.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, morning ? '#9FD3FF' : '#2A3A6A'); sky.addColorStop(1, morning ? '#FFE3B3' : '#4A3A6A'); g.fillStyle = sky; rr(g, wx, wy, ww, wh, 10); g.fill();
  g.save(); rr(g, wx, wy, ww, wh, 10); g.clip();
  dot(g, wx + 470, wy + 430, 140, 'rgba(255,236,170,.6)'); dot(g, wx + 470, wy + 430, 80, '#FFE9A8');
  for (let i = 0; i < 6; i++) { const bx = wx + i * 115 - 20, bh = 120 + rnd(i + 3) * 170; g.fillStyle = ['#C9B5D9', '#B8A6CF', '#D7C4E3'][i % 3]; g.fillRect(bx, wy + wh - bh, 100, bh); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(bx + 18 + (k % 2) * 40, wy + wh - bh + 26 + Math.floor(k / 2) * 46, 20, 26); } }
  g.restore();
  rr(g, wx, wy, ww, wh, 10); g.lineWidth = 22; g.strokeStyle = '#FFFFFF'; g.stroke(); ink(g, 6);
  line(g, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 16, '#FFFFFF'); line(g, [[wx, wy + wh * .45], [wx + ww, wy + wh * .45]], 16, '#FFFFFF');
  rr(g, wx - 30, wy + wh, ww + 60, 30, 6); g.fillStyle = '#FFFFFF'; g.fill(); ink(g, 5);
  // sun patch on the wall
  g.save(); g.globalAlpha = morning ? .22 : 0; g.fillStyle = '#FFD98A'; g.beginPath(); g.moveTo(wx - 40, wy + wh + 40); g.lineTo(wx + ww, wy + wh + 40); g.lineTo(wx + ww - 300, Hd); g.lineTo(wx - 500, Hd); g.closePath(); g.fill(); g.restore();
  // shelf with books + plant
  const sx = 240, sy = 520; rr(g, sx, sy, 420, 22, 6); g.fillStyle = '#9A6A44'; g.fill(); ink(g, 5);
  for (let i = 0; i < 7; i++) { const bh = 90 + rnd(i) * 50, bw = 34 + rnd(i + 5) * 16; rr(g, sx + 20 + i * 50, sy - bh, bw, bh, 4); g.fillStyle = ['#E4572E', '#29335C', '#F3A712', '#669BBC', '#8B4DFF', '#46C37B', '#D8D8D8'][i]; g.fill(); ink(g, 4); }
  // plant pot
  const px = 760, py = 1060; for (let i = 0; i < 7; i++) { g.save(); g.translate(px, py - 90); g.rotate(-1.2 + i * .4); g.beginPath(); g.ellipse(0, -80, 28, 82, 0, 0, TAU); g.fillStyle = i % 2 ? '#3FA36B' : '#2F8A57'; g.fill(); ink(g, 4); g.restore(); }
  rr(g, px - 60, py - 110, 120, 110, 16); g.fillStyle = '#E07A5F'; g.fill(); ink(g, 6);
  // floor strip (seen far below desk level)
  g.fillStyle = C.floor; g.fillRect(0, 1640, Wd, Hd - 1640); line(g, [[0, 1640], [Wd, 1640]], 6, 'rgba(90,60,40,.5)');
  return c;
}
export function desk(g, x, y, w, h = 380) {   // desk top + front panel (y = top edge)
  g.save(); shadowBlob(g, x + w / 2, y + h, w * .6, .18);
  rr(g, x, y, w, 40, 10); g.fillStyle = C.desk; g.fill(); ink(g, 6);
  g.fillStyle = C.deskDark; g.fillRect(x + 20, y + 40, w - 40, h - 40); g.beginPath(); g.rect(x + 20, y + 40, w - 40, h - 40); ink(g, 6);
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 20, y + 40, w - 40, 18);
  g.restore();
}

// ---------------------------------------------------------------- captions (canvas, RTL, word by word)
export function caption(g, words, y, size, isKey, maxW = 820) {
  if (!words.length) return;
  g.save(); g.font = `800 ${size}px ${FONTS.ar}`; g.textBaseline = 'middle'; g.direction = 'rtl';
  const sp = size * .26, ws = words.map(o => ({ ...o, wd: g.measureText(o.w).width }));
  const lines = [[]]; let acc = 0; for (const o of ws) { if (acc + o.wd > maxW && lines.at(-1).length) { lines.push([]); acc = 0; } lines.at(-1).push(o); acc += o.wd + sp; }
  lines.forEach((L, li) => { const tot = L.reduce((a, o) => a + o.wd, 0) + sp * (L.length - 1); let x = 540 + tot / 2; const yy = y + (li - (lines.length - 1) / 2) * size * 1.22;
    for (const o of L) { const cx = x - o.wd / 2, k = clamp(o.on), sc = .55 + .45 * back(k);
      g.save(); g.translate(cx, yy); g.scale(sc, sc); g.globalAlpha = clamp(k * 3); g.textAlign = 'center';
      g.lineWidth = size * .17; g.lineJoin = 'round'; g.strokeStyle = '#171319'; g.strokeText(o.w, 0, 0);
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowOffsetY = 5; g.shadowBlur = 10;
      g.fillStyle = isKey(o.w) ? C.yellow : C.cap; g.fillText(o.w, 0, 0); g.restore(); x -= o.wd + sp; } });
  g.restore();
}
export function label(g, x, y, text, col = '#fff', bg = C.ink, size = 40, a = 1, sc = 1, font = FONTS.label) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.scale(sc, sc); g.font = `800 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + size * 1.2; rr(g, -w / 2, -size * .8, w, size * 1.6, size * .5); g.fillStyle = bg; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = col; g.fillText(text, 0, 3); g.restore();
  return w;
}
