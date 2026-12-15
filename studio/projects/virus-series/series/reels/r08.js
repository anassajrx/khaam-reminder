// Reel 8 · You Are An Idiot · early 2000s
import * as K from '../kit.js';
import * as U from '../ui.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line, rnd } = K;
function idiotBody(q, cx, cy, cw, ch, t) { const fl = Math.floor(t * 4) % 2; q.fillStyle = fl ? '#000' : '#fff'; q.fillRect(cx, cy, cw, ch);
  U.T(q, 'you are an idiot', cx + cw / 2, cy + 24, Math.min(26, cw / 12), fl ? '#fff' : '#000', { align: 'center', w: 700, font: '"Times New Roman", serif' });
  [[.22, .6], [.5, .62], [.78, .6]].forEach(([fx, fy], i) => { q.save(); q.translate(cx + cw * fx, cy + ch * fy); const r = Math.min(cw / 9, ch / 4.6); dot(q, 0, 0, r, fl ? '#fff' : '#000');
    dot(q, -r * .35, -r * .25, r * .12, fl ? '#000' : '#fff'); dot(q, r * .35, -r * .25, r * .12, fl ? '#000' : '#fff'); q.beginPath(); q.arc(0, r * .1, r * .55, .2, Math.PI - .2); q.lineWidth = r * .12; q.strokeStyle = fl ? '#000' : '#fff'; q.stroke(); q.restore(); }); }
function idiotWin(g, x, y, s, t, o = {}) { g.save(); g.translate(x, y); g.scale(s, s);
  U.winWindow(g, -170, -130, 340, 260, { title: 'You are an idiot! - Internet Explorer', closeHi: o.closeHi, r: 4, icon: (q, ix, iy) => { dot(q, ix, iy, 7, '#1E90FF'); U.T(q, 'e', ix, iy + 1, 11, '#fff', { align: 'center', w: 800 }); },
    content: (q, cx, cy, cw, ch) => { q.fillStyle = '#F0F0F0'; q.fillRect(cx, cy, cw, 24); q.fillStyle = '#fff'; q.fillRect(cx + 34, cy + 4, cw - 44, 16); q.strokeStyle = '#999'; q.lineWidth = 1; q.strokeRect(cx + 34, cy + 4, cw - 44, 16);
      U.T(q, 'Address', cx + 4, cy + 12, 9, '#333'); U.T(q, 'http://you-are-an-idiot.site/', cx + 38, cy + 12, 10, '#111'); idiotBody(q, cx, cy + 24, cw, ch - 24, t); } });
  g.restore(); }

function key(g, x, y, w, label, down) { rr(g, x - w / 2, y - 50 + (down ? 8 : 0), w, 100, 16); g.fillStyle = down ? C.green : '#2E3440'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); K.text(g, label, x, y + (down ? 8 : 0), 40, down ? '#06210F' : '#fff', { w: 900 }); }

