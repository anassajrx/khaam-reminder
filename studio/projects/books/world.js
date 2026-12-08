// «7 كتب فـ Claude» — dark data void + real 3D books (cover photos), a Claude-style skills window, colored shelves,
// 4 problem boxes with a 3D padlock, and small canvas panels per idea. Panels: userData.draw(o) (memoised).
import * as K from '../../engine/kit3d.js';
import { panel, IM, CY } from '../humanize/world.js';
import { BOOKS, SECTIONS } from './data.js';
export { IM, CY, loadImages, BRAND } from '../humanize/world.js';
const { THREE } = K;
const FONT = K.FONT, MONO = '"DejaVu Sans Mono", monospace';
const rr = (g, x, y, w, h, r) => K.roundRect(g, x, y, w, h, r);
export const ORANGE = '#d97757', RED = '#ff3b45', GREEN = '#1fd17a';
const T = (g, s, x, y, size, col = '#111', o = {}) => { g.font = `${o.w || 400} ${size}px ${o.mono ? MONO : FONT}`; g.fillStyle = col; g.textAlign = o.align || 'left'; g.direction = o.dir || 'ltr'; g.fillText(s, x, y); return g.measureText(s).width; };
const box = (g, x, y, w, h, r, fill, stroke, lw = 4) => { rr(g, x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
const star = (g, x, y, r, col = ORANGE) => { g.save(); g.strokeStyle = col; g.lineWidth = r * 0.34; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } g.restore(); };
const bigX = (g, cx, cy, s, a = 1) => { g.save(); g.globalAlpha = a; g.strokeStyle = RED; g.lineWidth = s * 0.16; g.lineCap = 'round'; g.shadowColor = RED; g.shadowBlur = 30; g.beginPath(); g.moveTo(cx - s / 2, cy - s / 2); g.lineTo(cx + s / 2, cy + s / 2); g.moveTo(cx + s / 2, cy - s / 2); g.lineTo(cx - s / 2, cy + s / 2); g.stroke(); g.restore(); };
const fmt = n => Math.round(n).toLocaleString('en-US');

// ---- drawn cover for the one book with no downloadable cover
function scorecardCover() {
  const c = document.createElement('canvas'); c.width = 330; c.height = 500; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 500); gr.addColorStop(0, '#0e2a47'); gr.addColorStop(1, '#071526'); g.fillStyle = gr; g.fillRect(0, 0, 330, 500);
  g.strokeStyle = '#2f6db0'; g.lineWidth = 16; g.beginPath(); g.arc(165, 250, 90, Math.PI, 0); g.stroke();
  g.strokeStyle = '#f7b928'; g.beginPath(); g.arc(165, 250, 90, Math.PI, Math.PI * 1.78); g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(165, 250); g.lineTo(165 + 70 * Math.cos(Math.PI * 1.78), 250 + 70 * Math.sin(Math.PI * 1.78)); g.stroke();
  T(g, '78', 165, 236, 40, '#fff', { w: 700, align: 'center' });
  T(g, 'SCORECARD', 165, 110, 44, '#fff', { w: 700, align: 'center' }); T(g, 'MARKETING', 165, 160, 44, '#f7b928', { w: 700, align: 'center' });
  T(g, 'The four-step playbook for', 165, 320, 17, '#bcd', { align: 'center' }); T(g, 'getting better results', 165, 342, 17, '#bcd', { align: 'center' });
  T(g, 'DANIEL PRIESTLEY', 165, 455, 24, '#fff', { w: 700, align: 'center' }); return c;
}
export const coverOf = i => (BOOKS[i][0] ? IM[BOOKS[i][0]] : (coverOf.sc ||= scorecardCover()));

