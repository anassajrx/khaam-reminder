// Reel 5 · MEMZ · 2016
import * as K from '../kit.js';
import * as U from '../ui.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line, rnd } = K;
function cracks(g, cx, cy, k, seed = 1) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { let x = cx, y = cy, a = i / 9 * Math.PI * 2 + rnd(i + seed); g.beginPath(); g.moveTo(x, y); const n = Math.ceil(5 * k); for (let j = 0; j < n; j++) { a += (rnd(i * 7 + j + seed) - .5) * .9; x += Math.cos(a) * 60; y += Math.sin(a) * 60; g.lineTo(x, y); } g.stroke(); } g.restore(); }
function warn(g, x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s, s);
  const B = K.dialog(g, -340, -190, 680, 380, { title: o.title ?? 'MEMZ', lines: o.lines, buttons: [{ t: 'Yes', hi: o.hiYes, primary: true, col: C.red2 }, { t: 'No', hi: o.hiNo }], bw: 180,
    icon: (q, ix, iy) => { q.beginPath(); q.moveTo(ix, iy - 16); q.lineTo(ix + 17, iy + 14); q.lineTo(ix - 17, iy + 14); q.closePath(); q.fillStyle = C.amber; q.fill(); K.text(q, '!', ix, iy + 4, 22, '#000', { w: 900 }); } });
  g.restore(); return B.map(([bx, by]) => [x + bx * s, y + by * s]); }
function drive(g, x, y, s, redK) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.arc(0, 0, 220, 0, Math.PI * 2); g.fillStyle = '#C9CED9'; g.fill(); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke();
  for (let r = 60; r <= 200; r += 35) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.lineWidth = 2; g.strokeStyle = '#8A93A6'; g.stroke(); }
  for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(Math.cos(i * .5236) * 60, Math.sin(i * .5236) * 60); g.lineTo(Math.cos(i * .5236) * 200, Math.sin(i * .5236) * 200); g.stroke(); }
  if (redK > 0) { g.beginPath(); g.moveTo(Math.cos(-1.57) * 60, Math.sin(-1.57) * 60); g.arc(0, 0, 200, -1.57, -1.57 + .5236); g.arc(0, 0, 60, -1.57 + .5236, -1.57, true); g.closePath(); g.globalAlpha = redK; g.fillStyle = C.red; g.fill(); g.globalAlpha = 1; g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); }
  dot(g, 0, 0, 40, '#8A93A6'); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.restore(); }

// Windows Notepad with monospace lines
function notepad(q, x, y, w, h, lines, o = {}) { U.winWindow(q, x, y, w, h, { title: o.title ?? 'note.txt - Notepad', icon: (g2, ix, iy) => { g2.fillStyle = '#7FB2E5'; g2.fillRect(ix - 7, iy - 8, 14, 16); },
  content: (g2, cx, cy, cw, ch) => { g2.fillStyle = '#F3F3F3'; g2.fillRect(cx, cy, cw, 26); ['File', 'Edit', 'View'].forEach((m, i) => U.T(g2, m, cx + 14 + i * 50, cy + 13, 13, '#1C1C1C'));
    lines.forEach((l, i) => U.T(g2, l.t ?? l, cx + 14, cy + 50 + i * (o.lh ?? 26), o.size ?? 17, l.col ?? '#111', { font: FONTS.mono, w: l.w ?? 400, maxW: cw - 28 }));
    if (o.caret) { const L = lines.length - 1, lt = lines[L].t ?? lines[L]; if (Math.floor(o.caret * 2) % 2 === 0) { g2.fillStyle = '#111'; g2.font = `400 ${o.size ?? 17}px ${FONTS.mono}`; g2.fillRect(cx + 14 + g2.measureText(lt).width + 2, cy + 40 + L * (o.lh ?? 26), 2, 20); } } } }); }
