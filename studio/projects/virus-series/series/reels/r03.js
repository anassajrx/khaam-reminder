// Reel 3 · Zeus · 2007
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
import * as U from '../ui.js';
const { clamp, lerp, ease, out, back, rr, dot, line } = K;
const PW = 'Anass@2024';
function bankLogin(q, x0, y0, w, h, user, pw, o = {}) { q.fillStyle = '#F4F6FA'; q.fillRect(x0, y0, w, h); q.fillStyle = '#123E7C'; q.fillRect(x0, y0, w, 60); K.text(q, 'MyBank · Login', x0 + w / 2, y0 + 31, 26, '#fff', { w: 800 });
  K.lock(q, x0 + 40, y0 + 30, .22, 1, C.green2);
  for (const [i, lab, val] of [[0, 'Username', user], [1, 'Password', pw]]) { const yy = y0 + 100 + i * 100; K.text(q, lab, x0 + 30, yy, 20, '#555', { align: 'left', w: 700 }); rr(q, x0 + 30, yy + 16, w - 60, 52, 8); q.fillStyle = '#fff'; q.fill(); q.lineWidth = 3; q.strokeStyle = '#B8C2D3'; q.stroke();
    K.text(q, val, x0 + 46, yy + 43, 28, '#111', { align: 'left', w: 700, font: FONTS.mono }); } }
function hackerScreen(q, x0, y0, w, h, lines, t) { q.fillStyle = '#050A07'; q.fillRect(x0, y0, w, h); q.font = `400 24px ${FONTS.mono}`; q.textAlign = 'left'; q.textBaseline = 'top';
  lines.forEach((s, i) => { q.fillStyle = s.col ?? C.green; q.fillText(s.t + (i === lines.length - 1 && Math.floor(t * 3) % 2 ? '_' : ''), x0 + 18, y0 + 20 + i * 38); }); }
function bankPage(q, x, y, w, h, user, pw, o = {}) { q.fillStyle = '#F4F6FA'; q.fillRect(x, y, w, h); q.fillStyle = '#0B3C7D'; q.fillRect(x, y, w, 40);
  U.T(q, '◆ MyBank', x + 16, y + 20, 17, '#fff', { w: 700 }); U.T(q, 'Online Banking', x + w - 16, y + 20, 13, '#CFE0FF', { align: 'right' });
  const fx = x + w / 2 - 150; [['Username', user], ['Password', pw]].forEach(([lab, val], i) => { const fy = y + 54 + i * 50; q.beginPath(); q.roundRect?.(fx, fy, 300, 40, 6); rr(q, fx, fy, 300, 40, 6); q.fillStyle = '#fff'; q.fill(); q.lineWidth = 1.5; q.strokeStyle = o.focus === i ? '#1A73E8' : '#B8C2D3'; q.stroke();
    U.T(q, lab, fx + 10, fy + 11, 10, '#5F6B7A'); U.T(q, val, fx + 10, fy + 27, 15, '#111', { w: 600, font: FONTS.mono }); });
  rr(q, fx, y + 156, 300, 34, 6); q.fillStyle = o.press ? '#082C5C' : '#0B3C7D'; q.fill(); U.T(q, 'Sign in', x + w / 2, y + 173, 14, '#fff', { align: 'center', w: 700 }); }
const bankOn = (q, x, y, w, h, user, pw, o = {}) => U.browser(q, x, y, w, h, { tabs: ['MyBank · Sign in'], favs: ['#0B3C7D'], url: 'mybank.com/login', content: (qq, cx, cy, cw, ch) => bankPage(qq, cx, cy, cw, ch, user, pw, o) });
const hackLap = (g, cx, y, lines, t, k = 1) => U.laptop(g, cx, y, 300, U.zoomed((q, x, yy, w, h) => U.terminal(q, x - 2, yy - 2, w + 4, h + 4, lines, { title: 'C2 panel', size: 15, caret: true, t, caretX: 0 }), 1), { k, glowCol: 'rgba(255,60,80,.28)' });
function laptop(g, x, y, s, scr) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -230, -300, 460, 300, 14); g.fillStyle = '#1A1D24'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#000'; g.stroke();
  g.save(); rr(g, -212, -282, 424, 264, 6); g.clip(); scr(g, -212, -282, 424, 264); g.restore(); g.beginPath(); g.moveTo(-270, 0); g.lineTo(270, 0); g.lineTo(240, 30); g.lineTo(-240, 30); g.closePath(); g.fillStyle = '#9AA3B2'; g.fill(); g.stroke(); g.restore(); }