// ---- a real 3D book: cover photo on the front, page block, colored spine
function pagesTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#efe9dc'; g.fillRect(0, 0, 64, 256);
  for (let x = 0; x < 64; x += 3) { g.fillStyle = `rgba(120,100,70,${0.06 + 0.08 * ((x * 7) % 5) / 5})`; g.fillRect(x, 0, 1, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let PT = null;
export function book(i, H = 1.5) {
  const im = coverOf(i), w = H * im.width / im.height, d = 0.24;
  const tx = new THREE.Texture(im); tx.colorSpace = THREE.SRGBColorSpace; tx.needsUpdate = true; tx.anisotropy = 8;
  PT ||= pagesTex();
  const pages = new THREE.MeshStandardMaterial({ map: PT, roughness: 0.9 });
  const spine = new THREE.MeshStandardMaterial({ color: new THREE.Color(SECTIONS[BOOKS[i][3]][1]).multiplyScalar(0.55), roughness: 0.5 });
  const cover = new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }); cover.color.setScalar(0.95);
  const back = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), [pages, spine, pages, pages, cover, back]);
  const g = new THREE.Group(); g.add(m); g.userData.w = w; g.visible = false; return g;
}

// ---- 3D shelf: colored glowing plank
export function shelf(color, w = 3.2) {
  const g = new THREE.Group();
  const plank = K.rbox(w, 0.16, 0.9, 0.05, new THREE.MeshStandardMaterial({ color: 0xd8b98c, roughness: 0.55 }));
  g.add(plank);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), toneMapped: false })); edge.scale.set(1, 1.6, 1); edge.position.set(0, -0.03, 0.46); g.add(edge);
  g.visible = false; return g;
}

// ---- name tag under a book
export function tag(text, color) {
  return panel(1.5, 0.3, 500, (g, W, H) => { box(g, 4, 4, W - 8, H - 8, (H - 8) / 2, '#141414', color, 5); T(g, text, W / 2, H / 2 + 12, 34, '#fff', { w: 700, align: 'center', mono: 1 }); });
}

