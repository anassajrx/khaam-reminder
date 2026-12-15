// Reel 2 · ILOVEYOU · 2000
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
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
  KEY: ['I', 'LOVE', 'YOU', 'LOVE-LETTER-FOR-YOU', 'text', 'script', 'extension', 'contacts', 'billion', 'settings', 'File', 'extensions', '.vbs', '.exe', 'SAFE', 'checklist', 'follow'],
  RED: ['وخسرو', 'تضربو', 'الخسارة', 'الضحية'], GREEN: [],
  SCENES: [
    { // 1 hook: 2000s inbox, email from a smiling colleague, subject ILOVEYOU ❤, then it opens
      fx: [['كنبغيك', 'pop'], ['LOVE', 'ding'], ['يحلو', 'click']], anass: c => ({ pose: c.k('يحلو') > 0 ? 'shrug' : 'point' }),
      draw(c) { const { g, lt, W, k } = c;
        const rows = [{ from: 'Boss', subj: 'Meeting at 3' }, { from: 'Sara (work)', subj: 'ILOVEYOU', bold: 1, heart: 1, red: 1, av: C.pink }, { from: 'IT Support', subj: 'Printer fixed' }];
        inbox(g, 70, 360, 800, 420, rows, lt > W('يحلو', -.6, .8) ? 1 : -1);
        // the colleague, smiling, sending it
        c.fig('girl', { x: 220, y: 1180, s: .62, face: 1, mouth: 'grin', eyes: 'happy', arms: [[-20, -10], [100, 120]] });
        const hk = c.pop('LOVE', .4); if (hk > 0) { K.heart(g, 470, 940, 90 * hk, C.red); K.text(g, 'I LOVE YOU', 470, 1080, 60, '#fff', { w: 900, stroke: '#000' }); }
        const tc = W('يحلو', -.6, .8), ck = ease(clamp(lt / Math.max(.5, tc))); K.cursor(g, lerp(800, 560, ck), lerp(900, 545, ck), 1.6, lt > tc ? clamp(1 - (lt - tc) / .3) : 0);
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
    { // 3 LOVE-LETTER-FOR-YOU looked like a text file, it was a script: Windows hid the end of the name
      fx: [['LOVE-LETTER-FOR-YOU', 'pop'], ['text', 'pop'], ['script', 'glitch'], ['يخبي', 'whoosh']],
      glitch: c => { const x = c.lt - c.W('script'); return x > 0 && x < .3 ? .7 : 0; },
      draw(c) { const { g, lt, W, k } = c;
        attachment(g, 470, 560, 1.12, k('script', .5) * 0 + clamp((lt - W('يخبي')) / .6), c.t);
        if (k('text') > 0 && k('script') <= 0) K.stamp(g, 470, 820, 'looks like a .TXT', C.green, k('text', .4), -.05, 50);
        if (k('script') > 0) { K.stamp(g, 470, 820, 'actually a SCRIPT', C.red, k('script', .4), -.05, 50); K.VIRUS.iloveyou(g, 760, 1010, .55, c.t); }
        if (k('يخبي') > 0) { g.save(); g.globalAlpha = k('يخبي', .3); K.text(g, 'Windows hid the extension', 360, 1040, 38, C.amber, { w: 800, maxW: 520 }); g.restore(); }
      } },
    { // 4 it overwrites your files (photos, documents) and mails itself to all your contacts
      mood: .3, fx: [['التصاور', 'glitch'], ['الـdocuments', 'glitch'], ['كيصيفط', 'whoosh'], ['الـcontacts', 'pop']],
      draw(c) { const { g, lt, W, k } = c; const tS = W('كيصيفط', -.1, .6);
        if (lt < tS) { for (let i = 0; i < 9; i++) { const kind = i < 5 ? 'img' : 'doc', when = (i < 5 ? W('التصاور') : W('الـdocuments')) + (i % 5) * .12;
            thumb(g, 220 + (i % 3) * 250, 440 + Math.floor(i / 3) * 210, 1.1, kind, lt > when); }
          K.VIRUS.iloveyou(g, 470, 1110, .5, c.t, { walk: 1 }); return; }
        // address book → envelopes flying out to every contact
        rr(g, 90, 400, 320, 420, 16); g.fillStyle = '#F2E3C6'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); K.text(g, 'Contacts', 250, 450, 34, '#3A2A10', { w: 800 });
        for (let i = 0; i < 6; i++) { dot(g, 140, 510 + i * 50, 14, ['#FFC93C', '#4DA3FF', '#FF6B8A', '#B07CFF', '#46C37B', '#FF9A2E'][i]); g.fillStyle = '#B9A57E'; g.fillRect(170, 504 + i * 50, 170, 12); }
        const fk = clamp((lt - tS) / 1.6); for (let i = 0; i < 12; i++) { const p = clamp(fk * 1.6 - i * .05); if (p <= 0) continue; const ang = -1 + i * .2;
          K.envelope(g, lerp(330, 600 + Math.cos(ang) * 200, p), lerp(600, 680 + Math.sin(ang) * 300, p) - Math.sin(p * Math.PI) * 120, .55, '#FFE3EC', { heart: 1, rot: p * 1.5 }); }
        K.counter(g, 420, 1080, 'ALL contacts', 70, C.red, '', k('الـcontacts', .3));
      } },
    { // 5 the next victim gets "I love you"… from YOU
      fx: [['الضحية', 'pop'], ['منك', 'boom']],
      draw(c) { const { g, lt, W, k } = c;
        c.fig('guy', { x: 300, y: 1120, s: .75, face: 1, eyes: k('منك') > 0 ? 'wide' : 'happy', mouth: k('منك') > 0 ? 'o' : 'grin', arms: [[-20, -10], [70, 120]] });
        K.phone(g, 560, 640, .95, (q, x0, y0, w, h) => { K.text(q, 'New email', x0 + w / 2, y0 + 70, 26, '#666', { w: 700 }); rr(q, x0 + 14, y0 + 120, w - 28, 230, 14); q.fillStyle = '#fff'; q.fill();
          K.text(q, 'From:', x0 + 30, y0 + 165, 24, '#666', { align: 'left', w: 700 }); K.text(q, 'YOU', x0 + 110, y0 + 165, 30, C.red, { align: 'left', w: 900 });
          K.text(q, 'ILOVEYOU', x0 + 30, y0 + 225, 34, '#111', { align: 'left', w: 900 }); K.heart(q, x0 + w / 2, y0 + 300, 30, C.red); });
        if (k('منك') > 0) K.stamp(g, 560, 1040, 'FROM YOU', C.red, k('منك', .4), -.08, 70);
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
    { // 8 SAFE TIP: Windows settings → turn on File name extensions; never open .vbs / .exe attachments
      mood: 'green', fx: [[0.15, 'ding'], ['extensions', 'click', .2], ['.vbs', 'pop'], ['تحلوش', 'buzz']],
      draw(c) { const { g, lt, W, k } = c; safeHeader(c); const tick = k('extensions', .3, .2), tV = W('.vbs', -.2, .7);
        if (lt < tV) { K.dialog(g, 90, 490, 760, 540, { title: 'File Explorer', lines: [] });
          K.text(g, 'View  ›  Show  ›', 130, 600, 36, '#222', { align: 'left', w: 800 });
          [['Navigation pane', 1], ['File name extensions', tick], ['Hidden items', 0]].forEach(([s2, on], i) => { const yy = 700 + i * 90; if (i === 1) { rr(g, 120, yy - 38, 700, 76, 10); g.fillStyle = 'rgba(57,255,136,.18)'; g.fill(); }
            K.checkbox(g, 170, yy, on, 1.2); K.text(g, s2, 220, yy, 36, '#111', { align: 'left', w: i === 1 ? 800 : 500 }); });
          const fk = ease(clamp(lt / Math.max(.5, W('extensions', .2)))); K.cursor(g, lerp(700, 180, fk), lerp(1000, 800, fk), 1.5, tick > 0 && tick < 1 ? 1 : 0);
        } else { ['invoice.pdf.vbs', 'photo.jpg.exe'].forEach((f, i) => { const yy = 600 + i * 220, kk = back(clamp((lt - tV - i * .3) / .35)); g.save(); g.translate(470, yy); g.scale(kk, kk);
            rr(g, -360, -80, 720, 160, 16); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.red; g.stroke(); K.text(g, f, -320, 0, 44, '#111', { align: 'left', w: 800, font: FONTS.mono }); line(g, [[250, -40], [330, 40]], 12, C.red); line(g, [[330, -40], [250, 40]], 12, C.red); g.restore(); });
          K.stamp(g, 470, 1030, "DON'T OPEN", C.red, k('تحلوش', .4), -.06, 66); }
      } },
    COMMON.comment, COMMON.follow,
  ],
};
