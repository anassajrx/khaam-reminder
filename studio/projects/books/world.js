// «7 كتوب فـ Claude» — dark data void + real 3D books (cover photos), a Claude-style skills window, colored shelves,
// 4 problem boxes with a 3D padlock, and small canvas panels per idea. Panels: userData.draw(o) (memoised).
import * as K from '../../engine/kit3d.js';
import * as PH from '../../engine/components/photo.js';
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
  const back = new THREE.MeshStandardMaterial({ color: 0x1b1e26, roughness: 0.6 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), [pages, spine, pages, pages, cover, back]);
  const g = new THREE.Group(); g.add(m); g.userData.w = w; g.visible = false; return g;
}

// ---- 3D shelf: colored glowing plank
export function shelf(color, w = 3.2) {
  const g = new THREE.Group();
  const plank = K.rbox(w, 0.16, 0.9, 0.05, new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.8), roughness: 0.35, metalness: 0.1, emissive: new THREE.Color(color), emissiveIntensity: 0.25 }));
  g.add(plank);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), toneMapped: false })); edge.position.set(0, 0.085, 0.45); g.add(edge);
  g.visible = false; return g;
}

// ---- name tag under a book
export function tag(text, color) {
  return panel(1.5, 0.3, 500, (g, W, H) => { box(g, 4, 4, W - 8, H - 8, (H - 8) / 2, 'rgba(12,14,20,.92)', color, 5); T(g, text, W / 2, H / 2 + 12, 34, '#fff', { w: 700, align: 'center', mono: 1 }); });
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
function bubbleUser(g, W, y, s) { g.font = `700 34px ${FONT}`; const w = g.measureText(s).width + 60; box(g, W - 50 - w, y, w, 76, 30, '#2b2d33'); T(g, s, W - 80, y + 50, 34, '#fff', { w: 700, align: 'right', dir: 'rtl' }); }
function asst(g, y, s, col = '#222', size = 32, w = 400) { star(g, 72, y - 12, 14); return T(g, s, 104, y, size, col, { w }); }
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
    if (mode === 'generic') {
      bubbleUser(g, W, 150, 'كيفاش نزيد فالمبيعات؟');
      const L = ['Here are some tips to grow your sales:', '1. Post consistently on social media', '2. Know your target audience', '3. Offer great customer service', '4. Use hashtags and engage'];
      L.forEach((s, i) => { if (k * 5 > i) (i ? T(g, s, 104, 330 + i * 70, 32, '#666') : asst(g, 330, s, '#222', 32, 700)); });
      if (o.x) { g.save(); g.globalAlpha = Math.min(1, o.x); box(g, 60, 680, W - 120, 120, 26, 'rgba(255,59,69,.1)', RED, 5); T(g, 'نصائح عامة = ما كتنفع حتى واحد', W / 2, 760, 46, RED, { w: 700, align: 'center', dir: 'rtl' }); g.restore(); bigX(g, W / 2, 470, 260, Math.min(1, o.x) * 0.85); }
    } else if (mode === 'framework') {
      bubbleUser(g, W, 150, 'كيفاش نزيد فالمبيعات؟');
      asst(g, 330, 'Applying: Obviously Awesome', ORANGE, 36, 700);
      const L = ['① Competitive alternatives → ChatGPT, freelancers', '② Unique attributes → Darija + done-for-you', '③ Value → first client in 14 days', '④ Best-fit customer → coaches, 1-5 people', '⑤ Market category → "AI growth partner"'];
      L.forEach((s, i) => { const a = Math.min(1, Math.max(0, k * 5.5 - i)); if (a > 0) { g.globalAlpha = a; box(g, 60, 370 + i * 96, W - 120, 80, 18, '#fff', '#e6dfd0', 2); T(g, s, 84, 422 + i * 96, 30, '#222', { w: i === 2 ? 700 : 400 }); g.globalAlpha = 1; } });
    } else if (mode === 'offer') {
      bubbleUser(g, W, 140, 'هادا الـ offer ديالي: Coaching · 990 DH');
      asst(g, 300, 'Applying: $100M Offers — value stack', ORANGE, 34, 700);
      const L = [['Dream outcome: 10 clients in 30 days', '2,000 DH'], ['Bonus: 30 ready-to-post scripts', '1,500 DH'], ['Done-with-you weekly calls', '2,400 DH'], ['Guarantee: results or refund', 'priceless']];
      L.forEach(([s, v], i) => { const a = Math.min(1, Math.max(0, k * 6 - i)); if (a > 0) { g.globalAlpha = a; box(g, 60, 340 + i * 92, W - 120, 78, 18, '#fff', '#e6dfd0', 2); T(g, '✓ ' + s, 84, 392 + i * 92, 30, '#1a7a46', { w: 700 }); T(g, v, W - 84, 392 + i * 92, 30, '#777', { align: 'right', mono: 1 }); g.globalAlpha = 1; } });
      const a = Math.min(1, Math.max(0, k * 6 - 4.2)); if (a > 0) { g.globalAlpha = a; box(g, 60, 730, W - 120, 160, 30, '#1f2a1f', GREEN, 5);
        T(g, 'Value', 110, 790, 30, '#9fd8b4'); T(g, '5,900+ DH', 110, 860, 60, '#fff', { w: 700, mono: 1 }); T(g, 'Price', W - 110, 790, 30, '#9fd8b4', { align: 'right' }); T(g, '990 DH', W - 110, 860, 60, GREEN, { w: 700, align: 'right', mono: 1 }); g.globalAlpha = 1; }
    }
  }, { dimWhite: 0.8 });
}