// ---- Claude-style window. mode: skills {n, hl} | generic {k, x} | framework {k} | offer {k}
const SKILLS = ['obviously-awesome', 'storybrand', 'contagious', 'made-to-stick', 'scorecard-marketing', 'predictable-revenue', '100m-offers'];
function chrome(g, W, H, url) {
  box(g, 0, 0, W, H, 40, '#faf8f3');
  g.save(); rr(g, 0, 0, W, H, 40); g.clip(); g.fillStyle = '#ece7dc'; g.fillRect(0, 0, W, 110); g.restore();
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(46 + i * 34, 40, 11, 0, 7); g.fill(); });
  box(g, 170, 14, 260, 52, 16, '#faf8f3'); star(g, 204, 40, 14); T(g, 'Claude', 232, 52, 30, '#222', { w: 700 });
  box(g, 40, 70, W - 80, 32, 16, '#fff'); g.fillStyle = '#c6e64a'; g.beginPath(); g.arc(64, 86, 8, 0, 7); g.fill(); T(g, url, 84, 96, 24, '#555', { mono: 1 });
}
function bubbleUser(g, W, y, s) { g.font = `700 46px ${FONT}`; const w = g.measureText(s).width + 70; box(g, W - 50 - w, y, w, 100, 40, '#2b2d33'); T(g, s, W - 85, y + 66, 46, '#fff', { w: 700, align: 'right', dir: 'rtl' }); }
function asst(g, y, s, col = '#222', size = 32, w = 400) { star(g, 76, y - size * 0.35, 20); return T(g, s, 114, y, size, col, { w }); }
export function claudeWin() {
  return panel(3.3, 3.0, 1100, (g, W, H, o) => {
    const mode = o.mode || 'skills';
    if (mode === 'skills') {
      chrome(g, W, H, 'claude.ai/customize/skills'); const n = o.n || 0;
      T(g, 'Skills', 60, 190, 60, '#1a1a1a', { w: 700 }); T(g, `${n} / 7`, W - 60, 192, 64, ORANGE, { w: 700, align: 'right', mono: 1 });
      box(g, 60, 220, W - 120, 14, 7, '#e7e1d4'); if (n) box(g, 60, 220, (W - 120) * n / 7, 14, 7, ORANGE);
      for (let i = 0; i < 7; i++) { const y = 262 + i * 104, on = i < n, hl = o.hl === i;
        box(g, 50, y, W - 100, 92, 20, hl ? '#fdebe3' : on ? '#fff' : '#f3efe6', hl ? ORANGE : on ? '#e6dfd0' : null, hl ? 5 : 2);
        g.save(); g.globalAlpha = on ? 1 : 0.35; g.drawImage(coverOf(i), 72, y + 10, 48, 72); g.restore();
        T(g, SKILLS[i], 144, y + 58, 34, on ? '#1a1a1a' : '#9a958a', { mono: 1, w: on ? 700 : 400 });
        box(g, W - 170, y + 26, 84, 42, 21, on ? ORANGE : '#d6d0c4'); g.fillStyle = '#fff'; g.beginPath(); g.arc(on ? W - 107 : W - 149, y + 47, 16, 0, 7); g.fill(); }
      return; }
    chrome(g, W, H, mode === 'offer' ? 'claude.ai/chat/my-offer' : 'claude.ai/chat'); const k = o.k || 0;
    const row = (y, h, a, fill = '#fff', stroke = '#e6dfd0') => { g.globalAlpha = a; box(g, 50, y, W - 100, h, 24, fill, stroke, 3); };
    if (mode === 'generic') {
      bubbleUser(g, W, 140, 'كيفاش نزيد فالمبيعات؟');
      asst(g, 330, 'Tips to grow your sales:', '#222', 48, 700);
      ['• Post consistently', '• Know your audience', '• Use hashtags'].forEach((t, i) => { const a = Math.min(1, Math.max(0, k * 4 - i - 0.5)); if (a > 0) { g.globalAlpha = a; T(g, t, 104, 430 + i * 84, 50, '#555'); g.globalAlpha = 1; } });
      if (o.x) { g.save(); g.globalAlpha = Math.min(1, o.x); box(g, 50, 720, W - 100, 170, 30, '#fff0f0', RED, 6); T(g, 'نصائح عامة', W / 2, 790, 58, RED, { w: 700, align: 'center', dir: 'rtl' }); T(g, 'ما كتنفع حتى واحد', W / 2, 860, 50, '#c81e28', { w: 700, align: 'center', dir: 'rtl' }); g.restore(); bigX(g, W / 2, 500, 300, Math.min(1, o.x) * 0.85); }
    } else if (mode === 'framework') {
      bubbleUser(g, W, 140, 'كيفاش نزيد فالمبيعات؟');
      asst(g, 320, 'Obviously Awesome framework', ORANGE, 48, 700);
      [['① Alternatives', 'freelancers, ChatGPT'], ['② Unique', 'Darija + done-for-you'], ['③ Value', '1st client in 14 days'], ['④ Best-fit', 'coaches & creators']].forEach(([l, r], i) => { const a = Math.min(1, Math.max(0, k * 4.5 - i)); if (a > 0) { const y = 360 + i * 152;
        row(y, 136, a, i === 2 ? '#fdebe3' : '#fff', i === 2 ? ORANGE : '#e6dfd0'); T(g, l, 84, y + 58, 46, '#141414', { w: 700 }); T(g, r, 84, y + 114, 42, '#555'); g.globalAlpha = 1; } });
    } else if (mode === 'offer') {
      bubbleUser(g, W, 140, 'الـ offer ديالي: Coaching · 990 DH');
      asst(g, 315, '$100M Offers → value stack', ORANGE, 48, 700);
      [['✓ 10 clients in 30 days', '2,000'], ['✓ 30 ready-to-post scripts', '1,500'], ['✓ Weekly calls with me', '2,400'], ['✓ Results or refund', '∞']].forEach(([l, v], i) => { const a = Math.min(1, Math.max(0, k * 6 - i)); if (a > 0) { const y = 350 + i * 104;
        row(y, 92, a); T(g, l, 80, y + 62, 44, '#15803d', { w: 700 }); T(g, v, W - 80, y + 62, 44, '#777', { align: 'right', mono: 1 }); g.globalAlpha = 1; } });
      const a = Math.min(1, Math.max(0, k * 6 - 4.2)); if (a > 0) { g.globalAlpha = a; box(g, 50, 784, W - 100, 196, 34, '#ecfdf3', GREEN, 6);
        T(g, 'Value', 100, 846, 40, '#15803d', { w: 700 }); T(g, '5,900 DH', 100, 940, 76, '#141414', { w: 700, mono: 1 }); T(g, 'Price', W - 100, 846, 40, '#15803d', { w: 700, align: 'right' }); T(g, '990 DH', W - 100, 940, 76, '#16a34a', { w: 700, align: 'right', mono: 1 });
        T(g, '→', W / 2, 930, 70, '#15803d', { w: 700, align: 'center' }); g.globalAlpha = 1; }
    }
  });
}

