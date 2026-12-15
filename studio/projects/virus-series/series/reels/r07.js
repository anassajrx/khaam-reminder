// Reel 7 · Petya / NotPetya · 2016–2017
import * as K from '../kit.js';
import * as U from '../ui.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line, rnd } = K;
function ransomNote(q, x, y, w, h, t, label) { q.fillStyle = '#000'; q.fillRect(x, y, w, h); const L = [['Ooops, your important files are encrypted.', 1],
  ['', 0], ['If you see this text, then your files are no', 0], ['longer accessible, because they have been', 0], ['encrypted. Perhaps you are busy looking for a', 0], ['way to recover your files, but don\'t waste', 0], ['your time.', 0], ['', 0],
  ['Send $300 worth of Bitcoin to following address:', 1], ['', 0], ['1Mz7153HMuxXTuR2R1t78mGSdzaAtNbBWX', 2], ['', 0], ['Enter your personal installation key:', 0]];
  L.forEach(([l, b], i) => U.T(q, l, x + 18, y + 22 + i * 21, 14, b === 2 ? '#FF4040' : '#D01010', { font: FONTS.mono, w: b ? 700 : 400 }));
  q.fillStyle = '#D01010'; q.fillRect(x + 18, y + 22 + 13 * 21 - 8, 6 + ((t * 2 | 0) % 2) * 0, 16); if ((t * 2 | 0) % 2) q.fillRect(x + 28, y + 22 + 13 * 21 - 8, 9, 16);
  if (label) { q.fillStyle = 'rgba(208,16,16,.92)'; q.fillRect(x, y + h - 54, w, 54); U.T(q, label, x + w / 2, y + h - 27, 26, '#fff', { align: 'center', w: 900, font: FONTS.mono }); } }
