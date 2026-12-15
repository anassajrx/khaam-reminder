// Reel 6 · Melissa · 1999
import * as K from '../kit.js';
import * as U from '../ui.js';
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
        if (lt < tO + .3) { const Z = 1.2, X0 = 80, Y0 = 470; const nk = clamp((lt - W('email', -.2)) / .45);
          const rows = [{ from: 'Yassine (friend)', subj: 'FREE passwords!!', snip: 'Here is the list you asked for...', time: '9:41 AM', unread: true, clip: true, col: '#C239B3', hi: lt > tO - .6 },
            { from: 'Boss', subj: 'Meeting at 3', snip: 'Agenda attached', time: '9:12 AM', col: '#0078D4' }, { from: 'HR', subj: 'Holiday schedule', snip: 'Please check the dates', time: '8:30 AM', col: '#498205' },
            { from: 'Team', subj: 'Lunch today?', snip: 'Pizza at 1', time: 'Mon', col: '#CA5010' }];
          U.laptop(g, 440, Y0, 720, U.zoomed((q, x, y, w, h) => { q.save(); U.outlook(q, x, y, w, h, nk > 0 ? rows : rows.slice(1), { count: nk > 0 ? 4 : 3, sel: lt > tO - .6 ? 0 : -1 }); q.restore();
            U.toast(q, x, y, w, h, nk > 0 && lt < tO - .3 ? clamp(nk * 2) : 0, { app: 'Outlook', title: 'Yassine (friend)', body: 'FREE passwords!!', col: '#0F6CBD' }); }, Z), { k: clamp(lt / .4) });
          const tx = X0 + (150 + 221) * Z, ty = Y0 + 165 * Z, ck = ease(clamp(lt / Math.max(.5, tO))); K.cursor(g, lerp(800, tx, ck), lerp(1040, ty, ck), 1.4, lt > tO ? clamp(1 - (lt - tO) / .3) : 0);
          if (lt > tO) { g.save(); g.globalAlpha = .5 * (1 - clamp((lt - tO) / .3)); g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 1920); g.restore(); } return; }
        K.VIRUS.melissa(g, 300, 760, .9, c.t);
        const n = clamp((lt - t50) / 1.6); for (let i = 0; i < 50 * n; i++) { const p = ((lt - t50) * 1.3 - i * .03) % 1; if (p < 0) continue; const a = rnd(i) * 1.6 - .8; K.envelope(g, lerp(380, 640 + Math.cos(a) * 200, p), lerp(740, 620 + Math.sin(a) * 420, p) - Math.sin(p * Math.PI) * 140, .38, '#FFF4D6', { rot: p }); }
        K.counter(g, 470, 1160, K.fmt(n * 50), 90, C.red, 'contacts', k('لخمسين', .3));
      } },
    { // 2 26 March 1999, David Smith put a Word file on a forum: "free passwords"
      fx: [['ستة', 'flip'], ['David', 'pop'], ['Word', 'pop'], ['forum', 'type'], [['forum', .6], 'ding']],
      draw(c) { const { g, lt, W, k } = c;
        if (lt < W('David', -.2, 1.2)) { K.calendar(g, 470, 560, 1.15, 'MAR', '26', '1999', clamp((lt - .1) / .3), C.red); return; }
        const fk = back(k('Word', .4)), fq = k('forum', .3);
        U.laptop(g, 440, 470, 720, U.zoomed((q, x, y, w, h) => U.browser(q, x, y, w, h, { tabs: ['Free stuff - Forum'], favs: ['#F4A100'], url: 'forum.net/free-stuff/thread-1999', content: (g2, cx, cy, cw, ch) => {
            g2.fillStyle = '#23395D'; g2.fillRect(cx, cy, cw, 36); U.T(g2, 'FORUM  ›  Free stuff  ›  New post', cx + 16, cy + 18, 14, '#fff', { w: 700 });
            g2.fillStyle = '#EEF1F6'; g2.fillRect(cx, cy + 36, cw, ch - 36); g2.fillStyle = '#fff'; g2.fillRect(cx + 14, cy + 48, cw - 28, ch - 60); g2.strokeStyle = '#C9D2E0'; g2.lineWidth = 1; g2.strokeRect(cx + 14, cy + 48, cw - 28, ch - 60);
            g2.fillStyle = '#F6F8FB'; g2.fillRect(cx + 15, cy + 49, 120, ch - 62); U.avatar(g2, cx + 75, cy + 90, 24, '#5C2D91', 'D'); U.T(g2, 'David Smith', cx + 75, cy + 134, 13, '#23395D', { align: 'center', w: 700 }); U.T(g2, 'Posts: 1', cx + 75, cy + 154, 12, '#666', { align: 'center' });
            U.T(g2, 'Posted: 26 Mar 1999, 2:13 PM', cx + 150, cy + 70, 12, '#777'); U.T(g2, fq > 0 ? 'FREE PASSWORDS inside!!' : 'New file', cx + 150, cy + 100, 19, fq > 0 ? '#C42B1C' : '#111', { w: 800 });
            U.T(g2, 'Download it before it gets deleted ;)', cx + 150, cy + 128, 14, '#333');
            if (fk > 0) { g2.save(); g2.translate(cx + 150, cy + 150); g2.scale(fk, fk); g2.fillStyle = '#F3F6FB'; g2.fillRect(0, 0, 300, 64); g2.strokeStyle = '#2B579A'; g2.lineWidth = 2; g2.strokeRect(0, 0, 300, 64);
              g2.fillStyle = '#2B579A'; g2.fillRect(10, 10, 44, 44); U.T(g2, 'W', 32, 33, 26, '#fff', { align: 'center', w: 900 }); U.T(g2, 'passwords.doc', 66, 24, 16, '#111', { w: 700 }); U.T(g2, 'Word Document · 40 KB', 66, 46, 12, '#666'); g2.restore(); } } }), 1.2), { k: clamp((lt - W('David', -.2, 1.2)) / .4) });
        if (fq > 0) K.stamp(g, 470, 1090, '"free passwords"', C.red, fq, -.06, 52);
      } },
    { // 3 people opened it fast. But the file had a macro.
      mood: c => .4 * c.k('macro', .4), fx: [['حلوه', 'click'], [['حلوه', .25], 'click'], [['حلوه', .5], 'click'], ['macro', 'glitch'], [['macro', .1], 'alarm']],
      draw(c) { const { g, lt, W, k } = c; const tM = W('macro', -.1, 1.6);
        const Z = 1.2; U.laptop(g, 440, 470, 720, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); U.word(q, x + 10, y + 10, w - 20, h - 60, { file: 'passwords.doc', lines: 8 });
            if (lt > tM) { const mk2 = back(clamp((lt - tM) / .35)); q.save(); q.translate(x + w / 2, y + h / 2); q.scale(mk2, mk2); q.translate(-(x + w / 2), -(y + h / 2));
              U.winWindow(q, x + 60, y + 50, w - 120, h - 120, { title: 'Microsoft Visual Basic - passwords.doc', content: (g2, cx, cy, cw, ch) => { g2.fillStyle = '#fff'; g2.fillRect(cx, cy, cw, ch);
                const code = [['Private Sub Document_Open()', '#00008B'], ['  Set ol = CreateObject("Outlook.Application")', '#111'], ['  For i = 1 To 50', '#00008B'], ['    Set m = ol.CreateItem(0)', '#111'], ['    m.Attachments.Add ActiveDocument', '#111'], ['    m.Send', '#C42B1C'], ['  Next', '#00008B'], ['End Sub', '#00008B']];
                const nL = Math.floor(clamp((lt - tM - .2) / 1.2) * code.length) + 1; code.slice(0, nL).forEach(([t2, col], i) => U.T(g2, t2, cx + 14, cy + 20 + i * 24, 14, col, { font: FONTS.mono, w: 600 })); } }); q.restore(); } }, Z), { glowCol: lt > tM ? 'rgba(255,40,60,.3)' : undefined });
        const nCur = Math.floor(clamp((lt - W('حلوه', -.2)) / 1.2) * 40); for (let i = 0; i < nCur && lt < tM + .4; i++) K.cursor(g, 440 + Math.cos(i * 2.4) * (80 + rnd(i) * 260), 690 + Math.sin(i * 2.4) * (40 + rnd(i + 9) * 160), .9, (Math.floor(c.t * 5 + i) % 4) === 0 ? .6 : 0);
        if (lt > tM) K.stamp(g, 470, 1090, 'MACRO', C.red, clamp((lt - tM - .3) / .4), -.08, 72);
      } },
    { // 4 when opened, it enters your Outlook and sends itself to the first 50 contacts: "Here is the document you requested… don't show anyone else"
      fx: [['Outlook', 'pop'], ['كيصيفط', 'whoosh'], ['لأول', 'count'], ['Here', 'type'], ["don't", 'pop']],
      draw(c) { const { g, lt, W, k } = c; const tS = W('كيصيفط', -.1, 1), tH = W('Here', -.2, 3);
        const N = ['Boss', 'Mom', 'Sara', 'Yassine', 'Karim', 'Team', 'Omar', 'Lina', 'Hamza', 'Nadia'], n = Math.floor(clamp((lt - tS) / 1.4) * 10);
        const rows = N.slice(0, Math.max(1, n)).reverse().slice(0, 5).map((nm, i) => ({ from: 'To: ' + nm, subj: 'Important Message From You', snip: 'Here is that document you asked for...', time: 'now', clip: true, unread: i === 0, col: ['#C239B3', '#0078D4', '#498205', '#CA5010', '#8764B8'][N.indexOf(nm) % 5] }));
        U.laptop(g, 440, 450, 720, U.zoomed((q, x, y, w, h) => U.outlook(q, x, y, w, h, lt > tS ? rows : [], { count: 0, rowH: 50, reading: lt > tH ? (qq, rx, ry, rw, rh) => { U.T(qq, 'Important Message From You', rx + 12, ry + 22, 14, '#242424', { w: 700, maxW: rw - 24 });
            U.T(qq, 'Here is that document you', rx + 12, ry + 60, 13, '#242424', { maxW: rw - 24 }); U.T(qq, "asked for... don't show", rx + 12, ry + 80, 13, '#242424', { maxW: rw - 24 }); U.T(qq, 'anyone else ;-)', rx + 12, ry + 100, 13, '#242424');
            qq.fillStyle = '#F3F6FB'; qq.fillRect(rx + 12, ry + 122, rw - 24, 40); qq.fillStyle = '#2B579A'; qq.fillRect(rx + 18, ry + 128, 28, 28); U.T(qq, 'W', rx + 32, ry + 142, 16, '#fff', { align: 'center', w: 900 }); U.T(qq, 'list.doc', rx + 54, ry + 142, 13, '#111', { maxW: rw - 80 }); } : null }), 1.2));
        if (lt > tS) K.counter(g, 470, 1090, String(Math.min(50, Math.floor(clamp((lt - tS) / 1.4) * 50))), 72, C.red, 'emails sent', clamp((lt - tS) / .3));
      }, noCuts: true },
    { // 5 imagine this email reaching your boss, your mom, your coworkers… from you
      fx: [['boss', 'pop'], ['للواليدة', 'pop'], ['للزملاء', 'pop'], ['ومنك', 'slam']],
      draw(c) { const { g, lt, W, k } = c;
        [['boss', 'boss', 190], ['mom', 'للواليدة', 410], ['girl', 'للزملاء', 630]].forEach(([who, q, x]) => { const a = c.pop(q, .4); if (a <= 0) return; g.save(); g.translate(x, 0); g.globalAlpha = clamp(a);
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
      noCuts: true,
      draw(c) { const { g, lt, W, k } = c; const tE = W('Enable', -.3, 9); const Z = 1.15, X0 = 80, Y0 = 500;
        if (lt < tE) { const mk = k('الـmacros', .3, .2); let P = null;
          U.laptop(g, 440, Y0, 720, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); U.winWindow(q, x + 14, y + 12, w - 28, h - 64, { title: 'Trust Center', content: (g2, cx, cy, cw, ch) => {
              g2.fillStyle = '#F3F3F3'; g2.fillRect(cx, cy, 150, ch); ['Trusted Publishers', 'Trusted Locations', 'Add-ins', 'Macro Settings', 'Privacy Options'].forEach((n2, i) => { if (i === 3) { g2.fillStyle = '#CDE6F7'; g2.fillRect(cx, cy + 14 + i * 30, 150, 28); } U.T(g2, n2, cx + 12, cy + 28 + i * 30, 12, '#1C1C1C', { w: i === 3 ? 700 : 400 }); });
              U.T(g2, 'Macro Settings', cx + 168, cy + 28, 15, '#2B579A', { w: 700 });
              const opts = ['Disable all macros without notification', 'Disable all macros with notification', 'Disable all except digitally signed', 'Enable all macros (not recommended)']; const sel = mk > .5 ? 0 : 3;
              opts.forEach((o2, i) => { const yy = cy + 66 + i * 38; g2.beginPath(); g2.arc(cx + 178, yy, 8, 0, 6.283); g2.lineWidth = 1.5; g2.strokeStyle = '#444'; g2.stroke(); if (i === sel) dot(g2, cx + 178, yy, 4.5, '#0078D4');
                U.T(g2, o2, cx + 194, yy, 13, i === 3 ? '#C42B1C' : '#1C1C1C', { maxW: cw - 210, w: i === sel ? 700 : 400 }); if (i === 0) P = [cx + 178, yy]; }); } }); }, Z), { k: clamp(lt / .4) });
          if (P) { const tx = X0 + P[0] * Z, ty = Y0 + P[1] * Z, mv = ease(clamp(lt / Math.max(.5, W('الـmacros', .1) ))); K.cursor(g, lerp(780, tx, mv), lerp(1060, ty, mv), 1.4, mk > .3 && mk < .9 ? .8 : 0); }
          if (mk > .5) K.text(g, 'macros OFF', 470, 1110, 64, C.green, { w: 900, stroke: '#000' }); safeHeader(c); return; }
        const no = k('تقبلش') > 0; let btn = null;
        U.laptop(g, 440, Y0, 720, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); btn = U.word(q, x + 10, y + 10, w - 20, h - 60, { file: 'passwords.doc', bar: clamp((lt - tE) / .3), btnHi: lt > W('Enable', 0) && !no, lines: 7 }); }, Z));
        if (btn) { const bx = X0 + btn[0] * Z, by = Y0 + btn[1] * Z, mv = ease(clamp((lt - W('تقبلش', -.4)) / .7)), ik = ease(clamp((lt - tE) / .6)); K.cursor(g, lerp(lerp(780, bx, ik), 600, mv), lerp(lerp(1060, by, ik), 850, mv), 1.4);
          if (no) { g.save(); g.globalAlpha = k('تقبلش', .3); line(g, [[bx - 100, by - 22], [bx + 100, by + 22]], 9, C.red); g.restore(); } }
        if (no) K.text(g, "DON'T ENABLE", 470, 1110, 62, C.red, { w: 900, stroke: '#000' });
        if (k('مية') > 0) K.text(g, 'unless 100% sure', 470, 1190, 40, C.green, { w: 800 });
        safeHeader(c);
      }, anass: false },
    COMMON.comment, COMMON.follow,
  ],
};
