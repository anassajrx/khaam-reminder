// Reel 6 · Melissa · 1999
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line, rnd } = K;
const NAMES = ['Boss', 'Mom', 'Sara', 'Yassine', 'Karim', 'Team', 'Omar', 'Lina'];
function mail(g, x, y, w, h, from, subj, hi = 0) { K.panel(g, x, y, w, h, { fill: hi ? '#FFF8E1' : '#F4F6FA', edge: hi ? C.amber : '#B8C2D3', r: 14, lw: hi ? 5 : 3 });
  K.envelope(g, x + 50, y + h / 2, .45); K.text(g, from, x + 100, y + h * .36, 28, '#555', { align: 'left', w: 700 }); K.text(g, subj, x + 100, y + h * .7, 32, '#111', { align: 'left', w: 800, maxW: w - 120 }); }
function server(g, x, y, s, dead, t) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -90, -260, 180, 520, 10); g.fillStyle = '#20242C'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  for (let i = 0; i < 8; i++) { rr(g, -74, -244 + i * 62, 148, 48, 6); g.fillStyle = '#2E3440'; g.fill(); const on = Math.floor(t * 6 + i * 3) % 3; dot(g, 50, -220 + i * 62, 7, dead ? (i % 2 ? '#3A0A0E' : C.red) : (on ? C.green : '#1D5A36')); dot(g, 30, -220 + i * 62, 7, dead ? C.red : C.amber); } g.restore(); }
function handcuffs(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 20; g.strokeStyle = '#B8C2D3'; for (const dx of [-70, 70]) { g.beginPath(); g.arc(dx, 0, 55, 0, Math.PI * 2); g.stroke(); }
  g.lineWidth = 8; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(-16 + i * 16, -50, 10, 6, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); }

