// Reel 8 · You Are An Idiot · early 2000s
import * as K from '../kit.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line, rnd } = K;
function idiotWin(g, x, y, s, t, o = {}) { g.save(); g.translate(x, y); g.scale(s, s);
  K.dialog(g, -170, -130, 340, 260, { title: 'you are an idiot', closeHi: o.closeHi, r: 6 }); g.fillStyle = Math.floor(t * 4) % 2 ? '#000' : '#fff'; g.fillRect(-166, -68, 332, 194);
  K.laughFace(g, 0, 30, 62, t); g.restore(); }
function key(g, x, y, w, label, down) { rr(g, x - w / 2, y - 50 + (down ? 8 : 0), w, 100, 16); g.fillStyle = down ? C.green : '#2E3440'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); K.text(g, label, x, y + (down ? 8 : 0), 40, down ? '#06210F' : '#fff', { w: 900 }); }

export default {
  KEY: ['window', 'You', 'idiot', 'website', 'windows', 'browser', 'screen', 'RAM', 'file', 'pop-up', 'blocker', 'site', 'Task', 'Manager', 'Ctrl', 'Shift', 'Escape', 'SAFE', 'checklist', 'follow'],
  RED: ['جوج', 'كتعمر', 'خطيرة'], GREEN: ['شاعل'],
  SCENES: [
    { // 1 hook: don't close this window… close it and two open, all shouting: You are an idiot
      mood: c => .3 * c.k('جوج', .4), fx: [['سديتيها', 'click'], ['جوج', 'pop'], [['جوج', .2], 'pop'], ['كيعيطو', 'pop'], [['كيعيطو', .15], 'pop'], ['idiot', 'glitch']],
      draw(c) { const { g, lt, W, k } = c; const tC = W('سديتيها', 0, 1.2), t2 = W('جوج', -.1, 1.8), t4 = W('كيعيطو', -.1, 2.6);
        const n = lt < t2 ? 1 : lt < t4 ? 2 : 6; const pos = [[470, 760], [300, 620], [640, 880], [260, 980], [680, 560], [470, 1120]];
        if (n === 1) { idiotWin(g, 470, 760, 1.4, c.t, { closeHi: lt > tC - .5 }); const ck = ease(clamp(lt / Math.max(.4, tC))); K.cursor(g, lerp(800, 470 + 136 * 1.4, ck), lerp(1150, 760 - 99 * 1.4, ck), 1.5, lt > tC ? clamp(1 - (lt - tC) / .3) : 0); return; }
        for (let i = 0; i < n; i++) { const bk = back(clamp((lt - (i < 2 ? t2 + i * .12 : t4 + (i - 2) * .12)) / .3)); if (bk > 0) idiotWin(g, pos[i][0], pos[i][1], .95 * bk, c.t + i); }
        if (k('idiot') > 0) K.text(g, 'YOU ARE AN IDIOT', 470, 1260, 60, C.red, { w: 900, stroke: '#000' });
      }, anass: false },
    { // 2 early 2000s: a small website, a face laughing at you and a song repeating the same line
      fx: [['فبداية', 'flip'], ['website', 'pop'], ['كيضحك', 'pop'], ['وأغنية', 'ding'], ['كتعاود', 'ding']],
      draw(c) { const { g, lt, W, k } = c; const tW = W('website', -.2, 1.2);
        if (lt < tW) { K.counter(g, 470, 640, 'EARLY 2000s', 100, C.red, '', clamp(lt / .3)); return; }
        K.monitor(g, 470, 470, 760, 520, (q, x0, y0, w, h) => { q.fillStyle = '#E3E6EC'; q.fillRect(x0, y0, w, 56); rr(q, x0 + 20, y0 + 10, w - 40, 36, 18); q.fillStyle = '#fff'; q.fill(); K.text(q, 'http://small-site.com', x0 + 40, y0 + 29, 22, '#555', { align: 'left', w: 500 });
          q.fillStyle = Math.floor(c.t * 4) % 2 ? '#000' : '#fff'; q.fillRect(x0, y0 + 56, w, h - 56); if (k('كيضحك') > 0) K.laughFace(q, x0 + w / 2, y0 + 56 + (h - 56) / 2, 140 * back(k('كيضحك', .4)), c.t); });
        const sk = k('وأغنية'); if (sk > 0) for (let i = 0; i < 6; i++) { const p = (c.t * .6 + i / 6) % 1; K.text(g, i % 2 ? '♪' : '♫', 160 + i * 110, lerp(1130, 1000, p), 60, C.amber, { w: 900, font: FONTS.ui }); }
        if (k('كتعاود') > 0) K.text(g, 'same line… on loop', 470, 1220, 44, '#fff', { w: 800 });
      } },
    { // 3 then browser windows started opening by themselves and bouncing across the whole screen
      mood: .25, anass: false, noCuts: true, fx: [['الـwindows', 'pop'], [['الـwindows', .3], 'pop'], [['الـwindows', .6], 'pop'], ['كينقزو', 'whoosh'], [['كينقزو', .5], 'whoosh']],
      draw(c) { const { g, lt, W, k } = c; const t0 = W('الـwindows', -.2, .5); const n = Math.min(24, Math.floor(clamp((lt - t0) / 2.4) * 24) + 1);
        for (let i = 0; i < n; i++) { const vx = 260 + rnd(i) * 200, vy = 230 + rnd(i + 7) * 200, tt = lt * 1 + rnd(i + 3) * 10;
          const bx = 140 + Math.abs(((tt * vx + rnd(i + 11) * 1240) % 1240) - 620), by = 520 + Math.abs(((tt * vy + rnd(i + 17) * 1240) % 1240) - 620) * .8; idiotWin(g, bx + 60, by, .62, c.t + i); }
      } },
    { // 4 RAM fills up, PC gets slow, finally you have to switch it off with the button
      mood: c => .5 * c.k('كتعمر', 1.2), fx: [['الـRAM', 'pop'], ['كتعمر', 'alarm'], ['يتقل', 'buzz'], ['بالزر', 'switch']],
      draw(c) { const { g, lt, W, k } = c; const tB = W('تطفيه', -.4, 9);
        if (lt < tB) { const r = clamp(.3 + .7 * clamp((lt - W('الـRAM', -.2)) / 1.8)); K.text(g, 'RAM', 140, 540, 60, '#fff', { align: 'left', w: 900 }); K.text(g, Math.round(r * 100) + '%', 800, 540, 60, r > .85 ? C.red : C.amber, { align: 'right', w: 900 });
          rr(g, 130, 600, 680, 110, 20); g.fillStyle = '#1A1D24'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.panelEdge; g.stroke(); rr(g, 140, 610, 660 * r, 90, 14); g.fillStyle = r > .85 ? C.red : C.amber; g.fill();
          if (k('يتقل') > 0) { K.text(g, 'Not responding…', 470, 860, 52, C.dim, { w: 800 }); for (let i = 0; i < 8; i++) { g.save(); g.translate(470, 1000); g.rotate(c.t * 6 + i * .785); dot(g, 60, 0, 12 - i, '#fff'); g.restore(); } } return; }
        // finger holds the power button
        const hold = clamp((lt - tB) / 1.6); dot(g, 470, 780, 170, '#2E3440'); g.lineWidth = 10; g.strokeStyle = C.ink; g.stroke();
        g.save(); g.translate(470, 780); g.beginPath(); g.arc(0, 0, 70, -1.1, 4.25); g.lineWidth = 16; g.strokeStyle = hold >= 1 ? C.red : '#fff'; g.stroke(); line(g, [[0, -90], [0, -20]], 16, hold >= 1 ? C.red : '#fff'); g.restore();
        g.beginPath(); g.arc(470, 780, 200, -Math.PI / 2, -Math.PI / 2 + hold * Math.PI * 2); g.lineWidth = 14; g.strokeStyle = C.amber; g.stroke();
        K.finger(g, 470, 800, 1.5, hold > 0 ? 1 : 0, 0); K.text(g, 'hold…', 470, 1130, 56, '#fff', { w: 800 });
      } },
    { // 5 it stole nothing, deleted nothing. But the idea was dangerous: a website alone, no file downloaded, could take over your browser
      fx: [['كيسرق', 'pop'], ['كيمسح', 'pop'], ['خطيرة', 'slam'], ['file', 'buzz'], ['الـbrowser', 'thud']],
      draw(c) { const { g, lt, W, k } = c; const tI = W('خطيرة', -.2, 9);
        if (lt < tI) { [['stole: 0', 'كيسرق', 620], ['deleted: 0', 'كيمسح', 820]].forEach(([s, q, y]) => { const a = c.pop(q, .4); if (a > 0) { g.save(); g.translate(470, y); g.scale(a, a); K.panel(g, -260, -60, 520, 120, { r: 20 }); K.text(g, s, 0, 0, 56, C.green, { w: 900 }); g.restore(); } }); return; }
        // browser window with a big lock around it
        K.panel(g, 140, 520, 660, 440, { fill: '#F4F6FA', edge: '#9AA3B2', r: 16 }); g.fillStyle = '#E3E6EC'; g.fillRect(142, 522, 656, 60); for (let i = 0; i < 3; i++) dot(g, 180 + i * 30, 552, 9, ['#FF5F57', '#FFBD2E', '#28C840'][i]);
        K.laughFace(g, 470, 770, 110, c.t);
        const fk = k('file'); if (fk > 0) { K.text(g, 'no download', 470, 470, 44, C.amber, { w: 800 }); }
        const lk = back(k('الـbrowser', .4)); if (lk > 0) { g.save(); g.translate(470, 740); g.scale(lk, lk); g.lineWidth = 22; g.strokeStyle = C.red; g.beginPath(); g.moveTo(-360, -40); g.lineTo(360, 40); g.moveTo(-360, 40); g.lineTo(360, -40); g.stroke(); K.lock(g, 0, 40, 1.4, 1, C.red); g.restore(); }
      } },
    { // 6 SAFE TIP: keep the pop-up blocker on; if a site opens endless windows, close the whole browser from Task Manager: Ctrl Shift Escape
      mood: 'green', fx: [[0.15, 'ding'], ['blocker', 'switch'], ['Ctrl', 'click'], ['Shift', 'click'], ['Escape', 'click'], ['Task', 'pop']],
      draw(c) { const { g, lt, W, k } = c; safeHeader(c); const tK = W('Task', -.3, 9), tC = W('Ctrl', -.1, 99);
        if (lt < tK) { K.panel(g, 110, 540, 720, 160, { fill: '#F4F6FA', edge: '#B8C2D3', r: 18 }); K.text(g, 'Block pop-ups', 150, 620, 44, '#111', { align: 'left', w: 800 }); K.toggle(g, 720, 620, k('blocker', .3), 1.4);
          if (k('blocker') > 0) K.text(g, 'ALWAYS ON', 470, 800, 60, C.green, { w: 900 }); return; }
        if (lt < tC + 1.2) { key(g, 230, 700, 200, 'Ctrl', lt > tC); key(g, 470, 700, 200, 'Shift', lt > W('Shift', -.1, 99)); key(g, 710, 700, 200, 'Esc', lt > W('Escape', -.1, 99));
          K.text(g, 'Task Manager', 470, 880, 56, '#fff', { w: 900 }); return; }
        const ek = clamp((lt - tC - 1.2) / .8); K.dialog(g, 110, 500, 720, 600, { title: 'Task Manager', lines: [] });
        ['Browser (24 windows)', 'Explorer', 'Music'].forEach((s, i) => { const yy = 620 + i * 80; rr(g, 140, yy - 32, 660, 64, 8); g.fillStyle = i === 0 ? (ek > .3 ? '#CCE4FF' : '#fff') : '#fff'; g.fill(); K.text(g, s, 170, yy, 32, i === 0 && ek >= 1 ? '#999' : '#111', { align: 'left', w: i === 0 ? 800 : 500 }); });
        rr(g, 590, 990, 210, 70, 8); g.fillStyle = '#E3E6EC'; g.fill(); g.lineWidth = ek > .6 ? 5 : 2; g.strokeStyle = ek > .6 ? C.green2 : '#999'; g.stroke(); K.text(g, 'End task', 695, 1026, 32, '#111', { w: 800 });
        K.cursor(g, lerp(360, 690, ease(clamp(ek * 1.6))), lerp(630, 1030, ease(clamp(ek * 1.6))), 1.4, ek > .7 && ek < 1 ? 1 : 0);
      }, anass: false },
    COMMON.comment, COMMON.follow,
  ],
};
