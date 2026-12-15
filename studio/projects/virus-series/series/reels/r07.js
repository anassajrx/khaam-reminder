// Reel 7 · Petya / NotPetya · 2016–2017
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line, rnd } = K;
function lockedScreen(g, x, y, w, h, t, label = 'FILES LOCKED') { K.monitor(g, x, y, w, h, (q, x0, y0, ww, hh) => { q.fillStyle = '#1A0003'; q.fillRect(x0, y0, ww, hh); K.VIRUS.petya(q, x0 + ww / 2, y0 + hh * .42, .7 * Math.min(1, ww / 500), t);
  K.text(q, label, x0 + ww / 2, y0 + hh * .86, Math.min(40, ww / 12), C.red, { w: 900, font: FONTS.mono }); }); }
function ship(g, x, y, s, t) { g.save(); g.translate(x, y + Math.sin(t * 1.4 + x) * 4); g.scale(s, s);
  g.beginPath(); g.moveTo(-260, 0); g.lineTo(260, 0); g.lineTo(220, 70); g.lineTo(-230, 70); g.closePath(); g.fillStyle = '#2B3448'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  const cols = ['#3A7BD5', '#E8642C', '#2FA36B', '#C9A227', '#8A55FF'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { rr(g, -210 + i * 58, -44 - r * 40, 54, 38, 3); g.fillStyle = cols[(i * 3 + r * 2) % 5]; g.fill(); g.lineWidth = 3; g.stroke(); }
  rr(g, 200, -110, 50, 110, 4); g.fillStyle = '#E8EEF2'; g.fill(); g.stroke(); g.restore(); }
function extDrive(g, x, y, s, cable) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -80, -110, 160, 220, 22); g.fillStyle = '#2E3440'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); dot(g, 0, 70, 9, C.green);
  K.text(g, 'BACKUP', 0, -20, 30, '#fff', { w: 900 }); if (cable) { g.beginPath(); g.moveTo(0, -110); g.bezierCurveTo(0, -200, cable * 120, -220, cable * 220, -260); g.lineWidth = 8; g.stroke(); } g.restore(); }
function cloud(g, x, y, s, col = '#E8EEF2') { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.arc(-60, 10, 50, Math.PI * .5, Math.PI * 1.5); g.arc(0, -30, 70, Math.PI, 0); g.arc(70, 10, 50, Math.PI * 1.5, Math.PI * .5); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.restore(); }

