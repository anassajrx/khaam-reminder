// Realistic devices and app screens for the virus reels (layouts and colours of real apps, drawn in code, no logos).
// Every app draws inside a box (x, y, w, h) in its own pixels; put it on a laptop or phone with laptop()/iphone().
import { C, FONTS } from './config.js';
import { clamp, lerp, ease, out, back, rr, dot, line } from './rig.js';
const TAU = Math.PI * 2, UI = FONTS.ui;
export function T(g, t, x, y, size, col = '#202124', o = {}) { g.save(); g.font = `${o.w ?? 500} ${size}px ${o.font ?? UI}`; g.fillStyle = col; g.textAlign = o.align ?? 'left'; g.textBaseline = 'middle';
  if (o.maxW) { const w = g.measureText(t).width; if (w > o.maxW) { g.translate(x, y); g.scale(o.maxW / w, o.maxW / w); g.translate(-x, -y); } } g.fillText(t, x, y); g.restore(); }
const box = (g, x, y, w, h, r, fill, st, lw = 2) => { rr(g, x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (st) { g.lineWidth = lw; g.strokeStyle = st; g.stroke(); } };
const clipTo = (g, x, y, w, h, r = 0) => { rr(g, x, y, w, h, r); g.clip(); };
export const avatar = (g, x, y, r, col, letter) => { dot(g, x, y, r, col); T(g, letter, x, y + 1, r * 1.05, '#fff', { align: 'center', w: 600 }); };

// ------------------------------------------------------------------ devices
// Laptop centred at cx, screen top at y, screen w x (w * .625). k = entrance 0..1 (rises and settles). scr(g, x0, y0, w, h).
export function laptop(g, cx, y, w, scr, o = {}) {
  const h = w * .625, k = o.k ?? 1, e = back(clamp(k)); g.save();
  g.translate(cx, y + h); g.translate(0, (1 - out(clamp(k))) * 520); g.rotate((1 - e) * .08); g.scale(lerp(.7, 1, e), lerp(.7, 1, e)); g.translate(-cx, -(y + h));
  g.globalAlpha = clamp(k * 3);
  // glow behind
  if (o.glow !== false) { const gr = g.createRadialGradient(cx, y + h / 2, 50, cx, y + h / 2, w * .75); gr.addColorStop(0, o.glowCol ?? 'rgba(120,180,255,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(cx - w, y - h * .5, w * 2, h * 2); }
  const bz = w * .028, x = cx - w / 2;
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.shadowOffsetY = 20;
  box(g, x - bz, y - bz, w + bz * 2, h + bz * 1.6, 26, '#0E0F12'); g.shadowBlur = 0; g.shadowOffsetY = 0;
  box(g, x - bz, y - bz, w + bz * 2, h + bz * 1.6, 26, null, '#3A3D45', 3);
  dot(g, cx, y - bz / 2, 4, '#2A2D35'); dot(g, cx, y - bz / 2, 2, '#4A6A8A');
  g.save(); clipTo(g, x, y, w, h, 6); g.fillStyle = o.scrBg ?? '#fff'; g.fillRect(x, y, w, h); if (scr) scr(g, x, y, w, h);
  // glass reflection
  const rf = g.createLinearGradient(x, y, x + w, y + h); rf.addColorStop(0, 'rgba(255,255,255,.07)'); rf.addColorStop(.45, 'rgba(255,255,255,0)'); g.fillStyle = rf; g.fillRect(x, y, w, h); g.restore();
  // base (seen from the front, a thin wedge)
  const by = y + h + bz * .6; g.beginPath(); g.moveTo(x - bz * 2.2, by); g.lineTo(x + w + bz * 2.2, by); g.lineTo(x + w + bz * 1.2, by + 26); g.lineTo(x - bz * 1.2, by + 26); g.closePath();
  const bg = g.createLinearGradient(0, by, 0, by + 26); bg.addColorStop(0, '#C9CDD4'); bg.addColorStop(1, '#7E838C'); g.fillStyle = bg; g.fill();
  box(g, cx - 70, by, 140, 9, 4, '#9AA0A8');
  g.restore(); return { x, y, w, h };
}
// iPhone centred at (x, y), screen 390x844 scaled by s. scr(g, 0, 0, 390, 844) in phone pixels. o.k = entrance.
export function iphone(g, x, y, s, scr, o = {}) {
  const k = o.k ?? 1, e = back(clamp(k)); g.save(); g.translate(x, y + (1 - out(clamp(k))) * 700); g.rotate((o.rot ?? 0) + (1 - e) * -.15); g.scale(s * lerp(.8, 1, e), s * lerp(.8, 1, e)); g.globalAlpha = clamp(k * 3);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 50; g.shadowOffsetY = 20; box(g, -213, -440, 426, 880, 70, '#1B1C20'); g.shadowBlur = 0; g.shadowOffsetY = 0;
  box(g, -213, -440, 426, 880, 70, null, '#55585F', 4); box(g, -203, -430, 406, 860, 62, '#050506');
  g.save(); g.translate(-195, -422); clipTo(g, 0, 0, 390, 844, 54); g.fillStyle = o.scrBg ?? '#fff'; g.fillRect(0, 0, 390, 844); if (scr) scr(g, 0, 0, 390, 844);
  statusBar(g, o.dark); box(g, 135, 12, 120, 34, 17, '#000'); g.restore();
  g.restore();
}
export function statusBar(g, dark) { const col = dark ? '#fff' : '#000'; T(g, '9:41', 52, 32, 19, col, { w: 700 });
  for (let i = 0; i < 4; i++) { g.fillStyle = col; g.fillRect(286 + i * 6, 38 - i * 3, 4, 4 + i * 3); }
  box(g, 318, 25, 34, 15, 4, null, col, 1.5); g.fillStyle = col; g.fillRect(321, 28, 24, 9); }

// ------------------------------------------------------------------ Chrome-style browser
export function browser(g, x, y, w, h, o = {}) {
  g.save(); clipTo(g, x, y, w, h); const tb = 46, ab = 50;
  g.fillStyle = o.dark ? '#202124' : '#DEE1E6'; g.fillRect(x, y, w, tb + ab);
  // tabs
  const tabs = o.tabs ?? [o.title ?? 'New Tab']; tabs.forEach((t2, i) => { const tw = Math.min(260, (w - 120) / tabs.length), tx = x + 12 + i * tw;
    if (i === (o.active ?? 0)) { box(g, tx, y + 8, tw, tb, 10, o.dark ? '#35363A' : '#fff'); } else { g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(tx + tw - 1, y + 18, 1, 20); }
    dot(g, tx + 22, y + 30, 8, (o.favs ?? [])[i] ?? '#5F6368'); T(g, t2, tx + 38, y + 30, 15, o.dark ? '#E8EAED' : '#202124', { maxW: tw - 70 }); T(g, '×', tx + tw - 22, y + 30, 18, '#5F6368'); });
  T(g, '+', x + 22 + tabs.length * Math.min(260, (w - 120) / tabs.length), y + 30, 24, '#5F6368');
  // window buttons
  T(g, '—   ☐   ✕', x + w - 112, y + 22, 14, '#3C4043');
  // toolbar
  g.fillStyle = o.dark ? '#35363A' : '#fff'; g.fillRect(x, y + tb, w, ab); T(g, '←   →   ⟳', x + 16, y + tb + 25, 18, '#5F6368');
  box(g, x + 110, y + tb + 8, w - 170, 34, 17, o.dark ? '#202124' : '#F1F3F4');
  const sec = o.secure ?? true; T(g, sec ? '🔒' : '⚠', x + 128, y + tb + 26, 14, sec ? '#5F6368' : C.red);
  T(g, o.url ?? 'google.com', x + 150, y + tb + 26, 17, o.dark ? '#E8EAED' : '#202124', { maxW: w - 260 });
  dot(g, x + w - 34, y + tb + 25, 13, '#8AB4F8'); T(g, 'A', x + w - 34, y + tb + 26, 13, '#fff', { align: 'center', w: 700 });
  g.fillStyle = '#DADCE0'; g.fillRect(x, y + tb + ab - 1, w, 1);
  g.fillStyle = o.page ?? '#fff'; g.fillRect(x, y + tb + ab, w, h - tb - ab); if (o.content) { g.save(); clipTo(g, x, y + tb + ab, w, h - tb - ab); o.content(g, x, y + tb + ab, w, h - tb - ab); g.restore(); }
  g.restore();
}

// ------------------------------------------------------------------ Gmail-style inbox and open mail
// rows: [{from, subj, snip, time, unread, star, clip, hi, col}], o.newRow: 0..1 slides the first row in, o.sel row index highlighted (hover)
export function gmail(g, x, y, w, h, rows, o = {}) {
  g.save(); clipTo(g, x, y, w, h); g.fillStyle = '#F6F8FC'; g.fillRect(x, y, w, h);
  // top bar: menu, wordmark-like text, search pill, avatar
  T(g, '☰', x + 18, y + 34, 22, '#444746'); T(g, 'Mail', x + 56, y + 34, 22, '#444746', { w: 500 });
  const sx0 = o.rail === false ? x + 110 : x + 150; box(g, sx0, y + 12, w - (sx0 - x) - 80, 44, 22, '#E9EEF6'); T(g, '⌕  Search mail', sx0 + 20, y + 35, 16, '#444746');
  avatar(g, x + w - 38, y + 34, 17, '#6750A4', 'A');
  // left rail
  const narrow = o.rail === false, rw = narrow ? 64 : 150;
  if (narrow) { box(g, x + 10, y + 72, 46, 46, 14, '#C2E7FF'); T(g, '✎', x + 33, y + 96, 20, '#001D35', { align: 'center' });
    ['✉', '☆', '➤', '🗋'].forEach((ic, i) => { const yy = y + 150 + i * 46; if (!i) box(g, x + 12, yy - 15, 42, 30, 15, '#D3E3FD'); T(g, ic, x + 33, yy, 16, '#444746', { align: 'center' }); });
    if (o.count) { dot(g, x + 50, y + 140, 9, '#B3261E'); T(g, String(o.count), x + 50, y + 141, 11, '#fff', { align: 'center', w: 700 }); } }
  else { box(g, x + 12, y + 72, 124, 48, 16, '#C2E7FF'); T(g, '✎  Compose', x + 28, y + 97, 15, '#001D35', { w: 600 });
  [['Inbox', o.count ?? '3'], ['Starred'], ['Sent'], ['Drafts'], ['Spam']].forEach(([n, c], i) => { const yy = y + 146 + i * 38; if (!i) box(g, x + 6, yy - 16, rw - 10, 32, 16, '#D3E3FD');
    T(g, n, x + 26, yy, 15, '#1F1F1F', { w: i ? 400 : 700 }); if (c) T(g, String(c), x + rw - 14, yy, 14, '#1F1F1F', { align: 'right', w: 700 }); }); }
  // list panel
  const lx = x + rw, lw = w - rw - 10, ly = y + 70; box(g, lx, ly, lw, h - 80, 16, '#fff');
  T(g, '☐  ⟳  ⋮', lx + 18, ly + 26, 15, '#444746'); T(g, `1–${rows.length} of ${rows.length}`, lx + lw - 20, ly + 26, 13, '#444746', { align: 'right' });
  const tabsY = ly + 54; [['Primary', '#0B57D0'], ['Promotions', '#444746'], ['Social', '#444746']].forEach(([n, col], i) => { T(g, n, lx + 30 + i * (lw / 3), tabsY, 15, col, { w: i ? 500 : 700 }); if (!i) { g.fillStyle = col; g.fillRect(lx + 14, tabsY + 20, lw / 3 - 20, 3); } });
  g.fillStyle = '#E3E3E3'; g.fillRect(lx, tabsY + 23, lw, 1);
  const rh = o.rowH ?? 56; rows.forEach((r, i) => { let ry = tabsY + 24 + i * rh; if (o.newRow !== undefined) ry += (i === 0 ? -(1 - ease(clamp(o.newRow))) * rh : -(1 - ease(clamp(o.newRow))) * rh);
    if (i === 0 && o.newRow !== undefined && o.newRow < 1) g.globalAlpha = clamp(o.newRow * 2); 
    g.fillStyle = r.hi ? '#FDEBEC' : i === o.sel ? '#E8F0FE' : r.unread ? '#fff' : '#F2F6FC'; g.fillRect(lx, ry, lw, rh - 1);
    if (i === o.sel) { g.fillStyle = 'rgba(60,64,67,.15)'; g.fillRect(lx, ry + rh - 2, lw, 2); }
    T(g, '☐', lx + 14, ry + rh / 2, 15, '#8A8A8A'); T(g, r.star ? '★' : '☆', lx + 40, ry + rh / 2, 17, r.star ? '#F4B400' : '#8A8A8A');
    if (r.col) avatar(g, lx + 80, ry + rh / 2, 13, r.col, r.from[0]);
    const fw2 = o.fromW ?? 140, fx = lx + (r.col ? 100 : 70); T(g, r.from, fx, ry + rh / 2, 16, '#1F1F1F', { w: r.unread ? 700 : 400, maxW: fw2 });
    const sx = fx + fw2 + 10; g.save(); g.font = `${r.unread ? 700 : 400} 16px ${UI}`; const sw = g.measureText(r.subj).width; g.restore();
    T(g, r.subj, sx, ry + rh / 2 - (r.clip ? 9 : 0), 16, r.red ? '#B3261E' : '#1F1F1F', { w: r.unread ? 700 : 400, maxW: lw - (sx - lx) - 80 });
    if (r.snip && lw - (sx - lx) - sw - 90 > 70) T(g, ' – ' + r.snip, sx + Math.min(sw, lw - (sx - lx) - 80), ry + rh / 2 - (r.clip ? 9 : 0), 16, '#5E5E5E', { maxW: Math.max(0, lw - (sx - lx) - sw - 90) });
    if (r.clip) { box(g, sx, ry + rh / 2 + 4, Math.min(220, lw - (sx - lx) - 80), 22, 11, null, '#C4C7C5', 1.5); T(g, '📎 ' + r.clip, sx + 10, ry + rh / 2 + 15, 12, '#444746', { maxW: 200 }); }
    T(g, r.time ?? '', lx + lw - 16, ry + rh / 2, 13, '#1F1F1F', { align: 'right', w: r.unread ? 700 : 400 });
    if (r.heart) T(g, '❤', lx + lw - 70, ry + rh / 2, 16, '#D93025');
    g.globalAlpha = 1; g.fillStyle = '#ECECEC'; g.fillRect(lx, ry + rh - 1, lw, 1); });
  g.restore();
}
// an opened Gmail-style message. o.att = [{name, ext, col}]; o.attHi index highlighted; o.body = lines
export function gmailOpen(g, x, y, w, h, o = {}) {
  g.save(); clipTo(g, x, y, w, h); g.fillStyle = '#F6F8FC'; g.fillRect(x, y, w, h); box(g, x + 10, y + 10, w - 20, h - 20, 16, '#fff');
  T(g, '←   🗑   ✉   ⋮', x + 30, y + 40, 16, '#444746');
  T(g, o.subj ?? '', x + 30, y + 80, 24, '#1F1F1F', { w: 500, maxW: w - 160 }); box(g, x + w - 120, y + 68, 74, 24, 6, '#DDE3EA'); T(g, 'Inbox', x + w - 108, y + 80, 13, '#444746');
  avatar(g, x + 52, y + 128, 20, o.col ?? '#E8710A', (o.from ?? 'A')[0]);
  T(g, o.from ?? '', x + 84, y + 120, 16, '#1F1F1F', { w: 700, maxW: w - 250 }); T(g, `<${o.addr ?? 'friend@mail.com'}>  to me ▾`, x + 84, y + 141, 13, '#5E5E5E', { maxW: w - 200 });
  T(g, o.time ?? '9:41 AM', x + w - 40, y + 120, 13, '#5E5E5E', { align: 'right' });
  (o.body ?? []).forEach((l, i) => T(g, l, x + 84, y + 180 + i * 26, 17, '#1F1F1F', { maxW: w - 130 }));
  const ay = y + 180 + (o.body ?? []).length * 26 + 8; (o.att ?? []).forEach((a, i) => { const ax = x + 84 + i * 250, ah = Math.min(100, h - (ay - y) - 18); box(g, ax, ay, 240, ah, 10, '#fff', i === o.attHi ? '#D93025' : '#DADCE0', i === o.attHi ? 4 : 1.5);
    box(g, ax + 1, ay + 1, 238, ah - 36, 10, '#F1F3F4'); box(g, ax + 12, ay + ah - 28, 20, 20, 4, a.col ?? '#4285F4'); T(g, a.ext ?? 'TXT', ax + 22, ay + ah - 18, 7, '#fff', { align: 'center', w: 800 });
    T(g, a.name, ax + 40, ay + ah - 18, 13, '#1F1F1F', { w: 600, maxW: 192 }); for (let j = 0; j < 3; j++) { g.fillStyle = '#C4C7C5'; g.fillRect(ax + 20, ay + 14 + j * 14, 150 - j * 30, 6); } });
  g.restore(); return { attY: ay };
}

// ------------------------------------------------------------------ Outlook (web) style
export function outlook(g, x, y, w, h, rows, o = {}) {
  g.save(); clipTo(g, x, y, w, h); g.fillStyle = '#FAF9F8'; g.fillRect(x, y, w, h);
  g.fillStyle = '#0F6CBD'; g.fillRect(x, y, w, 44); for (let i = 0; i < 9; i++) dot(g, x + 18 + (i % 3) * 7, y + 15 + Math.floor(i / 3) * 7, 2.2, '#fff');
  T(g, 'Outlook', x + 52, y + 23, 18, '#fff', { w: 600 }); box(g, x + 170, y + 8, w - 300, 28, 4, '#E9F0FA'); T(g, '⌕  Search', x + 182, y + 23, 14, '#424242');
  avatar(g, x + w - 26, y + 22, 14, '#8764B8', 'A');
  // ribbon
  g.fillStyle = '#fff'; g.fillRect(x, y + 44, w, 46); box(g, x + 12, y + 52, 118, 30, 4, '#0F6CBD'); T(g, '✉ New mail', x + 24, y + 67, 14, '#fff', { w: 600 });
  T(g, 'Delete    Archive    Report    Reply all', x + 150, y + 67, 13, '#424242'); g.fillStyle = '#EDEBE9'; g.fillRect(x, y + 89, w, 1);
  // folder pane
  const fw = 150; [['Inbox', o.count ?? 4], ['Drafts'], ['Sent Items'], ['Deleted Items'], ['Junk Email']].forEach(([n, c], i) => { const yy = y + 116 + i * 34; if (!i) box(g, x + 6, yy - 15, fw - 12, 30, 4, '#CFE4FA');
    T(g, n, x + 18, yy, 14, '#242424', { w: i ? 400 : 700 }); if (c) T(g, String(c), x + fw - 18, yy, 13, '#0F6CBD', { align: 'right', w: 700 }); });
  if (o.contacts) { T(g, 'People', x + 18, y + 116 + 5 * 34 + 10, 14, '#242424', { w: 700 }); }
  // message list
  const lx = x + fw, lw = o.reading ? (w - fw) * .48 : w - fw - 8; g.fillStyle = '#fff'; g.fillRect(lx, y + 90, lw, h - 90);
  T(g, 'Focused', lx + 16, y + 112, 14, '#0F6CBD', { w: 700 }); T(g, 'Other', lx + 96, y + 112, 14, '#616161'); g.fillStyle = '#0F6CBD'; g.fillRect(lx + 14, y + 126, 60, 2);
  const rh = o.rowH ?? 62; rows.forEach((r, i) => { const ry = y + 134 + i * rh; g.fillStyle = r.hi ? '#FDE7E9' : i === o.sel ? '#CFE4FA' : '#fff'; g.fillRect(lx, ry, lw, rh - 1);
    if (r.unread) { g.fillStyle = '#0F6CBD'; g.fillRect(lx, ry, 3, rh - 1); }
    avatar(g, lx + 26, ry + rh / 2, 15, r.col ?? '#038387', (r.from || '?')[0]);
    T(g, r.from, lx + 50, ry + 18, 14, '#242424', { w: r.unread ? 700 : 400, maxW: lw - 120 }); T(g, r.time ?? '', lx + lw - 10, ry + 18, 12, '#616161', { align: 'right' });
    T(g, r.subj, lx + 50, ry + 37, 14, r.unread ? '#0F6CBD' : '#242424', { w: r.unread ? 600 : 400, maxW: lw - 80 }); if (r.clip) T(g, '📎', lx + lw - 20, ry + 37, 12, '#616161', { align: 'right' });
    if (r.snip) T(g, r.snip, lx + 50, ry + 54, 12, '#616161', { maxW: lw - 70 });
    g.fillStyle = '#EDEBE9'; g.fillRect(lx, ry + rh - 1, lw, 1); });
  if (o.reading) { const rx = lx + lw + 8, rw2 = w - (rx - x) - 8; box(g, rx, y + 98, rw2, h - 106, 6, '#fff'); o.reading(g, rx, y + 98, rw2, h - 106); }
  g.restore();
}

// ------------------------------------------------------------------ Windows 10/11 bits
export function winWindow(g, x, y, w, h, o = {}) {   // generic window: title, accent; content(g, x, y, w, h)
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 30; g.shadowOffsetY = 10; box(g, x, y, w, h, o.r ?? 8, o.bg ?? '#fff'); g.shadowBlur = 0; g.shadowOffsetY = 0;
  box(g, x, y, w, h, o.r ?? 8, null, '#9E9E9E', 1); g.save(); clipTo(g, x, y, w, h, o.r ?? 8);
  g.fillStyle = o.bar ?? '#fff'; g.fillRect(x, y, w, 34); if (o.icon) o.icon(g, x + 18, y + 17); T(g, o.title ?? '', x + (o.icon ? 36 : 12), y + 17, 13, o.barText ?? '#1C1C1C');
  T(g, '—', x + w - 112, y + 17, 13, o.barText ?? '#1C1C1C', { align: 'center' }); T(g, '☐', x + w - 68, y + 17, 13, o.barText ?? '#1C1C1C', { align: 'center' });
  if (o.closeHi) { g.fillStyle = '#E81123'; g.fillRect(x + w - 46, y, 46, 34); } T(g, '✕', x + w - 23, y + 17, 13, o.closeHi ? '#fff' : (o.barText ?? '#1C1C1C'), { align: 'center' });
  if (o.content) o.content(g, x, y + 34, w, h - 34); g.restore(); g.restore();
}
// Windows message box (classic Win10 look): icon 'warn' | 'err' | 'q' | 'info'; buttons [{t, hi, primary}] → centres
export function msgBox(g, x, y, w, h, o = {}) {
  const B = [];
  winWindow(g, x, y, w, h, { title: o.title ?? '', content: (q, cx, cy, cw, ch) => {
    const ic = o.icon ?? 'warn'; const ix = cx + 46, iy = cy + 52;
    if (ic === 'warn') { q.beginPath(); q.moveTo(ix, iy - 22); q.lineTo(ix + 24, iy + 20); q.lineTo(ix - 24, iy + 20); q.closePath(); q.fillStyle = '#FFC83D'; q.fill(); T(q, '!', ix, iy + 5, 26, '#000', { align: 'center', w: 800 }); }
    else { dot(q, ix, iy, 22, ic === 'err' ? '#E81123' : '#0078D4'); T(q, ic === 'err' ? '✕' : ic === 'q' ? '?' : 'i', ix, iy + 1, 22, '#fff', { align: 'center', w: 800 }); }
    (o.lines ?? []).forEach((l, i) => T(q, l, cx + 90, cy + 40 + i * 28, o.size ?? 17, '#1C1C1C', { maxW: cw - 110, w: i === 0 && o.boldFirst ? 700 : 400 }));
    q.fillStyle = '#F0F0F0'; q.fillRect(cx, cy + ch - 60, cw, 60);
    const bs = o.buttons ?? [{ t: 'OK' }]; let bx = cx + cw - 16 - bs.length * 112 + 8; bs.forEach(b => { box(q, bx, cy + ch - 46, 104, 32, 4, b.primary ? '#0078D4' : '#E1E1E1', b.hi ? '#0078D4' : '#ADADAD', b.hi ? 3 : 1);
      T(q, b.t, bx + 52, cy + ch - 30, 14, b.primary ? '#fff' : '#1C1C1C', { align: 'center' }); B.push([bx + 52, cy + ch - 30]); bx += 112; }); } });
  return B;
}
// Windows 10 toast in the bottom-right of a screen box
export function toast(g, sx, sy, sw, sh, k, o = {}) { if (k <= 0) return; const w = Math.min(330, sw * .45), h = 96, x = sx + sw - w - 12 + (1 - out(clamp(k))) * (w + 30), y = sy + sh - h - 50;
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 18; box(g, x, y, w, h, 6, '#2B2B2B'); g.shadowBlur = 0; dot(g, x + 28, y + 30, 12, o.col ?? '#0078D4');
  T(g, o.app ?? 'Windows', x + 48, y + 30, 12, '#BDBDBD'); T(g, o.title ?? '', x + 18, y + 58, 15, '#fff', { w: 700, maxW: w - 30 }); T(g, o.body ?? '', x + 18, y + 80, 13, '#D0D0D0', { maxW: w - 30 }); g.restore(); }
export function taskbar(g, x, y, w, h, o = {}) { const ty = y + h - 40; g.fillStyle = o.dark === false ? '#F3F3F3' : '#1F1F1F'; g.fillRect(x, ty, w, 40);
  const cx = x + w / 2; ['#0078D4', '#FFB900', '#E8710A', '#0F6CBD', '#2B579A'].forEach((c, i) => box(g, cx - 110 + i * 46, ty + 8, 26, 26, 6, c));
  T(g, o.time ?? '10:42 AM', x + w - 16, ty + 20, 12, o.dark === false ? '#000' : '#fff', { align: 'right' }); }
export function desktop(g, x, y, w, h, o = {}) { const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, o.c1 ?? '#0B3D91'); gr.addColorStop(1, o.c2 ?? '#1E88E5'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.save(); g.globalAlpha = .25; g.beginPath(); g.ellipse(x + w * .55, y + h * .55, w * .4, h * .35, -.4, 0, TAU); g.fillStyle = '#7FC1FF'; g.fill(); g.restore(); if (o.taskbar !== false) taskbar(g, x, y, w, h, o); }
// Word window with the yellow macro bar. o.bar 0..1, o.btnHi
export function word(g, x, y, w, h, o = {}) { let btn = null;
  winWindow(g, x, y, w, h, { title: (o.file ?? 'Document') + ' - Word', bar: '#2B579A', barText: '#fff', bg: '#E6E6E6', content: (q, cx, cy, cw, ch) => {
    q.fillStyle = '#2B579A'; q.fillRect(cx, cy, cw, 30); ['File', 'Home', 'Insert', 'Layout', 'Review', 'View'].forEach((t2, i) => T(q, t2, cx + 14 + i * 64, cy + 15, 13, '#fff', { w: i === 1 ? 700 : 400 }));
    q.fillStyle = '#F3F3F3'; q.fillRect(cx, cy + 30, cw, 54); for (let i = 0; i < 9; i++) box(q, cx + 14 + i * 46, cy + 42, 34, 30, 3, '#fff', '#D0D0D0', 1);
    let py = cy + 84; if (o.bar !== undefined && o.bar > 0) { const bh = 44 * clamp(o.bar); q.fillStyle = '#FFF4CE'; q.fillRect(cx, py, cw, bh); if (o.bar > .5) {
      T(q, '⚠  SECURITY WARNING', cx + 14, py + 22, 13, '#1C1C1C', { w: 700 }); T(q, 'Macros have been disabled.', cx + 190, py + 22, 13, '#1C1C1C', { maxW: cw - 380 });
      btn = [cx + cw - 90, py + 22]; box(q, cx + cw - 160, py + 8, 140, 28, 3, o.btnHi ? '#FCE4A8' : '#fff', o.btnHi ? '#C19C00' : '#8A8A8A', o.btnHi ? 3 : 1); T(q, 'Enable Content', cx + cw - 90, py + 22, 13, '#1C1C1C', { align: 'center', w: 600 }); } py += bh; }
    box(q, cx + cw * .12, py + 16, cw * .76, ch - (py - cy) - 16 + 20, 0, '#fff', '#D0D0D0', 1);
    (o.lines ?? 9) && Array.from({ length: o.lines ?? 9 }).forEach((_, i) => { q.fillStyle = i === 0 ? '#1C1C1C' : '#BDBDBD'; q.fillRect(cx + cw * .17, py + 50 + i * 26, (i === 0 ? .3 : .66 - (i % 3) * .1) * cw, i === 0 ? 12 : 8); });
    if (o.page) o.page(q, cx + cw * .12, py + 16, cw * .76, ch - (py - cy)); } });
  return btn; }
// Task Manager. rows [{name, cpu, mem, hi}] ; o.endHi
export function taskManager(g, x, y, w, h, rows, o = {}) { let btn;
  winWindow(g, x, y, w, h, { title: 'Task Manager', content: (q, cx, cy, cw, ch) => {
    ['Processes', 'Performance', 'App history', 'Startup'].forEach((t2, i) => { T(q, t2, cx + 14 + i * 104, cy + 18, 13, i ? '#555' : '#000', { w: i ? 400 : 600 }); if (!i) { q.fillStyle = '#0078D4'; q.fillRect(cx + 12, cy + 32, 70, 2); } });
    q.fillStyle = '#F7F7F7'; q.fillRect(cx, cy + 40, cw, 30); T(q, 'Name', cx + 16, cy + 55, 13, '#555'); T(q, 'CPU', cx + cw - 190, cy + 55, 13, '#555', { align: 'right' }); T(q, 'Memory', cx + cw - 30, cy + 55, 13, '#555', { align: 'right' });
    rows.forEach((r, i) => { const ry = cy + 72 + i * 34; if (r.hi) { q.fillStyle = '#CCE8FF'; q.fillRect(cx, ry, cw, 34); }
      box(q, cx + 16, ry + 9, 16, 16, 3, r.col ?? '#0078D4'); T(q, r.name, cx + 42, ry + 17, 14, '#000', { maxW: cw - 300, w: r.hi ? 600 : 400 });
      const hot = parseFloat(r.cpu) > 50; if (hot) { q.fillStyle = 'rgba(255,140,0,.35)'; q.fillRect(cx + cw - 240, ry, 70, 34); q.fillStyle = 'rgba(255,140,0,.25)'; q.fillRect(cx + cw - 110, ry, 100, 34); }
      T(q, r.cpu, cx + cw - 190, ry + 17, 14, '#000', { align: 'right' }); T(q, r.mem, cx + cw - 30, ry + 17, 14, '#000', { align: 'right' }); });
    btn = [cx + cw - 70, cy + ch - 24]; box(q, cx + cw - 130, cy + ch - 42, 112, 34, 4, o.endHi ? '#0078D4' : '#E1E1E1', '#0078D4', o.endHi ? 2 : 1); T(q, 'End task', cx + cw - 74, cy + ch - 25, 14, o.endHi ? '#fff' : '#000', { align: 'center' }); } });
  return btn; }
// Settings page (Windows Update / privacy). items [{label, sub, on}]
export function settings(g, x, y, w, h, o = {}) {
  winWindow(g, x, y, w, h, { title: 'Settings', bg: '#F3F3F3', content: (q, cx, cy, cw, ch) => {
    T(q, o.crumb ?? 'Windows Update', cx + 30, cy + 40, 24, '#000', { w: 600, maxW: cw - 60 });
    if (o.status) { box(q, cx + 24, cy + 72, cw - 48, 86, 8, '#fff'); dot(q, cx + 62, cy + 115, 20, o.statusCol ?? '#0F7B0F'); T(q, o.statusCol === '#C42B1C' ? '!' : '✓', cx + 62, cy + 116, 18, '#fff', { align: 'center', w: 800 });
      T(q, o.status, cx + 96, cy + 104, 16, '#000', { w: 600, maxW: cw - 300 }); T(q, o.statusSub ?? '', cx + 96, cy + 128, 13, '#5D5D5D', { maxW: cw - 300 });
      if (o.btn) { box(q, cx + cw - 190, cy + 98, 150, 34, 4, o.btnHi ? '#005A9E' : '#0078D4'); T(q, o.btn, cx + cw - 115, cy + 115, 14, '#fff', { align: 'center', w: 600 }); } }
    (o.items ?? []).forEach((it, i) => { const iy = cy + (o.status ? 176 : 80) + i * 70; box(q, cx + 24, iy, cw - 48, 62, 6, it.hi ? '#E5F1FB' : '#fff', it.hi ? '#0078D4' : null, 2);
      T(q, it.label, cx + 48, iy + (it.sub ? 22 : 31), 16, '#000', { maxW: cw - 220 }); if (it.sub) T(q, it.sub, cx + 48, iy + 44, 12, '#5D5D5D', { maxW: cw - 220 });
      if (it.on !== undefined) { const on = clamp(it.on); box(q, cx + cw - 110, iy + 19, 46, 24, 12, on > .5 ? '#0078D4' : '#fff', on > .5 ? '#0078D4' : '#5D5D5D', 1.5); dot(q, cx + cw - 98 + 22 * ease(on), iy + 31, 7, on > .5 ? '#fff' : '#5D5D5D');
        T(q, on > .5 ? 'On' : 'Off', cx + cw - 124, iy + 31, 13, '#000', { align: 'right' }); } }); } });
}
// iOS permission alert inside phone pixels (0..390). o.hi: 'deny' | 'allow'
export function iosAlert(g, k, o = {}) { if (k <= 0) return null; g.save(); g.fillStyle = `rgba(0,0,0,${.35 * clamp(k * 2)})`; g.fillRect(0, 0, 390, 844);
  const e = back(clamp(k)); g.translate(195, 422); g.scale(lerp(1.2, 1, e), lerp(1.2, 1, e)); g.globalAlpha = clamp(k * 3);
  box(g, -135, -110, 270, 220, 14, 'rgba(242,242,247,.97)'); T(g, o.title1 ?? '“App” Would Like to', 0, -70, 16, '#000', { align: 'center', w: 700, maxW: 240 }); T(g, o.title2 ?? 'Access Your Contacts', 0, -48, 16, '#000', { align: 'center', w: 700, maxW: 240 });
  T(g, o.body ?? 'This lets the app read all your contacts.', 0, -14, 12.5, '#000', { align: 'center', maxW: 240 });
  g.fillStyle = 'rgba(60,60,67,.3)'; g.fillRect(-135, 22, 270, 1); g.fillRect(-135, 66, 270, 1);
  if (o.hi === 'deny') { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(-135, 23, 270, 43); } T(g, o.deny ?? 'Don’t Allow', 0, 44, 16, '#007AFF', { align: 'center' });
  T(g, o.allow ?? 'Allow', 0, 88, 16, '#007AFF', { align: 'center', w: 700 }); g.restore(); return { deny: [195, 466], allow: [195, 510] }; }
// iOS notification banner (phone pixels)
export function iosBanner(g, k, o = {}) { if (k <= 0) return; const y = 58 - (1 - out(clamp(k))) * 140; g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 16;
  box(g, 10, y, 370, 80, 20, 'rgba(245,245,247,.97)'); g.shadowBlur = 0; box(g, 22, y + 16, 46, 46, 11, o.col ?? '#EA4335'); T(g, o.icon ?? '✉', 45, y + 40, 22, '#fff', { align: 'center' });
  T(g, o.app ?? 'Mail', 80, y + 24, 13, '#3C3C43', { w: 600 }); T(g, 'now', 368, y + 24, 12, '#3C3C43', { align: 'right' });
  T(g, o.title ?? '', 80, y + 44, 15, '#000', { w: 700, maxW: 280 }); T(g, o.body ?? '', 80, y + 63, 14, '#000', { maxW: 280 }); g.restore(); }
// terminal window
export function terminal(g, x, y, w, h, lines, o = {}) {
  winWindow(g, x, y, w, h, { title: o.title ?? 'Terminal', bar: '#2D2D2D', barText: '#ddd', bg: '#0C0C0C', content: (q, cx, cy, cw, ch) => {
    lines.forEach((l, i) => T(q, l.t ?? l, cx + 14, cy + 22 + i * 26, o.size ?? 17, l.col ?? '#CCCCCC', { font: FONTS.mono, w: 400, maxW: cw - 28 }));
    if (o.caret) { const n = lines.length; q.fillStyle = '#CCCCCC'; if (Math.floor(o.t * 2.5) % 2) q.fillRect(cx + 14 + (o.caretX ?? 0), cy + 12 + (n - 1) * 26, 10, 20); } } });
}
// typed substring helper
export const typed = (s, k) => s.slice(0, Math.round(s.length * clamp(k)));

// draw an app at a zoom so its text reads on a phone: fn(g, 0, 0, w/z, h/z)
export const zoomed = (fn, z = 1.3) => (g, x, y, w, h) => { g.save(); g.translate(x, y); g.scale(z, z); fn(g, 0, 0, w / z, h / z); g.restore(); };
// camera push toward a point (scene coords): call inside draw, before drawing; returns nothing
export function push(g, cx, cy, z) { g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); }
// Windows 11 File Explorer. files [{name, ext, kind:'img'|'doc'|'txt'|'script'|'exe'|'folder', bad}]; o.showExt 0..1; o.menu 0..1 (View ▸ Show menu), o.tick 0..1
export function explorer(g, x, y, w, h, files, o = {}) { let tickPos = null;
  winWindow(g, x, y, w, h, { title: o.title ?? 'Downloads', bg: '#fff', icon: (q, ix, iy) => box(q, ix - 8, iy - 6, 16, 12, 2, '#FFB900'), content: (q, cx, cy, cw, ch) => {
    q.fillStyle = '#F9F9F9'; q.fillRect(cx, cy, cw, 40); T(q, '⊕ New   ✂  ⧉  ⎘   ⇅ Sort   ', cx + 12, cy + 20, 13, '#1C1C1C');
    const vx = cx + 236; box(q, vx - 8, cy + 6, 70, 28, 4, o.menu > 0 ? '#E5E5E5' : null); T(q, '☰ View ▾', vx, cy + 20, 13, '#1C1C1C', { w: o.menu > 0 ? 700 : 400 });
    q.fillStyle = '#F3F3F3'; q.fillRect(cx, cy + 40, cw, 34); T(q, '←  →  ↑   ›  This PC  ›  ' + (o.title ?? 'Downloads'), cx + 12, cy + 57, 13, '#1C1C1C');
    // nav pane
    q.fillStyle = '#F7F7F7'; q.fillRect(cx, cy + 74, 120, ch - 74); ['Home', 'Desktop', 'Downloads', 'Documents', 'Pictures'].forEach((n, i) => { if (i === 2) box(q, cx + 4, cy + 86 + i * 30, 112, 26, 4, '#E5F1FB'); T(q, n, cx + 16, cy + 99 + i * 30, 13, '#1C1C1C'); });
    T(q, 'Name', cx + 140, cy + 92, 12, '#5D5D5D'); T(q, 'Type', cx + cw - 110, cy + 92, 12, '#5D5D5D');
    const se = clamp(o.showExt ?? 0); files.forEach((f, i) => { const ry = cy + 106 + i * 38; if (i === o.hiRow) box(q, cx + 126, ry, cw - 134, 34, 4, '#CCE8FF');
      const ic = { img: '#3FA34D', doc: '#2B579A', txt: '#EDEDED', script: '#2B3448', exe: '#6B6B6B', folder: '#FFB900' }[f.kind] ?? '#999'; box(q, cx + 136, ry + 7, 20, 20, 3, ic, '#8A8A8A', 1);
      q.save(); q.font = `400 15px ${UI}`; const nw = q.measureText(f.name).width; q.restore(); T(q, f.name, cx + 166, ry + 17, 15, '#1C1C1C');
      if (f.ext && se > 0) { q.save(); q.globalAlpha = se; const ex = cx + 166 + nw; box(q, ex - 1, ry + 5, 9.5 * f.ext.length + 6, 24, 4, f.bad ? 'rgba(232,17,35,.16)' : null); T(q, f.ext, ex + 2, ry + 17, 15, f.bad ? '#C42B1C' : '#1C1C1C', { w: f.bad ? 700 : 400 }); q.restore(); }
      T(q, f.type ?? '', cx + cw - 110, ry + 17, 12, f.bad && se > .5 ? '#C42B1C' : '#5D5D5D', { maxW: 104, w: f.bad && se > .5 ? 700 : 400 }); });
    if (o.menu > 0) { const mk = out(clamp(o.menu)); q.save(); q.globalAlpha = clamp(o.menu * 3); const mx = vx - 8, my = cy + 38, mw = 230, mh = 228 * mk;
      q.shadowColor = 'rgba(0,0,0,.3)'; q.shadowBlur = 16; box(q, mx, my, mw, mh, 8, '#FFFFFF', '#D0D0D0', 1); q.shadowBlur = 0; q.save(); clipTo(q, mx, my, mw, mh, 8);
      ['Extra large icons', 'Details', 'Compact view'].forEach((n, i) => T(q, n, mx + 40, my + 22 + i * 30, 13, '#1C1C1C')); q.fillStyle = '#E0E0E0'; q.fillRect(mx + 8, my + 104, mw - 16, 1);
      T(q, 'Show  ›', mx + 40, my + 122, 13, '#1C1C1C', { w: 700 }); box(q, mx + mw - 4, my + 108, 0, 0, 0);
      // submenu items, drawn right under "Show" for readability
      [['Navigation pane', 1], ['File name extensions', o.tick ?? 0], ['Hidden items', 0]].forEach(([n, on], i) => { const iy = my + 152 + i * 28; if (i === 1) box(q, mx + 6, iy - 13, mw - 12, 26, 4, '#E5F1FB');
        if (on > .5) T(q, '✓', mx + 16, iy, 15, '#0078D4', { w: 800 }); T(q, n, mx + 40, iy, 13, '#1C1C1C', { w: i === 1 ? 700 : 400 }); if (i === 1) tickPos = [mx + 120, iy]; });
      q.restore(); q.restore(); } } });
  return tickPos;
}
// iOS lock screen (phone pixels)
export function lockScreen(g, o = {}) { const gr = g.createLinearGradient(0, 0, 390, 844); gr.addColorStop(0, o.c1 ?? '#3B1F6B'); gr.addColorStop(1, o.c2 ?? '#E0567A'); g.fillStyle = gr; g.fillRect(0, 0, 390, 844);
  T(g, o.date ?? 'Thursday, May 4', 195, 120, 19, 'rgba(255,255,255,.85)', { align: 'center', w: 600 }); T(g, o.time ?? '9:41', 195, 196, 92, '#fff', { align: 'center', w: 600 });
  dot(g, 70, 780, 24, 'rgba(255,255,255,.2)'); dot(g, 320, 780, 24, 'rgba(255,255,255,.2)'); g.fillStyle = '#fff'; g.fillRect(130, 826, 130, 5); }
// iOS notification card on the lock screen, centred stack at y (phone pixels)
export function iosCard(g, y, k, o = {}) { if (k <= 0) return; const e = back(clamp(k)); g.save(); g.globalAlpha = clamp(k * 3); g.translate(195, y + (1 - out(clamp(k))) * 80); g.scale(lerp(.85, 1, e), lerp(.85, 1, e));
  box(g, -180, -48, 360, o.h ?? 96, 22, 'rgba(250,250,252,.9)'); box(g, -166, -34, 40, 40, 9, o.col ?? '#1A73E8'); T(g, o.icon ?? '✉', -146, -14, 20, '#fff', { align: 'center' });
  T(g, o.title ?? '', -116, -26, 15, '#000', { w: 700, maxW: 240 }); T(g, 'now', 168, -26, 12, '#6E6E73', { align: 'right' });
  (o.lines ?? []).forEach((l, i) => T(g, l.t ?? l, -116, -4 + i * 21, 14, l.col ?? '#000', { w: l.w ?? 400, maxW: 280 })); g.restore(); }
// iOS Settings page (phone pixels). rows [{label, on, value, hi}] ; returns toggle centres
export function iosSettings(g, title, rows, o = {}) { g.fillStyle = '#F2F2F7'; g.fillRect(0, 0, 390, 844); const P = [];
  T(g, '‹ ' + (o.back ?? 'General'), 16, 82, 17, '#007AFF'); T(g, title, 195, 82, 17, '#000', { align: 'center', w: 700, maxW: 220 });
  if (o.big) { T(g, o.big, 20, 140, 30, '#000', { w: 700, maxW: 350 }); }
  let y = o.big ? 180 : 120; if (o.header) { (Array.isArray(o.header) ? o.header : [o.header]).forEach((l, i) => T(g, l, 195, y + 10 + i * 22, 15, '#3C3C43', { align: 'center', maxW: 340 })); y += 30 + (Array.isArray(o.header) ? o.header.length : 1) * 22; }
  box(g, 16, y, 358, rows.length * 52, 12, '#fff'); rows.forEach((r, i) => { const ry = y + i * 52; if (r.hi) box(g, 16, ry, 358, 52, i ? 0 : 12, '#E5F0FF'); T(g, r.label, 32, ry + 26, 16, '#000', { maxW: 230 });
    if (r.on !== undefined) { const on = clamp(r.on); box(g, 304, ry + 11, 54, 30, 15, on > .5 ? '#34C759' : '#E9E9EA'); dot(g, 319 + 24 * ease(on), ry + 26, 13, '#fff'); P.push([331, ry + 26]); }
    else if (r.value) T(g, r.value + '  ›', 360, ry + 26, 16, '#8E8E93', { align: 'right' });
    if (i < rows.length - 1) { g.fillStyle = '#E5E5EA'; g.fillRect(32, ry + 51, 342, 1); } });
  return P; }