// ---- the 4 problem boxes {n: boxes shown, hl: highlighted index}
const SUB = ['علاش نتا؟', 'شكون كيشوفك؟', 'شكون مهتم؟', 'علاش ما كيبيعش؟'];
export function sections() {
  return panel(3.3, 3.3, 1000, (g, W, H, o) => { const n = o.n ?? 4;
    for (let i = 0; i < 4; i++) { if (i >= n) continue; const x = 20 + (i % 2) * 490, y = 20 + Math.floor(i / 2) * 490, [name, col] = SECTIONS[i], hl = o.hl === i, dim = o.hl != null && o.hl >= 0 && !hl;
      g.save(); g.globalAlpha = dim ? 0.5 : 1;
      box(g, x, y, 470, 470, 40, col + (hl ? 'ff' : 'cc')); g.shadowBlur = 0;
      T(g, '0' + (i + 1), x + 40, y + 120, 100, 'rgba(255,255,255,.95)', { w: 700, mono: 1 });
      T(g, name, x + 40, y + 300, i === 0 ? 60 : 66, '#fff', { w: 700 }); T(g, SUB[i], x + 430, y + 400, 40, 'rgba(255,255,255,.9)', { w: 700, align: 'right', dir: 'rtl' }); g.restore(); } });
}

// ---- light card helpers
const CARD = '#ffffff', LINE = '#ebe5d9', INK = '#141414', MUTED = '#7a7266';
const card = (g, x, y, w, h, r = 34, fill = CARD, stroke = LINE, lw = 3) => box(g, x, y, w, h, r, fill, stroke, lw);

// ---- p1: three identical sellers {k reveal, q question pulse}
export function compare() {
  return panel(3.2, 3.0, 1000, (g, W, H, o) => { const k = o.k || 0;
    ['You', 'Competitor A', 'Competitor B'].forEach((nm, i) => { const a = Math.min(1, Math.max(0, k * 3 - i)); if (!a) return; g.globalAlpha = a; const y = 30 + i * 300;
      card(g, 20, y, W - 40, 270, 34, CARD, i ? LINE : '#f59e0b', i ? 3 : 7);
      g.fillStyle = ['#f59e0b', '#c9c2b5', '#c9c2b5'][i]; g.beginPath(); g.arc(130, y + 135, 70, 0, 7); g.fill(); T(g, nm[0], 130, y + 160, 70, '#fff', { w: 700, align: 'center' });
      T(g, nm, 240, y + 100, 46, INK, { w: 700 }); T(g, 'Marketing services', 240, y + 160, 34, MUTED); T(g, '2,000 DH · ★ 4.8', 240, y + 220, 34, INK, { mono: 1 }); g.globalAlpha = 1; });
    if (o.q) { g.save(); g.globalAlpha = Math.min(1, o.q); [210, 510, 810].forEach(y => T(g, '?', W - 110, y, 170, '#f59e0b', { w: 700, align: 'center' })); g.restore(); } });
}

