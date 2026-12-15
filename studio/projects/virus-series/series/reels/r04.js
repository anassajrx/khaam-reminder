// Reel 4 · Stuxnet · 2010
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
import * as U from '../ui.js';
const { clamp, lerp, ease, out, back, rr, dot, line } = K;
function plant(g, x, y, s, alarm = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  for (const dx of [-170, 170]) { g.beginPath(); g.moveTo(dx - 90, 0); g.quadraticCurveTo(dx - 60, -150, dx - 70, -300); g.lineTo(dx + 70, -300); g.quadraticCurveTo(dx + 60, -150, dx + 90, 0); g.closePath(); g.fillStyle = '#C9CED9'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
    for (let i = 0; i < 3; i++) { g.globalAlpha = .5; dot(g, dx + Math.sin(i * 2 + y) * 20, -330 - i * 50, 40 + i * 12, '#E8EEF2'); g.globalAlpha = 1; } }
  rr(g, -320, -120, 640, 120, 8); g.fillStyle = '#8A93A6'; g.fill(); g.stroke(); dot(g, 0, -150, 70, '#B8C2D3'); g.stroke();
  g.save(); g.translate(0, -150); for (let i = 0; i < 3; i++) { g.rotate(Math.PI * 2 / 3); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 50, -.5, .5); g.closePath(); g.fillStyle = alarm ? C.red : '#FFC23D'; g.fill(); } dot(g, 0, 0, 12, C.ink); g.restore();
  g.restore(); }
function bomb(g, x, y, s, r) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.beginPath(); g.ellipse(0, 0, 160, 70, 0, 0, Math.PI * 2); g.fillStyle = '#3A3F4B'; g.fill(); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke();
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(-140, 0); g.lineTo(-220, d * 70); g.lineTo(-190, 0); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
function centrifuge(g, x, y, s, spin, bad) { g.save(); g.translate(x + (bad ? Math.sin(spin * 9) * 4 * bad : 0), y); g.scale(s, s);
  rr(g, -34, -170, 68, 170, 30); g.fillStyle = '#C9CED9'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  for (let i = 0; i < 4; i++) { const yy = -150 + ((spin * 120 + i * 40) % 160); g.fillStyle = 'rgba(40,50,70,.45)'; g.fillRect(-30, yy, 60, 8); }
  rr(g, -46, -10, 92, 26, 6); g.fillStyle = '#5B6270'; g.fill(); g.stroke();
  if (bad > .6) { line(g, [[-10, -150], [6, -120], [-6, -90], [10, -60]], 5, C.ink); } g.restore(); }
function gauge(g, x, y, r, v) { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.lineTo(r, 20); g.lineTo(-r, 20); g.closePath(); g.fillStyle = '#F4F6FA'; g.fill(); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke();
  for (const [a0, a1, col] of [[Math.PI, Math.PI * 1.55, C.green2], [Math.PI * 1.55, Math.PI * 1.78, C.amber], [Math.PI * 1.78, Math.PI * 2, C.red]]) { g.beginPath(); g.arc(0, 0, r * .82, a0, a1); g.lineWidth = r * .14; g.strokeStyle = col; g.stroke(); }
  const a = Math.PI + Math.PI * clamp(v); line(g, [[0, 0], [Math.cos(a) * r * .7, Math.sin(a) * r * .7]], 10, C.ink); dot(g, 0, 0, 16, C.ink); K.text(g, 'RPM', 0, -r * .35, r * .2, '#333', { w: 800 }); g.restore(); }
function usb(g, x, y, s, r = 0) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); rr(g, -40, -26, 120, 52, 10); g.fillStyle = '#2B3448'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); rr(g, -86, -18, 50, 36, 4); g.fillStyle = '#C9CED9'; g.fill(); g.stroke(); dot(g, 60, 0, 7, C.red); g.restore(); }