// ---- the 4 problem boxes {n: boxes shown, hl: highlighted index}
const SUB = ['علاش نتا؟', 'شكون كيشوفك؟', 'شكون مهتم؟', 'علاش ما كيبيعش؟'];
export function sections() {
  return panel(3.3, 3.3, 1000, (g, W, H, o) => { const n = o.n ?? 4;
    for (let i = 0; i < 4; i++) { if (i >= n) continue; const x = 20 + (i % 2) * 490, y = 20 + Math.floor(i / 2) * 490, [name, col] = SECTIONS[i], hl = o.hl === i, dim = o.hl != null && o.hl >= 0 && !hl;
      g.save(); g.globalAlpha = dim ? 0.35 : 1; if (hl) { g.shadowColor = col; g.shadowBlur = 50; }
      box(g, x, y, 470, 470, 40, col + (hl ? 'ff' : 'cc')); g.shadowBlur = 0;
      T(g, '0' + (i + 1), x + 40, y + 120, 100, 'rgba(255,255,255,.95)', { w: 700, mono: 1 });
      T(g, name, x + 40, y + 300, i === 0 ? 60 : 66, '#fff', { w: 700 }); T(g, SUB[i], x + 430, y + 400, 40, 'rgba(255,255,255,.9)', { w: 700, align: 'right', dir: 'rtl' }); g.restore(); } });
}

// ---- p1: three identical sellers {k reveal, q question pulse}
export function compare() {
  return panel(3.2, 3.0, 1000, (g, W, H, o) => { const k = o.k || 0;
    ['You', 'Competitor A', 'Competitor B'].forEach((nm, i) => { const a = Math.min(1, Math.max(0, k * 3 - i)); if (!a) return; g.globalAlpha = a; const y = 30 + i * 300;
      box(g, 20, y, W - 40, 270, 34, i ? '#1b1f2a' : '#222a3d', i ? '#3a4152' : '#f59e0b', i ? 3 : 6);
      g.fillStyle = ['#f59e0b', '#7c8599', '#7c8599'][i]; g.beginPath(); g.arc(130, y + 135, 70, 0, 7); g.fill(); T(g, nm[0], 130, y + 160, 70, '#fff', { w: 700, align: 'center' });
      T(g, nm, 240, y + 100, 46, '#fff', { w: 700 }); T(g, 'Marketing services', 240, y + 160, 34, '#aab'); T(g, '2,000 DH · ★ 4.8', 240, y + 220, 34, '#dde', { mono: 1 }); g.globalAlpha = 1; });
    if (o.q) { g.save(); g.globalAlpha = Math.min(1, o.q); T(g, '?', W - 110, 210, 170, '#f59e0b', { w: 700, align: 'center' }); T(g, '?', W - 110, 510, 170, '#f59e0b', { w: 700, align: 'center' }); T(g, '?', W - 110, 810, 170, '#f59e0b', { w: 700, align: 'center' }); g.restore(); } });
}

// ---- p1b turn: a feed where your post is invisible {k scroll}
export function feed() {
  return panel(2.4, 3.6, 800, (g, W, H, o) => { box(g, 0, 0, W, H, 50, '#0f1116', '#2a2e38', 4); T(g, 'Feed', 40, 80, 40, '#fff', { w: 700 });
    g.save(); rr(g, 0, 110, W, H - 110, 0); g.clip(); const off = (o.k || 0) * 520;
    for (let i = 0; i < 6; i++) { const y = 120 + i * 260 - off, me = i === 2; const cols = ['#ff6b6b', '#4dabf7', '#ffd43b', '#51cf66', '#cc5de8', '#ff922b'];
      g.globalAlpha = me ? 0.35 : 1; box(g, 30, y, W - 60, 230, 26, me ? '#2a2d35' : cols[i]); g.globalAlpha = 1;
      if (me) { T(g, 'You', 60, y + 70, 36, '#99a', { w: 700 }); T(g, '👁 0 views', 60, y + 190, 40, RED, { w: 700 }); } else T(g, '♥ ' + fmt(1200 + i * 3170), 60, y + 190, 34, '#fff', { w: 700 }); }
    g.restore(); });
}