// ---- p1b turn: a feed where your post is invisible {k scroll}
export function feed() {
  return panel(2.4, 3.6, 800, (g, W, H, o) => { card(g, 0, 0, W, H, 60, CARD, LINE, 4); T(g, 'Feed', 50, 90, 44, INK, { w: 700 });
    g.save(); rr(g, 0, 120, W, H - 120, 0); g.clip(); const off = (o.k || 0) * 520;
    const cols = ['#ffd6d6', '#d6e8ff', '#fff1c2', '#d8f5df', '#ecdcff', '#ffe0c7'];
    for (let i = 0; i < 6; i++) { const y = 130 + i * 260 - off, me = i === 2;
      if (me) { g.setLineDash([16, 12]); box(g, 30, y, W - 60, 230, 26, '#f6f3ec', '#cfc8ba', 4); g.setLineDash([]); T(g, 'You', 60, y + 70, 36, '#aaa196', { w: 700 }); T(g, '👁 0 views', 60, y + 190, 42, RED, { w: 700 }); }
      else { box(g, 30, y, W - 60, 230, 26, cols[i]); T(g, '♥ ' + fmt(1200 + i * 3170), 60, y + 190, 36, INK, { w: 700 }); } }
    g.restore(); });
}

// ---- p2: viral video vs dead video {k}
export function videos() {
  return panel(3.3, 3.0, 1000, (g, W, H, o) => { const k = o.k || 0;
    [0, 1].forEach(i => { const x = 20 + i * 490, win = i === 0; const a = Math.min(1, Math.max(0, k * 4 - i * 0.6)); if (!a) return; g.globalAlpha = a;
      card(g, x, 20, 470, 760, 40, win ? '#eef5ff' : '#f3f1ec', win ? '#3b82f6' : LINE, win ? 7 : 3);
      g.fillStyle = win ? '#3b82f6' : '#c5beb2'; g.beginPath(); g.moveTo(x + 200, 300); g.lineTo(x + 200, 440); g.lineTo(x + 315, 370); g.fill();
      const v = win ? 1.2e6 * Math.pow(Math.min(1, k * 1.2), 2) : 12 * Math.min(1, k * 2);
      T(g, win && v > 1e5 ? (v / 1e6).toFixed(1) + 'M' : fmt(v), x + 235, 640, 100, win ? INK : '#b3ab9e', { w: 700, align: 'center', mono: 1 });
      T(g, 'views', x + 235, 705, 36, MUTED, { align: 'center' });
      g.globalAlpha = 1; T(g, win ? '🔥 كيكسر' : '💀 كيموت', x + 235, 885, 58, win ? '#2563eb' : '#9c9488', { w: 700, align: 'center', dir: 'rtl' }); });
  });
}

// ---- p2b: attention without clients {k, x}
export function noClients() {
  return panel(3.2, 3.0, 1000, (g, W, H, o) => { const k = o.k || 0;
    [['♥ Likes', 2340], ['👁 Views', 48200], ['+ Followers', 860]].forEach(([l, v], i) => { const a = Math.min(1, Math.max(0, k * 4 - i)); if (!a) return; g.globalAlpha = a;
      card(g, 20, 20 + i * 190, W - 40, 165, 32); T(g, l, 60, 120 + i * 190, 46, INK, { w: 700 }); T(g, fmt(v * Math.min(1, a * 1.2)), W - 60, 125 + i * 190, 66, INK, { w: 700, align: 'right', mono: 1 }); g.globalAlpha = 1; });
    if (o.x) { g.save(); g.globalAlpha = Math.min(1, o.x); card(g, 20, 620, W - 40, 220, 36, '#fff0f0', RED, 8);
      T(g, '💰 Clients', 60, 750, 58, '#c81e28', { w: 700 }); T(g, '0', W - 80, 778, 150, RED, { w: 700, align: 'right', mono: 1 }); g.restore(); } });
}

