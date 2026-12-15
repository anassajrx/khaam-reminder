// Reel 3 · Zeus · 2007
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line } = K;
const PW = 'Anass@2024';
function bankLogin(q, x0, y0, w, h, user, pw, o = {}) { q.fillStyle = '#F4F6FA'; q.fillRect(x0, y0, w, h); q.fillStyle = '#123E7C'; q.fillRect(x0, y0, w, 60); K.text(q, 'MyBank · Login', x0 + w / 2, y0 + 31, 26, '#fff', { w: 800 });
  K.lock(q, x0 + 40, y0 + 30, .22, 1, C.green2);
  for (const [i, lab, val] of [[0, 'Username', user], [1, 'Password', pw]]) { const yy = y0 + 100 + i * 100; K.text(q, lab, x0 + 30, yy, 20, '#555', { align: 'left', w: 700 }); rr(q, x0 + 30, yy + 16, w - 60, 52, 8); q.fillStyle = '#fff'; q.fill(); q.lineWidth = 3; q.strokeStyle = '#B8C2D3'; q.stroke();
    K.text(q, val, x0 + 46, yy + 43, 28, '#111', { align: 'left', w: 700, font: FONTS.mono }); } }
function hackerScreen(q, x0, y0, w, h, lines, t) { q.fillStyle = '#050A07'; q.fillRect(x0, y0, w, h); q.font = `400 24px ${FONTS.mono}`; q.textAlign = 'left'; q.textBaseline = 'top';
  lines.forEach((s, i) => { q.fillStyle = s.col ?? C.green; q.fillText(s.t + (i === lines.length - 1 && Math.floor(t * 3) % 2 ? '_' : ''), x0 + 18, y0 + 20 + i * 38); }); }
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
        laptop(g, 300, 760, .85, (q, x0, y0, w, h) => bankLogin(q, x0, y0, w, h, 'anass', '•'.repeat(n)));
        c.anass({ x: 230, y: 1160, s: .62, face: 1, pose: 'type' });
        // the hacker, far away, gets the same letters
        K.monitor(g, 720, 470, 340, 230, (q, x0, y0, w, h) => hackerScreen(q, x0, y0, w, h, [{ t: '[ MyBank ]', col: C.dim }, { t: 'user: anass' }, { t: 'pass: ' + pw, col: C.red }], c.t), { stand: false, bezel: 12 });
        c.fig('hacker', { x: 720, y: 1150, s: .62, face: -1, mouth: 'smirk', arms: [[-20, -10], [-60, -110]] });
        for (let i = 0; i < 6; i++) { const p = ((lt * 1.6 + i / 6) % 1); dot(g, lerp(430, 640, p), lerp(560, 520, p) - Math.sin(p * Math.PI) * 60, 7, C.red); }
        K.text(g, 'another country', 720, 1200, 30, C.dim, { w: 700 });
      } },
    { // 2 no locked PC, no message; you live normally… it only wants one thing: your money
      fx: [['message', 'pop'], ['عادي', 'tick'], ['الفلوس', 'coin']],
      draw(c) { const { g, lt, W, k } = c;
        K.monitor(g, 470, 450, 760, 470, (q, x0, y0, w, h) => { const gr = q.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#2C6FD6'); gr.addColorStop(1, '#78B6F2'); q.fillStyle = gr; q.fillRect(x0, y0, w, h);
          q.fillStyle = 'rgba(20,24,32,.85)'; q.fillRect(x0, y0 + h - 50, w, 50); for (let i = 0; i < 5; i++) { rr(q, x0 + 20 + i * 56, y0 + h - 42, 40, 34, 6); q.fillStyle = ['#4DA3FF', '#FFC93C', '#46C37B', '#FF6B8A', '#ccc'][i]; q.fill(); }
          // tiny ghost icon in the tray
          q.save(); q.translate(x0 + w - 60, y0 + h - 26); q.beginPath(); q.arc(0, -4, 12, Math.PI, 0); q.lineTo(12, 12); q.lineTo(6, 6); q.lineTo(0, 12); q.lineTo(-6, 6); q.lineTo(-12, 12); q.closePath(); q.fillStyle = '#fff'; q.fill(); dot(q, -4, -4, 2.5, '#111'); dot(q, 4, -4, 2.5, '#111'); q.restore();
          for (let i = 0; i < 3; i++) { rr(q, x0 + 30, y0 + 30 + i * 90, 64, 64, 8); q.fillStyle = 'rgba(255,255,255,.85)'; q.fill(); } });
        K.text(g, 'everything looks normal…', 470, 1000, 46, '#fff', { w: 800 });
        // zoom ring on the tray ghost
        g.save(); g.globalAlpha = .6 + .4 * Math.sin(c.t * 6); g.lineWidth = 6; g.strokeStyle = C.red; g.beginPath(); g.arc(470 + 380 - 60, 450 + 470 - 26, 34, 0, Math.PI * 2); g.stroke(); g.restore();
        const mk2 = c.pop('الفلوس', .45); if (mk2 > 0) { g.save(); g.translate(470, 680); g.scale(mk2, mk2); K.moneyBag(g, 0, 0, 2.2); g.restore(); K.text(g, 'your money', 470, 900, 60, C.red, { w: 900, stroke: '#000' }); }
      } },
    { // 3 named Zeus, 2007: arrives in a normal email, you open it, click… it's in
      fx: [['Zeus', 'pop'], ['email', 'pop'], ['click', 'click'], ['دخل', 'whoosh']],
      draw(c) { const { g, lt, W, k } = c;
        K.counter(g, 470, 470, 'ZEUS · 2007', 90, C.red, '', k('Zeus', .3));
        const ek = c.pop('email', .4); if (ek > 0) { g.save(); g.translate(400, 760); g.scale(ek, ek); const op = k('click', .4); K.envelope(g, 0, 0, 2.6, '#FFF4D6');
          if (op > 0) { g.fillStyle = '#FFF4D6'; g.beginPath(); g.moveTo(-156, -104); g.lineTo(0, -104 - 130 * op); g.lineTo(156, -104); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); }
          g.restore(); }
        const hk = clamp((lt - W('دخل', -.6)) / .8); if (k('click') > 0) { K.VIRUS.zeus(g, lerp(820, 420, hk), lerp(1000, 780, hk), .45 * (1 - .5 * hk), c.t, { walk: hk < 1, peek: 1 }); }
        if (k('click') > 0) K.cursor(g, 480, 820, 1.6, k('click', .3) < 1 ? 1 : 0);
      } },
    { // 4 it waits silently; when you log in to your bank, it sends the username and password to the hackers
      mood: c => .4 * c.k('للـhackers', .4), anass: false, fx: [['ساكت', 'tick'], ['الـbank', 'pop'], ['الـusername', 'type'], ['الـpassword', 'type'], ['كيصيفطهم', 'whoosh'], ['للـhackers', 'alarm']],
      draw(c) { const { g, lt, W, k } = c; const tU = W('الـusername'), tP = W('الـpassword');
        const u = 'anass'.slice(0, Math.floor(clamp((lt - tU) / .5) * 5)), p = PW.slice(0, Math.floor(clamp((lt - tP) / .8) * PW.length));
        if (lt < W('الـbank', -.2)) { K.VIRUS.zeus(g, 470, 700, .8, 0, { peek: 1 }); K.text(g, 'Shhh… waiting', 470, 1000, 54, C.dim, { w: 800 }); return; }
        laptop(g, 300, 760, .85, (q, x0, y0, w, h) => bankLogin(q, x0, y0, w, h, u, '•'.repeat(p.length)));
        const sent = k('كيصيفطهم', .3); K.monitor(g, 740, 480, 320, 230, (q, x0, y0, w, h) => hackerScreen(q, x0, y0, w, h, [{ t: 'chat · new login', col: C.dim }, { t: 'user: ' + (sent > 0 ? u : '') }, { t: 'pass: ' + (sent > 0 ? p : ''), col: C.red }], c.t), { stand: false, bezel: 12 });
        if (sent > 0) for (let i = 0; i < 8; i++) { const pp = ((lt * 1.4 + i / 8) % 1); K.envelope(g, lerp(430, 640, pp), lerp(560, 560, pp) - Math.sin(pp * Math.PI) * 80, .25, '#FFF4D6'); }
        c.fig('hacker', { x: 760, y: 1160, s: .6, face: -1, mouth: sent > 0 ? 'grin' : 0, arms: [[-20, -10], [-60, -110]] });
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
      mood: 'green', anass: c => c.lt < c.W('two-factor', -.3, .4) ? {} : false, fx: [[0.15, 'ding'], ['الـupdate', 'click', .2], ['two-factor', 'click', .3], ['الـcode', 'pop'], [['الـcode', .9], 'buzz']],
      draw(c) { const { g, lt, W, k } = c; safeHeader(c); const t2 = W('two-factor', -.3, .4);
        if (lt < t2) { const on = k('الـupdate', .4, .2); [['Browser', 'Update'], ['Windows', 'Update']].forEach(([a, b], i) => { const yy = 600 + i * 190; K.panel(g, 110, yy - 70, 720, 140, { fill: '#F4F6FA', edge: '#B8C2D3', r: 18, lw: 4 });
            K.text(g, a, 150, yy, 44, '#111', { align: 'left', w: 800 }); const d2 = clamp(on - i * .3); rr(g, 560, yy - 40, 230, 80, 40); g.fillStyle = d2 >= 1 ? C.green2 : '#2A6FDB'; g.fill(); K.text(g, d2 >= 1 ? 'Updated' : b, 675, yy + 2, 34, '#fff', { w: 800 }); }); return; }
        const code = k('الـcode', .3); K.phone(g, 330, 760, 1, (q, x0, y0, w, h) => { K.text(q, 'MyBank', x0 + w / 2, y0 + 70, 30, '#123E7C', { w: 900 }); rr(q, x0 + 16, y0 + 130, w - 32, 90, 14); q.fillStyle = '#fff'; q.fill();
          K.text(q, '2-step login', x0 + 30, y0 + 175, 24, '#111', { align: 'left', w: 700 }); K.toggle(q, x0 + w - 60, y0 + 175, k('two-factor', .3, .3), .7);
          if (code > 0) { K.text(q, 'Your code', x0 + w / 2, y0 + 290, 24, '#555', { w: 700 }); K.text(q, '482 913', x0 + w / 2, y0 + 345, 50, '#111', { w: 900, font: FONTS.mono }); } });
        // the hacker tries the stolen password: bounced
        const bk = clamp((lt - W('الـcode', .6)) / .6); c.fig('hacker', { x: 760 + Math.sin(bk * Math.PI) * 40, y: 1100, s: .55, face: -1, eyes: bk > .5 ? 'wide' : 'n', mouth: bk > .5 ? 'o' : 'smirk', arms: [[-20, -10], [-60, -110]] });
        if (bk > 0) K.stamp(g, 760, 600, 'DENIED', C.red, bk * 2, .1, 54);
      } },
    COMMON.comment, COMMON.follow,
  ],
};
