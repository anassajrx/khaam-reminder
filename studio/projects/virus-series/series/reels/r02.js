// Reel 2 · ILOVEYOU · 2000
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
import * as U from '../ui.js';
const { clamp, lerp, ease, out, back, rr, dot, line } = K;

function inbox(g, x, y, w, h, rows, sel, open) {   // a 2000-era mail client
  K.dialog(g, x, y, w, h, { title: 'Inbox - Mail', titleCol: '#fff', bar: '#0A246A', bgc: '#ECE9D8', edge: '#0A246A', dark: false, r: 6 });
  g.save(); g.font = `600 26px ${FONTS.ui}`;
  rr(g, x + 16, y + 76, w - 32, 44, 4); g.fillStyle = '#D4D0C8'; g.fill(); K.text(g, 'From', x + 40, y + 98, 22, '#222', { align: 'left', w: 700 }); K.text(g, 'Subject', x + 300, y + 98, 22, '#222', { align: 'left', w: 700 });
  rows.forEach((r, i) => { const ry = y + 128 + i * 64; rr(g, x + 16, ry, w - 32, 58, 4); g.fillStyle = i === sel ? '#316AC5' : '#fff'; g.fill();
    const col = i === sel ? '#fff' : '#222'; if (r.av) { dot(g, x + 46, ry + 29, 20, r.av); dot(g, x + 46, ry + 24, 8, '#fff'); }
    K.text(g, r.from, x + 76, ry + 29, 24, col, { align: 'left', w: r.bold ? 800 : 500, maxW: 210 }); K.text(g, r.subj, x + 300, ry + 29, 26, r.red && i !== sel ? C.red : col, { align: 'left', w: r.bold ? 800 : 500, maxW: w - 380 });
    if (r.heart) K.heart(g, x + w - 60, ry + 30, 16, C.red); });
  g.restore();
}
function attachment(g, x, y, s, reveal, t) {   // the file name; reveal 0..1 slides out the hidden ".vbs"
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -360, -90, 720, 180, 18); g.fillStyle = '#F4F4F4'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  // icon: text file → script
  const sc = reveal > .5; rr(g, -330, -62, 96, 124, 8); g.fillStyle = sc ? '#2B3448' : '#fff'; g.fill(); g.lineWidth = 5; g.stroke();
  if (!sc) for (let i = 0; i < 5; i++) { g.fillStyle = '#9AA3B2'; g.fillRect(-316, -40 + i * 20, 66, 7); }
  else { K.text(g, '</>', -282, 0, 40, C.green, { w: 900, font: FONTS.mono }); }
  K.text(g, 'LOVE-LETTER-FOR-YOU.TXT', -210, -6, 38, '#111', { align: 'left', w: 800, font: FONTS.ui, maxW: 520 });
  if (reveal > 0) { const k = out(reveal); g.save(); g.translate(lerp(-40, 150, k), 64); g.globalAlpha = clamp(reveal * 3); rr(g, -60, -30, 120, 60, 10); g.fillStyle = C.red; g.fill(); K.text(g, '.vbs', 0, 2, 40, '#fff', { w: 900, font: FONTS.mono }); g.restore(); }
  g.restore();
}
function thumb(g, x, y, s, kind, toScript) { g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -60, -60, 120, 120, 10); g.fillStyle = toScript ? '#2B3448' : kind === 'img' ? '#7FC7FF' : '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  if (toScript) K.text(g, '.vbs', 0, 2, 32, C.red, { w: 900, font: FONTS.mono });
  else if (kind === 'img') { g.fillStyle = '#3FA34D'; g.beginPath(); g.moveTo(-50, 50); g.lineTo(-10, -5); g.lineTo(20, 30); g.lineTo(35, 10); g.lineTo(55, 50); g.closePath(); g.fill(); dot(g, 25, -25, 12, '#FFD23F'); }
  else for (let i = 0; i < 5; i++) { g.fillStyle = '#9AA3B2'; g.fillRect(-42, -36 + i * 17, 84 - (i % 2) * 20, 7); }
  g.restore(); }