export default {
  KEY: ['password', 'bank', 'Zeus', 'email', 'click', 'username', 'FBI', 'money', 'mules', 'accounts', 'update', 'browser', 'Windows', 'two-factor', 'authentication', 'code', 'phone', 'SAFE', 'checklist', 'follow'],
  RED: ['سرقو', 'الفلوس', 'للـhackers', 'مزورة'], GREEN: [],
  SCENES: [
    { // 1 hook: Anass types his bank password, every letter copied live onto a hacker's screen abroad
      anass: false, fx: [[0.3, 'type'], [0.6, 'type'], [0.9, 'type'], [1.2, 'type'], [1.5, 'type'], ['حرف', 'glitch']],
      glitch: c => { const x = c.lt - c.W('حرف'); return x > 0 && x < .25 ? .5 : 0; },
      draw(c) { const { g, lt } = c; const n = Math.min(PW.length, Math.floor(lt / .22)); const pw = PW.slice(0, n);
        U.laptop(g, 330, 540, 520, U.zoomed((q, x, y, w, h) => bankOn(q, x, y, w, h, 'anass', '•'.repeat(n), { focus: 1 }), 1.1), { k: clamp(lt / .4) });
        c.anass({ x: 230, y: 1180, s: .62, face: 1, pose: 'type' });
        // the hacker, far away, gets the same letters
        hackLap(g, 830, 600, [{ t: '[ MyBank ] live', col: '#888' }, { t: 'user: anass', col: '#3CFF8A' }, { t: 'pass: ' + pw, col: '#FF5A6A' }], c.t, clamp((lt - .2) / .4));
        c.fig('hacker', { x: 830, y: 1180, s: .6, face: -1, mouth: 'smirk', arms: [[-20, -10], [-60, -110]] });
        for (let i = 0; i < 6; i++) { const p = ((lt * 1.6 + i / 6) % 1); dot(g, lerp(560, 700, p), lerp(700, 680, p) - Math.sin(p * Math.PI) * 70, 7, C.red); }
        K.text(g, 'another country', 830, 1230, 30, C.dim, { w: 700 });
      } },
    { // 2 no locked PC, no message; you live normally… it only wants one thing: your money
      fx: [['message', 'pop'], ['عادي', 'tick'], ['الفلوس', 'coin']],
      draw(c) { const { g, lt, W, k } = c;
        U.laptop(g, 440, 470, 720, (q, x, y, w, h) => { U.desktop(q, x, y, w, h); U.winWindow(q, x + 60, y + 40, w - 200, h - 120, { title: 'YouTube - Google Chrome', content: (qq, cx, cy, cw, ch) => { qq.fillStyle = '#0F0F0F'; qq.fillRect(cx, cy, cw, ch); rr(qq, cx + 20, cy + 16, cw - 40, ch - 60, 8); qq.fillStyle = '#272727'; qq.fill(); qq.beginPath(); qq.moveTo(cx + cw / 2 - 14, cy + ch / 2 - 34); qq.lineTo(cx + cw / 2 + 18, cy + ch / 2 - 14); qq.lineTo(cx + cw / 2 - 14, cy + ch / 2 + 6); qq.fillStyle = '#fff'; qq.fill(); } });
          q.save(); q.translate(x + w - 120, y + h - 20); q.beginPath(); q.arc(0, -4, 9, Math.PI, 0); q.lineTo(9, 9); q.lineTo(4, 5); q.lineTo(0, 9); q.lineTo(-4, 5); q.lineTo(-9, 9); q.closePath(); q.fillStyle = '#fff'; q.fill(); dot(q, -3, -4, 2, '#111'); dot(q, 3, -4, 2, '#111'); q.restore(); }, { k: clamp(lt / .4) });
        K.text(g, 'everything looks normal…', 440, 1030, 46, '#fff', { w: 800 });
        // zoom ring on the tray ghost
        g.save(); g.globalAlpha = .6 + .4 * Math.sin(c.t * 6); g.lineWidth = 6; g.strokeStyle = C.red; g.beginPath(); g.arc(440 + 360 - 120, 470 + 450 - 24, 26, 0, Math.PI * 2); g.stroke(); g.restore();
        const mk2 = c.pop('الفلوس', .45); if (mk2 > 0) { g.save(); g.translate(470, 680); g.scale(mk2, mk2); K.moneyBag(g, 0, 0, 2.2); g.restore(); K.text(g, 'your money', 470, 900, 60, C.red, { w: 900, stroke: '#000' }); }
      } },
    { // 3 named Zeus, 2007: arrives in a normal email, you open it, click… it's in
      noCuts: true, fx: [['Zeus', 'pop'], ['email', 'pop'], ['click', 'click'], ['دخل', 'whoosh']],
      draw(c) { const { g, lt, W, k } = c;
        K.counter(g, 470, 1110, 'ZEUS · 2007', 80, C.red, '', k('Zeus', .3));
        const tE = W('email', -.2, .3), tK = W('click', -.1, .6), op = lt > tK + .2;
        const rows = [{ from: 'Delivery Service', subj: 'Your parcel could not be delivered', snip: 'See the attached invoice', clip: 1, unread: 1, col: '#C50F1F', time: '10:02' }, { from: 'Netflix-style Billing', subj: 'Payment update', snip: 'Update your card', time: '09:40', col: '#8764B8' }, { from: 'Mom', subj: 'Lunch on Sunday?', snip: 'Call me', time: 'Yesterday', col: '#038387' }];
        U.laptop(g, 440, 470, 720, U.zoomed((q, x, y, w, h) => U.outlook(q, x, y, w, h, lt > tE ? rows : rows.slice(1), { sel: lt > tK - .5 ? 0 : -1, count: lt > tE ? 3 : 2, reading: op ? (qq, rx, ry, rw, rh) => { U.T(qq, 'Your parcel could not be delivered', rx + 14, ry + 22, 14, '#242424', { w: 700, maxW: rw - 28 }); U.T(qq, 'Delivery Service', rx + 14, ry + 46, 12, '#616161');
            rr(qq, rx + 14, ry + 66, rw - 28, 44, 6); qq.fillStyle = '#fff'; qq.fill(); qq.lineWidth = 2; qq.strokeStyle = '#C50F1F'; qq.stroke(); rr(qq, rx + 22, ry + 76, 22, 24, 3); qq.fillStyle = '#F7C948'; qq.fill(); U.T(qq, 'invoice.zip', rx + 52, ry + 88, 13, '#242424', { w: 700 });
            U.T(qq, 'Open the attached invoice to', rx + 14, ry + 132, 12, '#242424', { maxW: rw - 28 }); U.T(qq, 'schedule a new delivery.', rx + 14, ry + 150, 12, '#242424', { maxW: rw - 28 }); } : null }), 1.15), { k: clamp(lt / .4) });
        const hk = clamp((lt - W('دخل', -.6)) / .8); if (k('click') > 0) { K.VIRUS.zeus(g, lerp(860, 600, hk), lerp(1120, 830, hk), .45 * (1 - .4 * hk), c.t, { walk: hk < 1, peek: 1 }); }
        const ck = ease(clamp((lt - tE) / Math.max(.4, tK - tE))); K.cursor(g, lerp(760, op ? 600 : 400, ck), lerp(1040, op ? 680 : 650, ck), 1.4, (lt > tK - .1 && lt < tK + .2) ? 1 : 0);
      } },
    { // 4 it waits silently; when you log in to your bank, it sends the username and password to the hackers
      mood: c => .4 * c.k('للـhackers', .4), anass: false, noCuts: true, fx: [['ساكت', 'tick'], ['الـbank', 'pop'], ['الـusername', 'type'], ['الـpassword', 'type'], ['كيصيفطهم', 'whoosh'], ['للـhackers', 'alarm']],
      draw(c) { const { g, lt, W, k } = c; const tU = W('الـusername'), tP = W('الـpassword');
        const u = 'anass'.slice(0, Math.floor(clamp((lt - tU) / .5) * 5)), p = PW.slice(0, Math.floor(clamp((lt - tP) / .8) * PW.length));
        if (lt < W('الـbank', -.2)) { K.VIRUS.zeus(g, 470, 700, .8, 0, { peek: 1 }); K.text(g, 'Shhh… waiting', 470, 1000, 54, C.dim, { w: 800 }); return; }
        U.laptop(g, 330, 540, 520, U.zoomed((q, x, y, w, h) => bankOn(q, x, y, w, h, u, '•'.repeat(p.length), { focus: p.length ? 1 : 0 }), 1.1), { k: clamp((lt - W('الـbank', -.2)) / .4) });
        const sent = k('كيصيفطهم', .3); hackLap(g, 830, 600, [{ t: 'new bot login', col: '#888' }, { t: 'site: mybank.com', col: '#3CFF8A' }, { t: 'user: ' + (sent > 0 ? u : ''), col: '#3CFF8A' }, { t: 'pass: ' + (sent > 0 ? p : ''), col: '#FF5A6A' }], c.t);
        if (sent > 0) for (let i = 0; i < 8; i++) { const pp = ((lt * 1.4 + i / 8) % 1); K.envelope(g, lerp(560, 720, pp), lerp(700, 690, pp) - Math.sin(pp * Math.PI) * 80, .25, '#FFF4D6'); }
        c.fig('hacker', { x: 830, y: 1180, s: .6, face: -1, mouth: sent > 0 ? 'grin' : 0, arms: [[-20, -10], [-60, -110]] });
        K.VIRUS.zeus(g, 140, 1150, .35, c.t, { peek: 1 });
      } },
    { // 5 2010: the FBI took down a gang using Zeus: $70M stolen, they were aiming for $220M
      fx: [['الـFBI', 'stamp'], ['سبعين', 'count'], ['لميتين', 'count'], [['لميتين', 1], 'stamp']],
      draw(c) { const { g, lt, W, k } = c;
        // case board
        rr(g, 90, 400, 760, 600, 18); g.fillStyle = '#C79A62'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#5A3A20'; g.stroke();
        K.text(g, 'FBI · CASE 2010', 470, 460, 44, '#2A1A08', { w: 900 });
        for (let i = 0; i < 4; i++) { rr(g, 130 + i * 180, 520, 140, 160, 6); g.fillStyle = '#F4EFE4'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#8A6A40'; g.stroke(); dot(g, 200 + i * 180, 580, 34, '#3A3F4B'); dot(g, 200 + i * 180, 536, 8, C.red); }
        line(g, [[200, 600], [380, 600], [560, 600], [740, 600]], 4, C.red);
        const a = ease(clamp((lt - W('سبعين')) / 1)); K.text(g, '$' + Math.round(70 * a) + 'M', 300, 800, 92, '#0B3A1E', { w: 900, font: FONTS.ui });
        K.text(g, 'stolen', 300, 870, 34, '#2A1A08', { w: 800 });
        if (a >= 1) { g.save(); g.lineWidth = 7; g.strokeStyle = C.red; g.beginPath(); g.ellipse(300, 805, 150, 70, -.05, 0, Math.PI * 2 * clamp((lt - W('سبعين') - 1) / .4)); g.stroke(); g.restore(); }
        const b = ease(clamp((lt - W('لميتين')) / .8)); if (b > 0) { K.text(g, '$' + Math.round(220 * b) + 'M', 650, 800, 80, '#5A3A20', { w: 900, font: FONTS.ui }); K.text(g, 'the goal', 650, 870, 34, '#2A1A08', { w: 800 });
          const xk = clamp((lt - W('لميتين') - 1) / .3); line(g, [[540, 760], [540 + 220 * xk, 760 + 80 * xk]], 10, C.red); }
      } },
    { // 6 the money went through "money mules" who opened accounts with fake names
      fx: [['money', 'coin'], ['accounts', 'pop'], ['مزورة', 'stamp']],
      draw(c) { const { g, lt, W, k } = c; const p = (lt * .9) % 4;
        for (let i = 0; i < 4; i++) { const x = 150 + i * 220; c.fig(['guy', 'girl', 'kid', 'boss'][i], { x, y: 1000, s: .5, face: 1, arms: [[-30, -60], [60, 100]], eyes: 'n', mouth: 'smirk' });
          K.panel(g, x - 80, 520, 160, 110, { fill: '#F4F6FA', edge: '#8A93A6', r: 10, lw: 4 }); K.text(g, 'ACCOUNT', x, 550, 22, '#555', { w: 800 }); K.text(g, ['J. Doe?', 'A. Smith?', 'X. Lee?', 'M. Roe?'][i], x, 595, 24, C.red, { w: 800, maxW: 140 }); }
        const bx = lerp(150, 810, p / 3), by = 820 - Math.abs(Math.sin(p * Math.PI)) * 120; if (p < 3) K.moneyBag(g, bx, by, .7);
        K.stamp(g, 470, 420, 'MONEY MULES', C.red, k('money', .4), -.05, 60);
        if (k('مزورة') > 0) K.stamp(g, 470, 1110, 'FAKE NAMES', C.amber, k('مزورة', .4), .05, 56);
      } },
    { // 7 SAFE TIP: update the browser and Windows; turn on two-factor in the bank app → the stolen password isn't enough
      mood: 'green', tip: true, noCuts: true, anass: c => c.lt < c.W('two-factor', -.3, .4) ? {} : false, fx: [[0.15, 'ding'], ['الـupdate', 'click', .2], ['two-factor', 'click', .3], ['الـcode', 'pop'], [['الـcode', .9], 'buzz']],
      draw(c) { const { g, lt, W, k } = c; const t2 = W('two-factor', -.3, .4); safeHeader(c);
        if (lt < t2) { const on = k('الـupdate', .4, .2), d1 = clamp(on), d2 = clamp(on - .3);
          U.laptop(g, 420, 500, 680, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h, { c1: '#0B5394', c2: '#4FC3F7' });
            U.browser(q, x + 10, y + 8, w * .56, h - 56, { tabs: ['Settings - About Chrome'], url: 'chrome://settings/help', content: (qq, cx, cy, cw, ch) => { qq.fillStyle = '#F8F9FA'; qq.fillRect(cx, cy, cw, ch); U.T(qq, 'About Chrome', cx + 16, cy + 26, 16, '#202124', { w: 600 });
              dot(qq, cx + 30, cy + 66, 12, d1 >= 1 ? '#1E8E3E' : '#1A73E8'); U.T(qq, d1 >= 1 ? '✓' : '⟳', cx + 30, cy + 67, 13, '#fff', { align: 'center', w: 800 }); U.T(qq, d1 >= 1 ? 'Chrome is up to date' : 'Updating Chrome… ' + Math.round(d1 * 100) + '%', cx + 52, cy + 66, 13, '#202124', { maxW: cw - 60 }); } });
            U.settings(q, x + w * .56 + 16, y + 20, w * .44 - 26, h - 70, { crumb: 'Windows Update', status: d2 >= 1 ? 'Up to date' : 'Installing…', statusSub: '', statusCol: d2 >= 1 ? '#0F7B0F' : '#0078D4' }); }, 1.15), { k: clamp(lt / .4) });
          return; }
        const code = k('الـcode', .3), on2 = k('two-factor', .3, .3);
        U.iphone(g, 330, 790, .62, q => { const P = U.iosSettings(q, 'Security', [{ label: 'Two-factor authentication', on: on2, hi: on2 > 0 && on2 < 1 }, { label: 'Login alerts', on: 1 }, { label: 'Trusted devices', value: '1' }], { back: 'MyBank', big: 'Security', header: ['Protect your account with a code'] });
          U.iosBanner(q, code, { app: 'MyBank', icon: '◆', col: '#0B3C7D', title: 'Your login code: 482 913', body: 'Never share this code with anyone.' }); }, { k: clamp(lt / .4) });
        // the hacker tries the stolen password: bounced
        const bk = clamp((lt - W('الـcode', .6)) / .6); c.fig('hacker', { x: 760 + Math.sin(bk * Math.PI) * 40, y: 1100, s: .55, face: -1, eyes: bk > .5 ? 'wide' : 'n', mouth: bk > .5 ? 'o' : 'smirk', arms: [[-20, -10], [-60, -110]] });
        if (bk > 0) K.stamp(g, 760, 600, 'DENIED', C.red, bk * 2, .1, 54);
      } },
    COMMON.comment, COMMON.follow,
  ],
};
