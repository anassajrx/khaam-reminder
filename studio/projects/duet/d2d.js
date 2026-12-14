// 2D layers for the Claude Duet reel: the phone screen, the browser pages, and the overlay cards drawn over the 3D.
// Every function is a pure function of time. Canvas coordinates: overlay 1080×1920, phone screen 540×1178, browser 1080×810.
import { COLORS as C, FONTS as F, TEXT as X } from './config.js';
import { clamp, seg, lerp, smooth, easeOut, spring } from './d3d.js';

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const font = (g, w, s, f = F.label) => { g.font = `${w} ${s}px ${f}`; };
const goldFill = (g, y, size) => { const gr = g.createLinearGradient(0, y - size * .55, 0, y + size * .45); gr.addColorStop(0, '#FFF2CC'); gr.addColorStop(.45, '#FFC14D'); gr.addColorStop(1, '#D98A00'); return gr; };
const txt = (g, s, x, y, o = {}) => { g.save(); font(g, o.w || 600, o.size || 30, o.f); g.fillStyle = o.color === '#FFB020' && (o.size || 30) >= 40 ? goldFill(g, y, o.size || 30) : (o.color || C.white); g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'middle';
  if (o.rtl) g.direction = 'rtl'; if (o.ls) g.letterSpacing = o.ls + 'px'; if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = o.blur || 24; } g.globalAlpha *= o.a ?? 1; g.fillText(s, x, y); g.restore(); };
const pop = (lt, at, d = .45) => (lt < at ? 0 : .9 + .1 * spring((lt - at) / d));
const fade = (lt, a, d = .25) => smooth(seg(lt, a, a + d));
const typeIn = (s, p) => s.slice(0, Math.round(s.length * clamp(p)));
// premium card: dark frosted glass (top sheen, hairline border lit from the top-left, soft accent glow, deep shadow); light fills stay solid
function glowRect(g, x, y, w, h, r, col, blur = 30, fill = 'rgba(10,16,36,.86)', lw = 3) {
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(fill || ''), dark = !fill || (m && +m[1] < 110 && +m[2] < 110 && +m[3] < 120);
  g.save();
  g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 60; g.shadowOffsetY = 28; rr(g, x, y, w, h, r); g.fillStyle = dark ? 'rgba(6,9,20,.92)' : fill; g.fill();
  g.shadowColor = col; g.shadowBlur = blur * .9; g.shadowOffsetY = 0; g.globalAlpha *= .55; g.fill(); g.globalAlpha /= .55; g.shadowBlur = 0;
  if (dark) { const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, 'rgba(255,255,255,.085)'); gr.addColorStop(.35, 'rgba(255,255,255,.02)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fill();
    if (m) { g.fillStyle = fill; g.globalAlpha *= .45; g.fill(); g.globalAlpha /= .45; } }
  const bg = g.createLinearGradient(x, y, x + w, y + h); bg.addColorStop(0, col); bg.addColorStop(.55, dark ? 'rgba(255,255,255,.08)' : col); bg.addColorStop(1, dark ? 'rgba(255,255,255,.18)' : col);
  g.lineWidth = Math.min(lw, 2.2); g.strokeStyle = bg; g.stroke();
  if (dark) { g.beginPath(); g.moveTo(x + r, y + 1.5); g.lineTo(x + w - r, y + 1.5); const hl = g.createLinearGradient(x, 0, x + w, 0); hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(.5, 'rgba(255,255,255,.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = hl; g.lineWidth = 1.5; g.stroke(); }
  g.restore(); }
const at = (g, x, y, s, r, fn) => { g.save(); g.translate(x, y); g.scale(s, s); if (r) g.rotate(r); fn(); g.restore(); };
function avatar(g, x, y, r) { g.save(); const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, '#4DA3FF'); gr.addColorStop(1, '#5CF2FF');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); txt(g, 'D', x, y + 2, { size: r * 1.1, w: 700, f: F.num, color: '#05070F', align: 'center' }); g.restore(); }

// =====================================================================================
// PHONE SCREEN (generic chat UI; no real app look)
// =====================================================================================
export function drawScreen(g, mode, lt, k = {}) {
  const W = 540, H = 1178; g.clearRect(0, 0, W, H);
  g.save(); rr(g, 0, 0, W, H, 54); g.clip();
  if (mode === 'off') { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.restore(); return; }
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0C1634'); bg.addColorStop(1, '#05070F'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // status bar + island
  txt(g, mode === 'buzz' ? '8:00' : '9:41', 52, 40, { size: 24, w: 600 }); g.fillStyle = '#000'; rr(g, 200, 18, 140, 40, 20); g.fill();
  g.fillStyle = 'rgba(243,246,255,.85)'; for (let i = 0; i < 4; i++) g.fillRect(430 + i * 9, 46 - i * 5, 6, 6 + i * 5); rr(g, 474, 30, 38, 18, 5); g.fill();
  if (mode === 'buzz') return lockScreen(g, lt, k), g.restore();
  // header
  g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, 70, W, 96); avatar(g, 64, 118, 28); txt(g, X.chatName, 106, 108, { size: 28, w: 700 });
  txt(g, mode === 'approve' && lt > (k.press ?? 9) ? X.statusSent : X.statusOn, 106, 138, { size: 20, w: 500, color: '#5CF2FF' });
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(0, 166); g.lineTo(W, 166); g.stroke();
  if (mode === 'chat') chatWork(g, lt, k);
  if (mode === 'approve') approval(g, lt, k);
  if (mode === 'cta') comment(g, lt, k);
  g.restore();
}
function bubble(g, s, y, me, a, o = {}) {
  if (a <= 0) return y; g.save(); g.globalAlpha *= a; font(g, 600, o.size || 26, o.f || F.ar); g.direction = 'rtl';
  const tw = Math.min(380, g.measureText(s).width), w = tw + 48, h = o.h || 66, x = me ? 540 - 28 - w : 28;
  g.translate(0, (1 - a) * 18); rr(g, x, y, w, h, 26); g.fillStyle = me ? '#1E3A8A' : 'rgba(255,255,255,.09)'; g.fill();
  if (!me) { g.strokeStyle = 'rgba(77,163,255,.35)'; g.lineWidth = 2; g.stroke(); }
  g.fillStyle = C.white; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(s, x + w - 24, y + h / 2 + 2); g.restore(); return y + h + 18; }