function lockedScreen(g, x, y, w, h, t, label) { U.laptop(g, x, y, w, U.zoomed((q, x0, y0, ww, hh) => ransomNote(q, x0, y0, ww, hh, t, label), w / 620), { glowCol: 'rgba(255,30,40,.3)' }); }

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
        lockedScreen(g, 330, 520, 480, c.t);
        const pk = ease(clamp((lt - tP) / .8)); if (pk < 1) K.moneyBag(g, lerp(330, 680, pk), lerp(1000, 700, pk) - Math.sin(pk * Math.PI) * 160, .9, '₿');
        c.fig('guy', { x: 220, y: 1180, s: .55, face: 1, eyes: lt > tN ? 'wide' : 'n', mouth: lt > tN ? 'o' : 0, arms: lt < tP + .6 ? [[-20, -10], [100, -60]] : [[-30, -40], [30, 40]] });
        c.fig('hacker', { x: 690, y: 1180, s: .55, face: -1, mouth: 'smirk', arms: lt > tN ? [[-60, -150], [60, 150]] : [[-20, -10], [20, 10]] });
        if (lt > tN) K.text(g, '¯\\_(ツ)_/¯', 690, 860, 44, C.dim, { w: 800, font: FONTS.ui });
      }, anass: false },
    { // 2 started in 2016 with Petya: email attachment → restart → a screen saying it's repairing the hard disk
      fx: [['ألفين', 'flip'], ['Petya', 'pop'], ['attachment', 'click'], ['restart', 'switch'], ['كيصلح', 'type']],
      draw(c) { const { g, lt, W, k } = c; const tA = W('attachment', -.3, 1), tR = W('restart', -.1, 2), tF = W('كيصلح', -.4, 3);
        if (lt < tA) { K.counter(g, 470, 640, 'PETYA · 2016', 96, C.red, '', k('ألفين', .3)); return; }
        const Z = 1.2, X0 = 80, Y0 = 470;
        U.laptop(g, 440, Y0, 720, U.zoomed((q, x0, y0, w, h) => {
          if (lt < tR) { const rows = [{ from: 'Anna Keller', subj: 'Job application - my CV', snip: 'Hello, please find my CV attached', time: '9:41 AM', unread: true, clip: true, col: '#C239B3' }, { from: 'Boss', subj: 'Meeting at 3', time: '9:12 AM', col: '#0078D4' }, { from: 'IT Support', subj: 'Printer fixed', time: '8:55 AM', col: '#498205' }];
            U.outlook(q, x0, y0, w, h, rows, { sel: 0, count: 3, reading: (qq, rx, ry, rw, rh) => { U.T(qq, 'Job application - my CV', rx + 12, ry + 22, 14, '#242424', { w: 700, maxW: rw - 24 }); U.T(qq, 'Anna Keller', rx + 12, ry + 44, 12, '#616161');
              U.T(qq, 'Hello, I am applying for', rx + 12, ry + 80, 13, '#242424'); U.T(qq, 'the job. My CV is attached.', rx + 12, ry + 100, 13, '#242424');
              const hi = lt > tA - .3; qq.fillStyle = hi ? '#FDE7E9' : '#F3F6FB'; qq.fillRect(rx + 12, ry + 124, rw - 24, 44); qq.strokeStyle = hi ? '#C42B1C' : '#C8C6C4'; qq.lineWidth = hi ? 2 : 1; qq.strokeRect(rx + 12, ry + 124, rw - 24, 44);
              qq.fillStyle = '#D93025'; qq.fillRect(rx + 20, ry + 131, 26, 30); U.T(qq, 'PDF', rx + 33, ry + 146, 9, '#fff', { align: 'center', w: 800 }); U.T(qq, 'CV.pdf.exe', rx + 54, ry + 140, 13, '#111', { w: 700, maxW: rw - 80 }); U.T(qq, '230 KB', rx + 54, ry + 158, 11, '#616161'); } });
            return; }
          q.fillStyle = '#000'; q.fillRect(x0, y0, w, h);
          if (lt < tF) { for (let i = 0; i < 6; i++) { const a = c.t * 5 - i * .45; q.globalAlpha = 1 - i * .14; dot(q, x0 + w / 2 + Math.cos(a) * 22, y0 + h / 2 - 20 + Math.sin(a) * 22, 4, '#fff'); } q.globalAlpha = 1; U.T(q, 'Restarting', x0 + w / 2, y0 + h / 2 + 34, 20, '#fff', { align: 'center' }); return; }
          const L = ['Repairing file system on C:', '', 'The type of the file system is NTFS.', 'One of your disks contains errors and needs', 'to be repaired. This process may take several', 'hours to complete.', '', 'WARNING: DO NOT TURN OFF YOUR PC!', ''];
          L.forEach((l, i) => U.T(q, l, x0 + 18, y0 + 24 + i * 22, 14, i === 7 ? '#fff' : '#C0C0C0', { font: FONTS.mono, w: i === 7 ? 700 : 400 }));
          const pct = Math.floor(clamp((lt - tF) / 3) * 100); U.T(q, `CHKDSK is repairing sector ${Math.floor(pct * 612)} of 61432 (${pct}%)`, x0 + 18, y0 + 24 + 9 * 22, 14, '#C0C0C0', { font: FONTS.mono }); }, Z));
        if (lt < tR) { const tx = X0 + (150 + 442 * .48 + 8 + 100) * Z, ty = Y0 + (98 + 146) * Z, ck = ease(clamp((lt - tA + .9) / .8)); K.cursor(g, lerp(800, tx, ck), lerp(1060, ty, ck), 1.4, clamp(1 - Math.abs(lt - tA - .1) * 4)); }
        if (lt > tF + .5) K.stamp(g, 470, 1110, 'FAKE', C.red, k('كيصلح', .4, .5), -.1, 76);
      } },
    { // 3 then a skull appears and asks for money in bitcoin
      mood: .45, fx: [['جمجمة', 'glitch'], [['جمجمة', .05], 'alarm'], ['بالـbitcoin', 'coin']],
      noCuts: true,
      draw(c) { const { g, lt, W, k } = c; const sk = back(k('جمجمة', .4)), fl = (c.t * 2.5 | 0) % 2;
        U.laptop(g, 440, 470, 720, (q, x0, y0, w, h) => { q.fillStyle = '#000'; q.fillRect(x0, y0, w, h);
          if (sk > 0) { q.save(); q.translate(x0 + w / 2, y0 + h * .45); q.scale(sk, sk); K.VIRUS.petya(q, 0, 0, 1.05, c.t); q.restore(); U.T(q, 'PRESS ANY KEY!', x0 + w / 2, y0 + h - 36, 30, '#fff', { align: 'center', font: FONTS.mono, w: 700 }); } }, { glowCol: 'rgba(255,30,40,.35)' });
        const bk = k('بالـbitcoin', .3); if (bk > 0) for (let i = 0; i < 5; i++) { const a = c.t * 1.5 + i * 1.257; K.coin(g, 440 + Math.cos(a) * 330, 700 + Math.sin(a) * 280, 44 * clamp(bk * 2 - i * .2), '₿'); }
        if (bk > 0) K.text(g, 'PAY IN BITCOIN', 470, 1110, 56, C.red, { w: 900, stroke: '#000' });
      } },
    { // 4 the worst: 27 June 2017, NotPetya, through a tax software update in Ukraine, then worldwide
      mood: c => .4 * c.k('وتنشرات', .6), fx: [['سبعة', 'flip'], ['NotPetya', 'glitch'], ['update', 'pop'], ['فأوكرانيا', 'ding'], ['وتنشرات', 'whoosh'], ['كامل', 'alarm']],
      draw(c) { const { g, lt, W, k } = c; const tN = W('NotPetya', -.2, 1.6), tU = W('فأوكرانيا', -.3, 3), tS = W('وتنشرات', -.2, 4);
        if (lt < tN) { K.calendar(g, 470, 560, 1.15, 'JUN', '27', '2017', clamp((lt - .1) / .3), C.red); return; }
        if (lt < tU) { K.counter(g, 470, 470, 'NotPetya', 90, C.red, '', k('NotPetya', .3));
          const Z = 1.15, X0 = 110, Y0 = 600, iu = W('update', .2), pr = clamp((lt - iu - .3) / 1.2); let B = [[0, 0]];
          U.laptop(g, 440, Y0, 660, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); U.winWindow(q, x + 50, y + 40, w - 100, 230, { title: 'Tax Office Software - Update', content: (g2, cx, cy, cw, ch) => {
              g2.fillStyle = '#1E5BA8'; g2.fillRect(cx, cy, 70, ch); U.T(g2, '₴', cx + 35, cy + 50, 34, '#fff', { align: 'center', w: 800 });
              U.T(g2, 'A new version is available', cx + 88, cy + 30, 17, '#000', { w: 700 }); U.T(g2, 'Version 10.01.190 (official update)', cx + 88, cy + 56, 13, '#444');
              if (pr > 0) { g2.fillStyle = '#E0E0E0'; g2.fillRect(cx + 88, cy + 96, cw - 120, 14); g2.fillStyle = '#06B025'; g2.fillRect(cx + 88, cy + 96, (cw - 120) * pr, 14); U.T(g2, pr < 1 ? 'Installing... ' + Math.floor(pr * 100) + '%' : 'Update installed', cx + 88, cy + 126, 13, '#444'); }
              const bx = cx + cw - 130, by = cy + ch - 46; g2.fillStyle = lt > iu - .4 && pr <= 0 ? '#005A9E' : '#0078D4'; g2.fillRect(bx, by, 110, 32); U.T(g2, 'Install', bx + 55, by + 16, 14, '#fff', { align: 'center', w: 600 }); B = [[bx + 55, by + 16]]; } }); }, Z), { k: clamp((lt - tN) / .4) });
          if (pr <= 0) { const ck = ease(clamp((lt - tN - .2) / Math.max(.4, iu - tN - .2))); K.cursor(g, lerp(780, X0 + B[0][0] * Z, ck), lerp(1080, Y0 + B[0][1] * Z, ck), 1.4, clamp(1 - Math.abs(lt - iu) * 4)); }
          if (pr >= 1) { g.save(); g.translate(440, 790); const vk = back(clamp((lt - iu - 1.5) / .4)); g.scale(vk, vk); K.VIRUS.petya(g, 0, 0, .55, c.t); g.restore(); }
          return; }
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
      draw(c) { const { g, lt, W, k } = c; lockedScreen(g, 470, 470, 640, c.t, k('يخسر') > 0 ? 'NO WAY BACK' : 'PAY TO UNLOCK');
        const pk = ease(clamp((lt - W('خلص', -.2)) / .8)); if (pk > 0 && pk < 1) K.coin(g, lerp(200, 470, pk), lerp(1100, 700, pk), 50, '₿');
        if (k('والو') > 0) { lock(g); }
        function lock(g) { K.lock(g, 470, 1060, 1.1, 1, C.red); }
        K.stamp(g, 470, 700, 'DELETE', C.red, k('يخسر', .4), -.12, 90);
      } },
    { // 7 SAFE TIP: the only fix that works: backup your important files, on a disk or in the cloud, kept away from the PC
      mood: 'green', fx: [[0.15, 'ding'], ['backup', 'pop'], ['disk', 'pop'], ['cloud', 'pop'], ['بعيد', 'whoosh'], [['بعيد', .6], 'thud']],
      noCuts: true, tip: true,
      draw(c) { const { g, lt, W, k } = c; const tA = W('بعيد', -.2, 9), aw = ease(clamp((lt - tA) / .8)), bkK = k('backup', .4), dk = back(k('disk', .4)), ck = k('cloud', .4);
        U.laptop(g, 330, 540, 520, U.zoomed((q, x, y, w, h) => U.settings(q, x, y, w, h, { crumb: 'Backup', status: bkK > .5 ? 'Your files are backed up' : 'No backup yet', statusCol: bkK > .5 ? '#0F7B0F' : '#C42B1C', statusSub: bkK > .5 ? 'Last backup: Today, 9:02 AM' : 'Add a drive to back up your files',
          items: [{ label: 'Automatically back up my files', sub: dk > 0 ? 'Backup drive (E:)' : 'No drive', on: bkK, hi: bkK > 0 && bkK < 1 }, { label: 'Back up every hour', on: bkK }] }), 1.1), { k: clamp(lt / .4) });
        if (dk > 0) { g.save(); g.translate(lerp(160, 560, aw), lerp(1010, 1000, aw)); g.scale(dk, dk); extDrive(g, 0, 0, .7, lt < tA ? .7 : 0); g.restore(); if (lt < tA) U.T(g, 'Backup drive', 160, 1120, 30, '#fff', { align: 'center', w: 700 }); }
        if (aw > 0) { rr(g, 380, 1060, 360, 200, 12); g.fillStyle = '#6B4A2E'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); rr(g, 520, 1150, 80, 20, 10); g.fillStyle = '#C9A227'; g.fill(); K.text(g, 'away from the PC', 560, 1300, 36, C.green, { w: 800 }); }
        if (ck > 0) U.iphone(g, 830, 760, .5, (q) => { U.statusBar(q); U.iosSettings(q, 'iCloud Backup', [{ label: 'Back Up This iPhone', on: clamp((lt - W('cloud')) / .4) }, { label: 'Back Up Now', value: ' ' }], { back: 'iCloud', header: ['Automatically back up your phone', 'when it is charging and on Wi-Fi.'] }); }, { k: ck });
        safeHeader(c);
      }, anass: false },
    COMMON.comment, COMMON.follow,
  ],
};