export default {
  KEY: ['window', 'You', 'idiot', 'website', 'windows', 'browser', 'screen', 'RAM', 'file', 'pop-up', 'blocker', 'site', 'Task', 'Manager', 'Ctrl', 'Shift', 'Escape', 'SAFE', 'checklist', 'follow'],
  RED: ['جوج', 'كتعمر', 'خطيرة'], GREEN: ['شاعل'],
  SCENES: [
    { // 1 hook: don't close this window… close it and two open, all shouting: You are an idiot
      mood: c => .3 * c.k('جوج', .4), fx: [['سديتيها', 'click'], ['جوج', 'pop'], [['جوج', .2], 'pop'], ['كيعيطو', 'pop'], [['كيعيطو', .15], 'pop'], ['idiot', 'glitch']],
      draw(c) { const { g, lt, W, k } = c; const tC = W('سديتيها', 0, 1.2), t2 = W('جوج', -.1, 1.8), t4 = W('كيعيطو', -.1, 2.6);
        const n = lt < t2 ? 1 : lt < t4 ? 2 : 6; const pos = [[470, 760], [300, 620], [640, 880], [260, 980], [680, 560], [470, 1120]];
        if (n === 1) { idiotWin(g, 470, 760, 1.4, c.t, { closeHi: lt > tC - .5 }); const ck = ease(clamp(lt / Math.max(.4, tC))); K.cursor(g, lerp(800, 470 + 147 * 1.4, ck), lerp(1150, 760 - 113 * 1.4, ck), 1.5, lt > tC ? clamp(1 - (lt - tC) / .3) : 0); return; }
        for (let i = 0; i < n; i++) { const bk = back(clamp((lt - (i < 2 ? t2 + i * .12 : t4 + (i - 2) * .12)) / .3)); if (bk > 0) idiotWin(g, pos[i][0], pos[i][1], .95 * bk, c.t + i); }
        if (k('idiot') > 0) K.text(g, 'YOU ARE AN IDIOT', 470, 1260, 60, C.red, { w: 900, stroke: '#000' });
      }, anass: false },
    { // 2 early 2000s: a small website, a face laughing at you and a song repeating the same line
      fx: [['فبداية', 'flip'], ['website', 'pop'], ['كيضحك', 'pop'], ['وأغنية', 'ding'], ['كتعاود', 'ding']],
      draw(c) { const { g, lt, W, k } = c; const tW = W('website', -.2, 1.2);
        if (lt < tW) { K.counter(g, 470, 640, 'EARLY 2000s', 100, C.red, '', clamp(lt / .3)); return; }
        U.laptop(g, 440, 470, 720, U.zoomed((q, x0, y0, w, h) => U.browser(q, x0, y0, w, h, { tabs: ['You are an idiot!'], favs: ['#F4A100'], url: 'you-are-an-idiot.site', secure: false, content: (q2, cx, cy, cw, ch) => {
            if (k('كيضحك') > 0) idiotBody(q2, cx, cy, cw, ch, c.t); else { q2.fillStyle = '#fff'; q2.fillRect(cx, cy, cw, ch); U.T(q2, 'Loading...', cx + cw / 2, cy + ch / 2, 18, '#888', { align: 'center' }); } } }), 1.2), { k: clamp((lt - tW) / .4) });
        const sk = k('وأغنية'); if (sk > 0) for (let i = 0; i < 6; i++) { const p = (c.t * .6 + i / 6) % 1; K.text(g, i % 2 ? '♪' : '♫', 140 + i * 110, lerp(1110, 990, p), 60, C.amber, { w: 900, font: FONTS.ui }); }
        if (k('كتعاود') > 0) K.text(g, 'same line… on loop', 440, 1200, 44, '#fff', { w: 800 });
      } },
    { // 3 then browser windows started opening by themselves and bouncing across the whole screen
      mood: .25, anass: false, noCuts: true, fx: [['الـwindows', 'pop'], [['الـwindows', .3], 'pop'], [['الـwindows', .6], 'pop'], ['كينقزو', 'whoosh'], [['كينقزو', .5], 'whoosh']],
      draw(c) { const { g, lt, W, k } = c; const t0 = W('الـwindows', -.2, .5); const n = Math.min(24, Math.floor(clamp((lt - t0) / 2.4) * 24) + 1);
        for (let i = 0; i < n; i++) { const vx = 260 + rnd(i) * 200, vy = 230 + rnd(i + 7) * 200, tt = lt * 1 + rnd(i + 3) * 10;
          const bx = 140 + Math.abs(((tt * vx + rnd(i + 11) * 1240) % 1240) - 620), by = 520 + Math.abs(((tt * vy + rnd(i + 17) * 1240) % 1240) - 620) * .8; idiotWin(g, bx + 60, by, .62, c.t + i); }
      } },
    { // 4 RAM fills up, PC gets slow, finally you have to switch it off with the button
      mood: c => .5 * c.k('كتعمر', 1.2), fx: [['الـRAM', 'pop'], ['كتعمر', 'alarm'], ['يتقل', 'buzz'], ['بالزر', 'switch']],
      noCuts: true,
      draw(c) { const { g, lt, W, k } = c; const tB = W('تطفيه', -.4, 9);
        if (lt < tB) { const r = clamp(.3 + .7 * clamp((lt - W('الـRAM', -.2)) / 1.8)), slow = k('يتقل') > 0; const nIE = 2 + Math.floor(r * 5);
          const rows = Array.from({ length: nIE }, (_, i) => ({ name: 'Internet Explorer' + (slow && i === 0 ? ' (Not responding)' : ''), cpu: Math.round(8 + r * 14 + rnd(i) * 6) + '%', mem: Math.round(120 + r * 380 + rnd(i + 3) * 80) + ' MB', col: '#1E90FF', hi: slow && i === 0 }));
          U.laptop(g, 440, 470, 720, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); U.taskManager(q, x + 30, y + 14, w - 60, h - 64, rows.slice(0, 6));
            q.save(); q.fillStyle = '#fff'; q.fillRect(x + w - 260, y + 50, 200, 26); U.T(q, 'Memory ' + Math.round(r * 100) + '%', x + w - 160, y + 63, 14, r > .85 ? '#C42B1C' : '#000', { align: 'center', w: 700 }); q.restore();
            if (slow) { q.fillStyle = 'rgba(255,255,255,.45)'; q.fillRect(x, y, w, h); for (let i = 0; i < 8; i++) { q.save(); q.translate(x + w / 2, y + h / 2); q.rotate(c.t * 6 + i * .785); dot(q, 20, 0, 5 - i * .5, '#0078D4'); q.restore(); } } }, 1.2));
          rr(g, 110, 1010, 620, 70, 16); g.fillStyle = '#1A1D24'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.panelEdge; g.stroke(); rr(g, 118, 1018, 604 * r, 54, 12); g.fillStyle = r > .85 ? C.red : C.amber; g.fill();
          K.text(g, 'RAM ' + Math.round(r * 100) + '%', 420, 1045, 40, '#fff', { w: 900, stroke: '#000' }); if (slow) K.text(g, 'Not responding…', 420, 1150, 50, C.red, { w: 800, stroke: '#000' }); return; }
        // finger holds the power button
        const hold = clamp((lt - tB) / 1.6); dot(g, 470, 780, 170, '#2E3440'); g.lineWidth = 10; g.strokeStyle = C.ink; g.stroke();
        g.save(); g.translate(470, 780); g.beginPath(); g.arc(0, 0, 70, -1.1, 4.25); g.lineWidth = 16; g.strokeStyle = hold >= 1 ? C.red : '#fff'; g.stroke(); line(g, [[0, -90], [0, -20]], 16, hold >= 1 ? C.red : '#fff'); g.restore();
        g.beginPath(); g.arc(470, 780, 200, -Math.PI / 2, -Math.PI / 2 + hold * Math.PI * 2); g.lineWidth = 14; g.strokeStyle = C.amber; g.stroke();
        K.finger(g, 470, 800, 1.5, hold > 0 ? 1 : 0, 0); K.text(g, 'hold…', 470, 1130, 56, '#fff', { w: 800 });
      } },
    { // 5 it stole nothing, deleted nothing. But the idea was dangerous: a website alone, no file downloaded, could take over your browser
      noCuts: true, fx: [['كيسرق', 'pop'], ['كيمسح', 'pop'], ['خطيرة', 'slam'], ['file', 'buzz'], ['الـbrowser', 'thud']],
      draw(c) { const { g, lt, W, k } = c; const tI = W('خطيرة', -.2, 9);
        if (lt < tI) { [['stole: 0', 'كيسرق', 620], ['deleted: 0', 'كيمسح', 820]].forEach(([s, q, y]) => { const a = c.pop(q, .4); if (a > 0) { g.save(); g.translate(470, y); g.scale(a, a); K.panel(g, -260, -60, 520, 120, { r: 20 }); K.text(g, s, 0, 0, 56, C.green, { w: 900 }); g.restore(); } }); return; }
        // browser window with a big lock around it
        U.laptop(g, 440, 520, 700, U.zoomed((q, x0, y0, w, h) => U.browser(q, x0, y0, w, h, { tabs: ['You are an idiot!'], favs: ['#F4A100'], url: 'you-are-an-idiot.site', secure: false, content: (q2, cx, cy, cw, ch) => {
            idiotBody(q2, cx, cy, cw, ch, c.t); q2.fillStyle = '#fff'; q2.fillRect(cx + cw - 190, cy + ch - 46, 180, 36); U.T(q2, 'Downloads: 0 files', cx + cw - 100, cy + ch - 28, 13, '#0F7B0F', { align: 'center', w: 700 }); } }), 1.2));
        const fk = k('file'); if (fk > 0) { K.text(g, 'no download needed', 440, 1060, 44, C.amber, { w: 800, stroke: '#000' }); }
        const lk = back(k('الـbrowser', .4)); if (lk > 0) { g.save(); g.translate(440, 740); g.scale(lk, lk); g.lineWidth = 22; g.strokeStyle = C.red; g.beginPath(); g.moveTo(-360, -40); g.lineTo(360, 40); g.moveTo(-360, 40); g.lineTo(360, -40); g.stroke(); K.lock(g, 0, 40, 1.4, 1, C.red); g.restore(); }
      } },
    { // 6 SAFE TIP: keep the pop-up blocker on; if a site opens endless windows, close the whole browser from Task Manager: Ctrl Shift Escape
      mood: 'green', fx: [[0.15, 'ding'], ['blocker', 'switch'], ['Ctrl', 'click'], ['Shift', 'click'], ['Escape', 'click'], ['Task', 'pop']],
      noCuts: true, tip: true,
      draw(c) { const { g, lt, W, k } = c; const tK = W('Task', -.3, 9), tC = W('Ctrl', -.1, 99);
        if (lt < tK) { const bk = k('blocker', .3); let P = [0, 0];
          U.laptop(g, 440, 520, 700, U.zoomed((q, x0, y0, w, h) => U.browser(q, x0, y0, w, h, { tabs: ['Settings'], favs: ['#1A73E8'], url: 'Settings  ›  Privacy  ›  Pop-ups and redirects', content: (q2, cx, cy, cw, ch) => {
              q2.fillStyle = '#F8F9FA'; q2.fillRect(cx, cy, cw, ch); U.T(q2, '←  Pop-ups and redirects', cx + 30, cy + 34, 18, '#202124', { w: 600 });
              q2.fillStyle = '#fff'; q2.fillRect(cx + 24, cy + 60, cw - 48, 140); U.T(q2, 'Default behaviour', cx + 40, cy + 82, 13, '#5F6368', { w: 600 });
              [["Don't allow sites to send pop-ups or use redirects", 1], ['Sites can send pop-ups and use redirects', 0]].forEach(([t2, good], i) => { const yy = cy + 116 + i * 46, on = good ? bk > .5 : bk <= .5;
                q2.beginPath(); q2.arc(cx + 52, yy, 9, 0, 6.283); q2.lineWidth = 2; q2.strokeStyle = on ? '#1A73E8' : '#5F6368'; q2.stroke(); if (on) dot(q2, cx + 52, yy, 5, '#1A73E8'); U.T(q2, t2, cx + 74, yy, 14, '#202124', { maxW: cw - 120, w: on ? 600 : 400 }); if (good) P = [cx + 52, yy]; }); } }), 1.15), { k: clamp(lt / .4) });
          const mv = ease(clamp(lt / Math.max(.5, W('blocker', 0)))); K.cursor(g, lerp(780, 90 + P[0] * 1.15, mv), lerp(1060, 520 + P[1] * 1.15, mv), 1.4, bk > .2 && bk < .8 ? .8 : 0);
          if (bk > 0) K.text(g, 'POP-UPS BLOCKED', 470, 1110, 58, C.green, { w: 900, stroke: '#000' }); safeHeader(c); return; }
        if (lt < tC + 1.2) { key(g, 230, 700, 200, 'Ctrl', lt > tC); key(g, 470, 700, 200, 'Shift', lt > W('Shift', -.1, 99)); key(g, 710, 700, 200, 'Esc', lt > W('Escape', -.1, 99));
          K.text(g, 'Task Manager', 470, 880, 56, '#fff', { w: 900 }); safeHeader(c); return; }
        const ek = clamp((lt - tC - 1.2) / .8), done = ek >= 1; let btn = [0, 0];
        const rows = [{ name: done ? 'Internet Explorer' : 'Internet Explorer (24)', cpu: done ? '0%' : '97%', mem: done ? '0 MB' : '3,912 MB', col: '#1E90FF', hi: ek > .3 && !done }, { name: 'File Explorer', cpu: '0.4%', mem: '58 MB', col: '#FFB900' }, { name: 'Music', cpu: '0.1%', mem: '31 MB', col: '#E81123' }];
        U.laptop(g, 440, 520, 700, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); btn = U.taskManager(q, x + 30, y + 14, w - 60, h - 64, done ? rows.slice(1) : rows, { endHi: ek > .6 && !done }); }, 1.15));
        const bx = 90 + btn[0] * 1.15, by = 520 + btn[1] * 1.15, r0x = 90 + 200 * 1.15, r0y = 520 + 120 * 1.15;
        K.cursor(g, ek < .5 ? r0x : lerp(r0x, bx, ease(clamp((ek - .5) * 3))), ek < .5 ? r0y : lerp(r0y, by, ease(clamp((ek - .5) * 3))), 1.4, ek > .8 && ek < 1 ? 1 : 0);
        if (done) K.text(g, 'browser closed', 470, 1110, 56, C.green, { w: 900, stroke: '#000' });
        safeHeader(c);
      }, anass: false },
    COMMON.comment, COMMON.follow,
  ],
};
