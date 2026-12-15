// Reel 9 · Creeper & Reaper · 1971
import * as K from '../kit.js';
import * as U from '../ui.js';
import { COMMON, safeHeader } from '../common.js';
import { C, FONTS } from '../config.js';
const { clamp, lerp, ease, out, back, rr, dot, line, rnd } = K;
const NODES = [[200, 560], [470, 500], [740, 600], [300, 860], [640, 900], [470, 1120]];
const LINKS = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4], [3, 5], [4, 5]];
function mainframe(g, x, y, s, t, lit = 0) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -70, -100, 140, 200, 8); g.fillStyle = '#C9C2A8'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  for (const dx of [-30, 30]) { g.beginPath(); g.arc(dx, -55, 22, 0, Math.PI * 2); g.fillStyle = '#3A3F4B'; g.fill(); g.stroke(); g.save(); g.translate(dx, -55); g.rotate(t * 3); line(g, [[-14, 0], [14, 0]], 3, '#C9C2A8'); g.restore(); }
  for (let i = 0; i < 8; i++) dot(g, -45 + (i % 4) * 30, 10 + Math.floor(i / 4) * 26, 7, (Math.floor(t * 5 + i * 3) % 3) ? (lit ? C.green : '#7A2A1A') : '#FFC23D'); rr(g, -50, 60, 100, 18, 4); g.fillStyle = '#3A3F4B'; g.fill(); g.restore(); }
function reaper(g, x, y, s, t, mouth = 1) { g.save(); g.translate(x, y); g.scale(s, s); const m = .15 + Math.abs(Math.sin(t * 8)) * .5 * mouth;
  g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 60, m, Math.PI * 2 - m); g.closePath(); g.fillStyle = '#3BA7FF'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); dot(g, 10, -32, 8, C.ink); g.restore(); }
function terminal(g, x, y, w, h, lines, t) { rr(g, x, y, w, h, 14); g.fillStyle = '#031208'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.green2; g.stroke();
  g.font = `400 30px ${FONTS.mono}`; g.textAlign = 'left'; g.textBaseline = 'top'; lines.forEach((s, i) => { g.fillStyle = C.green; g.fillText(s, x + 28, y + 30 + i * 46); });
  if (Math.floor(t * 2) % 2) { g.fillStyle = C.green; g.fillRect(x + 28 + g.measureText(lines[lines.length - 1] ?? '').width + 6, y + 30 + (lines.length - 1) * 46, 16, 32); } }