export default {
  KEY: ['passwords', 'email', 'contacts', 'David', 'Smith', 'Word', 'forum', 'macro', 'Outlook', 'message', 'boss', 'servers', 'dollar', 'macros', 'Enable', 'Content', 'SAFE', 'checklist', 'follow'],
  RED: ['خمسين', 'ثمانين', 'طيحو', 'الحبس'], GREEN: ['مطفيين', 'تقبلش'],
  SCENES: [
    { // 1 hook: email from your friend, free passwords… opened? now it went to 50 of your contacts
      fx: [['email', 'pop'], ['فابور', 'ding'], ['حليتيه', 'click'], ['مبروك', 'glitch'], ['لخمسين', 'whoosh'], [['لخمسين', .4], 'count']],
      draw(c) { const { g, lt, W, k } = c; const tO = W('حليتيه', 0, 1.4), t50 = W('لخمسين', -.2, 2.2);
        if (lt < tO + .3) { mail(g, 120, 600, 700, 150, 'From: your friend', 'FREE passwords!!', lt > tO - .6); const ck = ease(clamp(lt / Math.max(.5, tO))); K.cursor(g, lerp(760, 560, ck), lerp(1000, 690, ck), 1.6, lt > tO ? clamp(1 - (lt - tO) / .3) : 0); return; }
        K.VIRUS.melissa(g, 300, 760, .9, c.t);
        const n = clamp((lt - t50) / 1.6); for (let i = 0; i < 50 * n; i++) { const p = ((lt - t50) * 1.3 - i * .03) % 1; if (p < 0) continue; const a = rnd(i) * 1.6 - .8; K.envelope(g, lerp(380, 640 + Math.cos(a) * 200, p), lerp(740, 620 + Math.sin(a) * 420, p) - Math.sin(p * Math.PI) * 140, .38, '#FFF4D6', { rot: p }); }
        K.counter(g, 470, 1160, K.fmt(n * 50), 90, C.red, 'contacts', k('لخمسين', .3));
      } },
    { // 2 26 March 1999, David Smith put a Word file on a forum: "free passwords"
      fx: [['ستة', 'flip'], ['David', 'pop'], ['Word', 'pop'], ['forum', 'type'], [['forum', .6], 'ding']],
      draw(c) { const { g, lt, W, k } = c;
        if (lt < W('David', -.2, 1.2)) { K.calendar(g, 470, 560, 1.15, 'MAR', '26', '1999', clamp((lt - .1) / .3), C.red); return; }
        K.panel(g, 110, 470, 720, 560, { fill: '#E9ECF2', edge: '#9AA3B2', r: 14 }); g.fillStyle = '#2B3F6B'; g.fillRect(110, 470, 720, 70); K.text(g, 'forum · new post', 140, 506, 32, '#fff', { align: 'left', w: 800 });
        c.fig('guy', { x: 210, y: 760, s: .32, face: 1, mouth: 'smirk' }); K.text(g, 'David Smith', 300, 610, 34, '#123E7C', { align: 'left', w: 800 });
        K.text(g, 'posted: 26 Mar 1999', 300, 655, 26, '#666', { align: 'left', w: 600 });
        const fk = back(k('Word', .4)); if (fk > 0) { g.save(); g.translate(470, 880); g.scale(fk, fk); rr(g, -280, -90, 560, 180, 16); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#2B5797'; g.stroke();
          rr(g, -250, -55, 110, 110, 12); g.fillStyle = '#2B5797'; g.fill(); K.text(g, 'W', -195, 2, 72, '#fff', { w: 900 }); K.text(g, 'passwords.doc', -110, -18, 36, '#111', { align: 'left', w: 800 });
          if (k('forum') > 0) K.text(g, '"free passwords"', -110, 36, 32, C.red2, { align: 'left', w: 800 }); g.restore(); }
      } },
    { // 3 people opened it fast. But the file had a macro.
      mood: c => .4 * c.k('macro', .4), fx: [['حلوه', 'click'], [['حلوه', .25], 'click'], [['حلوه', .5], 'click'], ['macro', 'glitch'], [['macro', .1], 'alarm']],
      draw(c) { const { g, lt, W, k } = c; const tM = W('macro', -.1, 1.6);
        rr(g, 300, 520, 340, 420, 16); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); rr(g, 330, 550, 90, 90, 10); g.fillStyle = '#2B5797'; g.fill(); K.text(g, 'W', 375, 597, 60, '#fff', { w: 900 });
        for (let i = 0; i < 6; i++) { g.fillStyle = '#C9CED9'; g.fillRect(340, 680 + i * 38, 240 - (i % 2) * 60, 14); }
        const nCur = Math.floor(clamp((lt - W('حلوه', -.2)) / 1.2) * 60); for (let i = 0; i < nCur; i++) K.cursor(g, 470 + Math.cos(i * 2.4) * (200 + rnd(i) * 160), 730 + Math.sin(i * 2.4) * (260 + rnd(i + 9) * 120), .9, (Math.floor(c.t * 5 + i) % 4) === 0 ? .6 : 0);
        if (lt > tM) { const mk2 = back(clamp((lt - tM) / .4)); g.save(); g.translate(470, 740); g.scale(mk2, mk2); K.gear(g, 0, 0, 90, c.t * 3, C.red); K.text(g, 'MACRO', 0, 150, 60, C.red, { w: 900, stroke: '#000' }); g.restore(); }
      } },
    { // 4 when opened, it enters your Outlook and sends itself to the first 50 contacts: "Here is the document you requested… don't show anyone else"
      fx: [['الـOutlook', 'pop'], ['كيصيفط', 'whoosh'], ['لأول', 'count'], ['Here', 'type'], ["don't", 'pop']],
      draw(c) { const { g, lt, W, k } = c; const tS = W('كيصيفط', -.1, 1), tH = W('Here', -.2, 3);
        K.panel(g, 110, 450, 720, 560, { fill: '#F4F6FA', edge: '#9AA3B2', r: 14 }); g.fillStyle = '#0F5DB0'; g.fillRect(110, 450, 720, 66); K.text(g, 'Outlook · Contacts', 140, 484, 32, '#fff', { align: 'left', w: 800 });
        const n = clamp((lt - tS) / 1.4) * 10; for (let i = 0; i < 10; i++) { const yy = 545 + i * 46, on = i < n; rr(g, 130, yy, 680, 40, 8); g.fillStyle = on ? '#FFE3E6' : '#fff'; g.fill();
          K.text(g, (i + 1) + '. ' + ['Boss', 'Mom', 'Sara', 'Yassine', 'Karim', 'Team', 'Omar', 'Lina', 'Hamza', 'Nadia'][i], 160, yy + 21, 26, '#222', { align: 'left', w: 600 }); if (on) K.envelope(g, 760, yy + 20, .3); }
        if (lt > tH) { const bk = back(clamp((lt - tH) / .4)); g.save(); g.translate(470, 1150); g.scale(bk, bk); K.panel(g, -380, -80, 760, 160, { r: 20 });
          K.text(g, 'Here is the document', 0, -30, 40, '#fff', { w: 800 }); K.text(g, "you requested… don't show", 0, 20, 34, C.amber, { w: 700 }); K.text(g, 'anyone else ;)', 0, 58, 28, C.dim, { w: 600 }); g.restore(); }
      }, anass: c => c.lt > c.W('Here', -.2, 3) ? false : {} },
    { // 5 imagine this email reaching your boss, your mom, your coworkers… from you
      fx: [['الـboss', 'pop'], ['للواليدة', 'pop'], ['للزملاء', 'pop'], ['ومنك', 'slam']],
      draw(c) { const { g, lt, W, k } = c;
        [['boss', 'الـboss', 190], ['mom', 'للواليدة', 410], ['girl', 'للزملاء', 630]].forEach(([who, q, x]) => { const a = c.pop(q, .4); if (a <= 0) return; g.save(); g.translate(x, 0); g.globalAlpha = clamp(a);
          K.panel(g, -95, 470, 190, 120, { fill: '#F4F6FA', edge: '#B8C2D3', r: 14 }); K.envelope(g, 0, 530, .6); g.restore(); c.fig(who, { x, y: 940, s: .5, face: 1, eyes: k('ومنك') > 0 ? 'wide' : 'n', mouth: k('ومنك') > 0 ? 'o' : 0 }); });
        const fk = c.pop('ومنك', .4); if (fk > 0) { g.save(); g.translate(440, 1090); g.scale(fk, fk); rr(g, -250, -60, 500, 120, 18); g.fillStyle = C.red; g.fill(); K.text(g, 'From: YOU', 0, 2, 60, '#fff', { w: 900 }); g.restore(); }
      } },
    { // 6 people know the sender, so they open it; emails multiplied until servers of 300+ companies went down
      mood: c => .5 * c.k('طيحو', .5), fx: [['كيعرفو', 'pop'], ['تكاثرو', 'whoosh'], ['طيحو', 'crash'], ['تلتمية', 'count']],
      glitch: c => { const x = c.lt - c.W('طيحو'); return x > 0 && x < .3 ? .7 : 0; },
      draw(c) { const { g, lt, W, k } = c; const dead = k('طيحو') > 0;
        for (let i = 0; i < 4; i++) server(g, 170 + i * 165, 760, .72, dead && i <= Math.floor((lt - W('طيحو')) * 6), c.t);
        const fl = clamp((lt - W('تكاثرو', -.2)) / 1.5); for (let i = 0; i < 40 * fl; i++) { const p = ((lt * .9 + i * .07) % 1); K.envelope(g, 100 + rnd(i) * 740, lerp(440, 1000, p), .3, '#FFF4D6', { rot: i }); }
        if (k('تلتمية') > 0) K.counter(g, 470, 1130, '300+', 100, C.red, 'companies & offices down', k('تلتمية', .3));
      } },
    { // 7 losses about $80 million. And David? Caught, sentenced to 20 months in prison
      fx: [['ثمانين', 'count'], ['طاح', 'slam'], ['شهر', 'stamp']],
      draw(c) { const { g, lt, W, k } = c; const tD = W('David', -.2, 1.6);
        if (lt < tD) { const n = ease(clamp((lt - W('ثمانين', -.2)) / 1)); K.counter(g, 470, 700, '~$' + Math.round(n * 80) + 'M', 150, C.red, 'in losses', k('ثمانين', .3)); return; }
        c.fig('guy', { x: 470, y: 1060, s: .7, face: 1, eyes: 'half', mouth: 0, brows: [-18, -18], arms: [[30, 40], [-30, 40]] }); handcuffs(g, 470, 860, .7);
        K.stamp(g, 470, 580, '20 MONTHS', C.red, k('شهر', .4), -.08, 64);
      } },
    { // 8 SAFE TIP: keep macros off in Word; Enable Content? Don't accept… unless you're 100% sure where it came from
      mood: 'green', fx: [[0.15, 'ding'], ['الـmacros', 'switch'], ['Enable', 'pop'], ['تقبلش', 'whoosh'], ['مية', 'ding']],
      draw(c) { const { g, lt, W, k } = c; safeHeader(c); const tE = W('Enable', -.3, 9);
        if (lt < tE) { K.panel(g, 110, 520, 720, 300, { fill: '#F4F6FA', edge: '#B8C2D3', r: 18 }); K.text(g, 'Word · Trust Center', 150, 580, 36, '#2B5797', { align: 'left', w: 800 });
          K.text(g, 'Disable all macros', 150, 720, 38, '#111', { align: 'left', w: 700 }); K.checkbox(g, 740, 720, k('الـmacros', .3, .2), 1.3); return; }
        // Word document with the yellow security bar
        rr(g, 110, 530, 720, 600, 14); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#9AA3B2'; g.stroke(); g.fillStyle = '#2B5797'; g.fillRect(110, 530, 720, 60); K.text(g, 'passwords.doc - Word', 140, 561, 28, '#fff', { align: 'left', w: 700 });
        g.fillStyle = '#FFF4CE'; g.fillRect(112, 590, 716, 110); K.text(g, 'SECURITY WARNING', 140, 625, 26, '#7A5A00', { align: 'left', w: 900 }); K.text(g, 'Macros have been disabled.', 140, 665, 26, '#333', { align: 'left', w: 500 });
        const no = k('تقبلش') > 0; rr(g, 570, 612, 240, 66, 8); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = no ? C.red : '#777'; g.stroke(); K.text(g, 'Enable Content', 690, 646, 26, '#222', { w: 700 });
        for (let i = 0; i < 7; i++) { g.fillStyle = '#E3E6EC'; g.fillRect(160, 750 + i * 46, 560 - (i % 3) * 80, 16); }
        const mv = ease(clamp((lt - W('تقبلش', -.4)) / .7)); K.cursor(g, lerp(690, 760, mv), lerp(652, 1030, mv), 1.4);
        if (no) { g.save(); g.globalAlpha = k('تقبلش', .3); line(g, [[566, 608], [814, 682]], 10, C.red); g.restore(); K.text(g, "DON'T ENABLE", 470, 1180, 62, C.red, { w: 900, stroke: '#000' }); }
        if (k('مية') > 0) K.text(g, 'unless 100% sure', 470, 1250, 40, C.green, { w: 800 });
      }, anass: false },
    COMMON.comment, COMMON.follow,
  ],
};