// ---- p3: scorecard → qualified leads {k}
export function funnel() {
  return panel(3.2, 3.2, 1000, (g, W, H, o) => { const k = o.k || 0;
    card(g, 20, 20, W - 40, 390, 36, CARD, '#22c55e', 6); T(g, 'What’s your marketing score?', W / 2, 100, 42, INK, { w: 700, align: 'center' });
    const sc = Math.round(78 * Math.min(1, k * 1.6)); g.lineCap = 'round'; g.strokeStyle = '#e3efe6'; g.lineWidth = 34; g.beginPath(); g.arc(W / 2, 340, 160, Math.PI, 0); g.stroke();
    g.strokeStyle = '#22c55e'; g.beginPath(); g.arc(W / 2, 340, 160, Math.PI, Math.PI * (1 + Math.max(0.01, sc / 100))); g.stroke(); g.lineCap = 'butt'; T(g, String(sc), W / 2, 335, 96, INK, { w: 700, align: 'center', mono: 1 });
    T(g, '▼', W / 2, 475, 50, '#22c55e', { align: 'center' });
    const n = Math.floor(37 * Math.max(0, Math.min(1, k * 1.4 - 0.25)));
    card(g, 20, 500, W - 40, 470, 36); T(g, 'Qualified leads', 60, 580, 42, INK, { w: 700 }); T(g, String(n), W - 60, 585, 74, '#16a34a', { w: 700, align: 'right', mono: 1 });
    for (let i = 0; i < Math.min(n, 30); i++) { g.fillStyle = i % 4 === 0 ? '#22c55e' : '#9be3b5'; g.beginPath(); g.arc(85 + (i % 10) * 92, 680 + Math.floor(i / 10) * 95, 30, 0, 7); g.fill(); } });
}

// ---- mistake: price dropping {k, x}
export function priceTag() {
  return panel(3.0, 3.0, 1000, (g, W, H, o) => { const k = o.k || 0, steps = [990, 690, 490, 290], i = Math.min(3, Math.floor(k * 4));
    card(g, 60, 80, W - 120, 640, 50); g.fillStyle = '#e9e3d6'; g.beginPath(); g.arc(W / 2, 150, 26, 0, 7); g.fill();
    T(g, 'Coaching 1:1', W / 2, 260, 52, INK, { w: 700, align: 'center' });
    for (let j = 0; j < i; j++) { const y = 330 + j * 56; T(g, steps[j] + ' DH', W / 2, y, 40, '#aaa196', { align: 'center', mono: 1 }); g.fillStyle = RED; g.fillRect(W / 2 - 100, y - 14, 200, 4); }
    T(g, steps[i] + ' DH', W / 2, 640, 140, i ? RED : INK, { w: 700, align: 'center', mono: 1 });
    if (i) T(g, '↓', 150, 640, 120, RED, { w: 700, align: 'center' });
    if (o.x) { const s = Math.min(1, o.x); g.save(); g.translate(W / 2, 860); g.rotate(-0.12); g.scale(1 + 1.5 * (1 - s), 1 + 1.5 * (1 - s)); g.globalAlpha = s; box(g, -330, -95, 660, 190, 30, '#fff0f0', RED, 12); T(g, 'الغلطة', 0, 40, 120, RED, { w: 700, align: 'center', dir: 'rtl' }); g.restore(); } });
}

