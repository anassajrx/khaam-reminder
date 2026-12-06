// «/human» — one stage: a dark data void (grid floor, dust, rim light) + full-frame photo plates (AI-generated stills)
// + floating canvas panels (paper pages, detector gauge, real screenshots, chat UI, skill file…). Panels: userData.draw(o) (memoised).
import * as K from '../../engine/kit3d.js';
import * as PH from '../../engine/components/photo.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
export const CY = 2.3;                              // stage centre height
export const IM = {};                               // images, filled by film.html before init
export async function loadImages(map) { await Promise.all(Object.entries(map).map(async ([k, url]) => { const im = new Image(); im.src = url; await im.decode(); IM[k] = im; })); }
export const BRAND = { name: '@anass.savvy', color: '#1d2b4f',
  logo: (c = '#1d2b4f') => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="${c}"/><text x="50" y="68" text-anchor="middle" font-family="Readex, sans-serif" font-weight="700" font-size="54" fill="#f7b928">A</text></svg>` };
const FONT = K.FONT, MONO = '"DejaVu Sans Mono", monospace';
const rr = (g, x, y, w, h, r) => { K.roundRect(g, x, y, w, h, r); };

// generic canvas panel
export function panel(w, h, px, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: !o.noDepth }));
  m.userData = { key: null, g, c, draw(s = {}) { const k = JSON.stringify(s); if (k === m.userData.key) return; m.userData.key = k; g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, s); t.needsUpdate = true; } };
  if (o.dimWhite) m.material.color.setScalar(o.dimWhite);
  m.userData.draw({}); m.visible = false; return m;
}

// word-wrapped paragraph with per-word styling (style(word, i) → {bg, col, strike})
function para(g, text, x, y, maxW, lh, font, col, style = () => null) {
  g.font = font; const words = text.split(' '); let cx = x, cy = y; const sp = g.measureText(' ').width;
  words.forEach((w, i) => { const ww = g.measureText(w).width; if (cx + ww > x + maxW) { cx = x; cy += lh; }
    const s = style(w, i); if (s?.bg) { g.fillStyle = s.bg; rr(g, cx - 4, cy - lh * 0.72, ww + 8, lh * 0.95, 6); g.fill(); g.fillStyle = s.line || '#e5383b'; g.fillRect(cx - 2, cy + lh * 0.16, ww + 4, 4); }
    g.fillStyle = s?.col || col; g.fillText(w, cx, cy); if (s?.strike) { g.strokeStyle = '#e5383b'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 4, cy - lh * 0.28); g.lineTo(cx + ww * s.strike + 4, cy - lh * 0.28); g.stroke(); }
    cx += ww + sp; });
  return cy;
}

export const AI_TEXT = 'Furthermore, it is important to note that this chapter delves into the rich tapestry of factors — highlighting a pivotal shift in how students navigate an ever-evolving academic landscape. Moreover, these findings underscore the crucial role of feedback.';
export const HUMAN_TEXT = 'I spent two weeks reading these papers, and honestly the results surprised me. Most students I talked to don’t trust the detectors at all. So here is what I found, in plain words, with the numbers that matter.';
export const AIW = ['Furthermore,', 'important', 'note', 'delves', 'tapestry', '—', 'pivotal', 'navigate', 'ever-evolving', 'landscape.', 'Moreover,', 'underscore', 'crucial'];

// paper page: {mode:'ai'|'human', hl: n highlighted, typed: 0..1, stamp: 0..1, title}
export function paper() {
  return panel(2.6, 3.4, 900, (g, W, H, o) => {
    g.fillStyle = '#f8f5ee'; rr(g, 0, 0, W, H, 18); g.fill(); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, H - 8, W, 8);
    g.fillStyle = '#1a1a1a'; g.font = `700 40px ${FONT}`; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText(o.title || 'Chapter 2 — Literature Review', 60, 110);
    g.fillStyle = '#d9d3c4'; g.fillRect(60, 135, W - 120, 3);
    let text = o.mode === 'human' ? HUMAN_TEXT : AI_TEXT; if (o.typed != null) text = text.slice(0, Math.round(text.length * o.typed));
    let n = 0; const y = para(g, text, 60, 210, W - 120, 56, `400 34px ${FONT}`, '#2b2b2b', (w) => { if (o.mode !== 'human' && AIW.includes(w) && n++ < (o.hl || 0)) return { bg: 'rgba(229,56,59,.22)', col: '#b3121b' }; return null; });
    if (o.typed != null && o.typed < 1 && Math.floor((o.t || 0) * 2.5) % 2 === 0) { g.fillStyle = '#1d6fff'; g.fillRect(60 + 0, y + 20, 0, 0); }
    for (let i = 0; i < 6; i++) { g.fillStyle = '#e4dfd2'; g.fillRect(60, Math.max(y + 90, 760) + i * 56, (W - 120) * (0.6 + 0.4 * ((i * 37) % 10) / 10), 18); }
    if (o.stamp) { const s = o.stamp; g.save(); g.translate(W * 0.52, H * 0.4); g.rotate(-0.24); g.scale(1 + 2.5 * (1 - s), 1 + 2.5 * (1 - s)); g.globalAlpha = Math.min(1, s * 1.4);
      g.strokeStyle = '#e5383b'; g.lineWidth = 14; rr(g, -260, -95, 520, 190, 22); g.stroke(); g.fillStyle = 'rgba(229,56,59,.08)'; g.fill(); g.fillStyle = '#e5383b'; g.font = `700 120px ${FONT}`; g.textAlign = 'center'; g.fillText('AI 98%', 0, 42);
      g.font = `700 30px ${FONT}`; g.fillText('DETECTED', 0, 82); g.restore(); }
  }, { dimWhite: 0.86 });
}

// detector gauge {v: 0..1}
export function gauge() {
  return panel(3.0, 2.2, 1000, (g, W, H, o) => {
    const v0 = o.v ?? 0.5; g.fillStyle = 'rgba(10,16,32,.86)'; rr(g, 0, 0, W, H, 40); g.fill(); g.strokeStyle = 'rgba(79,227,255,.6)'; g.lineWidth = 4; rr(g, 2, 2, W - 4, H - 4, 40); g.stroke();
    g.fillStyle = '#9fb3d9'; g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText('AI DETECTOR', W / 2, 80);
    const cx = W / 2, cy = H * 0.78, R = W * 0.36;
    for (let i = 0; i < 60; i++) { const a = Math.PI + (i / 59) * Math.PI, k = i / 59; g.strokeStyle = k < 0.4 ? '#1fd17a' : k < 0.65 ? '#f7b928' : '#ff3b45'; g.globalAlpha = 0.35 + 0.65 * (k <= v0 ? 1 : 0.2); g.lineWidth = 26;
      g.beginPath(); g.arc(cx, cy, R, a, a + Math.PI / 66); g.stroke(); } g.globalAlpha = 1;
    const a = Math.PI + v0 * Math.PI; g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 22, 0, 7); g.fill();
    g.font = `700 34px ${FONT}`; g.fillStyle = '#1fd17a'; g.fillText('HUMAN', cx - R, cy + 60); g.fillStyle = '#ff3b45'; g.fillText('AI', cx + R, cy + 60);
    g.font = `700 92px ${FONT}`; g.fillStyle = v0 < 0.4 ? '#1fd17a' : v0 < 0.65 ? '#f7b928' : '#ff3b45'; g.fillText(Math.round(v0 * 100) + '%', cx, cy - R * 0.32);
  });
}

// screenshot panel: {y: scroll px (in image px), hl:[x,y,w,h] in image px, hk: 0..1, dim}
export function shot(key, sx, sy, sw, sh, w = 3.2) {
  return panel(w, w * sh / sw, 1400, (g, W, H, o) => { const im = IM[key]; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); if (!im) return; const y0 = Math.min(im.height - sh, sy + (o.y || 0));
    g.drawImage(im, sx, y0, sw, sh, 0, 0, W, H); const s = W / sw;
    if (o.hl) { const [x, y, w2, h2] = o.hl, k = o.hk ?? 1; g.strokeStyle = '#f7b928'; g.lineWidth = 10; g.shadowColor = '#f7b928'; g.shadowBlur = 30; rr(g, (x - sx) * s, (y - y0) * s, w2 * s * k, h2 * s, 14); g.stroke(); g.shadowBlur = 0; }
    if (o.dim) { g.fillStyle = `rgba(5,8,16,${o.dim})`; g.fillRect(0, 0, W, H); } }, { dimWhite: 0.8 });
}

// two avatars «نتا / أنا» → flagged red {k: 0..1}
export function avatars() {
  return panel(3.0, 1.5, 1000, (g, W, H, o) => { const k = o.k || 0;
    [['نتا', W * 0.28], ['أنا', W * 0.72]].forEach(([n, x], i) => { const kk = Math.max(0, Math.min(1, k * 2 - i * 0.5)); const y = H * 0.42;
      g.fillStyle = '#1d2b4f'; g.beginPath(); g.arc(x, y, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = kk > 0.5 ? '#ff3b45' : '#f7b928'; g.stroke();
      g.fillStyle = '#c9d6f2'; g.beginPath(); g.arc(x, y - 30, 42, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 70, 72, 52, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#fff'; g.font = `700 52px ${FONT}`; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(n, x, H * 0.9);
      if (kk > 0.5) { g.save(); g.translate(x + 92, y - 92); g.scale(Math.min(1, (kk - 0.5) * 6), Math.min(1, (kk - 0.5) * 6)); g.fillStyle = '#ff3b45'; rr(g, -70, -36, 140, 72, 36); g.fill(); g.fillStyle = '#fff'; g.direction = 'ltr'; g.font = `700 40px ${FONT}`; g.fillText('AI ✕', 0, 14); g.restore(); } }); });
}

// glass step card {on, dim}
export function stepCard(n, title, sub) {
  return panel(2.7, 0.9, 1000, (g, W, H, o) => { g.fillStyle = o.on ? 'rgba(247,185,40,.18)' : 'rgba(255,255,255,.07)'; rr(g, 6, 6, W - 12, H - 12, 50); g.fill();
    g.strokeStyle = o.on ? '#f7b928' : 'rgba(255,255,255,.35)'; g.lineWidth = o.on ? 9 : 4; if (o.on) { g.shadowColor = '#f7b928'; g.shadowBlur = 40; } rr(g, 6, 6, W - 12, H - 12, 50); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = '#1d2b4f'; g.beginPath(); g.arc(W - 170, H / 2, 105, 0, 7); g.fill(); g.strokeStyle = '#f7b928'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#f7b928'; g.font = `700 120px ${FONT}`; g.textAlign = 'center'; g.fillText(n, W - 170, H / 2 + 42);
    g.fillStyle = '#fff'; g.textAlign = 'right'; g.direction = /^[\/a-z]/i.test(title) ? 'ltr' : 'rtl'; g.font = `700 92px ${FONT}`; g.fillText(title, W - 320, H / 2 + 10); g.direction = 'rtl';
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = `400 50px ${FONT}`; g.fillText(sub, W - 320, H / 2 + 80);
    if (o.dim) { g.fillStyle = `rgba(5,8,16,${o.dim})`; rr(g, 0, 0, W, H, 50); g.fill(); } });
}

// chat window (dark, no logo): {user, typed, reply, rk, rhl, input, menu, sel}
const MENU = ['/compact', '/review', '/skill-creator', '/init'];
export function chat() {
  return panel(3.0, 3.9, 1000, (g, W, H, o) => {
    g.fillStyle = '#262624'; rr(g, 0, 0, W, H, 44); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3; rr(g, 1, 1, W - 2, H - 2, 44); g.stroke();
    g.fillStyle = '#1f1e1d'; rr(g, 0, 0, W, 110, 44); g.fill(); g.fillRect(0, 60, W, 50);
    for (const [i, c] of ['#ff5f57', '#febc2e', '#28c840'].entries()) { g.fillStyle = c; g.beginPath(); g.arc(50 + i * 38, 55, 12, 0, 7); g.fill(); }
    g.fillStyle = '#ece9e1'; g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText('Claude', W / 2, 70); g.textAlign = 'left';
    let y = 180;
    if (o.user) { const txt = o.user.slice(0, Math.round(o.user.length * (o.typed ?? 1))); g.font = `400 36px ${FONT}`;
      const lines = []; let cur = ''; for (const w of txt.split(' ')) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > W - 260) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur);
      const bh = lines.length * 50 + 50; g.fillStyle = '#3a3936'; rr(g, 150, y, W - 190, bh, 30); g.fill(); g.fillStyle = '#f2efe8'; lines.forEach((l, i) => g.fillText(l, 180, y + 62 + i * 50)); y += bh + 40; }
    if (o.reply) { const txt = o.reply.slice(0, Math.round(o.reply.length * (o.rk ?? 1)));
      y = para(g, txt, 50, y + 30, W - 100, 52, `400 34px ${FONT}`, '#d8d4ca', (w) => (o.rhl && AIW.includes(w) ? { bg: 'rgba(229,56,59,.3)', col: '#ff9aa0' } : null)) + 40; }
    // input box
    const iy = H - 190; g.fillStyle = '#30302e'; rr(g, 40, iy, W - 80, 140, 32); g.fill(); g.strokeStyle = o.input ? '#d97757' : '#4a4945'; g.lineWidth = 4; rr(g, 40, iy, W - 80, 140, 32); g.stroke();
    g.font = `400 38px ${FONT}`; g.fillStyle = o.input ? '#fff' : '#8a877f'; const it = o.input || 'Reply to Claude…'; g.fillText(it, 80, iy + 82);
    if (o.input != null && Math.floor((o.t || 0) * 2.4) % 2 === 0) { g.fillStyle = '#d97757'; g.fillRect(84 + g.measureText(o.input || '').width, iy + 48, 4, 46); }
    g.fillStyle = '#d97757'; g.beginPath(); g.arc(W - 105, iy + 70, 38, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.fillText('↑', W - 105, iy + 84); g.textAlign = 'left';
    if (o.menu) { const mh = MENU.length * 78 + 30, my = iy - mh - 20; g.fillStyle = '#1f1e1d'; rr(g, 40, my, W - 80, mh, 28); g.fill(); g.strokeStyle = '#4a4945'; g.lineWidth = 3; rr(g, 40, my, W - 80, mh, 28); g.stroke();
      MENU.forEach((m, i) => { const yy = my + 15 + i * 78; if (i === o.sel) { g.fillStyle = '#d97757'; rr(g, 55, yy, W - 110, 70, 18); g.fill(); }
        g.fillStyle = i === o.sel ? '#fff' : '#bdb9b0'; g.font = `${i === o.sel ? 700 : 400} 38px ${MONO}`; g.fillText(m, 85, yy + 48); }); }
  });
}

// glass word token {strike}
export function token(text, size = 0.9) {
  return panel(size * Math.max(1.1, text.length * 0.2 + 0.4), size * 0.42, 900, (g, W, H, o) => {
    g.fillStyle = 'rgba(14,20,38,.82)'; rr(g, 6, 6, W - 12, H - 12, H / 2 - 6); g.fill(); g.strokeStyle = o.red ? '#ff3b45' : '#4fe3ff'; g.lineWidth = 8; g.shadowColor = g.strokeStyle; g.shadowBlur = 24; rr(g, 6, 6, W - 12, H - 12, H / 2 - 6); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = '#fff'; g.font = `700 ${Math.round(H * 0.48)}px ${FONT}`; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText(text, W / 2, H * 0.66);
    if (o.strike) { const tw = g.measureText(text).width; g.strokeStyle = '#ff3b45'; g.lineWidth = 12; g.beginPath(); g.moveTo(W / 2 - tw / 2 - 10, H * 0.5); g.lineTo(W / 2 - tw / 2 - 10 + (tw + 20) * o.strike, H * 0.5); g.stroke(); } });
}

// blocklist {k: strikes 0..4, n: rows}
export const BL = ['delve', 'tapestry', 'it’s important to note', '— (em dash)', 'pivotal', 'underscore', 'furthermore'];
export function blocklist() {
  return panel(2.7, 3.5, 1000, (g, W, H, o) => { g.fillStyle = 'rgba(12,16,30,.9)'; rr(g, 0, 0, W, H, 40); g.fill(); g.strokeStyle = '#ff3b45'; g.lineWidth = 6; rr(g, 3, 3, W - 6, H - 6, 40); g.stroke();
    g.fillStyle = '#ff3b45'; g.font = `700 54px ${FONT}`; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText('⛔ NEVER USE', 60, 110); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(60, 140, W - 120, 3);
    BL.slice(0, o.n ?? BL.length).forEach((w, i) => { const y = 230 + i * 150; g.fillStyle = '#fff'; g.font = `700 60px ${FONT}`; g.fillText(w, 100, y); const s = Math.max(0, Math.min(1, (o.k || 0) - i));
      if (s > 0) { const tw = g.measureText(w).width; g.strokeStyle = '#ff3b45'; g.lineWidth = 10; g.beginPath(); g.moveTo(90, y - 20); g.lineTo(90 + (tw + 20) * s, y - 20); g.stroke(); } }); });
}

// SKILL.md file {n: lines shown}
export const SKILL = ['---', 'name: human', 'description: rewrite my drafts', '  so they sound like me', '---', '# Rules', '- never use: delve, tapestry,', '  pivotal, underscore…', '- no em dashes', '- no “it’s important to note”', '- keep my sentence length', '- keep my own examples', '- simple words, my voice'];
export function skillFile() {
  return panel(2.8, 3.6, 1000, (g, W, H, o) => { g.fillStyle = '#15171d'; rr(g, 0, 0, W, H, 34); g.fill(); g.strokeStyle = 'rgba(79,227,255,.7)'; g.lineWidth = 5; rr(g, 3, 3, W - 6, H - 6, 34); g.stroke();
    g.fillStyle = '#20232b'; rr(g, 0, 0, W, 100, 34); g.fill(); g.fillRect(0, 60, W, 40); g.fillStyle = '#cfe3ff'; g.font = `700 40px ${MONO}`; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText('human/SKILL.md', 50, 66);
    const n = o.n ?? SKILL.length; SKILL.slice(0, Math.ceil(n)).forEach((l, i) => { const y = 180 + i * 72; g.fillStyle = '#5b6375'; g.font = `400 32px ${MONO}`; g.fillText(String(i + 1).padStart(2, ' '), 30, y);
      g.fillStyle = l.startsWith('-') || l.startsWith('  ') ? '#e7e2d6' : l.startsWith('#') ? '#f7b928' : l === '---' ? '#5b6375' : '#7fd3ff'; g.font = `400 38px ${MONO}`;
      const txt = i === Math.ceil(n) - 1 ? l.slice(0, Math.round(l.length * (1 - (Math.ceil(n) - n)))) : l; g.fillText(txt, 100, y); }); });
}

// small document card (abstract / chapter / cover letter) {glow}
export function docCard(title) {
  return panel(1.15, 1.5, 600, (g, W, H, o) => { g.fillStyle = '#f8f5ee'; rr(g, 0, 0, W, H, 16); g.fill(); if (o.glow) { g.strokeStyle = '#1fd17a'; g.lineWidth = 12; rr(g, 6, 6, W - 12, H - 12, 14); g.stroke(); }
    g.fillStyle = '#1a1a1a'; g.font = `700 50px ${FONT}`; g.textAlign = 'center'; g.direction = 'ltr'; title.split('\n').forEach((t, i) => g.fillText(t, W / 2, 110 + i * 58));
    for (let i = 0; i < 9; i++) { g.fillStyle = '#ddd6c6'; g.fillRect(50, 230 + i * 52, (W - 100) * (0.55 + 0.45 * ((i * 53) % 10) / 10), 16); }
    if (o.glow) { g.fillStyle = '#1fd17a'; g.beginPath(); g.arc(W - 70, H - 70, 44, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `700 52px ${FONT}`; g.fillText('✓', W - 70, H - 52); } }, { dimWhite: 0.86 });
}

// install bar {p: 0..1}
export function installBar() {
  return panel(2.8, 0.8, 1000, (g, W, H, o) => { const p = o.p || 0; g.fillStyle = 'rgba(12,16,30,.92)'; rr(g, 0, 0, W, H, 40); g.fill(); g.strokeStyle = p >= 1 ? '#1fd17a' : 'rgba(79,227,255,.6)'; g.lineWidth = 5; rr(g, 3, 3, W - 6, H - 6, 40); g.stroke();
    g.fillStyle = '#fff'; g.font = `700 50px ${FONT}`; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText(p >= 1 ? '✓ skill “human” installed' : 'Installing skill “human”…', 60, 105);
    g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, 60, 165, W - 120, 30, 15); g.fill(); g.fillStyle = p >= 1 ? '#1fd17a' : '#4fe3ff'; rr(g, 60, 165, Math.max(30, (W - 120) * p), 30, 15); g.fill(); });
}

export function build(stage) {
  const V = PH.dataVoid(stage); const scene = V.scene;
  // full-frame photo plates (9:16)
  const plates = {}; for (const k of ['student', 'prof', 'relief', 'campus', 'desk']) { const im = IM[k]; const tx = im ? new THREE.Texture(im) : null; if (tx) { tx.colorSpace = THREE.SRGBColorSpace; tx.needsUpdate = true; tx.anisotropy = 8; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(6.75, 12), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); m.position.set(0, CY, 0); m.visible = false; scene.add(m); plates[k] = m; }
  const add = (m) => { scene.add(m); return m; };
  const P = {
    paper: add(paper()), paper2: add(paper()), gauge: add(gauge()), avatars: add(avatars()), chat: add(chat()), block: add(blocklist()), skill: add(skillFile()), install: add(installBar()),
    arxiv: add(shot('arxiv', 0, 0, 2060, 900, 3.4)), wiki: add(shot('wiki', 480, 0, 1600, 2300, 2.7)), delve: add(shot('delve', 0, 760, 2200, 1500, 3.4)), emdash: add(shot('emdash', 0, 980, 2200, 760, 3.4)),
    steps: [['1', 'Claude', 'humanize it'], ['2', 'Wikipedia', 'Signs of AI writing'], ['3', 'skill', 'حتى واحد ما كيديرها'], ['4', '/human', 'قبل كل نص']].map(a => add(stepCard(...a))),
    tokens: ['delve', 'tapestry', 'it’s important to note', '—'].map(t => add(token(t, t === '—' ? 1.4 : 0.9))),
    docs: ['ABSTRACT', 'CHAPTER 2', 'COVER\nLETTER'].map(t => add(docCard(t))),
  };
  return { scene, floor: V.floor, dust: V.dust, plates, P };
}