export default {
  TEASE: 'تسنّا حتى للخر: كيفاش تحمي راسك',
  KEY: ['I', 'LOVE', 'YOU', 'LOVE-LETTER-FOR-YOU', 'text', 'script', 'extension', 'contacts', 'billion', 'settings', 'File', 'extensions', '.vbs', '.exe', 'SAFE', 'checklist', 'follow'],
  RED: ['وخسرو', 'تضربو', 'الخسارة', 'الضحية'], GREEN: [],
  SCENES: [
    { // 1 hook: a real-looking Gmail on a laptop; the ILOVEYOU mail from a colleague slides in, push in, click
      fx: [['كنبغيك', 'pop'], ['كنبغيك', 'ding', .05], ['LOVE', 'whoosh'], ['يحلو', 'click']], noCuts: true,
      anass: c => ({ pose: c.k('يحلو') > 0 ? 'shrug' : 'point' }),
      draw(c) { const { g, lt, W, k } = c; const tN = W('كنبغيك', -.15, .3), tC = W('يحلو', -.5, .8), nk = clamp((lt - tN) / .45);
        const rows = [{ from: 'Sara (work)', subj: 'ILOVEYOU', snip: 'kindly check the attached LOVELETTER', clip: 'LOVE-LETTER-FOR-YOU.TXT', unread: 1, col: '#E91E63', time: '9:41 AM' },
          { from: 'Boss', subj: 'Meeting at 3', snip: 'Agenda attached', time: '9:12 AM', col: '#1A73E8' }, { from: 'IT Support', subj: 'Printer fixed', snip: 'You can print again', time: '8:55 AM', col: '#188038' },
          { from: 'HR', subj: 'Holiday schedule', snip: 'Please find the dates', time: 'May 3', col: '#E8710A' }];
        const shown = lt >= tN ? rows : rows.slice(1); const opened = lt > tC + .25;
        // push in on the new mail between the notification and the click
        const pz = lt < tN + .5 ? 1 : lerp(1, 1.1, ease(clamp((lt - tN - .5) / Math.max(.4, tC - tN - .5)))); g.save(); U.push(g, 440, 690, pz);
        U.laptop(g, 420, 470, 700, U.zoomed((q, x, y, w, h) => {
          if (!opened) { U.gmail(q, x, y, w, h, shown, { rail: false, fromW: 96, count: lt >= tN ? 4 : 3, newRow: lt >= tN ? nk : undefined, sel: lt > tC - .6 ? 0 : -1, rowH: 60 });
            U.toast(q, x, y, w, h, clamp((lt - tN) / .35) * (lt < tN + 1.6 ? 1 : clamp(1 - (lt - tN - 1.6) / .3)), { app: 'Mail', title: 'Sara (work): ILOVEYOU', body: 'kindly check the attached LOVELETTER', col: '#EA4335' }); }
          else U.gmailOpen(q, x, y, w, h, { subj: 'ILOVEYOU', from: 'Sara (work)', addr: 'sara@company.com', col: '#E91E63', body: ['kindly check the attached', 'LOVELETTER coming from me.'], att: [{ name: 'LOVE-LETTER-FOR-YOU.TXT', ext: 'TXT', col: '#5F6368' }], attHi: 0 });
        }, 1.25), { k: clamp(lt / .5) });
        const ck = ease(clamp((lt - .6) / Math.max(.5, tC - .6))); K.cursor(g, lerp(760, 420, ck), lerp(1000, 700, ck), 1.4, lt > tC ? clamp(1 - (lt - tC) / .3) : 0);
        g.restore();
        const hk = c.pop('LOVE', .4); if (hk > 0) { K.heart(g, 420, 1090, 70 * hk, C.red); K.text(g, 'I LOVE YOU', 420, 1210, 58, '#fff', { w: 900, stroke: '#000' }); }
      } },
    { // 2 4 May 2000, Manila; millions opened it and lost
      mood: c => .5 * c.k('وخسرو', .4), fx: [['ربعة', 'flip'], ['ملايين', 'count'], ['وخسرو', 'glitch']],
      glitch: c => { const x = c.lt - c.W('وخسرو'); return x > 0 && x < .3 ? .8 : 0; },
      draw(c) { const { g, lt, W, k } = c;
        // Manila skyline at the back
        g.save(); g.globalAlpha = .9; for (let i = 0; i < 12; i++) { const bw = 60 + (i % 3) * 20, bh = 180 + ((i * 53) % 240); g.fillStyle = '#12261B'; g.fillRect(40 + i * 75, 940 - bh, bw, bh); g.fillStyle = 'rgba(255,210,63,.5)'; for (let yy = 960 - bh; yy < 920; yy += 40) g.fillRect(55 + i * 75, yy, 12, 14); } g.restore();
        K.text(g, 'Manila, Philippines', 470, 990, 38, C.dim, { w: 700 });
        if (lt < W('ملايين', -.2, .5)) K.calendar(g, 470, 580, 1.15, 'MAY', '4', '2000', clamp((lt - .1) / .3), C.red);
        else { const n = ease(clamp((lt - W('ملايين')) / 1)); for (let i = 0; i < 40 * n; i++) K.envelope(g, 120 + (i % 8) * 100, 420 + Math.floor(i / 8) * 95, .5, '#FFE3EC', { heart: 1 });
          K.counter(g, 470, 560, 'MILLIONS', 110, C.red, 'opened it', k('ملايين', .3));
          K.stamp(g, 470, 780, 'LOST', C.red, k('وخسرو', .4), -.1, 100); }
      } },
    { // 3 the attachment looks like a text file; it is a script, Windows hid the extension
      noCuts: true, fx: [['LOVE-LETTER-FOR-YOU', 'pop'], ['text', 'pop'], ['script', 'glitch'], ['يخبي', 'whoosh']],
      glitch: c => { const x = c.lt - c.W('script'); return x > 0 && x < .3 ? .7 : 0; },
      draw(c) { const { g, lt, W, k } = c; const tL = W('LOVE-LETTER-FOR-YOU', -.1, .2);
        g.save(); U.push(g, 420, 520, lerp(1, 1.1, ease(clamp((lt - tL) / .8))));
        U.laptop(g, 420, 450, 700, U.zoomed((q, x, y, w, h) => U.gmailOpen(q, x, y, w, h, { subj: 'ILOVEYOU', from: 'Sara (work)', addr: 'sara@company.com', col: '#E91E63', body: ['kindly check the attached', 'LOVELETTER coming from me.'],
          att: [{ name: 'LOVE-LETTER-FOR-YOU.TXT', ext: 'TXT', col: '#5F6368' }], attHi: lt > tL ? 0 : -1 }), 1.25), { glow: true });
        g.restore();
        attachment(g, 420, 1060, .8, clamp((lt - W('يخبي')) / .6), c.t);
        if (k('text') > 0 && k('script') <= 0) K.stamp(g, 420, 1240, 'looks like a .TXT', C.green, k('text', .4), -.05, 48);
        if (k('script') > 0) K.stamp(g, 420, 1240, 'actually a SCRIPT', C.red, k('script', .4), -.05, 48);
      } },
    { // 4 it overwrites your photos and documents, then mails itself to all your contacts (Sent folder fills up)
      mood: .3, noCuts: true, fx: [['التصاور', 'glitch'], ['الـdocuments', 'glitch'], ['كيصيفط', 'whoosh'], ['الـcontacts', 'pop']],
      draw(c) { const { g, lt, W, k } = c; const tS = W('كيصيفط', -.1, .6);
        if (lt < tS) { const f0 = [['holiday', '.jpg', 'img', 'التصاور', 0], ['family', '.jpg', 'img', 'التصاور', 1], ['wedding', '.jpg', 'img', 'التصاور', 2], ['CV', '.docx', 'doc', 'الـdocuments', 0], ['thesis', '.docx', 'doc', 'الـdocuments', 1], ['budget', '.xlsx', 'doc', 'الـdocuments', 2]];
          const files = f0.map(([n, e, kind, q, j]) => { const hit = lt > W(q) + j * .18; return hit ? { name: n + e, ext: '.vbs', kind: 'script', bad: 1, type: 'VBScript' } : { name: n + e, kind, type: kind === 'img' ? 'JPG File' : 'Document' }; });
          U.laptop(g, 420, 470, 700, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); U.explorer(q, x + 10, y + 10, w - 20, h - 52, files, { title: 'Pictures', showExt: 1 }); }, 1.25), { k: clamp(lt / .4) });
          K.VIRUS.iloveyou(g, 420, 1120, .45, c.t, { walk: 1 }); return; }
        const names = ['Mom', 'Dad', 'Boss', 'Yassine', 'Salma', 'Bank', 'Teacher', 'Karim', 'Nadia', 'Client'], cols = ['#E91E63', '#1A73E8', '#188038', '#E8710A', '#9334E6', '#00796B', '#C5221F', '#3949AB', '#F4511E', '#5F6368'];
        const n = Math.min(names.length, Math.floor(clamp((lt - tS) / 1.8) * names.length + 1));
        const rows = names.slice(0, n).reverse().map((m, i) => ({ from: 'To: ' + m, subj: 'ILOVEYOU', snip: 'kindly check the attached', clip: null, unread: i === 0, col: cols[names.indexOf(m)], time: 'now' }));
        U.laptop(g, 420, 470, 700, U.zoomed((q, x, y, w, h) => U.gmail(q, x, y, w, h, rows, { rail: false, fromW: 96, count: '', rowH: 50 }), 1.25), { glow: true, glowCol: 'rgba(255,60,80,.25)' });
        K.counter(g, 420, 1110, 'ALL contacts', 70, C.red, 'Sent: ' + n * 120, k('الـcontacts', .3));
      } },
    { // 5 the next victim gets "I love you"… from YOU: an iPhone lock screen notification
      fx: [['الضحية', 'pop'], ['الضحية', 'ding', .3], ['منك', 'boom']],
      draw(c) { const { g, lt, W, k } = c; const tB = W('الضحية', .2, .2);
        c.fig('guy', { x: 210, y: 1160, s: .7, face: 1, eyes: k('منك') > 0 ? 'wide' : 'happy', mouth: k('منك') > 0 ? 'o' : 'grin', arms: [[-20, -10], [70, 120]] });
        U.iphone(g, 560, 740, .74, q => { U.lockScreen(q); U.iosCard(q, 330, clamp((lt - tB) / .4), { title: 'You', icon: '✉', col: '#1A73E8', h: 110, lines: [{ t: 'ILOVEYOU', w: 700 }, 'kindly check the attached', 'LOVELETTER coming from me.'] }); }, { k: clamp(lt / .45), rot: .05 });
        if (k('منك') > 0) { K.stamp(g, 560, 1200, 'FROM YOU', C.red, k('منك', .4), -.08, 70); }
      } },
    { // 6 in 10 days tens of millions of PCs hit, about 10 billion dollars lost
      mood: .45, fx: [['عشرة', 'pop'], ['عشرات', 'count'], ['billion', 'count'], [['billion', 1.1], 'boom']],
      draw(c) { const { g, lt, W, k } = c;
        K.counter(g, 470, 500, '10 DAYS', 100, C.amber, '', k('عشرة', .3));
        const n = ease(clamp((lt - W('عشرات')) / 1)); K.counter(g, 470, 710, n >= 1 ? 'TENS OF MILLIONS' : K.fmt(n * 45000000), 78, C.red, 'PCs hit', k('عشرات', .3));
        const b = ease(clamp((lt - W('billion', -.3)) / 1.1)); K.counter(g, 470, 950, '~$' + (b * 10).toFixed(b >= 1 ? 0 : 1) + ' BILLION', 96, C.red, 'in damage', k('billion', .3, -.3));
      } },
    { // 7 the student in the Philippines was never tried: no law against hacking
      fx: [['تحاكم', 'slam'], ['قانون', 'stamp']],
      draw(c) { const { g, lt, W, k } = c;
        // courtroom: judge bench, empty; doors close
        rr(g, 140, 520, 660, 300, 12); g.fillStyle = '#6B4426'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); rr(g, 340, 420, 260, 120, 10); g.fillStyle = '#7A5030'; g.fill(); g.stroke();
        K.text(g, 'COURT', 470, 480, 50, '#F2D9B0', { w: 900 }); // gavel resting
        g.save(); g.translate(660, 500); g.rotate(-.4); rr(g, -10, -10, 120, 20, 8); g.fillStyle = '#5A3A20'; g.fill(); g.stroke(); rr(g, -50, -30, 60, 60, 10); g.fill(); g.stroke(); g.restore();
        K.text(g, 'EMPTY', 470, 680, 60, 'rgba(255,255,255,.45)', { w: 900 });
        const dk = ease(clamp((lt - W('تحاكم') + .2) / .5)); g.fillStyle = '#3B2414'; g.fillRect(100, 360, 380 * dk, 520); g.fillRect(840 - 380 * dk, 360, 380 * dk, 520); g.strokeRect(100, 360, 380 * dk, 520); g.strokeRect(840 - 380 * dk, 360, 380 * dk, 520);
        c.fig('guy', { x: 160, y: 1180, s: .6, face: 1, eyes: 'happy', mouth: 'smirk', arms: [[-20, -10], [20, 10]] }); K.text(g, 'student', 160, 1230, 30, C.dim, { w: 700 });
        K.stamp(g, 470, 980, 'NO HACKING LAW', C.amber, k('قانون', .4), -.06, 60);
      } },
    { // 8 SAFE TIP: File Explorer > View > Show > File name extensions; the hidden .vbs appears; never open .vbs / .exe
      mood: 'green', tip: true, fx: [[0.15, 'ding'], ['View', 'click', -.3], ['extensions', 'click', .2], ['.vbs', 'pop'], ['تحلوش', 'buzz']], noCuts: true,
      draw(c) { const { g, lt, W, k } = c; const tT = W('extensions', .2, .5), tick = k('extensions', .25, .2), tV = W('.vbs', -.2, .7), tM = Math.min(W('Windows', 0, .2), tT - 1);
        const files = [{ name: 'LOVE-LETTER-FOR-YOU.TXT', ext: '.vbs', kind: 'txt', bad: 1, type: 'Text file' }, { name: 'invoice.pdf', ext: '.vbs', kind: 'doc', bad: 1, type: 'PDF' }, { name: 'photo.jpg', ext: '.exe', kind: 'img', bad: 1, type: 'JPG File' }, { name: 'notes', ext: '.txt', kind: 'txt', type: 'Text file' }];
        files.forEach(f => { if (tick > .5) f.type = f.bad ? (f.ext === '.exe' ? 'Application' : 'VBScript') : f.type; });
        let tp = null; g.save(); U.push(g, 420, 500, lerp(1, 1.1, ease(clamp((lt - tM) / .8))));
        U.laptop(g, 420, 480, 700, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h, { c1: '#0B5394', c2: '#4FC3F7' }); tp = U.explorer(q, x + 10, y + 10, w - 20, h - 52, files, { showExt: clamp((lt - tT - .3) / .4), menu: clamp((lt - tM) / .3) * (lt < tT + .9 ? 1 : clamp(1 - (lt - tT - .9) / .25)), tick: tick, hiRow: lt > tT + .9 ? 0 : -1 }); }, 1.25), { k: clamp(lt / .4) });
        // cursor: to View, then to File name extensions
        const vx = 70 + (10 + 236 + 20) * 1.25, vy = 480 + (10 + 34 + 20) * 1.25, ex = 70 + (10 + 236 + 112) * 1.25, ey = 480 + (10 + 34 + 38 + 180) * 1.25;
        const a = ease(clamp((lt - .3) / Math.max(.4, tM - .3))), b = ease(clamp((lt - tM - .3) / Math.max(.3, tT - tM - .4)));
        K.cursor(g, lerp(lerp(760, vx, a), ex, b), lerp(lerp(1060, vy, a), ey, b), 1.3, (lt > tM - .1 && lt < tM + .15) || (tick > 0 && tick < 1) ? 1 : 0);
        g.restore();
        if (lt > tV) { ['.vbs', '.exe'].forEach((f, i) => { const kk = back(clamp((lt - tV - i * .3) / .35)); g.save(); g.translate(250 + i * 340, 1120); g.scale(kk, kk);
            rr(g, -140, -60, 280, 120, 16); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.red; g.stroke(); K.text(g, f, -30, 0, 56, '#111', { w: 900, font: FONTS.mono }); line(g, [[70, -30], [120, 30]], 12, C.red); line(g, [[120, -30], [70, 30]], 12, C.red); g.restore(); });
          K.stamp(g, 420, 1250, "DON'T OPEN", C.red, k('تحلوش', .4), -.06, 60); }
        safeHeader(c);
      } },
    COMMON.comment, COMMON.follow,
  ],
};