// ---- hormozi: price ↓ (X) vs value ↑ (fills) {x, v}
export function valueEq() {
  return panel(3.2, 2.8, 1000, (g, W, H, o) => {
    card(g, 20, 20, W - 40, 340, 40, '#fff5f5', '#f3c9cc', 4); T(g, 'Price', 70, 150, 72, INK, { w: 700 }); T(g, '↓', 70, 290, 120, RED, { w: 700 }); T(g, 'نقص الثمن', W - 70, 290, 64, '#c81e28', { w: 700, align: 'right', dir: 'rtl' });
    if (o.x) bigX(g, W / 2 + 120, 190, 260, Math.min(1, o.x));
    const v = o.v || 0; card(g, 20, 400, W - 40, 450, 40, '#faf5ff', '#a855f7', 7); T(g, 'Value', 70, 520, 72, INK, { w: 700 }); T(g, '↑', W - 90, 530, 110, '#9333ea', { w: 700, align: 'center' });
    box(g, 70, 600, W - 140, 90, 45, '#ece3f9'); if (v > 0.01) box(g, 70, 600, (W - 140) * v, 90, 45, '#a855f7');
    T(g, 'زيد فالقيمة', W / 2, 800, 64, INK, { w: 700, align: 'center', dir: 'rtl' }); });
}

// ---- soft contact shadow behind any panel/book (child plane, follows the object)
let SH = null;
function shadowTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.filter = 'blur(22px)'; g.fillStyle = 'rgba(70,45,10,1)'; rr(g, 48, 48, 160, 160, 24); g.fill(); const t = new THREE.CanvasTexture(c); return t; }
export function withShadow(m, w, h, o = {}) { SH ||= shadowTex();
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, h * 1.6), new THREE.MeshBasicMaterial({ map: SH, transparent: true, opacity: o.op ?? 0.32, depthWrite: false, toneMapped: false }));
  s.position.set(o.dx ?? 0.12, o.dy ?? -0.28, o.dz ?? -0.35); s.renderOrder = -1; (o.parent || m).add(s); return m; }

// ---- paper backdrop: warm radial gradient + light grid
function paper(scene) {
  const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d');
  const gr = g.createRadialGradient(1024, 900, 100, 1024, 1024, 1300); gr.addColorStop(0, '#fffdf8'); gr.addColorStop(0.55, '#f4eee3'); gr.addColorStop(1, '#e6dccb'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 2048);
  g.strokeStyle = 'rgba(60,40,10,.07)'; g.lineWidth = 2; for (let x = 0; x <= 2048; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 2048); g.moveTo(0, x); g.lineTo(2048, x); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, CY, -3); scene.add(m); return m;
}

export function build(stage) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf1ebe0); scene.environment = stage.skyEnv('paper', ['#ffffff', '#f4eee3', '#cfc2ab']);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9cdb8, 2.2)); const key = new THREE.DirectionalLight(0xfff4e0, 2.4); key.position.set(3, 6, 8); scene.add(key);
  paper(scene);
  const add = (m, o) => { scene.add(m); const p = m.geometry.parameters; withShadow(m, p.width, p.height, o); return m; };
  const P = { win: add(claudeWin()), sections: add(sections(), { op: 0.25 }), compare: add(compare()), feed: add(feed()), videos: add(videos()), noClients: add(noClients()), funnel: add(funnel()), price: add(priceTag()), valueEq: add(valueEq()),
    tags: BOOKS.map(b => { const t = tag(b[2], SECTIONS[b[3]][1]); scene.add(t); return t; }) };
  const books = BOOKS.map((_, i) => { const g = book(i); scene.add(g); withShadow(g, g.userData.w, 1.5, { op: 0.4, dz: -0.3 }); return g; });
  const tunnel = Array.from({ length: 21 }, (_, k) => { const g = book(k % 7); scene.add(g); return g; });   // hook fly-through clones
  const shelves = SECTIONS.map(s => { const g = shelf(s[1], s === SECTIONS[3] ? 2.2 : 3.2); scene.add(g); return g; });
  const lock = K.padlock(0.13, 0x8b5cf6); lock.visible = false; scene.add(lock);
  const dust = new THREE.Object3D(); return { scene, dust, P, books, shelves, lock, tunnel };
}