export default {
  KEY: ['bomb', 'USB', 'Stuxnet', 'Natanz', 'internet', 'software', 'Siemens', 'centrifuges', 'centrifuge', 'data', 'screens', 'SAFE', 'checklist', 'follow'],
  RED: ['هرس', 'كيتهرسو', 'تبدلو'], GREEN: ['مزيان'],
  SCENES: [
    { // 1 hook: a giant bomb heads to a nuclear plant, red X; a tiny USB slides in
      fx: [['bomb', 'whoosh'], ['bomb', 'buzz', .4], ['USB', 'pop'], ['USB', 'click', .3]],
      draw(c) { const { g, lt, W, k } = c; const tU = W('USB', -.2, .8);
        plant(g, 470, 820, 1.05, lt > tU + .4);
        const bk = ease(clamp(lt / 1.2)); bomb(g, lerp(-150, 420, bk), lerp(380, 520, bk), .9, .25);
        const xk = clamp((lt - 1.0) / .3); if (xk > 0) { g.save(); g.translate(400, 520); g.globalAlpha = xk; line(g, [[-160, -160], [160, 160]], 30, C.red); line(g, [[160, -160], [-160, 160]], 30, C.red); g.restore(); }
        if (lt > tU) { const uk = out(clamp((lt - tU) / .5)); usb(g, lerp(980, 640, uk), 760, 1.1); K.text(g, 'USB', lerp(980, 640, uk) + 10, 840, 44, C.green, { w: 900 }); }
      } },
    { // 2 Stuxnet, discovered 2010; target: a nuclear plant in Iran called Natanz
      fx: [['Stuxnet', 'pop'], ['فإيران', 'whoosh'], ['Natanz', 'ding']],
      draw(c) { const { g, lt, W, k } = c; K.counter(g, 470, 440, 'STUXNET · 2010', 80, C.red, '', k('Stuxnet', .3));
        const zk = ease(clamp((lt - W('فإيران', -.3)) / .9)); const [px, py] = K.PLACES.iran; const sc = lerp(900, 2400, zk);
        g.save(); g.beginPath(); g.rect(60, 520, 820, 520); g.clip(); const cell = sc / 72; const cx = lerp(470, 470 - (px / 72 - .5) * sc, zk), cy = lerp(780, 780 - (py / 25 - .5) * cell * 25, zk);
        K.worldMap(g, cx, cy, sc, (x, y) => (Math.abs(x * 72 - px) < 1.5 && Math.abs(y * 25 - py) < 1.5 ? zk : 0), c.t); g.restore();
        g.lineWidth = 4; g.strokeStyle = C.panelEdge; g.strokeRect(60, 520, 820, 520);
        const nk = c.pop('Natanz', .4); if (nk > 0) { g.save(); g.translate(470, 760); g.scale(nk, nk); dot(g, 0, 0, 22, C.red); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); rr(g, -150, -110, 300, 70, 14); g.fillStyle = '#fff'; g.fill(); K.text(g, 'Natanz', 0, -74, 44, C.red2, { w: 900 }); g.restore(); }
      } },
    { // 3 the plant had no internet. How did it get in? A USB.
      fx: [['الـinternet', 'buzz'], ['كيفاش', 'pop'], ['بـUSB', 'click']],
      draw(c) { const { g, lt, W, k } = c; const tU = W('بـUSB', -.4, .75);
        // industrial PC
        rr(g, 300, 470, 380, 440, 16); g.fillStyle = '#5B6270'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); rr(g, 330, 500, 320, 200, 6); g.fillStyle = '#0B2A1A'; g.fill();
        K.text(g, 'CONTROL', 490, 600, 40, C.green, { w: 900, font: FONTS.mono }); rr(g, 600, 760, 50, 26, 4); g.fillStyle = '#111'; g.fill();
        // no internet badge
        g.save(); g.translate(200, 520); dot(g, 0, 0, 80, '#0F2219'); g.lineWidth = 6; g.strokeStyle = C.red; g.stroke(); for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(0, 30, i * 22, -2.4, -.74); g.lineWidth = 9; g.strokeStyle = '#B8C2D3'; g.stroke(); } line(g, [[-56, -56], [56, 56]], 12, C.red); g.restore();
        K.text(g, 'NO INTERNET', 200, 640, 34, C.red, { w: 900 });
        if (k('كيفاش') > 0 && lt < tU) K.text(g, '?', 760, 560, 160, C.amber, { w: 900, font: FONTS.ui });
        if (lt > tU - .8) { const hk = ease(clamp((lt - tU + .8) / .8)); usb(g, lerp(900, 665, hk), lerp(1000, 773, hk), .9); // hand
          g.save(); g.translate(lerp(980, 745, hk), lerp(1010, 783, hk)); g.fillStyle = '#FFE2C6'; rr(g, 0, -30, 160, 60, 28); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.restore();
          if (hk >= 1) { dot(g, 625, 773, 10 + 6 * Math.sin(c.t * 10), C.red); K.VIRUS.stuxnet(g, 820, 560, .45, c.t); } }
      } },
    { // 4 it looked for the Siemens software that controls the centrifuges, machines spinning very fast
      fx: [['software', 'pop'], ['Siemens', 'type'], ['الـcentrifuges', 'whoosh'], ['بسرعة', 'spin']],
      draw(c) { const { g, lt, W, k } = c; const tC = W('الـcentrifuges', -.2, .5);
        if (lt < tC) { const fd = k('Siemens') > 0, n = Math.floor(clamp(lt / 1.2) * 4);
          U.laptop(g, 440, 480, 700, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h, { c1: '#245EDC', c2: '#3A9BDC' });
            U.winWindow(q, x + 20, y + 16, w * .55, h - 80, { title: 'Plant Control - Cascade A26', content: (qq, cx, cy, cw, ch) => { qq.fillStyle = '#D4D0C8'; qq.fillRect(cx, cy, cw, ch);
              for (let i = 0; i < 6; i++) { const ox = cx + 16 + (i % 3) * ((cw - 32) / 3), oy = cy + 14 + Math.floor(i / 3) * 74; rr(qq, ox, oy, (cw - 32) / 3 - 8, 64, 4); qq.fillStyle = '#F2F2F2'; qq.fill();
                U.T(qq, 'IR-1 #' + (i + 1), ox + 8, oy + 16, 11, '#333', { w: 700 }); U.T(qq, '1064 Hz', ox + 8, oy + 40, 14, '#0A7A2F', { w: 700, font: FONTS.mono }); } } });
            U.terminal(q, x + w * .45, y + h * .38, w * .52, h * .5, ['> scanning network…', '> looking for:', '  Siemens Step7 / PLC', ...(fd ? [{ t: '> FOUND: S7-315 PLC', col: '#FF5A6A' }] : [])].slice(0, fd ? 4 : Math.max(1, n)), { title: 's7otbxdx.dll', size: 14 }); }, 1.15), { k: clamp(lt / .4) });
          K.VIRUS.stuxnet(g, 160, 1110, .45, c.t); return; }
        for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) centrifuge(g, 150 + i * 130, 700 + r * 280, .95 - r * .1, c.t * (2 + k('بسرعة') * 4) + i, 0);
        K.text(g, 'centrifuges', 470, 470, 60, C.green, { w: 900 });
      } },
    { // 5 it changed their speed, up and down, until they started breaking
      mood: c => .5 * c.k('كيتهرسو', .4), fx: [['السرعة', 'spin'], ['يزيد', 'whoosh'], ['وينقص', 'whoosh'], ['كيتهرسو', 'crash']],
      glitch: c => { const x = c.lt - c.W('كيتهرسو'); return x > 0 && x < .35 ? .7 : 0; },
      draw(c) { const { g, lt, W, k } = c; const v = .5 + .48 * Math.sin(lt * 3.2); gauge(g, 470, 620, 230, v);
        const bad = k('كيتهرسو', .5); for (let i = 0; i < 4; i++) centrifuge(g, 170 + i * 150, 1090, .8, c.t * 6 + i, bad);
        if (bad > 0) for (let i = 0; i < 10; i++) { const a = i * .6 + c.t * 3, rr2 = 40 + ((c.t * 200 + i * 37) % 80); line(g, [[470 + Math.cos(a) * 20, 950], [470 + Math.cos(a) * rr2, 950 - Math.abs(Math.sin(a)) * rr2]], 5, i % 2 ? C.amber : '#FF7A2A'); }
      } },
    { // 6 the clever part: it showed the engineers normal data; on the screens, all fine (sparks behind the wall)
      fx: [['العبقري', 'pop'], ['data', 'ding'], ['مزيان', 'crash']],
      draw(c) { const { g, lt } = c;
        // the wall splits the frame: engineers in front, sparks behind
        g.fillStyle = '#1A2A22'; g.fillRect(60, 420, 820, 300); g.strokeStyle = C.ink; g.lineWidth = 6; g.strokeRect(60, 420, 820, 300);
        for (let i = 0; i < 4; i++) centrifuge(g, 180 + i * 190, 690, .9, c.t * 7 + i, 1);
        for (let i = 0; i < 14; i++) { const a = i * .9 + c.t * 4, x = 180 + (i % 4) * 190, rr2 = 30 + ((c.t * 260 + i * 41) % 90); line(g, [[x, 560], [x + Math.cos(a) * rr2, 560 - Math.abs(Math.sin(a)) * rr2]], 5, i % 2 ? C.amber : '#FF7A2A'); }
        g.fillStyle = '#2E3A33'; g.fillRect(60, 720, 820, 40);
        U.laptop(g, 470, 800, 390, (q, x, y, w, h) => { q.fillStyle = '#E9EDF2'; q.fillRect(x, y, w, h); q.fillStyle = '#1F3B57'; q.fillRect(x, y, w, 30); U.T(q, 'Centrifuge Monitoring - Hall A', x + 10, y + 15, 13, '#fff', { w: 700 });
          rr(q, x + w - 92, y + 40, 80, 26, 13); q.fillStyle = '#1E9E4A'; q.fill(); U.T(q, '● ALL OK', x + w - 52, y + 53, 12, '#fff', { align: 'center', w: 800 });
          for (let i = 0; i < 4; i++) { const yy = y + 48 + i * 28; U.T(q, 'Cascade ' + (i + 1), x + 12, yy + 8, 12, '#333', { w: 600 }); U.T(q, (1064 + (i % 2)) + ' Hz', x + 120, yy + 8, 12, '#0A7A2F', { w: 700, font: FONTS.mono }); U.T(q, '✓', x + 190, yy + 8, 13, '#1E9E4A', { w: 800 }); }
          q.strokeStyle = '#1E9E4A'; q.lineWidth = 2.5; q.beginPath(); for (let i = 0; i <= 30; i++) q.lineTo(x + 220 + i * (w - 240) / 30, y + 150 + Math.sin(i * .9 + c.t * 3) * 6); q.stroke(); U.T(q, 'speed (24 h)', x + 220, y + 100, 11, '#555'); }, { glow: true, glowCol: 'rgba(60,255,140,.2)' });
        c.fig('guy', { x: 140, y: 1180, s: .55, face: 1, eyes: 'happy', mouth: 'grin', arms: [[-20, -10], [100, 160]] }); c.fig('boss', { x: 810, y: 1180, s: .55, face: -1, eyes: 'happy', mouth: 'grin', arms: [[-20, -10], [20, 10]] });
      }, anass: false },
    { // 7 experts: about 1,000 centrifuges replaced, about 10% of Natanz's machines
      mood: .3, anass: false, fx: [['ألف', 'count'], ['عشرة', 'pop']],
      draw(c) { const { g, lt, W, k } = c; const n = ease(clamp((lt - W('ألف')) / 1.1));
        for (let i = 0; i < 100; i++) { const x = 160 + (i % 10) * 70, y = 470 + Math.floor(i / 10) * 52, bad = i % 10 === 3 && n * 10 > Math.floor(i / 10); g.fillStyle = bad ? C.red : 'rgba(57,255,136,.55)'; rr(g, x - 14, y - 20, 28, 40, 10); g.fill(); }
        K.counter(g, 470, 1060, '~' + K.fmt(n * 1000), 100, C.red, 'centrifuges', k('ألف', .3));
        if (k('عشرة') > 0) K.stamp(g, 760, 960, '≈ 10%', C.amber, k('عشرة', .4), .1, 70);
      } },
    { // 8 many reports said the US and Israel were behind it; nobody ever confirmed it officially
      fx: [['ميريكان', 'pop'], ['وإسرائيل', 'pop'], ['رسميا', 'stamp']],
      draw(c) { const { g, lt, W, k } = c;
        for (const [i, x] of [[0, 300], [1, 640]]) { const a = k(i ? 'وإسرائيل' : 'ميريكان', .4); if (a <= 0) continue; g.save(); g.globalAlpha = a; g.translate(x, 980); g.fillStyle = '#05080A';
          g.beginPath(); g.ellipse(0, -400, 90, 95, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(-150, 0); g.quadraticCurveTo(-140, -300, 0, -300); g.quadraticCurveTo(140, -300, 150, 0); g.closePath(); g.fill(); dot(g, -30, -410, 8, '#3A4458'); dot(g, 30, -410, 8, '#3A4458');
          K.text(g, '?', 0, -400, 90, C.dim, { w: 900, font: FONTS.ui }); g.restore(); }
        K.text(g, 'reports…', 470, 470, 46, C.dim, { w: 800 });
        K.stamp(g, 470, 820, 'NEVER CONFIRMED', C.amber, k('رسميا', .4), -.08, 62);
      } },
    { // 9 SAFE TIP: never plug in a USB you found, or one you don't know the source of
      mood: 'green', fx: [[0.15, 'ding'], ['USB', 'pop'], ['لقيتيه', 'whoosh']],
      draw(c) { const { g, lt, W, k } = c; safeHeader(c);
        // parking lot floor
        g.fillStyle = '#2A2E33'; g.fillRect(60, 520, 820, 520); for (let i = 0; i < 4; i++) { g.fillStyle = '#E8E3C9'; g.fillRect(120 + i * 220, 540, 14, 480); }
        usb(g, 470, 860, 1.3, -.3);
        // a hand reaches… then pulls back
        const reach = W('لقيتيه', 0, .5), hk = lt < reach ? ease(clamp(lt / reach)) : 1 - ease(clamp((lt - reach) / .5));
        g.save(); g.translate(lerp(900, 560, hk), lerp(700, 800, hk)); g.rotate(.5); g.fillStyle = '#FFE2C6'; rr(g, 0, -40, 220, 80, 38); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.restore();
        if (lt > reach) { g.save(); g.translate(470, 860); g.globalAlpha = clamp((lt - reach) / .3); g.lineWidth = 16; g.strokeStyle = C.red; g.beginPath(); g.arc(0, 0, 150, 0, Math.PI * 2); g.stroke(); line(g, [[-106, -106], [106, 106]], 16, C.red); g.restore();
          K.text(g, "DON'T PLUG IT IN", 470, 1100, 60, C.red, { w: 900, stroke: '#000' }); }
      } },
    COMMON.comment, COMMON.follow,
  ],
};