// ---- p2: viral video vs dead video {k}
export function videos() {
  return panel(3.3, 3.0, 1000, (g, W, H, o) => { const k = o.k || 0;
    [0, 1].forEach(i => { const x = 20 + i * 490, win = i === 0; const a = Math.min(1, Math.max(0, k * 4 - i * 0.6)); if (!a) return; g.globalAlpha = a;
      box(g, x, 20, 470, 760, 36, win ? '#13263f' : '#1a1b20', win ? '#3b82f6' : '#33363f', win ? 6 : 3);
      g.fillStyle = win ? '#3b82f6' : '#444'; g.beginPath(); g.moveTo(x + 200, 330); g.lineTo(x + 200, 450); g.lineTo(x + 300, 390); g.fill();
      const v = win ? 1.2e6 * Math.pow(Math.min(1, k * 1.2), 2) : 12 * Math.min(1, k * 2);
      T(g, win ? (v > 1e5 ? (v / 1e6).toFixed(1) + 'M' : fmt(v)) : fmt(v), x + 235, 650, 92, win ? '#fff' : '#777', { w: 700, align: 'center', mono: 1 });
      T(g, 'views', x + 235, 715, 36, win ? '#9cc3ff' : '#666', { align: 'center' });
      g.globalAlpha = 1; T(g, win ? '🔥 كيكسر' : '💀 كيموت', x + 235, 880, 56, win ? '#7fb2ff' : '#888', { w: 700, align: 'center', dir: 'rtl' }); });
  });
}

// ---- p2b: attention without clients {k, x}
export function noClients() {
  return panel(3.2, 3.0, 1000, (g, W, H, o) => { const k = o.k || 0;
    [['♥ Likes', 2340], ['👁 Views', 48200], ['+ Followers', 860]].forEach(([l, v], i) => { const a = Math.min(1, Math.max(0, k * 4 - i)); if (!a) return; g.globalAlpha = a;
      box(g, 20, 20 + i * 190, W - 40, 165, 30, '#1b1f2a', '#3a4152', 3); T(g, l, 60, 120 + i * 190, 44, '#cfd6e6', { w: 700 }); T(g, fmt(v * Math.min(1, a * 1.2)), W - 60, 125 + i * 190, 64, '#fff', { w: 700, align: 'right', mono: 1 }); g.globalAlpha = 1; });
    if (o.x) { g.save(); g.globalAlpha = Math.min(1, o.x); g.shadowColor = RED; g.shadowBlur = 40; box(g, 20, 620, W - 40, 220, 34, 'rgba(255,59,69,.15)', RED, 7); g.shadowBlur = 0;
      T(g, '💰 Clients', 60, 750, 56, '#ffb3b7', { w: 700 }); T(g, '0', W - 80, 775, 150, RED, { w: 700, align: 'right', mono: 1 }); g.restore(); } });
}

// ---- p3: scorecard → qualified leads {k}
export function funnel() {
  return panel(3.2, 3.2, 1000, (g, W, H, o) => { const k = o.k || 0;
    box(g, 20, 20, W - 40, 380, 34, '#0f2418', '#22c55e', 5); T(g, 'What’s your marketing score?', W / 2, 100, 42, '#fff', { w: 700, align: 'center' });
    const sc = Math.round(78 * Math.min(1, k * 1.6)); g.strokeStyle = '#25412f'; g.lineWidth = 30; g.beginPath(); g.arc(W / 2, 330, 160, Math.PI, 0); g.stroke();
    g.strokeStyle = '#22c55e'; g.beginPath(); g.arc(W / 2, 330, 160, Math.PI, Math.PI * (1 + sc / 100)); g.stroke(); T(g, String(sc), W / 2, 330, 90, '#fff', { w: 700, align: 'center', mono: 1 });
    T(g, '▼', W / 2, 470, 50, '#22c55e', { align: 'center' });
    const n = Math.floor(37 * Math.max(0, Math.min(1, k * 1.4 - 0.25)));
    box(g, 20, 500, W - 40, 470, 34, '#14171f', '#2c3340', 3); T(g, 'Qualified leads', 60, 580, 40, '#cfd6e6', { w: 700 }); T(g, String(n), W - 60, 585, 70, '#22c55e', { w: 700, align: 'right', mono: 1 });
    for (let i = 0; i < Math.min(n, 30); i++) { g.fillStyle = i % 4 === 0 ? '#22c55e' : '#3e8f5c'; g.beginPath(); g.arc(85 + (i % 10) * 92, 680 + Math.floor(i / 10) * 95, 30, 0, 7); g.fill(); } });
}