// Windows 10 User Account Control prompt, centred in the virtual screen; returns [yes, no] centres
function uac(q, x, y, w, h, o = {}) { q.save(); q.fillStyle = 'rgba(0,0,0,.55)'; q.fillRect(x, y, w, h);
  const bw = Math.min(470, w - 40), bh = 270, bx = x + (w - bw) / 2, by = y + (h - bh) / 2 - 8;
  q.shadowColor = 'rgba(0,0,0,.6)'; q.shadowBlur = 30; q.fillStyle = '#1F1F1F'; q.fillRect(bx, by, bw, bh); q.shadowBlur = 0;
  q.fillStyle = '#2B2B2B'; q.fillRect(bx, by, bw, 34); U.T(q, 'User Account Control', bx + 16, by + 17, 14, '#fff');
  U.T(q, 'Do you want to allow this app to make', bx + 16, by + 58, 18, '#fff', { w: 600 }); U.T(q, 'changes to your device?', bx + 16, by + 82, 18, '#fff', { w: 600 });
  q.fillStyle = '#E3E3E3'; q.fillRect(bx + 16, by + 104, 30, 30); q.fillStyle = '#8A8A8A'; q.fillRect(bx + 21, by + 109, 20, 3); q.fillRect(bx + 21, by + 116, 14, 3);
  U.T(q, o.app ?? 'unknown.exe', bx + 56, by + 119, 16, '#fff', { w: 700 });
  U.T(q, 'Verified publisher: Unknown', bx + 16, by + 156, 14, '#D0D0D0'); U.T(q, 'File origin: Downloaded from the Internet', bx + 16, by + 178, 14, '#D0D0D0');
  U.T(q, 'Show more details', bx + 16, by + 204, 13, '#5DB2FF');
  const yw = (bw - 48) / 2, yb = by + bh - 46; const P = [];
  [['Yes', o.yesHi], ['No', o.noHi]].forEach(([t2, hi], i) => { const xx = bx + 16 + i * (yw + 16); q.fillStyle = i ? '#3A3A3A' : '#3A3A3A'; q.fillRect(xx, yb, yw, 32); if (hi) { q.lineWidth = 2; q.strokeStyle = i ? '#5DB2FF' : '#fff'; q.strokeRect(xx + 1, yb + 1, yw - 2, 30); }
    U.T(q, t2, xx + yw / 2, yb + 16, 15, '#fff', { align: 'center' }); P.push([xx + yw / 2, yb + 16]); });
  q.restore(); return P; }

