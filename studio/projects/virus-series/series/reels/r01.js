// Reel 1 · WannaCry · 2017
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
import * as U from '../ui.js';
const { clamp, lerp, ease, out, back, rr, dot, line } = K;

function updateDialog(g, x, y, s, hiRemind, press) {
  g.save(); g.translate(x, y); g.scale(s, s);
  K.dialog(g, -380, -220, 760, 440, { title: 'Windows Update', lines: [{ t: 'Updates are ready to install.', size: 38, w: 700 }, { t: 'Your PC needs to restart.', size: 32, col: '#555' }],
    buttons: [{ t: 'Restart now', primary: true }, { t: 'Remind me later', hi: hiRemind }], bw: 300 });
  g.restore();
}
function hospital(g, x, y, s, doors, t) {   // doors 0 open .. 1 shut
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -300, -340, 600, 400, 12); g.fillStyle = '#E8EEF2'; g.fill(); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke();
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { if (i === 1 || i === 2) if (r === 1) continue; rr(g, -250 + i * 135, -300 + r * 120, 90, 70, 6); g.fillStyle = doors > .5 ? '#5A1018' : '#9CD3F0'; g.fill(); g.lineWidth = 5; g.stroke(); }
  rr(g, -60, -390, 120, 120, 16); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillStyle = C.red; g.fillRect(-14, -370, 28, 80); g.fillRect(-40, -344, 80, 28);
  // doorway + two doors that slide shut
  g.fillStyle = '#2A2F38'; g.fillRect(-90, -130, 180, 190);
  const dw = 90 * ease(doors); g.fillStyle = doors >= 1 ? C.red2 : '#7FB7D6'; g.fillRect(-90, -130, dw, 190); g.fillRect(90 - dw, -130, dw, 190);
  g.strokeRect(-90, -130, 180, 190); if (doors > .9) { line(g, [[0, -130], [0, 60]], 6); K.text(g, 'CLOSED', 0, -30, 34, '#fff', { w: 900, font: FONTS.ui }); }
  g.restore();
}
function pcGrid(g, cx, cy, n, cols, gap, s, redFn) { for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c2 = i % cols; K.pcIcon(g, cx + (c2 - (cols - 1) / 2) * gap, cy + r * gap * .82, s, redFn(i) ? C.red2 : '#2B6FD6', { skull: redFn(i) }); } }
const ransom = (g, x, y, s, t, lt) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  K.dialog(g, -400, -330, 800, 660, { title: 'Ooops, your files have been encrypted!', bgc: '#8E1020', bar: '#6A0A16', edge: '#FF5A6A', dark: true, lines: [] });
  K.VIRUS.wannacry(g, -250, -40, .85, t);
  K.text(g, 'Payment will be raised on', 120, -190, 26, '#FFD2D8', { w: 600 });
  const left = Math.max(0, 3 * 86400 - Math.floor(lt * 3600)); const hh = Math.floor(left / 3600), mm = Math.floor(left / 60) % 60, ss = left % 60;
  rr(g, -20, -160, 280, 80, 10); g.fillStyle = '#300409'; g.fill(); K.text(g, `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, 120, -118, 50, '#FF5A6A', { w: 800, font: FONTS.mono });
  K.text(g, 'Send $300', 120, -10, 58, '#fff', { w: 900 }); K.text(g, 'in bitcoin', 120, 52, 40, '#FFD2D8', { w: 700 });
  K.coin(g, 120, 170, 54); K.text(g, 'files: ENCRYPTED', 0, 280, 34, '#FFD2D8', { w: 800, font: FONTS.mono });
  g.restore();
};

export default {
  KEY: ['Remind', 'later', 'update', 'bitcoin', 'domain', 'Marcus', 'Hutchins', 'automatic', 'updates', 'SAFE', 'checklist', 'follow', 'kill', 'switch'],
  RED: ['سبيطارات', 'حمرين', 'encrypted', 'bug', 'تشلات', 'وقفو'], GREEN: ['سلك', 'وقف'],
  SCENES: [
    { // 1 hook: finger about to tap "Remind me later", freeze, hospital doors slam (red)
      mood: c => c.k('سبيطارات', .3) > 0 ? 'red' : 0, fx: [['Remind', 'click', .25], ['سبيطارات', 'slam', .3], ['سبيطارات', 'alarm', .35]],
      anass: c => ({ x: 860, y: 1330, s: .55, pose: c.k('سبيطارات') > 0 ? 'shock' : 'point' }),
      glitch: c => { const x = c.lt - c.W('سبيطارات') - .3; return x > 0 && x < .25 ? .9 : 0; },
      draw(c) { const { g, lt, W } = c; const tR = W('Remind', .25), tH = W('سبيطارات');
        if (lt < tH) { const press = clamp((lt - tR) / .25) * (lt < tR + .3 ? 1 : 0); let B = [[0, 0], [0, 0]]; const Z = 1.25, X0 = 120, Y0 = 470;
          U.laptop(g, 470, Y0, 700, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); B = U.msgBox(q, x + 40, y + 70, w - 80, 200, { title: 'Windows Update', icon: 'info', boldFirst: true, size: 17,
            lines: ['Updates are ready to install', 'Your PC needs to restart to finish.', 'Restart now?'], buttons: [{ t: 'Restart now', primary: true }, { t: 'Remind me later', hi: lt > tR - .6 }] });}, Z), { k: clamp(lt / .4) });
          const bx = X0 + B[1][0] * Z, by = Y0 + B[1][1] * Z, fk = ease(clamp(lt / Math.max(.4, tR)));
          K.cursor(g, lerp(780, bx, fk), lerp(1060, by, fk), 1.4, press);
          if (lt > tR) { const zk = clamp((lt - tR) / .4); g.save(); g.globalAlpha = .5 * (1 - zk); g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 1920); g.restore(); } }
        else { const dk = clamp((lt - tH - .1) / .25); hospital(g, 470, 800, 1.05 + .05 * (1 - out(dk)), dk, c.t);
          K.stamp(g, 470, 1080, 'HOSPITALS DOWN', C.red, clamp((lt - tH - .6) / .4), -.08, 60); }
      } },
    { // 2 12 May 2017, 200,000+ PCs, ~150 countries go red
      mood: c => .55 * c.k('حمرين', .6), fx: [['طناش', 'flip'], ['ميتين', 'count'], ['دولة', 'pop'], ['حمرين', 'alarm']],
      draw(c) { const { g, lt, W, k } = c; const tM = W('screens', -.2, .3);
        if (lt < tM) { K.calendar(g, 470, 640, 1.2, 'MAY', '12', '2017', clamp((lt - .1) / .3), C.red); return; }
        const spread = clamp((lt - tM) / Math.max(1, W('حمرين') - tM + .6));
        K.worldMap(g, 470, 580, 900, (x, y) => { const d = Math.hypot(x - .48, (y - .25) * 1.6); return clamp((spread * 1.1 - d) * 3); }, c.t);
        const n = 200000 * ease(clamp((lt - W('ميتين')) / 1.4)); K.counter(g, 470, 830, (n >= 199999 ? '200,000+' : K.fmt(n)), 110, C.red, 'PCs', k('ميتين', .3));
        if (k('دولة') > 0) K.stamp(g, 470, 1010, '~150 countries', C.amber, k('دولة', .4), -.05, 50);
      } },
    { // 3 the ransom window: $300 in bitcoin, countdown
      mood: 'red', fx: [[0.05, 'alarm'], ['encrypted', 'glitch'], ['تلتمية', 'pop'], ['bitcoin', 'coin']],
      glitch: c => { const x = c.lt - c.W('encrypted'); return x > 0 && x < .3 ? .7 : 0; },
      noCuts: true, draw(c) { const { g, lt } = c; const pk = back(clamp(lt / .35));
        U.laptop(g, 450, 470, 720, (q, x, y, w, h) => { U.desktop(q, x, y, w, h, { c1: '#2A0006', c2: '#7A0010' }); q.save(); q.translate(x + w / 2, y + h / 2 - 18); q.scale(.6 * pk, .6 * pk); ransom(q, 0, 0, 1, c.t, lt); q.restore(); }, { glowCol: 'rgba(255,40,60,.3)' });
        for (let i = 0; i < 3; i++) { const a = clamp((lt - .4 - i * .25) / .3); if (a > 0) { g.save(); g.globalAlpha = a; K.text(g, ['IMG_2017.jpg', 'report.docx', 'patients.xlsx'][i] + ' 🔒'.slice(0, 0), 150 + i * 250, 1080, 28, '#FFB3BC', { w: 700, font: FONTS.mono }); K.lock(g, 150 + i * 250, 1160, .5, 1); g.restore(); } }
      } },
    { // 4 hospitals in Britain stopped, big companies paralysed
      mood: .45, fx: [['فبريطانيا', 'slam'], ['شركات', 'glitch'], ['تشلات', 'thud']],
      draw(c) { const { g, lt, W, k } = c; const tB = W('شركات', -.1, .5);
        if (lt < tB) { // dark hospital corridor: monitors off, a doctor confused
          g.fillStyle = '#0C1712'; g.beginPath(); g.moveTo(80, 330); g.lineTo(860, 330); g.lineTo(640, 640); g.lineTo(300, 640); g.closePath(); g.fill();
          g.strokeStyle = '#24543A'; g.lineWidth = 5; for (const [a, b] of [[[80, 330], [300, 640]], [[860, 330], [640, 640]], [[80, 1060], [300, 640]], [[860, 1060], [640, 640]]]) line(g, [a, b], 5, '#24543A');
          for (let i = 0; i < 3; i++) { const sc = 1 - i * .25, xl = lerp(170, 340, i / 2.5), xr = lerp(770, 600, i / 2.5), yy = lerp(560, 640, i / 2.5);
            for (const xx of [xl, xr]) { K.monitor(g, xx, yy - 160 * sc, 150 * sc, 100 * sc, (q, x0, y0, w, h) => { q.fillStyle = '#05070A'; q.fillRect(x0, y0, w, h); if ((Math.floor(c.t * 2) + i) % 2) { q.strokeStyle = C.red; q.lineWidth = 6 * sc; line(q, [[x0 + w * .3, y0 + h * .3], [x0 + w * .7, y0 + h * .7]], 6 * sc, C.red); line(q, [[x0 + w * .7, y0 + h * .3], [x0 + w * .3, y0 + h * .7]], 6 * sc, C.red); } }, { stand: false, bezel: 10 * sc }); } }
          c.fig('guy', { x: 470, y: 1020, s: .7, face: 1, eyes: 'wide', arms: [[-60, -150], [60, 150]], mouth: 'o', sweat: (c.t % 1.4) / 1.4 });
          K.stamp(g, 470, 380, 'UK HOSPITALS: STOPPED', C.red, k('وقفو', .4, -.1), -.05, 46);
        } else { // companies: office building with a padlock, chained
          const bk = back(clamp((lt - tB) / .35)); g.save(); g.translate(470, 700); g.scale(bk, bk);
          for (const [bx, bh2] of [[-260, 420], [0, 560], [250, 360]]) { rr(g, bx - 110, 200 - bh2, 220, bh2, 8); g.fillStyle = '#1C2A33'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
            for (let yy = 230 - bh2; yy < 170; yy += 70) for (let xx = -70; xx <= 50; xx += 60) { g.fillStyle = (rnd2(bx + yy + xx) > .5) ? '#3A0D14' : '#7A1A26'; g.fillRect(bx + xx, yy, 40, 40); } }
          K.lock(g, 0, 60, 1.5, 1, C.red); g.restore();
          K.stamp(g, 470, 1080, 'BIG COMPANIES: FROZEN', C.red, k('تشلات', .4), .05, 46); }
      } },
    { // 5 no click needed: a Windows bug, jumps PC to PC
      mood: c => .35 * c.k('bug', .5), fx: [['click', 'pop'], ['والو', 'buzz'], ['bug', 'glitch'], ['كينقز', 'whoosh'], [['PC', .4], 'pop']],
      glitch: c => { const x = c.lt - c.W('bug'); return x > 0 && x < .3 ? .6 : 0; },
      draw(c) { const { g, lt, W, k } = c; const tB = W('bug', -.3, .45);
        if (lt < tB) { const pk = c.pop('click', .35); g.save(); g.translate(470, 640); g.scale(.6 + .4 * pk, .6 + .4 * pk); dot(g, 0, 0, 230, '#14231B'); g.lineWidth = 8; g.strokeStyle = C.panelEdge; g.stroke();
            K.cursor(g, -40, -90, 4, 0); g.restore(); if (k('والو') > 0) { g.save(); g.translate(470, 640); g.globalAlpha = k('والو', .2); line(g, [[-230, -230], [230, 230]], 30, C.red); g.restore(); K.text(g, '0 clicks', 470, 960, 80, C.red, { w: 900, stroke: '#000' }); } return; }
        // network of office PCs, the infection hops along the arrows
        const P = [[200, 540], [470, 470], [740, 540], [160, 800], [470, 770], [780, 800], [300, 1060], [640, 1060]], E = [[1, 0], [1, 2], [1, 4], [0, 3], [2, 5], [4, 3], [4, 5], [3, 6], [5, 7], [4, 6], [4, 7]];
        const prog = (lt - tB) / .45; const inf = i => [1, 4, 0, 2, 3, 5, 6, 7].indexOf(i) < prog;
        E.forEach(([a, b], j) => { const on = inf(a) && clamp(prog - [1, 4, 0, 2, 3, 5, 6, 7].indexOf(b) + 1) > 0; K.arrow(g, P[a][0], P[a][1], P[b][0], P[b][1], on ? C.red : 'rgba(57,255,136,.3)', 1, .15, on ? 8 : 4); });
        P.forEach(([x, y], i) => K.pcIcon(g, x, y, 1, inf(i) ? C.red2 : '#2B6FD6', { skull: inf(i) }));
        const bug = [1, 4, 0, 2, 3, 5, 6, 7][Math.min(7, Math.floor(prog))]; K.VIRUS.wannacry(g, P[bug][0] + 60, P[bug][1] - 120, .4, c.t);
        K.text(g, 'Windows bug', 470, 380, 46, C.red, { w: 900, font: FONTS.mono });
      } },
    { // 6 Microsoft had sent the fix two months before (March 2017); updated PCs were safe
      mood: c => c.k('سلك', .5) > 0 ? 'green' : 0, fx: [['Microsoft', 'flip'], ['قبل', 'stamp'], ['بشهرين', 'flip'], ['سلك', 'ding']],
      draw(c) { const { g, lt, W, k } = c; const tS = W('لي', -.1, .75);
        if (c.k('بشهرين') <= 0 || lt < tS + .1 && lt < W('بشهرين') + .9) { // March calendar + PATCH stamp, then it flips to May
          const toMay = k('بشهرين', .5);
          K.calendar(g, 330, 650, 1, toMay > .5 ? 'MAY' : 'MAR', toMay > .5 ? '12' : '14', '2017', toMay > 0 && toMay < 1 ? toMay : 0, toMay > .5 ? C.red : C.green2);
          K.stamp(g, 330, 650, 'PATCH', C.green, k('قبل', .4), -.18, 70);
          if (toMay > .5) { K.arrow(g, 520, 540, 760, 540, C.amber, clamp((toMay - .5) * 2), -.3, 8); K.text(g, '2 months', 640, 450, 44, C.amber, { w: 900 }); K.VIRUS.wannacry(g, 780, 700, .6, c.t, { walk: 1 }); }
        } else { // updated PC with a shield: safe
          U.laptop(g, 420, 470, 680, U.zoomed((q, x, y, w, h) => U.settings(q, x, y, w, h, { crumb: 'Windows Update', status: "You're up to date", statusSub: 'Last checked: Today, 9:02 AM', btn: 'Check for updates',
            items: [{ label: '2017-03 Security Update (MS17-010)', sub: 'Successfully installed on 3/14/2017' }] }), 1.3), { k: clamp((lt - tS) / .4) });
          K.VIRUS.wannacry(g, 150 + Math.sin(c.t * 12) * 8 * k('سلك'), 1120, .45, c.t);
          K.stamp(g, 470, 1020, 'SAFE', C.green, k('سلك', .4), -.08, 90);
        }
      } },
    { // 7 Marcus Hutchins registers the unregistered domain → kill switch
      mood: c => c.k('kill', .4) > 0 ? 'green' : 0, fx: [['Marcus', 'pop'], ['domain', 'type'], [['domain', .2], 'type'], [['domain', .4], 'type'], ['سجلو', 'click'], ['وقف', 'switch'], ['kill', 'boom']],
      anass: c => ({ x: 860, y: 1330, s: .55, pose: c.k('kill') > 0 ? 'thumb' : 'talk' }),
      draw(c) { const { g, lt, W, k } = c; const tK = W('وقف', -.2, .7);
        if (lt < tK) {
          const dom = 'iuqerfsodp9ifjaposdfjhgosurijfaewrwergwea.com'; const n = Math.floor(clamp((lt - W('domain', -.2)) / 1.3) * 22); const reg = k('سجلو') > 0;
          K.monitor(g, 560, 440, 640, 380, (q, x0, y0, w, h) => { q.fillStyle = '#0A0F0C'; q.fillRect(x0, y0, w, h); q.font = `400 24px ${FONTS.mono}`; q.fillStyle = C.green; q.textAlign = 'left'; q.textBaseline = 'top';
            const L = ['> reading the virus code…', '> found a domain name:', '  ' + dom.slice(0, n) + (n >= 22 ? '…' : ''), reg ? '> status: REGISTERED' : '> status: not registered']; L.forEach((s2, i) => { q.fillStyle = i === 3 ? (reg ? C.green : C.amber) : C.green; q.fillText(s2, x0 + 24, y0 + 30 + i * 46); });
            if (reg) { rr(q, x0 + w - 230, y0 + h - 90, 200, 64, 10); q.fillStyle = C.green2; q.fill(); K.text(q, 'Registered', x0 + w - 130, y0 + h - 58, 28, '#052812', { w: 800 }); } });
          c.fig('guy', { x: 200, y: 1000, s: .78, face: 1, arms: [[-60 + Math.sin(c.t * 20) * 5, -100], [60, 100]], eyes: reg ? 'happy' : 'n', mouth: reg ? 'grin' : 0 });
          K.text(g, 'Marcus Hutchins', 200, 1060, 40, '#fff', { w: 800, stroke: '#000', maxW: 360 });
        } else { // big kill switch flips OFF, the ransom character stops dead
          const fk = clamp((lt - tK) / .3); g.save(); g.translate(470, 680);
          rr(g, -200, -260, 400, 520, 30); g.fillStyle = '#2A2F38'; g.fill(); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke();
          K.text(g, 'ON', 0, -200, 50, fk < .5 ? C.red : '#666', { w: 900 }); K.text(g, 'OFF', 0, 205, 50, fk >= .5 ? C.green : '#666', { w: 900 });
          rr(g, -60, -140, 120, 280, 60); g.fillStyle = '#111'; g.fill(); const ky = lerp(-80, 80, ease(fk)); dot(g, 0, ky, 70, fk < .5 ? C.red : C.green); g.lineWidth = 8; g.stroke(); g.restore();
          K.text(g, 'KILL SWITCH', 470, 1060, 92, C.green, { w: 900, stroke: '#000', font: FONTS.ui });
          g.save(); g.globalAlpha = 1 - .5 * fk; K.VIRUS.wannacry(g, 840, 520, .45, fk >= 1 ? 0 : c.t); g.restore(); }
      } },
    { // 8 SAFE TIP: don't delay updates; turn on automatic updates on PC and phone
      mood: 'green', noCuts: true, tip: true, fx: [[0.15, 'ding'], ['automatic', 'click', .3], ['phone', 'click', .2]],
      draw(c) { const { g, lt, W, k } = c;
        const on1 = k('automatic', .3, .3), on2 = k('phone', .3, .2);
        let P2 = []; const Z = 1.1;
        U.laptop(g, 345, 520, 520, U.zoomed((q, x, y, w, h) => { U.settings(q, x, y, w, h, { crumb: 'Windows Update', status: on1 > .9 ? "You're up to date" : 'Updates paused', statusCol: on1 > .9 ? '#0F7B0F' : '#C42B1C', statusSub: on1 > .9 ? 'Updates install automatically' : 'Resume to stay protected',
          items: [{ label: 'Automatic updates', on: on1, hi: on1 > 0 && on1 < 1 }] }); }, Z), { k: clamp(lt / .4) });
        U.iphone(g, 845, 760, .5, q => { P2 = U.iosSettings(q, 'Software Update', [{ label: 'Automatic Updates', on: on2, hi: on2 > 0 && on2 < 1 }, { label: 'Beta Updates', value: 'Off' }], { header: ['iOS is up to date'] }); }, { k: clamp((lt - .3) / .4), rot: .04 });
        const t1 = [85 + (520 / Z - 88) * Z, 520 + 241 * Z], t2 = [845 + (331 - 195) * .5, 760 + ((P2[0]?.[1] ?? 198) - 422) * .5];
        const tgt = on1 < 1 ? t1 : t2; const fk = ease(clamp(lt / Math.max(.5, W('automatic', .3))));
        K.finger(g, lerp(560, tgt[0], fk), lerp(1150, tgt[1] + 10, fk), 1, (on1 > 0 && on1 < 1) || (on2 > 0 && on2 < 1) ? 1 : 0, -.2);
        safeHeader(c);
      } },
    COMMON.comment, COMMON.follow,
  ],
};
function rnd2(x) { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); }