// ---- mistake: price dropping {k, x}
export function priceTag() {
  return panel(3.0, 3.0, 1000, (g, W, H, o) => { const k = o.k || 0, steps = [990, 690, 490, 290], i = Math.min(3, Math.floor(k * 4));
    box(g, 60, 80, W - 120, 640, 50, '#f4f1ea'); g.fillStyle = '#0b0d12'; g.beginPath(); g.arc(W / 2, 150, 26, 0, 7); g.fill();
    T(g, 'Coaching 1:1', W / 2, 260, 50, '#333', { w: 700, align: 'center' });
    for (let j = 0; j < i; j++) { const y = 330 + j * 56; T(g, steps[j] + ' DH', W / 2, y, 40, '#999', { align: 'center', mono: 1 }); g.fillStyle = '#c00'; g.fillRect(W / 2 - 100, y - 14, 200, 4); }
    T(g, steps[i] + ' DH', W / 2, 640, 140, i ? RED : '#111', { w: 700, align: 'center', mono: 1 });
    if (i) T(g, '↓', 150, 640, 120, RED, { w: 700, align: 'center' });
    if (o.x) { const s = Math.min(1, o.x); g.save(); g.translate(W / 2, 860); g.rotate(-0.12); g.scale(1 + 1.5 * (1 - s), 1 + 1.5 * (1 - s)); g.globalAlpha = s; box(g, -330, -95, 660, 190, 30, 'rgba(255,59,69,.12)', RED, 12); T(g, 'الغلطة', 0, 40, 120, RED, { w: 700, align: 'center', dir: 'rtl' }); g.restore(); } });
}

// ---- hormozi: price ↓ (X) vs value ↑ (fills) {x, v}
export function valueEq() {
  return panel(3.2, 2.8, 1000, (g, W, H, o) => {
    box(g, 20, 20, W - 40, 340, 36, '#1d1416', '#5a2a30', 4); T(g, 'Price', 70, 150, 70, '#ffb3b7', { w: 700 }); T(g, '↓', 70, 290, 120, RED, { w: 700 }); T(g, 'نقص الثمن', W - 70, 290, 64, '#ffb3b7', { w: 700, align: 'right', dir: 'rtl' });
    if (o.x) bigX(g, W / 2 + 120, 190, 260, Math.min(1, o.x));
    const v = o.v || 0; box(g, 20, 400, W - 40, 450, 36, '#1a1426', '#a855f7', 6); T(g, 'Value', 70, 520, 70, '#e2c7ff', { w: 700 }); T(g, '↑', W - 90, 530, 110, '#c084fc', { w: 700, align: 'center' });
    box(g, 70, 600, W - 140, 90, 45, '#2d2240'); if (v > 0.01) { g.save(); g.shadowColor = '#a855f7'; g.shadowBlur = 30; box(g, 70, 600, (W - 140) * v, 90, 45, '#a855f7'); g.restore(); }
    T(g, 'زيد فالقيمة', W / 2, 800, 64, '#fff', { w: 700, align: 'center', dir: 'rtl' }); });
}

export function build(stage) {
  const V = PH.dataVoid(stage); const scene = V.scene;
  const add = m => { scene.add(m); return m; };
  const P = { win: add(claudeWin()), sections: add(sections()), compare: add(compare()), feed: add(feed()), videos: add(videos()), noClients: add(noClients()), funnel: add(funnel()), price: add(priceTag()), valueEq: add(valueEq()),
    tags: BOOKS.map(b => add(tag(b[2], SECTIONS[b[3]][1]))) };
  const books = BOOKS.map((_, i) => add(book(i)));
  const shelves = SECTIONS.map(s => add(shelf(s[1], s === SECTIONS[3] ? 2.2 : 3.2)));
  const lock = K.padlock(0.13, 0x8b5cf6); lock.visible = false; scene.add(lock);
  const fill = new THREE.DirectionalLight(0xffffff, 1.6); fill.position.set(0, 4, 10); scene.add(fill);
  return { scene, floor: V.floor, dust: V.dust, P, books, shelves, lock };
}
