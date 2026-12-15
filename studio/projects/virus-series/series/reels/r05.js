// Reel 5 · MEMZ · 2016
import * as K from '../kit.js';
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

export default {
  KEY: ['MEMZ', 'Leurak', 'YouTube', 'joke', 'cursor', 'searches', 'Google', 'programs', 'MBR', 'Windows', 'Nyan', 'Cat', 'meme', 'warning', 'admin', 'access', 'Yes', 'SAFE', 'checklist', 'follow'],
  RED: ['نخسر', 'مشا', 'الحماق'], GREEN: ['ما'],
  SCENES: [
    { // 1 hook: popup "This will destroy your PC. Continue?" → Yes → screen cracks
      mood: c => .6 * c.k('وكليكيتي', .3), fx: [['كتب', 'pop'], ['نخسر', 'alarm'], ['وكليكيتي', 'click'], [['وكليكيتي', .15], 'crash']],
      glitch: c => { const x = c.lt - c.W('وكليكيتي', .15); return x > 0 && x < .4 ? .8 : 0; },
      draw(c) { const { g, lt, W, k } = c; const tY = W('وكليكيتي', 0, 1.2);
        K.monitor(g, 470, 470, 760, 520, (q, x0, y0, w, h) => { q.fillStyle = '#1A64C8'; q.fillRect(x0, y0, w, h);
          const [yes] = warn(q, x0 + w / 2, y0 + h / 2, .95, { lines: [{ t: 'This will destroy your PC.', size: 34, w: 800 }, { t: 'Continue?', size: 34, col: C.red2, w: 800 }], hiYes: lt > tY - .6 });
          const ck = ease(clamp(lt / Math.max(.5, tY))); K.cursor(q, lerp(x0 + w - 60, yes[0], ck), lerp(y0 + h - 30, yes[1], ck), 1.4, lt > tY ? clamp(1 - (lt - tY) / .3) : 0);
          if (lt > tY + .15) { q.fillStyle = 'rgba(0,0,0,' + clamp((lt - tY - .15) * 1.5) * .7 + ')'; q.fillRect(x0, y0, w, h); cracks(q, x0 + w * .55, y0 + h * .45, clamp((lt - tY - .15) / .4)); } });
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
      draw(c) { const { g, lt, W, k } = c; const tY = W('كيكملو', 0, 1.2);
        // Notepad window with the warning
        K.dialog(g, 90, 470, 760, 400, { title: 'note.txt - Notepad', lines: [{ t: 'YOUR COMPUTER WILL', size: 34, font: FONTS.mono, w: 700 }, { t: 'NOT BOOT AGAIN.', size: 34, font: FONTS.mono, w: 700, col: C.red2 }, { t: 'Continue?', size: 30, font: FONTS.mono, col: '#555' }] });
        const [yes] = warn(g, 470, 1080, .8, { title: 'Last warning', lines: [{ t: 'Are you sure?', size: 36, w: 800 }], hiYes: lt > tY - .5 });
        const ck = ease(clamp((lt - W('يشعل')) / Math.max(.4, tY - W('يشعل')))); K.cursor(g, lerp(760, yes[0], ck), lerp(1280, yes[1], ck), 1.5, lt > tY ? clamp(1 - (lt - tY) / .3) : 0);
        if (lt > tY) c.fig('guy', { x: 130, y: 1320, s: .4, face: 1, eyes: 'happy', mouth: 'grin' });
      }, anass: { x: 880, y: 1330, s: .5, pose: 'shrug' } },
    { // 4 the madness: cursor moves alone, weird searches, text turns upside down, programs open by themselves
      mood: .35, anass: false, noCuts: true, fx: [['الحماق', 'glitch'], ['الـcursor', 'whoosh'], ['searches', 'type'], ['مقلوبة', 'flip'], ['الـprograms', 'pop'], [['الـprograms', .3], 'pop'], [['الـprograms', .6], 'pop']],
      glitch: c => (Math.sin(c.lt * 23) > .93 ? .5 : 0),
      draw(c) { const { g, lt, W, k } = c; const s1 = W('الـcursor', -.1), s2 = W('searches', -.1), s3 = W('مقلوبة', -.4), s4 = W('الـprograms', -.2);
        K.monitor(g, 470, 450, 820, 680, (q, x0, y0, w, h) => { q.fillStyle = '#1A64C8'; q.fillRect(x0, y0, w, h);
          if (lt >= s4) { for (let i = 0; i < 9; i++) { const pk = back(clamp((lt - s4 - i * .18) / .3)); if (pk <= 0) continue; q.save(); q.translate(x0 + 120 + rnd(i) * (w - 300), y0 + 80 + rnd(i + 3) * (h - 260)); q.scale(pk, pk);
            K.dialog(q, 0, 0, 260, 170, { title: i % 2 ? 'Calculator' : 'Paint', lines: [{ t: i % 2 ? '1+1 = ?' : '…', size: 28 }] }); q.restore(); } }
          else if (lt >= s3) { q.save(); q.translate(x0 + w / 2, y0 + h / 2); q.scale(-1, -1); K.text(q, 'HELLO WORLD', 0, -60, 64, '#fff', { w: 900 }); K.text(q, 'abc 123', 0, 40, 52, C.amber, { w: 800 }); q.restore(); }
          else if (lt >= s2) { rr(q, x0 + 60, y0 + 90, w - 120, 90, 45); q.fillStyle = '#fff'; q.fill(); const qs = ['how to remove virus', 'is it bad if my PC', 'why is my cursor'];
            const qq = qs[Math.floor((lt - s2) * 1.5) % 3]; K.text(q, qq.slice(0, Math.floor(((lt - s2) * 18) % (qq.length + 6))), x0 + 100, y0 + 136, 34, '#222', { align: 'left', w: 500 });
            for (let i = 0; i < 4; i++) { rr(q, x0 + 80, y0 + 240 + i * 90, w - 260 - i * 60, 26, 13); q.fillStyle = 'rgba(255,255,255,.5)'; q.fill(); } }
          const sh = lt >= s1 ? 1 : 0; K.cursor(q, x0 + w / 2 + Math.sin(lt * 9) * 140 * sh + Math.sin(lt * 23) * 20 * sh, y0 + h * .7 + Math.cos(lt * 7) * 90 * sh, 1.5); });
        const lab = lt >= s4 ? 'programs open' : lt >= s3 ? 'text flips' : lt >= s2 ? 'weird searches' : 'cursor moves alone'; K.text(g, lab, 470, 1230, 52, C.red, { w: 900, stroke: '#000' });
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
      draw(c) { const { g, lt, W, k } = c; safeHeader(c); const tP = W('المقالب', -.2, 9);
        if (lt < tP) { const [yes, no] = (() => { g.save(); const B = K.dialog(g, 110, 520, 720, 430, { title: 'User Account Control', lines: [{ t: 'Do you want to allow this', size: 34, w: 700 }, { t: 'app to make changes?', size: 34, w: 700 }, { t: 'unknown.exe', size: 30, col: '#555', font: FONTS.mono }],
            buttons: [{ t: 'Yes', primary: true }, { t: 'No', hi: lt > W('بالفضول', -.2) }], bw: 200 }); g.restore(); return B; })();
          const mv = ease(clamp((lt - W('Yes', 0)) / .7)); const fx2 = lerp(yes[0], no[0], mv); K.finger(g, fx2, yes[1] + 6, 1.1, lt > W('بالفضول') ? clamp(1 - (lt - W('بالفضول')) / .3) : 0, -.1);
          if (mv > .5) K.text(g, 'say NO', 470, 1120, 64, C.green, { w: 900, stroke: '#000' }); return; }
        // prank file from a friend → crossed out
        K.panel(g, 140, 560, 660, 360, { fill: '#F4F6FA', edge: '#B8C2D3', r: 20 }); K.text(g, 'From: friend', 180, 620, 34, '#555', { align: 'left', w: 700 });
        K.text(g, 'lol open this', 180, 680, 40, '#111', { align: 'left', w: 800 });
        rr(g, 180, 740, 440, 110, 14); g.fillStyle = '#E3E6EC'; g.fill(); K.text(g, 'prank.exe', 400, 795, 44, C.red2, { w: 800, font: FONTS.mono });
        const xk = k('تحلهمش', .3); if (xk > 0) { g.save(); g.globalAlpha = xk; line(g, [[160, 580], [780, 900]], 22, C.red); line(g, [[780, 580], [160, 900]], 22, C.red); g.restore(); K.text(g, "DON'T OPEN", 470, 1060, 64, C.red, { w: 900, stroke: '#000' }); }
      } },
    COMMON.comment, COMMON.follow,
  ],
};