export default {
  KEY: ['hackers', 'virus', 'Petya', 'attachment', 'email', 'restart', 'screen', 'hard', 'disk', 'bitcoin', 'NotPetya', 'update', 'software', 'tax', 'Maersk', 'billion', 'dollar', 'ransomware', 'backup', 'cloud', 'SAFE', 'checklist', 'follow'],
  RED: ['والو', 'جمجمة', 'يخسر', 'وقفات'], GREEN: ['الوحيد'],
  SCENES: [
    { // 1 hook: paid the hackers… got nothing back. This virus never wanted the money.
      mood: .3, fx: [['خلصو', 'coin'], [['خلصو', .25], 'coin'], ['والو', 'buzz'], ['الفلوس', 'glitch', 1.2]],
      draw(c) { const { g, lt, W, k } = c; const tP = W('خلصو', .1, .3), tN = W('والو', -.1, 1.4);
        lockedScreen(g, 330, 480, 460, 320, c.t);
        const pk = ease(clamp((lt - tP) / .8)); if (pk < 1) K.moneyBag(g, lerp(330, 680, pk), lerp(1000, 700, pk) - Math.sin(pk * Math.PI) * 160, .9, '₿');
        c.fig('guy', { x: 220, y: 1180, s: .55, face: 1, eyes: lt > tN ? 'wide' : 'n', mouth: lt > tN ? 'o' : 0, arms: lt < tP + .6 ? [[-20, -10], [100, -60]] : [[-30, -40], [30, 40]] });
        c.fig('hacker', { x: 690, y: 1180, s: .55, face: -1, mouth: 'smirk', arms: lt > tN ? [[-60, -150], [60, 150]] : [[-20, -10], [20, 10]] });
        if (lt > tN) K.text(g, '¯\\_(ツ)_/¯', 690, 860, 44, C.dim, { w: 800, font: FONTS.ui });
      }, anass: false },
    { // 2 started in 2016 with Petya: email attachment → restart → a screen saying it's repairing the hard disk
      fx: [['ألفين', 'flip'], ['Petya', 'pop'], ['attachment', 'click'], ['restart', 'switch'], ['كيصلح', 'type']],
      draw(c) { const { g, lt, W, k } = c; const tA = W('attachment', -.3, 1), tR = W('restart', -.1, 2), tF = W('كيصلح', -.4, 3);
        if (lt < tA) { K.counter(g, 470, 640, 'PETYA · 2016', 96, C.red, '', k('ألفين', .3)); return; }
        K.monitor(g, 470, 470, 760, 520, (q, x0, y0, w, h) => {
          if (lt < tR) { q.fillStyle = '#F4F6FA'; q.fillRect(x0, y0, w, h); K.text(q, 'From: HR', x0 + 40, y0 + 60, 32, '#555', { align: 'left', w: 700 }); K.text(q, 'Your CV is attached', x0 + 40, y0 + 120, 38, '#111', { align: 'left', w: 800 });
            rr(q, x0 + 40, y0 + 190, 360, 90, 12); q.fillStyle = '#E3E6EC'; q.fill(); K.text(q, 'CV.pdf.exe', x0 + 220, y0 + 236, 36, C.red2, { w: 800, font: FONTS.mono }); K.cursor(q, x0 + 300, y0 + 250, 1.4, clamp(1 - Math.abs(lt - tA - .4) * 4)); return; }
          q.fillStyle = '#000'; q.fillRect(x0, y0, w, h);
          if (lt < tF) { K.text(q, 'Restarting…', x0 + w / 2, y0 + h / 2, 40, '#888', { w: 700, font: FONTS.mono }); return; }
          q.font = `400 26px ${FONTS.mono}`; q.textAlign = 'left'; q.textBaseline = 'top'; q.fillStyle = '#C0C0C0';
          const L = ['Repairing file system on C:', '', 'CHKDSK is checking sector', '', 'Please do not turn off', 'your computer!']; L.forEach((s, i) => q.fillText(s, x0 + 36, y0 + 40 + i * 40));
          const pct = Math.floor(clamp((lt - tF) / 3) * 100); q.fillText(pct + '% complete', x0 + 36, y0 + 300); });
        if (lt > tF + .5) K.stamp(g, 470, 1110, 'FAKE', C.red, k('كيصلح', .4, .5), -.1, 76);
      } },
    { // 3 then a skull appears and asks for money in bitcoin
      mood: .45, fx: [['جمجمة', 'glitch'], [['جمجمة', .05], 'alarm'], ['بالـbitcoin', 'coin']],
      draw(c) { const { g, lt, W, k } = c; g.save(); g.translate(470, 760); const sk = back(k('جمجمة', .4)); g.scale(sk, sk); K.VIRUS.petya(g, 0, 0, 1.7, c.t); g.restore();
        const bk = k('بالـbitcoin', .3); if (bk > 0) for (let i = 0; i < 5; i++) { const a = c.t * 1.5 + i * 1.257; K.coin(g, 470 + Math.cos(a) * 300, 760 + Math.sin(a) * 260, 44 * clamp(bk * 2 - i * .2), '₿'); }
        if (bk > 0) K.text(g, 'PAY IN BITCOIN', 470, 1150, 56, C.red, { w: 900, stroke: '#000' });
      } },
    { // 4 the worst: 27 June 2017, NotPetya, through a tax software update in Ukraine, then worldwide
      mood: c => .4 * c.k('وتنشرات', .6), fx: [['سبعة', 'flip'], ['NotPetya', 'glitch'], ['update', 'pop'], ['فأوكرانيا', 'ding'], ['وتنشرات', 'whoosh'], ['كامل', 'alarm']],
      draw(c) { const { g, lt, W, k } = c; const tN = W('NotPetya', -.2, 1.6), tU = W('فأوكرانيا', -.3, 3), tS = W('وتنشرات', -.2, 4);
        if (lt < tN) { K.calendar(g, 470, 560, 1.15, 'JUN', '27', '2017', clamp((lt - .1) / .3), C.red); return; }
        if (lt < tU) { K.counter(g, 470, 470, 'NotPetya', 90, C.red, '', k('NotPetya', .3));
          K.panel(g, 140, 620, 660, 300, { fill: '#F4F6FA', edge: '#B8C2D3', r: 18 }); K.text(g, 'Tax software', 180, 690, 40, '#111', { align: 'left', w: 800 }); K.text(g, 'Update available', 180, 750, 32, '#555', { align: 'left', w: 600 });
          rr(g, 520, 820, 240, 70, 35); g.fillStyle = '#2A6FDB'; g.fill(); K.text(g, 'Install', 640, 856, 32, '#fff', { w: 800 });
          if (k('update') > 0) K.VIRUS.petya(g, 640, 700, .4, c.t); return; }
        const [ux, uy] = K.PLACES.ukraine, sp = clamp((lt - tS) / 2.2);
        K.worldMap(g, 470, 700, 860, (x, y) => { const d = Math.hypot(x - ux / 72, (y - uy / 25) * 1.6); return clamp(lt < tS ? (d < .05 ? 1 : 0) : (sp * 1.2 - d) * 3 + (d < .05 ? 1 : 0)); }, c.t);
        const lk = back(k('فأوكرانيا', .4)); if (lk > 0 && lt < tS + .8) { g.save(); g.translate(470, 500); g.scale(lk, lk); rr(g, -190, -40, 380, 80, 14); g.fillStyle = '#fff'; g.fill(); K.text(g, 'Ukraine first', 0, -2, 40, C.red2, { w: 900 }); g.restore(); }
        if (lt > tS) K.text(g, 'worldwide', 470, 1050, 60, C.red, { w: 900, stroke: '#000' });
      } },
    { // 5 Maersk, the world's biggest shipping company, stopped. Total loss: more than $10 billion
      fx: [['Maersk', 'pop'], ['وقفات', 'slam'], ['عشرة', 'count'], ['billion', 'stamp']],
      draw(c) { const { g, lt, W, k } = c; g.fillStyle = '#0D2A3A'; g.fillRect(60, 760, 820, 300);
        for (let i = 0; i < 3; i++) ship(g, 230 + i * 250, 820 + (i % 2) * 120, .5, c.t * (k('وقفات') > 0 ? 0 : 1));
        K.text(g, 'Maersk', 470, 500, 70, '#fff', { w: 900 }); K.text(g, "world's biggest shipping company", 470, 570, 32, C.dim, { w: 700 });
        if (k('وقفات') > 0) K.stamp(g, 470, 700, 'STOPPED', C.red, k('وقفات', .4), -.08, 64);
        const n = ease(clamp((lt - W('عشرة', -.2)) / 1)); if (n > 0) K.counter(g, 470, 1170, '$' + Math.round(n * 10) + 'B+', 110, C.red, 'total damage', k('عشرة', .3));
      }, anass: c => c.lt > c.W('عشرة', -.3, 9) ? false : {} },
    { // 6 the shock: even those who paid got nothing back. NotPetya wasn't real ransomware: built to destroy
      mood: .4, fx: [['خلص', 'coin'], ['والو', 'buzz'], ['ransomware', 'pop'], ['يخسر', 'stamp']],
      draw(c) { const { g, lt, W, k } = c; lockedScreen(g, 470, 480, 560, 380, c.t, k('يخسر') > 0 ? 'NO WAY BACK' : 'PAY TO UNLOCK');
        const pk = ease(clamp((lt - W('خلص', -.2)) / .8)); if (pk > 0 && pk < 1) K.coin(g, lerp(200, 470, pk), lerp(1100, 700, pk), 50, '₿');
        if (k('والو') > 0) { lock(g); }
        function lock(g) { K.lock(g, 470, 1060, 1.1, 1, C.red); }
        K.stamp(g, 470, 700, 'DELETE', C.red, k('يخسر', .4), -.12, 90);
      } },
    { // 7 SAFE TIP: the only fix that works: backup your important files, on a disk or in the cloud, kept away from the PC
      mood: 'green', fx: [[0.15, 'ding'], ['backup', 'pop'], ['disk', 'pop'], ['cloud', 'pop'], ['بعيد', 'whoosh'], [['بعيد', .6], 'thud']],
      draw(c) { const { g, lt, W, k } = c; safeHeader(c); const tA = W('بعيد', -.2, 9), aw = ease(clamp((lt - tA) / .8));
        K.pcIcon(g, 230, 640, 1.4, '#2B6FD6');
        const dk = back(k('disk', .4)); if (dk > 0) { g.save(); g.translate(lerp(470, 560, aw), lerp(700, 1000, aw)); g.scale(dk, dk); extDrive(g, 0, 0, .9, lt < tA ? .9 : 0); g.restore(); }
        if (aw > 0) { rr(g, 380, 1060, 360, 200, 12); g.fillStyle = '#6B4A2E'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); rr(g, 520, 1150, 80, 20, 10); g.fillStyle = '#C9A227'; g.fill(); }
        const ck = back(k('cloud', .4)); if (ck > 0) { g.save(); g.translate(620, 560); g.scale(ck, ck); cloud(g, 0, 0, 1); K.shield(g, 0, -10, 34); g.restore(); }
        if (k('backup') > 0) K.text(g, 'BACKUP', 230, 800, 56, C.green, { w: 900 });
      }, anass: { x: 880, y: 1330, s: .5 } },
    COMMON.comment, COMMON.follow,
  ],
};
