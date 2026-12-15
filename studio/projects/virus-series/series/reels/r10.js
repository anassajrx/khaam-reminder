// Reel 10 · BonziBuddy · 1999
import * as K from '../kit.js';
import * as U from '../ui.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line, rnd } = K;
function bevel(g, x, y, w, h, inset) { g.fillStyle = '#C0C0C0'; g.fillRect(x, y, w, h); g.fillStyle = inset ? '#808080' : '#fff'; g.fillRect(x, y, w, 2); g.fillRect(x, y, 2, h); g.fillStyle = inset ? '#fff' : '#404040'; g.fillRect(x, y + h - 2, w, 2); g.fillRect(x + w - 2, y, 2, h); }
function win98(g, x0, y0, w, h) { g.fillStyle = '#008080'; g.fillRect(x0, y0, w, h); bevel(g, x0, y0 + h - 40, w, 40);
  bevel(g, x0 + 6, y0 + h - 34, 92, 28); [['#F25022', 0, 0], ['#7FBA00', 1, 0], ['#00A4EF', 0, 1], ['#FFB900', 1, 1]].forEach(([c2, i, j]) => { g.fillStyle = c2; g.fillRect(x0 + 14 + i * 9, y0 + h - 28 + j * 9, 8, 8); }); U.T(g, 'Start', x0 + 36, y0 + h - 20, 16, '#000', { w: 800, font: 'Tahoma, sans-serif' });
  bevel(g, x0 + w - 92, y0 + h - 34, 86, 28, true); U.T(g, '4:20 PM', x0 + w - 49, y0 + h - 20, 14, '#000', { align: 'center', font: 'Tahoma, sans-serif' });
  [['My Computer', '#C8C8C8'], ['Recycle Bin', '#9AA'], ['Internet', '#1E90FF']].forEach(([n, col], i) => { const iy = y0 + 22 + i * 86; g.fillStyle = col; g.fillRect(x0 + 30, iy, 36, 30); g.fillStyle = '#333'; g.fillRect(x0 + 34, iy + 4, 28, 20); if (i === 2) { dot(g, x0 + 48, iy + 15, 12, '#1E90FF'); U.T(g, 'e', x0 + 48, iy + 16, 16, '#fff', { align: 'center', w: 800 }); }
    U.T(g, n, x0 + 48, iy + 48, 13, '#fff', { align: 'center', font: 'Tahoma, sans-serif' }); }); }
function win98Window(g, x, y, w, h, title, content) { bevel(g, x, y, w, h); const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#000080'); gr.addColorStop(1, '#1084D0'); g.fillStyle = gr; g.fillRect(x + 3, y + 3, w - 6, 24);
  U.T(g, title, x + 10, y + 15, 13, '#fff', { w: 700, maxW: w - 90, font: 'Tahoma, sans-serif' }); for (let i = 0; i < 3; i++) { bevel(g, x + w - 70 + i * 21, y + 6, 18, 17); U.T(g, ['_', '□', '×'][i], x + w - 61 + i * 21, y + 14, 12, '#000', { align: 'center', w: 800 }); }
  g.save(); g.beginPath(); g.rect(x + 3, y + 28, w - 6, h - 31); g.clip(); content(g, x + 3, y + 28, w - 6, h - 31); g.restore(); }

function bubble(g, x, y, w, txt, col = '#111') { rr(g, x - w / 2, y - 45, w, 90, 22); g.fillStyle = '#FFFFE0'; g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); K.text(g, txt, x, y, 32, col, { w: 800 }); }