export default {
  KEY: ['virus', 'catch', 'antivirus', 'internet', 'network', 'ARPANET', 'developer', 'Bob', 'Thomas', 'program', 'Creeper', 'computer', 'screen', 'experiment', 'Ray', 'Tomlinson', 'email', 'Reaper', 'update', 'SAFE', 'checklist', 'follow'],
  RED: ['كيعاير', 'خطير'], GREEN: ['شاعل', 'أول antivirus'],
  SCENES: [
    { // 1 hook: the first virus in history taunted people: catch me if you can. The program that caught it was the first antivirus.
      fx: [['catch', 'type'], ['شدو', 'whoosh'], ['antivirus', 'ding']],
      draw(c) { const { g, lt, W, k } = c; const msg = "I'M THE CREEPER:", msg2 = 'CATCH ME IF YOU CAN';
        const n = Math.floor(clamp(lt / 1.4) * (msg.length + msg2.length)); terminal(g, 100, 480, 740, 260, [msg.slice(0, n), msg2.slice(0, Math.max(0, n - msg.length))], c.t);
        const tc = W('شدو', -.6, 2.6), cx = lerp(160, 720, clamp(lt / 3.4) % 1); K.VIRUS.creeper(g, cx + 120, 930, .8, c.t);
        if (lt > tc) reaper(g, cx - 60 + ease(clamp((lt - tc) / .8)) * 150, 930, .9, c.t);
        if (k('antivirus') > 0) K.stamp(g, 470, 1130, 'FIRST ANTIVIRUS', C.green, k('antivirus', .4), -.06, 58);
      } },
    { // 2 1971, before the internet we know, there was a network called ARPANET
      fx: [['ألف', 'flip'], ['الـinternet', 'pop'], ['ARPANET', 'ding']],
      draw(c) { const { g, lt, W, k } = c; const tA = W('الـnetwork', -.4, 1.4);
        if (lt < tA) { K.counter(g, 470, 640, '1971', 170, C.green, '', clamp(lt / .3)); if (k('الـinternet') > 0) K.text(g, 'before the internet', 470, 820, 50, C.dim, { w: 800 }); return; }
        const lk = clamp((lt - tA) / 1); LINKS.forEach(([a, b], i) => { if (lk * LINKS.length > i) line(g, [NODES[a], NODES[b]], 6, 'rgba(57,255,136,.6)'); });
        NODES.forEach(([x, y], i) => mainframe(g, x, y, .62, c.t + i, 1)); K.text(g, 'ARPANET', 470, 1262, 54, C.green, { w: 900, stroke: '#000' });
      }, anass: { x: 900, y: 1330, s: .45 } },
    { // 3 Bob Thomas wrote a small program called Creeper; it hops computer to computer and prints: I'm the Creeper, catch me if you can
      fx: [['Bob', 'pop'], ['program', 'type'], ['Creeper', 'pop'], ['كيدوز', 'whoosh'], [['كيدوز', .7], 'whoosh'], ['I', 'type']],
      draw(c) { const { g, lt, W, k } = c; const tH = W('كيدوز', -.2, 1.6), tI = W('catch', -1.4, 9);
        if (lt < tH) { c.fig('guy', { x: 300, y: 1100, s: .6, face: 1, mouth: 'grin', arms: [[-20, -10], [100, -40]] }); K.text(g, 'Bob Thomas', 300, 680, 48, '#fff', { w: 900 });
          terminal(g, 470, 800, 360, 160, ['> creeper', ''], c.t); if (k('Creeper') > 0) K.VIRUS.creeper(g, 690, 1050, .6, c.t); return; }
        LINKS.forEach(([a, b]) => line(g, [NODES[a], NODES[b]], 6, 'rgba(57,255,136,.35)')); NODES.forEach(([x, y], i) => mainframe(g, x, y, .62, c.t + i, 1));
        const path = [0, 1, 2, 4, 3, 5]; const p = (lt - tH) * .9, seg = Math.floor(p) % (path.length - 1), f = ease(p % 1); const A = NODES[path[seg]], B = NODES[path[seg + 1]];
        K.VIRUS.creeper(g, lerp(A[0], B[0], f) + 30, lerp(A[1], B[1], f) - 110 - Math.sin(f * Math.PI) * 80, .5, c.t);
        if (lt > tI) { K.panel(g, 120, 1180, 700, 100, { r: 16 }); K.text(g, "I'M THE CREEPER, CATCH ME…", 470, 1230, 34, C.green, { w: 800, font: FONTS.mono }); }
      }, anass: false },
    { // 4 deleted nothing, stole nothing, just an experiment. But people got tired of it.
      fx: [['كيمسح', 'pop'], ['كيسرق', 'pop'], ['experiment', 'ding'], ['عياو', 'thud']],
      draw(c) { const { g, lt, W, k } = c; const tT = W('عياو', -.4, 9);
        if (lt < tT) { [['deleted: 0', 'كيمسح', 560], ['stole: 0', 'كيسرق', 740]].forEach(([s, q, y]) => { const a = c.pop(q, .4); if (a > 0) { g.save(); g.translate(470, y); g.scale(a, a); K.panel(g, -240, -60, 480, 120, { r: 20 }); K.text(g, s, 0, 0, 54, C.green, { w: 900 }); g.restore(); } });
          if (k('experiment') > 0) K.stamp(g, 470, 960, 'EXPERIMENT', C.amber, k('experiment', .4), -.06, 60); return; }
        terminal(g, 110, 480, 720, 170, ["I'M THE CREEPER, CATCH…"], c.t);
        [['guy', 200], ['girl', 470], ['boss', 740]].forEach(([w, x], i) => c.fig(w, { x, y: 1100, s: .5, face: i === 2 ? -1 : 1, eyes: 'half', brows: [-12, -12], mouth: 0, arms: [[-30, -50], [30, -50]] }));
        K.text(g, '…again?!', 470, 800, 56, '#fff', { w: 900 });
      }, anass: false },
    { // 5 then came Ray Tomlinson, the same man who invented email, and wrote another program called Reaper
      fx: [['Ray', 'pop'], ['الـemail', 'ding'], ['Reaper', 'pop']],
      draw(c) { const { g, lt, W, k } = c;
        g.save(); rr(g, 240, 470, 460, 520, 16); g.fillStyle = '#E8DCC0'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#7A5A2E'; g.stroke(); g.restore();
        c.fig('guy', { x: 470, y: 920, s: .55, face: 1, mouth: 'smirk', eyes: 'n', arms: [[-20, 10], [20, 10]] }); K.text(g, 'Ray Tomlinson', 470, 1050, 50, '#fff', { w: 900 });
        const ek = back(k('الـemail', .4)); if (ek > 0) { g.save(); g.translate(660, 520); g.scale(ek, ek); dot(g, 0, 0, 70, '#fff'); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); K.text(g, '@', 0, 4, 96, '#2A6FDB', { w: 900 }); g.restore(); }
        const rk = back(k('Reaper', .4)); if (rk > 0) { g.save(); g.translate(300, 1180); g.scale(rk, rk); reaper(g, 0, 0, .9, c.t); g.restore(); K.text(g, 'REAPER', 470, 1190, 56, '#3BA7FF', { w: 900, align: 'left' }); }
      } },
    { // 6 its one job: find Creeper on the network… and delete it. That's how the first antivirus was born.
      fx: [['يقلب', 'whoosh'], ['ويمسحو', 'crash'], ['تولد', 'ding']],
      draw(c) { const { g, lt, W, k } = c; const tD = W('ويمسحو', -.2, 2), tB = W('تولد', -.2, 9);
        LINKS.forEach(([a, b]) => line(g, [NODES[a], NODES[b]], 6, 'rgba(57,255,136,.35)')); NODES.forEach(([x, y], i) => mainframe(g, x, y, .62, c.t + i, 1));
        const cp = NODES[4], ch = clamp(lt / Math.max(.5, tD)); const rp = [lerp(NODES[0][0], cp[0] - 60, ease(ch)), lerp(NODES[0][1], cp[1], ease(ch)) - 110];
        if (lt < tD + .3) K.VIRUS.creeper(g, cp[0] + 40, cp[1] - 110, .5 * (1 - clamp((lt - tD) / .3)), c.t);
        reaper(g, rp[0], rp[1], .75, c.t);
        if (lt > tD) { K.text(g, 'DELETED', cp[0], cp[1] - 200, 50, C.red, { w: 900, stroke: '#000' }); }
        if (lt > tB) K.stamp(g, 470, 1010, 'FIRST ANTIVIRUS', C.green, k('تولد', .4), -.05, 52);
      }, anass: false },
    { // 7 SAFE TIP: any program that spreads machine to machine on its own is dangerous, even as a joke; keep your antivirus on and updated
      mood: 'green', fx: [[0.15, 'ding'], ['خطير', 'pop'], ['شاعل', 'switch'], ['update', 'ding']],
      noCuts: true, tip: true,
      draw(c) { const { g, lt, W, k } = c; const tA = W('خلي', -.3, 9);
        if (lt < tA) { U.laptop(g, 230, 560, 320, (q, x, y, w, h) => U.desktop(q, x, y, w, h, { taskbar: false })); U.laptop(g, 690, 560, 320, (q, x, y, w, h) => U.desktop(q, x, y, w, h, { taskbar: false, c1: '#3A0B5C', c2: '#7A2EB8' }));
          const p = (lt * .8) % 1; K.VIRUS.creeper(g, lerp(230, 690, p), 660 - Math.sin(p * Math.PI) * 110, .45, c.t);
          if (k('خطير') > 0) K.text(g, 'DANGEROUS', 470, 940, 70, C.red, { w: 900, stroke: '#000' }); safeHeader(c); return; }
        const on = k('شاعل', .3), up = k('update') > 0;
        U.laptop(g, 420, 500, 680, U.zoomed((q, x, y, w, h) => { U.desktop(q, x, y, w, h); U.winWindow(q, x + 10, y + 8, w - 20, h - 56, { title: 'Windows Security', content: (g2, cx, cy, cw, ch) => {
            g2.fillStyle = '#F3F3F3'; g2.fillRect(cx, cy, 130, ch); ['Home', 'Virus & threat', 'Account', 'Firewall', 'App & browser'].forEach((n2, i) => { if (i === 1) { g2.fillStyle = '#E0E0E0'; g2.fillRect(cx, cy + 12 + i * 30, 130, 28); g2.fillStyle = '#0078D4'; g2.fillRect(cx, cy + 16 + i * 30, 3, 20); } U.T(g2, n2, cx + 14, cy + 26 + i * 30, 12, '#1C1C1C', { w: i === 1 ? 700 : 400 }); });
            const rx = cx + 146; U.T(g2, 'Virus & threat protection', rx, cy + 28, 19, '#000', { w: 600 });
            dot(g2, rx + 16, cy + 70, 14, on > .5 ? '#0F7B0F' : '#C42B1C'); U.T(g2, on > .5 ? '✓' : '!', rx + 16, cy + 71, 14, '#fff', { align: 'center', w: 800 });
            U.T(g2, on > .5 ? 'No current threats' : 'Real-time protection is off', rx + 40, cy + 64, 14, '#000', { w: 600 }); U.T(g2, on > .5 ? 'Your device is protected' : 'Your device may be vulnerable', rx + 40, cy + 82, 12, '#5D5D5D');
            g2.fillStyle = '#fff'; g2.fillRect(rx, cy + 104, cw - 160, 52); U.T(g2, 'Real-time protection', rx + 14, cy + 122, 13, '#000', { w: 600 }); U.T(g2, 'Finds and stops malware', rx + 14, cy + 141, 11, '#5D5D5D');
            const oo = clamp(on); U.T(g2, oo > .5 ? 'On' : 'Off', cx + cw - 72, cy + 130, 12, '#000', { align: 'right' }); g2.fillStyle = oo > .5 ? '#0078D4' : '#fff'; g2.strokeStyle = oo > .5 ? '#0078D4' : '#5D5D5D'; g2.lineWidth = 1.5; rr(g2, cx + cw - 64, cy + 118, 42, 22, 11); g2.fill(); g2.stroke(); dot(g2, cx + cw - 53 + 20 * ease(oo), cy + 129, 6, oo > .5 ? '#fff' : '#5D5D5D');
            g2.fillStyle = '#fff'; g2.fillRect(rx, cy + 166, cw - 160, 60); U.T(g2, 'Protection updates', rx + 14, cy + 184, 13, '#000', { w: 600 }); U.T(g2, up ? 'Security intelligence is up to date' : 'Checking for updates...', rx + 14, cy + 204, 11, up ? '#0F7B0F' : '#5D5D5D', { w: up ? 700 : 400 });
            g2.fillStyle = '#0078D4'; g2.fillRect(cx + cw - 150, cy + 182, 126, 28); U.T(g2, 'Check for updates', cx + cw - 87, cy + 196, 11, '#fff', { align: 'center', w: 600 }); } }); }, 1.15), { k: clamp((lt - tA) / .4) });
        if (up) K.text(g, 'ON + UPDATED', 420, 1110, 60, C.green, { w: 900, stroke: '#000' });
        safeHeader(c);
      }, anass: { x: 920, y: 1330, s: .45 } },
    COMMON.comment, COMMON.follow,
  ],
};