export default {
  KEY: ['MEMZ', 'Leurak', 'YouTube', 'joke', 'cursor', 'searches', 'Google', 'programs', 'MBR', 'Windows', 'Nyan', 'Cat', 'meme', 'warning', 'admin', 'access', 'Yes', 'SAFE', 'checklist', 'follow'],
  RED: ['نخسر', 'مشا', 'الحماق'], GREEN: ['ما'],
  SCENES: [
    { // 1 hook: popup "This will destroy your PC. Continue?" → Yes → screen cracks
      mood: c => .6 * c.k('وكليكيتي', .3), fx: [['كتب', 'pop'], ['نخسر', 'alarm'], ['وكليكيتي', 'click'], [['وكليكيتي', .15], 'crash']],
      glitch: c => { const x = c.lt - c.W('وكليكيتي', .15); return x > 0 && x < .4 ? .8 : 0; },
      noCuts: true,
      draw(c) { const { g, lt, W, k } = c; const tY = W('وكليكيتي', 0, 1.2); const Z = 1.25, X0 = 120, Y0 = 470; let B = [[0, 0], [0, 0]];
        U.laptop(g, 470, Y0, 700, (q, x, y, w, h) => { U.zoomed((q2, vx, vy, vw, vh) => { U.desktop(q2, vx, vy, vw, vh);
            B = U.msgBox(q2, vx + 50, vy + 80, vw - 100, 190, { title: 'MEMZ', icon: 'warn', boldFirst: true, size: 18, lines: ['This will destroy your PC.', 'Continue?'], buttons: [{ t: 'Yes', hi: lt > tY - .6 }, { t: 'No' }] }); }, Z)(q, x, y, w, h);
          if (lt > tY + .15) { q.fillStyle = 'rgba(0,0,0,' + clamp((lt - tY - .15) * 1.5) * .7 + ')'; q.fillRect(x, y, w, h); cracks(q, x + w * .55, y + h * .45, clamp((lt - tY - .15) / .4)); } }, { k: clamp(lt / .4) });
        const bx = X0 + B[0][0] * Z, by = Y0 + B[0][1] * Z, ck = ease(clamp(lt / Math.max(.5, tY)));
        K.cursor(g, lerp(780, bx, ck), lerp(1050, by, ck), 1.4, lt > tY ? clamp(1 - (lt - tY) / .3) : 0);
        if (lt > tY + .4) K.stamp(g, 470, 1080, 'PC BROKEN', C.red, clamp((lt - tY - .4) / .4), -.08, 64);
      } },
    { // 2 called MEMZ, written in 2016 by Leurak for a YouTube series of joke viruses
      fx: [['MEMZ', 'pop'], ['ألفين', 'flip'], ['Leurak', 'type'], ['السلسلة', 'whoosh'], ['joke', 'pop']],
      draw(c) { const { g, lt, W, k } = c;
        if (lt < W('السلسلة', -.2)) { K.counter(g, 470, 450, 'MEMZ · 2016', 84, C.red, '', k('MEMZ', .3)); K.VIRUS.memz(g, 520, 720, 1.1, c.t);
          const lk = k('Leurak', .4); if (lk > 0) { K.panel(g, 150, 900, 640, 110, { r: 18 }); K.text(g, 'made by: Leurak', 470, 956, 46, C.green, { w: 800, font: FONTS.mono }); } return; }
        // a video thumbnail (generic player, no logos) with a laughing face
        for (let i = 0; i < 3; i++) { const sk = back(clamp((lt - W('السلسلة') - i * .2) / .35)); if (sk <= 0) continue; const yy = 540 + i * 230;
          g.save(); g.translate(300, yy); g.scale(sk, sk); rr(g, -190, -95, 380, 190, 16); g.fillStyle = ['#2A1240', '#12304A', '#3A1A12'][i]; g.fill(); g.lineWidth = 5; g.strokeStyle = C.panelEdge; g.stroke();
          K.laughFace(g, -80, 0, 60, c.t + i); rr(g, 40, -32, 90, 64, 18); g.fillStyle = '#E8323A'; g.fill(); g.beginPath(); g.moveTo(74, -16); g.lineTo(102, 0); g.lineTo(74, 16); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore();
          if (sk >= 1) K.text(g, ['virus #1', 'virus #2', 'virus #3'][i], 560, yy - 20, 36, '#fff', { w: 700, align: 'left' }); }
        if (k('joke') > 0) K.stamp(g, 330, 770, 'JOKE?', C.amber, k('joke', .4), -.1, 66);
      } },
    { // 3 before running, it warns clearly: your PC won't start again. And people? They continue.
      fx: [['واضح', 'pop'], ['يشعل', 'alarm'], ['كيكملو', 'click']],
      noCuts: true,
      draw(c) { const { g, lt, W, k } = c; const tY = W('كيكملو', 0, 1.2), tW = W('يشعل', -.3); const Z = 1.2, X0 = 90, Y0 = 470; let B = [[0, 0], [0, 0]];
        U.laptop(g, 440, Y0, 700, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h);
          notepad(q, x + 24, y + 22, w - 48, h - 100, [{ t: 'YOUR COMPUTER WILL', w: 700 }, { t: 'NOT BOOT AGAIN.', col: '#C42B1C', w: 700 }, '', 'Use it as long as you can.'].slice(0, 1 + Math.floor(clamp(lt / 1.2) * 3)), { caret: lt, size: 18, lh: 28 });
          const pk = back(clamp((lt - tW) / .35)); if (pk > 0) { q.save(); q.translate(x + w / 2, y + h / 2); q.scale(pk, pk); q.translate(-(x + w / 2), -(y + h / 2));
            B = U.msgBox(q, x + 60, y + 80, w - 120, 180, { title: 'MEMZ - LAST WARNING', icon: 'err', boldFirst: true, size: 17, lines: ['Are you really sure?', 'This is your LAST chance.'], buttons: [{ t: 'Yes', hi: lt > tY - .5 }, { t: 'No' }] }); q.restore(); } }, Z), { k: clamp(lt / .4) });
        if (lt > tW) { const bx = X0 + B[0][0] * Z, by = Y0 + B[0][1] * Z, ck = ease(clamp((lt - tW) / Math.max(.4, tY - tW))); K.cursor(g, lerp(760, bx, ck), lerp(1060, by, ck), 1.4, lt > tY ? clamp(1 - (lt - tY) / .3) : 0); }
        if (lt > tY) { c.fig('guy', { x: 160, y: 1320, s: .4, face: 1, eyes: 'happy', mouth: 'grin' }); K.stamp(g, 470, 1080, 'CLICKED YES', C.red, clamp((lt - tY - .2) / .4), -.08, 56); }
      }, anass: { x: 880, y: 1330, s: .5, pose: 'shrug' } },
    { // 4 the madness: cursor moves alone, weird searches, text turns upside down, programs open by themselves
      mood: .35, anass: false, noCuts: true, fx: [['الحماق', 'glitch'], ['الـcursor', 'whoosh'], ['searches', 'type'], ['مقلوبة', 'flip'], ['الـprograms', 'pop'], [['الـprograms', .3], 'pop'], [['الـprograms', .6], 'pop']],
      glitch: c => (Math.sin(c.lt * 23) > .93 ? .5 : 0),
      draw(c) { const { g, lt, W, k } = c; const s1 = W('الـcursor', -.1), s2 = W('searches', -.1), s3 = W('مقلوبة', -.4), s4 = W('الـprograms', -.2);
        const Z = 1.2;
        U.laptop(g, 470, 450, 820, U.zoomed((q, x0, y0, w, h) => { U.desktop(q, x0, y0, w, h);
          if (lt >= s4) { const apps = ['Calculator', 'Paint', 'Notepad', 'Task Manager', 'Registry Editor', 'cmd.exe', 'Calculator', 'Paint', 'Notepad'];
            for (let i = 0; i < 9; i++) { const pk = back(clamp((lt - s4 - i * .18) / .3)); if (pk <= 0) continue; const wx = x0 + 20 + rnd(i) * (w - 260), wy = y0 + 14 + rnd(i + 3) * (h - 190);
              q.save(); q.translate(wx + 110, wy + 70); q.scale(pk, pk); q.translate(-(wx + 110), -(wy + 70));
              U.winWindow(q, wx, wy, 220, 140, { title: apps[i], bar: i === 5 ? '#000' : '#fff', barText: i === 5 ? '#fff' : '#1C1C1C', bg: i === 5 ? '#0C0C0C' : '#fff', content: (g2, cx, cy, cw, ch) => {
                if (i % 3 === 0) { U.T(g2, '0', cx + cw - 12, cy + 22, 24, '#111', { align: 'right' }); for (let j = 0; j < 8; j++) { g2.fillStyle = '#E6E6E6'; g2.fillRect(cx + 8 + (j % 4) * 51, cy + 44 + Math.floor(j / 4) * 30, 47, 26); } }
                else if (i === 5) U.T(g2, 'C:\\> _', cx + 8, cy + 18, 13, '#CCC', { font: FONTS.mono });
                else { g2.fillStyle = '#F3F3F3'; g2.fillRect(cx, cy, cw, 18); g2.strokeStyle = ['#E81123', '#0078D4', '#16C60C'][i % 3]; g2.lineWidth = 4; g2.beginPath(); g2.moveTo(cx + 20, cy + 80); g2.quadraticCurveTo(cx + 90, cy + 20, cx + 180, cy + 70); g2.stroke(); } } }); q.restore(); } }
          else if (lt >= s3) { q.save(); q.translate(x0 + w / 2, y0 + h / 2); q.scale(-1, -1); q.translate(-(x0 + w / 2), -(y0 + h / 2));
            notepad(q, x0 + 60, y0 + 50, w - 120, h - 140, [{ t: 'HELLO WORLD', w: 700 }, 'abc 123', 'why is everything', 'upside down???'], { size: 22, lh: 34 }); q.restore(); }
          else if (lt >= s2) { const qs = ['how to remove a virus', 'is it bad if my PC talks', 'why is my cursor moving'];
            const qq = qs[Math.floor((lt - s2) * 1.5) % 3], typed = qq.slice(0, Math.floor(((lt - s2) * 18) % (qq.length + 6)));
            U.browser(q, x0 + 20, y0 + 16, w - 40, h - 70, { tabs: [typed || 'New Tab'], url: 'search?q=' + typed.replace(/ /g, '+'), content: (g2, cx, cy, cw, ch) => {
              U.T(g2, 'Search', cx + cw / 2, cy + 50, 34, '#4285F4', { align: 'center', w: 700 });
              g2.save(); g2.lineWidth = 1.5; g2.strokeStyle = '#DFE1E5'; rr(g2, cx + 60, cy + 84, cw - 120, 42, 21); g2.fillStyle = '#fff'; g2.fill(); g2.stroke(); g2.restore();
              U.T(g2, typed, cx + 86, cy + 105, 17, '#202124'); if (Math.floor(lt * 3) % 2) { g2.fillStyle = '#202124'; g2.font = '17px Inter'; g2.fillRect(cx + 88 + g2.measureText(typed).width, cy + 94, 2, 22); }
              for (let i = 0; i < 3; i++) { U.T(g2, ['How to remove a virus - 10 steps', 'My PC is talking to me?? - forum', 'Cursor moves by itself - fix'][i], cx + 60, cy + 160 + i * 52, 16, '#1A0DAB'); g2.fillStyle = '#DADCE0'; g2.fillRect(cx + 60, cy + 176 + i * 52, cw - 200 - i * 40, 6); } } }); }
          const sh = lt >= s1 ? 1 : 0; K.cursor(q, x0 + w / 2 + Math.sin(lt * 9) * 140 * sh + Math.sin(lt * 23) * 20 * sh, y0 + h * .6 + Math.cos(lt * 7) * 80 * sh, 1.2); }, Z), { glowCol: 'rgba(255,40,60,.25)' });
        const lab = lt >= s4 ? 'programs open by themselves' : lt >= s3 ? 'text flips upside down' : lt >= s2 ? 'weird searches' : 'cursor moves alone'; K.text(g, lab, 470, 1110, 52, C.red, { w: 900, stroke: '#000' });
      } },
    { // 5 the real hit: it overwrites the MBR, the part that starts the PC
      mood: c => .5 * c.k('كيكتب', .4), fx: [['الحقيقية', 'pop'], ['كيكتب', 'type'], ['الـMBR', 'alarm'], ['كيشعل', 'buzz']],
      draw(c) { const { g, lt, W, k } = c; drive(g, 440, 800, 1.05, k('كيكتب', .6));
        const mk2 = c.pop('الـMBR', .4); if (mk2 > 0) { g.save(); g.translate(560, 470); g.scale(mk2, mk2); rr(g, -150, -45, 300, 90, 16); g.fillStyle = C.red; g.fill(); K.text(g, 'MBR', 0, 0, 56, '#fff', { w: 900 }); g.restore(); K.arrow(g, 520, 520, 470, 600, C.red, mk2); }
        if (k('كيشعل') > 0) K.text(g, 'starts your PC', 440, 1120, 46, C.amber, { w: 800 });
      } },
    { // 6 next boot: no Windows… only Nyan Cat flying and singing. And the PC? gone.
      mood: 0, anass: c => c.lt > c.W('مشا', -.2, 9) ? { pose: 'shock' } : false, noCuts: true,
      fx: [['تطفي', 'switch'], ['تشعل', 'switch'], ['Windows', 'buzz'], ['Nyan', 'pop'], ['مشا', 'slam']],
      draw(c) { const { g, lt, W, k } = c; const tN = W('Nyan', -.3, 2.2);
        g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
        if (lt < tN) { const on = (lt > W('تشعل', 0, 1)) ? 1 : 0; if (on) { K.text(g, 'Windows', 470, 760, 70, '#333', { w: 800 }); line(g, [[300, 720], [640, 820]], 14, C.red); line(g, [[640, 720], [300, 820]], 14, C.red); } else K.text(g, '…', 470, 780, 80, '#333'); return; }
        const fly = lt - tN; K.VIRUS.memz(g, 380 + Math.sin(fly * 1.5) * 120, 760 + Math.sin(fly * 3) * 50, 1.25, c.t);
        for (let i = 0; i < 18; i++) { g.fillStyle = '#fff'; const sx = (1000 - ((fly * 260 + i * 120) % 1100)), sy = 480 + rnd(i) * 700; g.fillRect(sx, sy, 8, 8); }
        if (k('مشا') > 0) K.stamp(g, 470, 1100, 'PC: GONE', C.red, k('مشا', .4), -.1, 76);
      } },
    { // 7 SAFE TIP: a warning or admin access → don't say Yes out of curiosity; prank files from friends → don't open
      mood: 'green', fx: [[0.15, 'ding'], ['warning', 'pop'], ['Yes', 'whoosh'], ['بالفضول', 'click'], ['المقالب', 'pop'], ['تحلهمش', 'stamp']],
      noCuts: true, tip: true,
      draw(c) { const { g, lt, W, k } = c; const tP = W('المقالب', -.2, 9);
        if (lt < tP) { const Z = 1.15, X0 = 80, Y0 = 520; let P = [[0, 0], [0, 0]]; const tN = W('بالفضول', -.2), mv = ease(clamp((lt - W('Yes', 0)) / .7));
          U.laptop(g, 420, Y0, 680, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); P = uac(q, x, y, w, h, { app: 'unknown.exe', yesHi: mv < .5, noHi: lt > tN }); }, Z), { k: clamp(lt / .4) });
          const px = X0 + lerp(P[0][0], P[1][0], mv) * Z, py = Y0 + P[0][1] * Z; K.cursor(g, lt < .5 ? lerp(760, px, ease(lt / .5)) : px, lt < .5 ? lerp(1000, py, ease(lt / .5)) : py, 1.4, lt > W('بالفضول') ? clamp(1 - (lt - W('بالفضول')) / .3) : 0);
          if (mv > .5) K.text(g, 'say NO', 470, 1120, 64, C.green, { w: 900, stroke: '#000' }); safeHeader(c); return; }
        // prank file from a friend in a chat → crossed out
        U.iphone(g, 450, 790, .6, (q) => { q.fillStyle = '#fff'; q.fillRect(0, 0, 390, 844); U.statusBar(q); q.fillStyle = '#F6F6F6'; q.fillRect(0, 50, 390, 70);
          U.T(q, '‹', 18, 86, 34, '#007AFF'); U.avatar(q, 70, 86, 20, '#FF9500', 'F'); U.T(q, 'Friend', 100, 86, 19, '#000', { w: 700 });
          const m1 = back(clamp((lt - tP) / .3)), m2 = back(clamp((lt - tP - .5) / .3));
          if (m1 > 0) { q.save(); q.globalAlpha = clamp(m1); rr(q, 18, 160, 230, 52, 20); q.fillStyle = '#E9E9EB'; q.fill(); U.T(q, 'lol open this', 36, 186, 19, '#000'); q.restore(); }
          if (m2 > 0) { q.save(); q.globalAlpha = clamp(m2); rr(q, 18, 226, 270, 86, 20); q.fillStyle = '#E9E9EB'; q.fill(); rr(q, 32, 240, 50, 58, 8); q.fillStyle = '#C42B1C'; q.fill(); U.T(q, 'EXE', 57, 270, 13, '#fff', { align: 'center', w: 800 });
            U.T(q, 'prank.exe', 96, 258, 19, '#000', { w: 700 }); U.T(q, '2.1 MB · Tap to open', 96, 284, 14, '#8E8E93'); q.restore(); }
          rr(q, 14, 770, 362, 44, 22); q.strokeStyle = '#D1D1D6'; q.lineWidth = 1.5; q.stroke(); U.T(q, 'Message', 32, 792, 17, '#C7C7CC'); });
        const xk = k('تحلهمش', .3); if (xk > 0) { g.save(); g.globalAlpha = xk; line(g, [[250, 560], [650, 1020]], 22, C.red); line(g, [[650, 560], [250, 1020]], 22, C.red); g.restore(); K.text(g, "DON'T OPEN", 450, 1150, 64, C.red, { w: 900, stroke: '#000' }); }
        safeHeader(c);
      } },
    COMMON.comment, COMMON.follow,
  ],
};