function dots(g, x, y, lt) { for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(207,230,255,${.35 + .65 * (.5 + .5 * Math.sin(lt * 9 - i))})`; g.beginPath(); g.arc(x + i * 22, y, 7, 0, 7); g.fill(); } }
function chatWork(g, lt, k) {
  let y = 200; y = bubble(g, X.chatAsk, y, true, fade(lt, .2));
  const tasks = X.workList; const a0 = .7;
  if (lt > a0 && lt < a0 + .5) { rr(g, 28, y, 120, 56, 26); g.fillStyle = 'rgba(255,255,255,.09)'; g.fill(); dots(g, 66, y + 28, lt); }
  tasks.forEach((s, i) => { const a = fade(lt, a0 + .5 + i * .45); if (a <= 0) return; g.save(); g.globalAlpha = a; const yy = y + i * 74;
    rr(g, 28, yy, 484, 60, 18); g.fillStyle = 'rgba(77,163,255,.1)'; g.fill(); g.strokeStyle = 'rgba(77,163,255,.4)'; g.lineWidth = 2; g.stroke();
    const done = lt > a0 + 1.1 + i * .45; g.fillStyle = done ? '#FFB020' : 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(62, yy + 30, 12, 0, 7); g.fill();
    if (done) { g.strokeStyle = '#05070F'; g.lineWidth = 4; g.beginPath(); g.moveTo(55, yy + 30); g.lineTo(60, yy + 36); g.lineTo(70, yy + 24); g.stroke(); }
    txt(g, s, 92, yy + 31, { size: 22, w: 500, color: '#CFE6FF' }); g.restore(); });
}
function lockScreen(g, lt, k) {
  const glow = g.createRadialGradient(270, 420, 10, 270, 420, 520); glow.addColorStop(0, 'rgba(77,163,255,.35)'); glow.addColorStop(1, 'rgba(77,163,255,0)'); g.fillStyle = glow; g.fillRect(0, 0, 540, 1178);
  txt(g, '8:00', 270, 250, { size: 150, w: 600, f: F.num, align: 'center', color: 'rgba(243,246,255,.95)' }); txt(g, X.lockDate, 270, 345, { size: 26, w: 500, align: 'center', color: 'rgba(207,230,255,.8)', ls: 2 });
  const a = easeOut(seg(lt, k.buzz ?? .3, (k.buzz ?? .3) + .45)); if (a <= 0) return;
  const y = lerp(-140, 430, a); glowRect(g, 26, y, 488, 150, 34, 'rgba(77,163,255,.8)', 30, 'rgba(18,28,58,.94)', 2);
  avatar(g, 78, y + 52, 26); txt(g, X.chatName, 120, y + 44, { size: 24, w: 700 }); txt(g, X.notifWhen, 494, y + 44, { size: 20, w: 500, align: 'right', color: 'rgba(207,230,255,.6)' });
  txt(g, X.notifText, 494, y + 104, { size: 26, w: 700, f: F.ar, rtl: true, align: 'right' });
  const b = fade(lt, (k.buzz ?? .3) + 1.3); if (b > 0) { const yy = y + 172; g.save(); g.globalAlpha = b; rr(g, 26, yy + (1 - b) * 20, 488, 120, 30); g.fillStyle = 'rgba(18,28,58,.9)'; g.fill();
    txt(g, X.notifText2, 494, yy + 60 + (1 - b) * 20, { size: 24, w: 600, f: F.ar, rtl: true, align: 'right', color: '#CFE6FF' }); g.restore(); }
}
function approval(g, lt, k) {
  // the drafted email
  let y = 196; y = bubble(g, X.chatAsk2, y, true, fade(lt, .05, .15));
  const a = fade(lt, .25); g.save(); g.globalAlpha = a; rr(g, 28, y, 484, 330, 24); g.fillStyle = 'rgba(255,255,255,.07)'; g.fill(); g.strokeStyle = 'rgba(77,163,255,.35)'; g.lineWidth = 2; g.stroke();
  txt(g, X.mailTo, 54, y + 46, { size: 22, w: 600, color: '#CFE6FF' }); txt(g, X.mailSubj, 54, y + 88, { size: 22, w: 600, color: '#CFE6FF' });
  g.fillStyle = 'rgba(255,255,255,.12)'; [0, 1, 2, 3, 4].forEach(i => { rr(g, 54, y + 130 + i * 36, [420, 380, 430, 300, 220][i], 14, 7); g.fill(); }); g.restore();
  // the approval sheet slides up
  const s = easeOut(seg(lt, k.sheet ?? .6, (k.sheet ?? .6) + .5)), sy = lerp(1178, 760, s), pr = k.press ?? 1.6, pressed = lt > pr;
  if (s > 0) { g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 40; rr(g, 14, sy, 512, 420, 40); g.fillStyle = '#121C3A'; g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,176,32,.55)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.25)'; rr(g, 230, sy + 16, 80, 8, 4); g.fill();
    txt(g, X.approveQ, 270, sy + 92, { size: 38, w: 700, align: 'center' }); txt(g, X.approveSub, 270, sy + 142, { size: 22, w: 500, align: 'center', color: 'rgba(207,230,255,.7)' });
    const d = pressed && lt < pr + .18 ? .94 : 1, bx = 270, by = sy + 250;
    at(g, bx, by, d, 0, () => { glowRect(g, -200, -48, 400, 96, 48, pressed ? '#5CF2FF' : '#FFB020', pressed ? 30 : 44, pressed ? 'rgba(92,242,255,.95)' : '#FFB020', 2);
      txt(g, pressed ? X.approveDone : X.approveBtn, 0, 2, { size: 36, w: 700, align: 'center', color: '#05070F' }); });
    if (pressed) { const r = (lt - pr) * 900; g.strokeStyle = `rgba(92,242,255,${clamp(1 - (lt - pr) * 1.5)})`; g.lineWidth = 6; g.beginPath(); g.arc(bx, by, r, 0, 7); g.stroke(); }
    g.restore(); }
}
function comment(g, lt, k) {
  // a generic comments sheet: the keyword types itself
  const s = easeOut(seg(lt, k.sheet ?? 0, (k.sheet ?? 0) + .45)), sy = lerp(1178, 560, s); if (s <= 0) return;
  g.save(); rr(g, 0, sy, 540, 700, 40); g.fillStyle = '#121C3A'; g.fill(); g.strokeStyle = 'rgba(77,163,255,.4)'; g.lineWidth = 2; g.stroke();
  txt(g, X.commentsTitle, 270, sy + 50, { size: 24, w: 700, align: 'center', color: 'rgba(207,230,255,.8)', ls: 3 });
  [0, 1].forEach(i => { const yy = sy + 110 + i * 110; g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(58, yy + 24, 24, 0, 7); g.fill(); rr(g, 98, yy + 4, 180 + i * 60, 14, 7); g.fill(); rr(g, 98, yy + 32, 300 - i * 80, 14, 7); g.fill(); });
  const p = seg(lt, k.type ?? .5, (k.type ?? .5) + .9), str = typeIn(X.commentWord, p);
  const yy = sy + 400; rr(g, 24, yy, 492, 84, 42); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(); g.strokeStyle = p > 0 ? '#FFB020' : 'rgba(255,255,255,.2)'; g.lineWidth = 3; g.stroke();
  txt(g, str || X.commentHint, 54, yy + 44, { size: 30, w: 700, color: str ? '#FFE2A0' : 'rgba(207,230,255,.45)' });
  if (p > 0 && p < 1.2 && Math.floor(lt * 4) % 2 === 0) { font(g, 700, 30); g.fillStyle = '#FFB020'; g.fillRect(58 + g.measureText(str).width, yy + 24, 3, 40); }
  const sent = lt > (k.send ?? 2); g.fillStyle = sent ? '#FFB020' : 'rgba(255,176,32,.35)'; g.beginPath(); g.arc(470, yy + 42, 30, 0, 7); g.fill();
  g.strokeStyle = '#05070F'; g.lineWidth = 5; g.beginPath(); g.moveTo(456, yy + 44); g.lineTo(484, yy + 42); g.moveTo(474, yy + 32); g.lineTo(486, yy + 42); g.lineTo(474, yy + 52); g.stroke();
  g.restore();
}

// =====================================================================================
// BROWSER PAGES (generic; no real sites)
// =====================================================================================
export function drawBrowser(g, lt, k = {}) {
  const W = 1080, H = 810; g.clearRect(0, 0, W, H); g.fillStyle = '#0B1226'; g.fillRect(0, 0, W, H);
  // tab strip: tabs open by themselves
  g.fillStyle = '#070B18'; g.fillRect(0, 0, W, 70); [0, 1, 2].forEach(i => { g.fillStyle = ['#FF3B4E', '#FFB020', '#1fd17a'][i]; g.beginPath(); g.arc(30 + i * 30, 35, 9, 0, 7); g.fill(); });
  const tabs = X.tabs, tT = k.tabs || tabs.map((_, i) => i * .3); let x = 130; const nOpen = tT.filter(a => lt > a).length;
  tabs.forEach((s, i) => { const a = easeOut(seg(lt, tT[i], tT[i] + .3)); if (a <= 0) return; const w = 200 * a, act = i === nOpen - 1;
    rr(g, x, 14, w, 56, 14); g.fillStyle = act ? '#16224A' : '#0E1530'; g.fill(); if (act) { g.strokeStyle = '#4DA3FF'; g.lineWidth = 2; g.stroke(); }
    g.save(); g.beginPath(); g.rect(x, 14, w, 56); g.clip(); g.fillStyle = act ? '#5CF2FF' : 'rgba(207,230,255,.5)'; g.beginPath(); g.arc(x + 26, 42, 8, 0, 7); g.fill(); txt(g, s, x + 44, 43, { size: 22, w: 600, color: act ? C.white : 'rgba(207,230,255,.6)' }); g.restore(); x += w + 8; });
  // url bar
  rr(g, 20, 84, W - 40, 54, 27); g.fillStyle = '#121A36'; g.fill(); txt(g, X.urls[Math.max(0, nOpen - 1)] || '', 58, 112, { size: 24, w: 500, color: 'rgba(207,230,255,.75)' });
  g.fillStyle = '#4DA3FF'; g.beginPath(); g.arc(W - 56, 111, 10, 0, 7); g.fill();
  const loadP = (lt - (tT[nOpen - 1] ?? 0)) * 3; if (nOpen && loadP < 1) { g.fillStyle = '#4DA3FF'; g.fillRect(20, 138, (W - 40) * clamp(loadP), 4); }
  const cmp = k.cmp ?? 1.2, form = k.form ?? 2.6;
  if (lt < cmp) skeleton(g, lt);
  else if (lt < form) compare(g, lt - cmp);
  else formFill(g, lt - form, k);
}
function skeleton(g, lt) { g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 5; i++) { rr(g, 40, 180 + i * 110, 1000 * (.5 + .4 * ((i * 37) % 10) / 10), 70, 14); g.fill(); }
  const sh = (lt * 1.6 % 1) * 1400 - 200, gr = g.createLinearGradient(sh - 200, 0, sh + 200, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.06)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 160, 1080, 650); }
function compare(g, lt) {
  txt(g, X.cmpTitle, 40, 200, { size: 34, w: 700 });
  const P = X.prices, best = P.indexOf(Math.min(...P));
  P.forEach((p, i) => { const a = easeOut(seg(lt, i * .15, i * .15 + .35)); if (a <= 0) return; const x = 40 + i * 340, y = 260 + (1 - a) * 40, isB = i === best && lt > .55;
    g.save(); g.globalAlpha = a; glowRect(g, x, y, 310, 470, 26, isB ? '#FFB020' : 'rgba(77,163,255,.5)', isB ? 40 : 12, isB ? 'rgba(40,30,8,.9)' : 'rgba(14,22,48,.92)', isB ? 4 : 2);
    txt(g, X.cmpNames[i], x + 30, y + 60, { size: 26, w: 600, color: '#CFE6FF' });
    g.fillStyle = 'rgba(255,255,255,.1)'; rr(g, x + 30, y + 100, 250, 120, 16); g.fill();
    const v = Math.round(lerp(p * 1.4, p, easeOut(seg(lt, .05 + i * .1, .45 + i * .1))));
    txt(g, '$' + v, x + 30, y + 300, { size: 92, w: 700, f: F.num, color: isB ? '#FFB020' : C.white, glow: isB ? 'rgba(255,176,32,.8)' : null });
    if (isB) { const b = pop(lt, .55); at(g, x + 230, y + 410, b, 0, () => { rr(g, -70, -26, 140, 52, 26); g.fillStyle = '#FFB020'; g.fill(); txt(g, X.best, 0, 2, { size: 24, w: 700, align: 'center', color: '#05070F', ls: 3 }); }); }
    g.restore(); });
}
function formFill(g, lt, k) {
  txt(g, X.formTitle, 40, 200, { size: 34, w: 700 });
  const F2 = X.formFields; let cx = 0, cy = 0;
  F2.forEach(([lab, val], i) => { const y = 250 + i * 120, a0 = .1 + i * .35, p = seg(lt, a0, a0 + .3);
    txt(g, lab, 40, y + 4, { size: 22, w: 600, color: 'rgba(207,230,255,.6)', ls: 2 });
    rr(g, 40, y + 22, 1000, 70, 16); g.fillStyle = 'rgba(255,255,255,.06)'; g.fill(); g.strokeStyle = p > 0 && p < 1 ? '#4DA3FF' : 'rgba(255,255,255,.14)'; g.lineWidth = 2; g.stroke();
    const s = typeIn(val, p); txt(g, s, 66, y + 58, { size: 30, w: 600 });
    if (p > 0 && p < 1) { font(g, 600, 30); cx = 66 + g.measureText(s).width; cy = y + 58; }
    if (p >= 1) { g.fillStyle = '#1fd17a'; g.beginPath(); g.arc(1000, y + 57, 14, 0, 7); g.fill(); } });
  // the agent's cursor (blue)
  if (cx) { g.save(); g.translate(cx + 8, cy + 6); g.fillStyle = '#5CF2FF'; g.shadowColor = '#5CF2FF'; g.shadowBlur = 18; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 34); g.lineTo(9, 26); g.lineTo(17, 42); g.lineTo(23, 39); g.lineTo(15, 23); g.lineTo(27, 23); g.closePath(); g.fill(); g.restore(); }
  const all = lt > .1 + F2.length * .35 + .2; rr(g, 40, 250 + F2.length * 120 + 10, 300, 70, 35); g.fillStyle = all ? '#FFB020' : 'rgba(255,176,32,.25)'; g.fill();
  txt(g, X.formReady, 190, 250 + F2.length * 120 + 46, { size: 26, w: 700, align: 'center', color: '#05070F' });
}
export function drawBackPage(g, i) {
  const W = 1080, H = 810; g.fillStyle = '#0B1226'; g.fillRect(0, 0, W, H); g.fillStyle = '#070B18'; g.fillRect(0, 0, W, 70);
  rr(g, 20, 84, W - 40, 54, 27); g.fillStyle = '#121A36'; g.fill();
  if (i === 0) { for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = 40 + c * 340, y = 170 + r * 310; rr(g, x, y, 310, 280, 20); g.fillStyle = 'rgba(77,163,255,.12)'; g.fill();
    g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, x + 20, y + 20, 270, 150, 12); g.fill(); txt(g, '$' + (120 + ((r * 3 + c) * 57) % 300), x + 24, y + 225, { size: 50, w: 700, f: F.num, color: r + c === 1 ? '#FFB020' : '#CFE6FF' }); } }
  else { g.strokeStyle = 'rgba(77,163,255,.35)'; g.lineWidth = 3; for (let j = 0; j < 9; j++) { g.beginPath(); g.moveTo(40, 200 + j * 60); g.bezierCurveTo(300, 150 + j * 70, 700, 260 + j * 40, 1040, 200 + j * 62); g.stroke(); }
    g.fillStyle = '#FFB020'; g.beginPath(); g.arc(620, 430, 16, 0, 7); g.fill(); }
}

// =====================================================================================
// OVERLAY SCENES (drawn over the 3D, before grain/vignette)
// =====================================================================================
// 4. a plain grey chatbot exchange gets crossed out in red and swiped away
export function sChatbot(g, lt, t, k) {
  const sw = easeOut(seg(lt, k.swipe, k.swipe + .45)), dx = -1300 * sw ** 1.4;
  g.save(); g.translate(dx, 0); g.globalAlpha = 1 - sw * .6;
  const a = pop(lt, .05), b = pop(lt, .35);
  txt(g, X.chatbotTag, 540, 520, { size: 34, w: 600, align: 'center', color: 'rgba(207,230,255,.6)', ls: 10, a: fade(lt, 0) });
  at(g, 640, 700, a, 0, () => { glowRect(g, -230, -70, 460, 140, 50, 'rgba(190,200,220,.55)', 20, 'rgba(58,66,86,.9)', 2); txt(g, 'Q', 0, 4, { size: 96, w: 700, f: F.num, align: 'center', color: '#C9CED9' }); });
  at(g, 540, 870, a, 0, () => txt(g, '↓', 0, 0, { size: 80, w: 700, f: F.num, align: 'center', color: '#7A8295' }));
  at(g, 440, 1040, b, 0, () => { glowRect(g, -230, -70, 460, 140, 50, 'rgba(190,200,220,.4)', 20, 'rgba(44,51,69,.9)', 2); txt(g, 'A', 0, 4, { size: 96, w: 700, f: F.num, align: 'center', color: '#C9CED9' }); });
  // red cross-out
  const c = easeOut(seg(lt, k.cross, k.cross + .3));
  if (c > 0) { g.save(); g.strokeStyle = C.red; g.lineCap = 'round'; g.lineWidth = 22; g.shadowColor = C.red; g.shadowBlur = 30;
    g.beginPath(); g.moveTo(170, 560); g.lineTo(170 + 740 * c, 560 + 620 * c); g.stroke();
    const c2 = easeOut(seg(lt, k.cross + .15, k.cross + .45)); if (c2 > 0) { g.beginPath(); g.moveTo(910, 560); g.lineTo(910 - 740 * c2, 560 + 620 * c2); g.stroke(); } g.restore(); }
  g.restore();
  if (sw > 0 && sw < 1) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, 0, 1080, 0); gr.addColorStop(0, 'rgba(77,163,255,0)'); gr.addColorStop(.5, `rgba(77,163,255,${.25 * Math.sin(Math.PI * sw)})`); gr.addColorStop(1, 'rgba(77,163,255,0)'); g.fillStyle = gr; g.fillRect(0, 450, 1080, 800); g.restore(); }
}
// 5. the "secretary" card slides in beside the buzzing phone
export function sSecretary(g, lt, t, k) {
  const a = easeOut(seg(lt, k.card, k.card + .45)); if (a <= 0) return;
  const x = lerp(1180, 600, a), y = 1000;
  g.save(); g.translate(x, y); g.rotate(-.04 * (1 - a)); glowRect(g, 0, 0, 420, 190, 30, '#FFB020', 36, 'rgba(26,20,6,.92)', 3);
  txt(g, X.agentTag, 34, 52, { size: 22, w: 600, color: 'rgba(255,226,160,.85)', ls: 5 }); txt(g, X.secretary, 34, 122, { size: 64, w: 700, f: F.num, color: '#FFB020', glow: 'rgba(255,176,32,.7)', ls: 2 });
  g.restore();
}
// 6. sunrise sweep; envelopes + calendar tiles collapse into one gold card
export function sMorning(g, lt, t, k) {
  const sweep = seg(lt, 0, 1.4); if (sweep < 1) { g.save(); g.globalCompositeOperation = 'lighter'; const x = lerp(-500, 1600, easeOut(sweep)), gr = g.createLinearGradient(x - 400, 0, x + 400, 0);
    gr.addColorStop(0, 'rgba(255,150,40,0)'); gr.addColorStop(.5, `rgba(255,170,60,${.35 * Math.sin(Math.PI * sweep)})`); gr.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); g.restore(); }
  const col = smooth(seg(lt, k.collapse, k.collapse + .5)), items = 9;
  for (let i = 0; i < items; i++) { const isMail = i % 3 !== 2, a = fade(lt, .1 + i * .09, .3); if (a <= 0 || col >= 1) continue;
    const ang = (i - 4) * .11, ox = (i - 4) * 70, oy = -i * 26 + 100, x = lerp(540 + ox, 540, col), y = lerp(830 + oy + (1 - a) * 60, 820, col), r = lerp(ang, 0, col), s = lerp(1, .6, col);
    g.save(); g.globalAlpha = a * (1 - col); g.translate(x, y); g.rotate(r); g.scale(s, s);
    if (isMail) { rr(g, -190, -120, 380, 240, 18); g.fillStyle = '#EAF1FF'; g.fill(); g.strokeStyle = '#9DB4E0'; g.lineWidth = 3; g.beginPath(); g.moveTo(-190, -112); g.lineTo(0, 30); g.lineTo(190, -112); g.stroke();
      g.fillStyle = '#4DA3FF'; g.beginPath(); g.arc(140, -70, 22, 0, 7); g.fill(); }
    else { rr(g, -150, -150, 300, 300, 26); g.fillStyle = '#101A3C'; g.fill(); g.strokeStyle = '#4DA3FF'; g.lineWidth = 4; g.stroke(); rr(g, -150, -150, 300, 70, [26, 26, 0, 0]); g.fillStyle = '#4DA3FF'; g.fill();
      txt(g, String(8 + i), 0, 40, { size: 120, w: 700, f: F.num, align: 'center' }); }
    g.restore(); }
  const c = seg(lt, k.collapse + .35, k.collapse + .85); if (c <= 0) return;
  const s = .85 + .15 * spring(c * 1.4); at(g, 540, 820, s, 0, () => { g.globalAlpha = smooth(c * 2);
    glowRect(g, -400, -270, 800, 540, 40, '#FFB020', 60, 'rgba(30,22,6,.94)', 4);
    txt(g, X.today, -340, -170, { size: 82, w: 700, f: F.num, color: '#FFB020', glow: 'rgba(255,176,32,.8)', ls: 2 });
    X.todayList.forEach((s2, i) => { const a = fade(lt, k.collapse + .7 + i * .22); g.save(); g.globalAlpha *= a; g.translate((1 - a) * 30, 0);
      g.fillStyle = '#FFB020'; g.beginPath(); g.arc(-320, -40 + i * 100, 12, 0, 7); g.fill(); txt(g, s2, -285, -38 + i * 100, { size: 40, w: 600, color: '#FFF1D6' }); g.restore(); }); });
}
// 7. invoice with an UNPAID stamp + bell, then two meetings collide on a timeline
export function sClash(g, lt, t, k) {
  if (lt < k.meet) {
    const a = pop(lt, .05), out = easeIn2(seg(lt, k.meet - .25, k.meet)); g.save(); g.translate(-900 * out, 0);
    at(g, 540, 800, a, -.03, () => { glowRect(g, -330, -380, 660, 760, 30, 'rgba(77,163,255,.6)', 24, '#F3F6FF', 2);
      txt(g, X.invoice, -270, -300, { size: 52, w: 700, f: F.num, color: '#0B1430', ls: 4 }); txt(g, X.invoiceNo, -270, -245, { size: 24, w: 500, color: '#55627F' });
      [0, 1, 2].forEach(i => { g.fillStyle = '#D9E2F2'; rr(g, -270, -170 + i * 70, 540, 30, 8); g.fill(); });
      g.fillStyle = '#C5D0E6'; g.fillRect(-270, 70, 540, 3); txt(g, X.amount, 270, 160, { size: 110, w: 700, f: F.num, color: '#0B1430', align: 'right' });
      const st = seg(lt, k.stamp, k.stamp + .25); if (st > 0) { const sc = lerp(2.2, 1, easeOut(st)); g.save(); g.rotate(-.22); g.scale(sc, sc); g.globalAlpha = smooth(st * 2);
        g.strokeStyle = C.red; g.lineWidth = 12; rr(g, -230, -70, 460, 140, 18); g.stroke(); txt(g, X.unpaid, 0, 6, { size: 96, w: 700, f: F.num, align: 'center', color: C.red, ls: 6 }); g.restore(); } });
    const b = pop(lt, k.bell); if (b > 0) at(g, 860, 470, b, .35 * Math.sin((lt - k.bell) * 26) * Math.exp(-(lt - k.bell) * 2.5), () => bell(g));
    g.restore(); return;
  }
  const l = lt - k.meet, a = fade(l, 0, .3);
  g.save(); g.globalAlpha = a; txt(g, X.timelineTitle, 540, 540, { size: 34, w: 600, align: 'center', color: 'rgba(207,230,255,.7)', ls: 8 });
  for (let h = 0; h < 4; h++) { const y = 640 + h * 190; g.strokeStyle = 'rgba(207,230,255,.14)'; g.lineWidth = 2; g.beginPath(); g.moveTo(200, y); g.lineTo(980, y); g.stroke();
    txt(g, `${9 + h}:00`, 170, y, { size: 30, w: 600, f: F.num, align: 'right', color: 'rgba(207,230,255,.6)' }); }
  const warn = k.warn - k.meet, m = easeOut(seg(l, .2, warn)), flash = l > warn - .45 ? .5 + .5 * Math.sin(l * 30) : 0, stop = l > warn ? 1 : 0;
  const blk = (x, lab, col) => { g.save(); g.translate(x, 0); glowRect(g, 0, 830, 360, 330, 24, flash ? C.red : col, flash ? 50 : 24, flash ? `rgba(80,10,20,${.75 + .2 * flash})` : 'rgba(14,26,60,.92)', 4);
    txt(g, lab, 30, 880, { size: 34, w: 700 }); txt(g, '10:00 – 11:00', 30, 930, { size: 26, w: 500, color: 'rgba(207,230,255,.7)', f: F.label }); g.restore(); };
  blk(lerp(140, 400, m) - (stop ? 14 : 0), X.meetA, '#4DA3FF'); blk(lerp(940, 560, m) + (stop ? 14 : 0), X.meetB, '#5CF2FF');
  if (l > warn - .1) { const w = pop(l, warn - .1); at(g, 740, 760, w, 0, () => { g.fillStyle = C.red; g.shadowColor = C.red; g.shadowBlur = 40; g.beginPath(); g.moveTo(0, -70); g.lineTo(66, 50); g.lineTo(-66, 50); g.closePath(); g.fill();
    txt(g, '!', 0, 14, { size: 80, w: 700, f: F.num, align: 'center', color: '#fff' }); }); }
  g.restore();
}
const easeIn2 = x => clamp(x) ** 2;
function bell(g) { g.save(); g.fillStyle = '#FFB020'; g.shadowColor = '#FFB020'; g.shadowBlur = 40; g.beginPath(); g.moveTo(-60, 40); g.quadraticCurveTo(-60, -70, 0, -76); g.quadraticCurveTo(60, -70, 60, 40); g.lineTo(76, 58); g.lineTo(-76, 58); g.closePath(); g.fill();
  g.beginPath(); g.arc(0, 74, 16, 0, 7); g.fill(); g.restore(); }
// 9. freeze: the SEND button glows red; the big "لا" is HTML
export function sSend(g, lt, t, k) {
  const a = pop(lt, .05), red = smooth(seg(lt, k.freeze - .3, k.freeze)), no = lt > k.no;
  g.save(); g.globalAlpha = fade(lt, 0, .2);
  glowRect(g, 150, 470, 780, 520, 34, 'rgba(77,163,255,.5)', 20, 'rgba(14,22,48,.9)', 2);
  txt(g, X.mailTo, 200, 545, { size: 30, w: 600, color: '#CFE6FF' }); txt(g, X.mailSubj, 200, 600, { size: 30, w: 600, color: '#CFE6FF' });
  g.fillStyle = 'rgba(255,255,255,.1)'; [0, 1, 2, 3].forEach(i => { rr(g, 200, 660 + i * 56, [640, 560, 600, 380][i], 20, 10); g.fill(); }); g.restore();
  const pulse = red * (.75 + .25 * Math.sin(lt * 12)), s = a * (no ? 1 - .06 * Math.exp(-(lt - k.no) * 8) : 1);
  at(g, 540, 1110, s, 0, () => { glowRect(g, -260, -78, 520, 156, 78, red > .05 ? C.red : '#4DA3FF', 30 + 60 * pulse, red > .05 ? `rgba(${Math.round(lerp(30, 120, red))},10,24,.95)` : '#1E3A8A', 5);
    txt(g, X.send, 0, 4, { size: 76, w: 700, f: F.num, align: 'center', ls: 10, color: '#fff' }); });
  if (no) { const c = easeOut(seg(lt, k.no, k.no + .25)); g.save(); g.strokeStyle = C.red; g.lineWidth = 18; g.lineCap = 'round'; g.shadowColor = C.red; g.shadowBlur = 30;
    g.beginPath(); g.moveTo(300, 1110); g.lineTo(300 + 480 * c, 1110); g.stroke(); g.restore(); }
}
// 10. the thumb that presses the gold button (button position given in overlay pixels)
export function sThumb(g, lt, t, k, bx, by) {
  const pr = k.press, a = easeOut(seg(lt, pr - .55, pr - .05)), up = easeOut(seg(lt, pr + .2, pr + .6)), down = lt > pr - .05 && lt < pr + .2 ? 1 : 0;
  if (a <= 0 || up >= 1) return; const x = bx + 60, y = lerp(1900, by + 10, a) + up * 500 + down * 8;
  g.save(); g.translate(x, y); g.rotate(-.35); g.globalAlpha = 1 - up;
  const gr = g.createLinearGradient(-80, 0, 80, 0); gr.addColorStop(0, '#2A3A66'); gr.addColorStop(.5, '#4DA3FF'); gr.addColorStop(1, '#2A3A66');
  g.shadowColor = 'rgba(77,163,255,.8)'; g.shadowBlur = 40; g.fillStyle = gr; rr(g, -64, 0, 128, 440, 64); g.fill();
  g.shadowBlur = 0; g.fillStyle = 'rgba(207,230,255,.35)'; rr(g, -40, 18, 80, 92, 34); g.fill(); g.restore();
}
// 11. whisper: the label card over the dimmed coins
export function sCredit(g, lt, t, k) {
  const a = easeOut(seg(lt, k.card, k.card + .45)); if (a <= 0) return;
  const y = lerp(1180, 940, a); g.save(); g.globalAlpha = a; glowRect(g, 110, y, 860, 230, 36, '#FFB020', 40, 'rgba(22,16,4,.9)', 3);
  const parts = X.creditCard; txt(g, parts[0], 160, y + 70, { size: 54, w: 700, f: F.num, color: '#FFB020', ls: 3, glow: 'rgba(255,176,32,.6)' });
  txt(g, '·', 400, y + 70, { size: 54, w: 700, f: F.num, color: 'rgba(255,226,160,.6)' }); txt(g, parts[1], 440, y + 70, { size: 54, w: 700, f: F.num, color: '#FFE2A0', ls: 3 });
  let x = 160; X.plans.forEach((p, i) => { const pa = pop(lt, k.plans[i] ?? k.card + .3 + i * .2); if (pa <= 0) { font(g, 700, 48, F.num); x += g.measureText(p).width + 70; return; }
    font(g, 700, 48, F.num); const w = g.measureText(p).width + 48; at(g, x + w / 2, y + 160, pa, 0, () => { rr(g, -w / 2, -34, w, 68, 34); g.fillStyle = 'rgba(255,176,32,.18)'; g.fill(); g.strokeStyle = '#FFB020'; g.lineWidth = 2; g.stroke();
      txt(g, p, 0, 3, { size: 48, w: 700, f: F.num, align: 'center', color: '#FFE2A0', ls: 2 }); }); x += w + 22; });
  g.restore();
}
// 12. the week strip (MON → SUN): the credit is gone at SUN, a fresh one on MON; then the calendar flips to 8 JAN
export function sWeek(g, lt, t, k) {
  const a = fade(lt, 0, .3), D = X.days, y = 430, cw = 128, x0 = 540 - cw * 3.5;
  const prog = seg(lt, .15, k.diss + .2), cur = Math.min(6, Math.floor(prog * 7 - 1e-6) + (prog > 0 ? 0 : -1)), calA = seg(lt, k.cal - .3, k.cal + .2);
  g.save(); g.globalAlpha = a * (1 - smooth(calA) * .85);
  D.forEach((d, i) => { const x = x0 + i * cw, on = i <= cur, now = i === cur; rr(g, x + 6, y, cw - 12, 150, 20); g.fillStyle = now ? (i === 6 ? 'rgba(255,59,78,.3)' : 'rgba(255,176,32,.25)') : 'rgba(14,22,48,.85)'; g.fill();
    g.strokeStyle = now ? (i === 6 ? C.red : '#FFB020') : on ? 'rgba(255,176,32,.4)' : 'rgba(77,163,255,.3)'; g.lineWidth = now ? 4 : 2; g.stroke();
    txt(g, d, x + cw / 2, y + 48, { size: 30, w: 700, f: F.num, align: 'center', ls: 2, color: now ? '#fff' : 'rgba(207,230,255,.7)' });
    // a coin per day while the week runs
    g.fillStyle = on ? '#FFB020' : 'rgba(255,176,32,.15)'; g.beginPath(); g.arc(x + cw / 2, y + 108, 20, 0, 7); g.fill(); });
  // "no rollover" tag at the end of the week
  const r = pop(lt, k.diss + .5); if (r > 0) at(g, 540, y + 250, r, 0, () => { rr(g, -250, -42, 500, 84, 42); g.fillStyle = 'rgba(80,10,20,.85)'; g.fill(); g.strokeStyle = C.red; g.lineWidth = 3; g.stroke();
    txt(g, X.noRoll, 0, 4, { size: 40, w: 700, f: F.num, align: 'center', color: '#FFC2C8', ls: 5 }); });
  g.restore();
  // calendar flips to 8 JAN with a red ring
  if (calA <= 0) return;
  const fl = easeOut(seg(lt, k.cal - .2, k.cal + .35)), ring = easeOut(seg(lt, k.cal + .3, k.cal + .8));
  at(g, 540, 860, .9 + .1 * smooth(calA), 0, () => { g.globalAlpha = smooth(calA);
    glowRect(g, -260, -300, 520, 600, 40, 'rgba(243,246,255,.5)', 30, '#F3F6FF', 2);
    rr(g, -260, -300, 520, 140, [40, 40, 0, 0]); g.fillStyle = C.red; g.fill(); txt(g, X.calMonth, 0, -228, { size: 74, w: 700, f: F.num, align: 'center', ls: 12 });
    g.save(); g.scale(1, Math.max(.02, Math.abs(Math.cos((1 - fl) * Math.PI / 2 + (fl < 1 ? Math.PI / 2 * (1 - fl) : 0))))); txt(g, fl < .5 ? '31' : X.calDay, 0, 60, { size: 300, w: 700, f: F.num, align: 'center', color: '#0B1430' }); g.restore();
    if (ring > 0) { g.strokeStyle = C.red; g.lineWidth = 16; g.lineCap = 'round'; g.shadowColor = C.red; g.shadowBlur = 24; g.beginPath(); g.ellipse(0, 60, 200, 170, -.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring); g.stroke(); } });
  const ex = pop(lt, k.cal + .6); if (ex > 0) at(g, 540, 1240, ex, 0, () => txt(g, X.offerEnds, 0, 0, { size: 44, w: 700, f: F.num, align: 'center', color: '#FFC2C8', ls: 6 }));
}
// 13. CTA: a share arrow over the phone
export function sShare(g, lt, t, k) {
  const a = seg(lt, k.share, k.share + .5); if (a <= 0) return; const b = .5 + .5 * Math.sin((lt - k.share) * 7), off = 10 * b;
  g.save(); g.translate(700 + off, 820 - off); g.rotate(-.3); g.globalAlpha = smooth(a * 2) * (1 - smooth(seg(lt, k.shareOut, k.shareOut + .3)));
  g.strokeStyle = '#FFB020'; g.lineWidth = 30; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = '#FFB020'; g.shadowBlur = 40;
  const p = easeOut(a); g.beginPath(); g.moveTo(-170, 120); g.quadraticCurveTo(-150, -40, 80, -40); g.stroke();
  if (p > .6) { g.beginPath(); g.moveTo(10, -120); g.lineTo(100, -40); g.lineTo(10, 40); g.stroke(); }
  g.restore();
}
// light streak used on cuts (drawn in every scene)
export function streak(g, p, dir) {
  if (p <= 0 || p >= 1) return; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(540, 960); g.rotate(dir ? -.5 : .5);
  const x = lerp(-1500, 1500, p), gr = g.createLinearGradient(x - 260, 0, x + 260, 0); gr.addColorStop(0, 'rgba(92,242,255,0)'); gr.addColorStop(.45, 'rgba(160,220,255,.5)'); gr.addColorStop(.5, 'rgba(255,255,255,.9)'); gr.addColorStop(.55, 'rgba(255,200,120,.5)'); gr.addColorStop(1, 'rgba(255,176,32,0)');
  g.fillStyle = gr; g.fillRect(x - 260, -1400, 520, 2800); g.restore();
}