export default {
  KEY: ['ChatGPT', 'assistant', 'PC', 'BonziBuddy', 'robot', 'homepage', 'browser', 'ads', 'adware', 'spyware', 'FTC', 'app', 'permissions', 'SAFE', 'checklist', 'follow'],
  RED: ['كيتجسس', 'تحت', 'إذن'], GREEN: ['شوف'],
  SCENES: [
    { // 1 hook: before ChatGPT there was an assistant singing to kids on the PC… and spying on them
      mood: c => .4 * c.k('كيتجسس', .5), fx: [['كيغني', 'ding'], ['للدراري', 'pop'], ['كيتجسس', 'glitch'], [['كيتجسس', .1], 'alarm']],
      draw(c) { const { g, lt, W, k } = c; const tS = W('كيتجسس', -.1, 9);
        K.monitor(g, 470, 470, 640, 440, (q, x0, y0, w, h) => { win98(q, x0, y0, w, h); K.VIRUS.bonzibuddy(q, x0 + w / 2 + 60, y0 + 170, .78, c.t, { cam: lt > tS, wave: lt < tS });
          if (lt < tS) for (let i = 0; i < 3; i++) K.text(q, '♪', x0 + w / 2 - 120 + i * 50, y0 + 90 - ((c.t * 60 + i * 30) % 60), 40, '#FFE94A', { w: 900 }); });
        c.fig('kid', { x: 280, y: 1220, s: .55, face: 1, eyes: 'happy', mouth: 'grin' });
        if (lt > tS) { const rk = Math.floor(c.t * 2) % 2; dot(g, 760, 520, 14, rk ? C.red : '#600'); K.text(g, 'REC', 800, 520, 32, C.red, { w: 900, align: 'left' });
          g.save(); g.globalAlpha = .25; g.fillStyle = C.red; g.beginPath(); g.moveTo(500, 620); g.lineTo(230, 1060); g.lineTo(360, 1100); g.closePath(); g.fill(); g.restore(); }
      }, anass: false },
    { // 2 BonziBuddy, released 1999, talked to you with a robot voice
      fx: [['BonziBuddy', 'pop'], ['ألف', 'flip'], ['robot', 'type']],
      draw(c) { const { g, lt, W, k } = c; K.counter(g, 470, 460, 'BONZIBUDDY · 1999', 66, '#B98BEF', '', clamp(lt / .3));
        K.monitor(g, 470, 560, 640, 440, (q, x0, y0, w, h) => { win98(q, x0, y0, w, h); K.VIRUS.bonzibuddy(q, x0 + w / 2 + 60, y0 + 180, .78, c.t, { wave: true });
          if (k('robot') > 0) bubble(q, x0 + w / 2 - 90, y0 + 70, 300, 'HELLO, FRIEND'); });
      } },
    { // 3 lots of kids loved it. But behind the scenes it changed the browser homepage without asking, and showed ads
      fx: [['كيبغيوه', 'pop'], ['الـhomepage', 'flip'], ['ads', 'pop'], [['ads', .2], 'pop'], [['ads', .4], 'pop']],
      draw(c) { const { g, lt, W, k } = c; const tH = W('الـhomepage', -.3, 9);
        if (lt < tH) { for (let i = 0; i < 3; i++) c.fig('kid', { x: 160 + i * 220, y: 1100, s: .5, face: i ? -1 : 1, eyes: 'happy', mouth: 'grin' }); for (let i = 0; i < 3; i++) K.heart(g, 160 + i * 220, 740 - Math.sin(c.t * 3 + i) * 20, 40 * back(k('كيبغيوه', .4, i * .1))); return; }
        const fk = clamp((lt - tH) / .5);
        K.monitor(g, 470, 470, 760, 520, (q, x0, y0, w, h) => { win98(q, x0, y0, w, h); win98Window(q, x0 + 16, y0 + 10, w - 32, h - 60, (fk < .5 ? 'My Home Page' : 'BonziBUDDY Deals!!') + ' - Microsoft Internet Explorer', (q2, cx, cy, cw, ch) => {
            q2.fillStyle = '#C0C0C0'; q2.fillRect(cx, cy, cw, 52); ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'].forEach((m, i) => U.T(q2, m, cx + 10 + i * 64, cy + 12, 14, '#000', { font: 'Tahoma, sans-serif' }));
            U.T(q2, 'Address', cx + 8, cy + 38, 13, '#000', { font: 'Tahoma, sans-serif' }); bevel(q2, cx + 66, cy + 27, cw - 80, 22, true); q2.fillStyle = '#fff'; q2.fillRect(cx + 68, cy + 29, cw - 84, 18);
            U.T(q2, fk < .5 ? 'http://www.my-homepage.com/' : 'http://www.bonzi-deals.com/', cx + 74, cy + 38, 14, fk < .5 ? '#000' : '#C42B1C', { font: 'Tahoma, sans-serif', w: fk < .5 ? 400 : 700 });
            const by = cy + 52, bh = ch - 52; q2.fillStyle = fk < .5 ? '#fff' : '#FFFFCC'; q2.fillRect(cx, by, cw, bh);
            if (fk >= .5) { U.T(q2, 'BUY NOW!!! FREE GIFTS!!!', cx + cw / 2, by + 40, 34, '#C42B1C', { align: 'center', w: 900, font: 'Impact, sans-serif' }); for (let i = 0; i < 3; i++) { const ak = back(clamp((lt - tH - .6 - i * .25) / .3)); if (ak <= 0) continue; q2.save(); q2.translate(cx + 130 + i * 230, by + 200); q2.scale(ak, ak); q2.fillStyle = ['#FF3B4E', '#2A6FDB', '#2FA36B'][i]; q2.fillRect(-95, -80, 190, 160);
                U.T(q2, ['WIN $$$', 'CLICK HERE', 'FREE!!'][i], 0, -20, 26, '#fff', { align: 'center', w: 900 }); U.T(q2, 'AD', 0, 40, 40, '#FFE94A', { align: 'center', w: 900 }); q2.restore(); } }
            else { U.T(q2, 'Welcome to my home page', cx + cw / 2, by + 60, 28, '#000080', { align: 'center', w: 700, font: '"Times New Roman", serif' }); for (let i = 0; i < 5; i++) { q2.fillStyle = '#0000EE'; q2.fillRect(cx + 60, by + 110 + i * 34, 220 - i * 20, 3); } } }); });
        if (fk > 0 && fk < 1) K.text(g, 'changed without asking', 470, 1080, 44, C.amber, { w: 800 });
      } },
    { // 4 security companies flagged it as adware, some said spyware
      mood: .3, fx: [['adware', 'alarm'], ['spyware', 'stamp']],
      noCuts: true,
      draw(c) { const { g, lt, W, k } = c; const sc = clamp(lt / 1.2);
        U.laptop(g, 440, 470, 700, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); U.winWindow(q, x + 20, y + 12, w - 40, h - 64, { title: 'Antivirus - Full scan', content: (g2, cx, cy, cw, ch) => {
            g2.fillStyle = sc < 1 ? '#0078D4' : '#C42B1C'; g2.fillRect(cx, cy, cw, 64); U.T(g2, sc < 1 ? 'Scanning your PC...' : '1 threat found', cx + 20, cy + 24, 20, '#fff', { w: 700 }); U.T(g2, sc < 1 ? 'C:\\Program Files\\BonziBuddy\\' : 'Action needed', cx + 20, cy + 48, 12, '#fff');
            g2.fillStyle = '#E0E0E0'; g2.fillRect(cx + 20, cy + 82, cw - 40, 10); g2.fillStyle = sc < 1 ? '#0078D4' : '#C42B1C'; g2.fillRect(cx + 20, cy + 82, (cw - 40) * sc, 10);
            U.T(g2, 'Name', cx + 20, cy + 116, 12, '#5D5D5D'); U.T(g2, 'Type', cx + cw * .52, cy + 116, 12, '#5D5D5D'); U.T(g2, 'Risk', cx + cw - 30, cy + 116, 12, '#5D5D5D', { align: 'right' });
            if (sc >= 1) { g2.fillStyle = '#FDE7E9'; g2.fillRect(cx + 10, cy + 128, cw - 20, 40); U.T(g2, 'BonziBuddy.exe', cx + 20, cy + 148, 15, '#000', { w: 700 }); U.T(g2, k('spyware') > 0 ? 'Adware / Spyware' : 'Adware', cx + cw * .52, cy + 148, 14, '#C42B1C', { w: 700 }); U.T(g2, 'High', cx + cw - 30, cy + 148, 14, '#C42B1C', { align: 'right', w: 700 });
              g2.fillStyle = '#C42B1C'; g2.fillRect(cx + cw - 140, cy + ch - 46, 120, 32); U.T(g2, 'Remove', cx + cw - 80, cy + ch - 30, 14, '#fff', { align: 'center', w: 700 }); } } }); }, 1.2), { k: clamp(lt / .4) });
        K.VIRUS.bonzibuddy(g, 150, 1060, .32, c.t);
        if (k('adware') > 0) K.stamp(g, 470, 1070, 'ADWARE', C.amber, k('adware', .4), -.08, 64);
        if (k('spyware') > 0) K.stamp(g, 520, 1200, 'SPYWARE', C.red, k('spyware', .4), .06, 64);
      } },
    { // 5 the final blow: in 2004 the US FTC ordered the company to pay $75,000: it collected data from kids under 13 without parents' consent
      fx: [['ألفين', 'flip'], ['الـFTC', 'stamp'], ['خمسة', 'count'], ['المعلومات', 'type'], ['تلطاش', 'pop'], ['إذن', 'buzz']],
      draw(c) { const { g, lt, W, k } = c; const tD = W('المعلومات', -.3, 9);
        if (lt < W('الـFTC', -.3, 1.2)) { K.counter(g, 470, 680, '2004', 170, C.red, '', clamp(lt / .3)); return; }
        rr(g, 170, 470, 600, 700, 12); g.fillStyle = '#FBF8EE'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); K.text(g, 'FTC · 2004', 470, 540, 44, '#123E7C', { w: 900 }); line(g, [[220, 580], [720, 580]], 3, '#999');
        const n = ease(clamp((lt - W('خمسة', -.2)) / 1)); if (n > 0) K.text(g, '$' + K.fmt(n * 75000), 470, 670, 80, C.red2, { w: 900 });
        if (lt > tD) { [['collected kids\' data', 780], ['kids under 13', 860], ['no parents\' consent', 940]].forEach(([s, y], i) => { const a = k(['المعلومات', 'تلطاش', 'إذن'][i], .3); if (a > 0) { g.save(); g.globalAlpha = a; K.text(g, '• ' + s, 220, y, 36, '#222', { align: 'left', w: 700 }); g.restore(); } }); }
        if (k('خمسة') > 0) K.stamp(g, 600, 1090, 'FINED', C.red, k('خمسة', .4, .6), -.12, 56);
      } },
    { // 6 not long after, BonziBuddy was shut down and vanished
      fx: [['تحبس', 'switch'], ['وغبر', 'whoosh']],
      draw(c) { const { g, lt, W, k } = c; const fd = clamp((lt - W('وغبر', -.2)) / 1);
        g.save(); g.globalAlpha = 1 - fd; K.VIRUS.bonzibuddy(g, 470, 700, 1.1, c.t, { wave: true }); g.restore(); if (lt < W('وغبر', 0, 9)) bubble(g, 470, 500, 240, 'BYE BYE…');
        if (k('تحبس') > 0) K.stamp(g, 470, 1090, 'SHUT DOWN', C.red, k('تحبس', .4), -.06, 62);
      } },
    { // 7 SAFE TIP: any cute free app: check its permissions before installing; if it asks for too much… don't install
      mood: 'green', fx: [[0.15, 'ding'], ['permissions', 'pop'], ['بزاف', 'buzz'], ['تinstallihش', 'click']],
      noCuts: true, tip: true,
      draw(c) { const { g, lt, W, k } = c; const tN = W('تinstallihش', -.5, 9), tP = W('permissions', -.2), many = k('بزاف') > 0;
        const asks = [['Access Your Contacts', 'CuteBuddy wants to read all your contacts.'], ['Use Your Location', 'CuteBuddy wants your location, always.'], ['Access the Microphone', 'CuteBuddy wants to listen in the background.']];
        const idx = Math.min(2, Math.max(0, Math.floor((lt - tP) / .7))); const S = .8, PX = 420, PY = 830; let D = null;
        U.iphone(g, PX, PY, S, (q) => { const gr = q.createLinearGradient(0, 0, 390, 844); gr.addColorStop(0, '#5B8DEF'); gr.addColorStop(1, '#C86DD7'); q.fillStyle = gr; q.fillRect(0, 0, 390, 844); U.statusBar(q, true);
            for (let i = 0; i < 12; i++) { const ix = 30 + (i % 4) * 88, iy = 90 + Math.floor(i / 4) * 100; rr(q, ix, iy, 64, 64, 15); q.fillStyle = i === 5 ? '#FFB347' : ['#34C759', '#FF9500', '#007AFF', '#FF2D55', '#5856D6', '', '#AF52DE', '#FFCC00'][i % 8] || '#8E8E93'; q.fill(); if (i === 5) { dot(q, ix + 32, iy + 30, 18, '#7B4A2A'); dot(q, ix + 25, iy + 26, 4, '#fff'); dot(q, ix + 39, iy + 26, 4, '#fff'); }
              U.T(q, i === 5 ? 'CuteBuddy' : '', ix + 32, iy + 78, 11, '#fff', { align: 'center' }); }
            if (lt > tP) { const ak = clamp((lt - tP - idx * .7) / .25); D = U.iosAlert(q, Math.max(ak, idx > 0 ? 1 : 0), { title1: '“CuteBuddy” Would Like to', title2: asks[idx][0], body: asks[idx][1], hi: lt > tN ? 'deny' : null }); } }, { k: clamp(lt / .4) });
        if (many) K.text(g, 'TOO MUCH!', 420, 1245, 64, C.red, { w: 900, stroke: '#000' });
        if (D) { const fx = PX + (D.deny[0] - 195) * S, fy = PY + (D.deny[1] - 422) * S, fk = ease(clamp((lt - tN + .6) / .6)); if (fk > 0) K.finger(g, lerp(760, fx, fk), lerp(1300, fy + 10, fk), 1, lt > tN ? clamp(1 - (lt - tN) / .3) : 0, -.2); }
        if (lt > tN + .3) K.text(g, "DON'T ALLOW", 420, 1318, 56, C.green, { w: 900, stroke: '#000' });
        safeHeader(c);
      }, anass: { x: 880, y: 1330, s: .5 } },
    COMMON.comment, COMMON.follow,
  ],
};
