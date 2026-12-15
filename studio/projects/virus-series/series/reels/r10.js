// Reel 10 · BonziBuddy · 1999
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line, rnd } = K;
function win98(g, x0, y0, w, h) { g.fillStyle = '#008080'; g.fillRect(x0, y0, w, h); g.fillStyle = '#C0C0C0'; g.fillRect(x0, y0 + h - 44, w, 44); rr(g, x0 + 6, y0 + h - 38, 100, 32, 3); g.fillStyle = '#D8D8D8'; g.fill(); K.text(g, 'Start', x0 + 56, y0 + h - 22, 20, '#000', { w: 800 });
  for (let i = 0; i < 3; i++) { g.fillStyle = '#FFFFE0'; g.fillRect(x0 + 24, y0 + 24 + i * 84, 44, 40); K.text(g, ['My PC', 'Docs', 'Web'][i], x0 + 46, y0 + 80 + i * 84, 16, '#fff', { w: 600 }); } }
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
        K.monitor(g, 470, 470, 760, 520, (q, x0, y0, w, h) => { q.fillStyle = '#E3E6EC'; q.fillRect(x0, y0, w, 56); rr(q, x0 + 20, y0 + 10, w - 40, 36, 18); q.fillStyle = '#fff'; q.fill(); K.text(q, fk < .5 ? 'http://my-homepage.com' : 'http://bonzi-deals.com', x0 + 40, y0 + 29, 22, fk < .5 ? '#555' : C.red2, { align: 'left', w: 600 });
          q.fillStyle = fk < .5 ? '#fff' : '#FFF4CE'; q.fillRect(x0, y0 + 56, w, h - 56);
          if (fk >= .5) { K.text(q, 'BUY NOW!!!', x0 + w / 2, y0 + 130, 54, C.red2, { w: 900 }); for (let i = 0; i < 3; i++) { const ak = back(k('ads', .3, i * .2)); if (ak <= 0) continue; q.save(); q.translate(x0 + 140 + i * 240, y0 + 330); q.scale(ak, ak); rr(q, -100, -70, 200, 140, 12); q.fillStyle = ['#FF3B4E', '#2A6FDB', '#2FA36B'][i]; q.fill(); K.text(q, 'AD', 0, 0, 50, '#fff', { w: 900 }); q.restore(); } }
          else K.text(q, 'My homepage', x0 + w / 2, y0 + 250, 44, '#333', { w: 700 }); });
        if (fk > 0 && fk < 1) K.text(g, 'changed without asking', 470, 1080, 44, C.amber, { w: 800 });
      } },
    { // 4 security companies flagged it as adware, some said spyware
      mood: .3, fx: [['adware', 'alarm'], ['spyware', 'stamp']],
      draw(c) { const { g, lt, W, k } = c; K.dialog(g, 110, 520, 720, 360, { title: 'Security scan', lines: [{ t: 'Threat detected:', size: 34, w: 700, col: '#555' }, { t: 'BonziBuddy', size: 44, w: 900 }] });
        K.VIRUS.bonzibuddy(g, 700, 700, .45, c.t);
        if (k('adware') > 0) K.stamp(g, 470, 1010, 'ADWARE', C.amber, k('adware', .4), -.08, 70);
        if (k('spyware') > 0) K.stamp(g, 470, 1170, 'SPYWARE', C.red, k('spyware', .4), .06, 70);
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
      draw(c) { const { g, lt, W, k } = c; safeHeader(c); const tN = W('تinstallihش', -.5, 9);
        K.phone(g, 470, 850, 1.1, (q, x0, y0, w, h) => { K.text(q, 'CuteBuddy wants:', x0 + w / 2, y0 + 70, 28, '#111', { w: 900 });
          ['Contacts', 'Location', 'Microphone'].forEach((s, i) => { const a = k('permissions', .3, i * .25); if (a <= 0) return; rr(q, x0 + 16, y0 + 110 + i * 80, w - 32, 66, 12); q.fillStyle = k('بزاف') > 0 ? '#FFE3E6' : '#F1F3F7'; q.fill(); K.text(q, s, x0 + 36, y0 + 143 + i * 80, 26, '#222', { align: 'left', w: 700 }); });
          rr(q, x0 + 20, y0 + h - 170, w - 40, 64, 32); q.fillStyle = '#2A6FDB'; q.fill(); K.text(q, 'Allow', x0 + w / 2, y0 + h - 138, 28, '#fff', { w: 800 });
          rr(q, x0 + 20, y0 + h - 94, w - 40, 64, 32); q.fillStyle = '#fff'; q.fill(); q.lineWidth = lt > tN ? 5 : 2; q.strokeStyle = lt > tN ? C.green2 : '#999'; q.stroke(); K.text(q, "Don't allow", x0 + w / 2, y0 + h - 62, 28, '#111', { w: 800 }); });
        const fk = ease(clamp((lt - tN + .6) / .6)); if (fk > 0) K.finger(g, lerp(760, 470, fk), lerp(1300, 1116, fk), 1, lt > tN ? clamp(1 - (lt - tN) / .3) : 0, -.2);
      }, anass: { x: 880, y: 1330, s: .5 } },
    COMMON.comment, COMMON.follow,
  ],
};
