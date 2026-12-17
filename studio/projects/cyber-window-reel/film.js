// Reel A "the small window" (Progma Academy) (9:16, 1080x1920, 30 fps). renderAt(t) depends only on t.
// Paper look: section title on top, one UI card, caption pill, Anass in a camera box below (bottom edge 1520). Full-frame Anass on the big beats.
// timing.json = script words (Whisper medium, hand-fixed); env.json = voice loudness per frame (mouth).
import { LINES } from './script.js';
import * as K from './lib/kit.js';
import * as P from './lib/paper.js';
import { seg } from './lib/rig.js';
const { clamp, lerp, ease, out, back, rnd, rr, dot } = K;
const { ORANGE, INK, HI, GREEN, RED, BLUE, GREY, AREA, BOX, UI, txt, card, pill, hilite, outline, hand, mascot, cursorAt, check } = P;
const TAU = Math.PI * 2;
export const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»'’]/g, '').toLowerCase();

export async function init(canvas, opt = {}) {
  const mk = opt.mk; const load = opt.load;
  const timing = await load('timing.json'); let env = null; try { env = await load('env.json'); } catch { }
  const words = timing.words.map(w => ({ ...w, t: w.s, te: w.e }));
  const VEND = words.at(-1).te + .15, END = VEND + 1.6;   // 1.6 s end card after the last word (music + pop)
  const lineWords = n => words.filter(w => w.line === n);
  const find = ref => { const [L, q] = ref.split('/'), n = +L.slice(1), ws = lineWords(n); if (!ws.length) throw new Error('no line ' + ref);
    if (!q) return ws[0]; const w = ws.find(x => strip(x.w) === strip(q)) || ws.find(x => strip(x.w).startsWith(strip(q))); if (!w) { globalThis.WMISS?.add(ref); throw new Error('no word ' + ref); } return w; };
  const T = b => typeof b === 'number' ? b : Array.isArray(b) ? T(b[0]) + b[1] : find(b).t;
  const TE = b => find(b).te;
  const g = canvas.getContext('2d');
  const { NC } = await import('./fonts.mjs'); const IMG = {};
  for (const [k, f] of [['desk', 'academy-desk'], ['courses', 'student-courses'], ['player', 'student-player'], ['mobile', 'academy-mobile']]) IMG[k] = await NC.loadImage(new URL(`./assets/progma/${f}.jpg`, import.meta.url).pathname);
  const talking = t => words.some(w => t >= w.t - .03 && t <= w.te + .05);
  const mouth = t => { if (!talking(t)) return 0; if (env) { const i = Math.floor(t * env.fps); const v = Math.max(env.rms[i] ?? 0, env.rms[i + 1] ?? 0); return v < env.q[0] ? 0 : v < env.q[1] ? 1 : v < env.q[2] ? 2 : 3; } return [1, 2, 3, 2][Math.floor(t * 12) % 4]; };
  const blink = t => (t % 3.4) < .11 ? 1 : 0;
  const chunks = P.makeChunks(words, LINES.map((_, i) => i + 1));
  const events = []; const ev = (t, type) => events.push({ t, type });

  // ---------------------------------------------------------------- Anass
  // Anass stands free on the paper (no box), walks between spots, points at the card, gestures while he talks.
  let SHIELD = null;
  function anassAt(t, o) {
    const s = o.s ?? .82, face = o.face ?? 1, sw = Math.sin(t * 4.2) * 7, walk = o.walk ?? 0, ph = t * 9;
    let arms = [[-24 + sw * .4, -14], [26 - sw * .3, 60 + sw]], legs = undefined, lean = 0;
    const P0 = o.pose;
    if (P0 === 'talk') arms = [[-30 + sw, -60], [30 - sw * .5, 70 + sw]];
    if (P0 === 'open') arms = [[-60 - sw * .4, -120], [60 + sw * .4, 120]];
    if (P0 === 'point') arms = [[-face * 22, -face * 12], [face * 128 + sw * .3, face * 140]];
    if (P0 === 'pointSide') arms = [[-face * 22, -face * 12], [face * 100 + sw * .3, face * 96]];
    if (P0 === 'thumb') arms = [[-face * 20, -face * 10], [face * 95, face * 170]];
    if (P0 === 'finger') arms = [[-22, -12], [-118 + sw * .2, -178]];
    if (P0 === 'shield') arms = [[-24, -14], [72, 150]];
    if (P0 === 'cta') arms = [[-face * 22, -face * 12], [face * 118 + sw * .3, face * 128]];
    if (walk > 0) { const a = Math.sin(ph) * 28 * walk; legs = [[-a, Math.max(0, -a) * .6], [a, Math.max(0, a) * .6]]; arms = [[a * .8, a * .5], [-a * .8, -a * .5]]; lean = 4 * walk; }
    const hold = P0 === 'finger' ? (q, h) => { q.save(); q.lineCap = 'round'; q.lineWidth = 13; q.strokeStyle = C_INK; q.beginPath(); q.moveTo(h[0], h[1]); q.lineTo(h[0] + 4, h[1] - 38); q.stroke(); q.restore(); }
      : P0 === 'shield' ? (q, h) => { K.shield(q, h[0] + 20, h[1] - 20, 80, GREEN, INK, true); const M = q.getTransform(); SHIELD = [M.a * (h[0] + 20) + M.e, M.d * (h[1] - 20) + M.f, 80 * M.a]; } : undefined;
    K.stick(g, 'anass', { x: o.x, y: o.y ?? 1500, s, face, arms, legs, lean, eyes: o.eyes ?? 'n', brows: o.brows, mouth: mouth(t), blink: blink(t), bob: walk > 0 ? Math.abs(Math.sin(ph)) * -10 : Math.sin(t * 2.6) * 4, look: o.look ?? [face * 3, -4], hold });
  }
  const C_INK = '#22202A';

  // ---------------------------------------------------------------- scenes
  const SCENES = [
    { id: 'what', at: 0, spot: 220, titles: [[0, 'What just happened?']], prop: 'magnifier', pose: 'open', draw: sAlerts },
    { id: 'news', at: 'L3', spot: 850, moves: [['L4', 230], ['L5', 850], ['L6', 230]], titles: [['L3', 'Nestlé'], ['L4', 'Canadian government'], ['L4/أدوات', 'AI-powered tools'], ['L5', 'Australia Post'], ['L5/ملايين', 'Millions of customers'], ['L6', 'Government bodies'], ['L6/متطورة', 'Advanced attacks']], prop: 'lock', pose: 'point', draw: sNews, z: .05 },
    { id: 'war', at: 'L7', mode: 'full', titles: [['L7', 'What is going on?'], ['L8', 'Open cyber war?']], pose: 'open' },
    { id: 'thing', at: 'L9', spot: 830, titles: [['L9', 'One thing to know']], prop: 'magnifier', pose: 'finger', draw: sThing },
    { id: 'canada', at: 'L10', spot: 230, moves: [['L12', 850]], titles: [['L10', 'Canada'], ['L11', '4,600 affected'], ['L12', '125,000 documents']], prop: 'lock', pose: 'point', draw: sCanada },
    { id: 'insta', at: 'L13', spot: 830, moves: [['L14', 250]], titles: [['L13', 'Not just Instagram'], ['L14', 'Sensitive systems']], prop: 'magnifier', pose: 'open', draw: sInsta },
    { id: 'door', at: 'L15', spot: 830, moves: [['L17', 250], ['L18/vulnerability', 830]], titles: [['L15', 'How do hackers get in?'], ['L16', 'Big door, strong locks'], ['L17', 'A small open window'], ['L18', 'Vulnerability']], prop: 'hat', pose: 'point', draw: sDoor },
    { id: 'ways', at: 'L19', spot: 230, moves: [['L20', 850], ['L20/كلمة', 230], ['L21', 850]], titles: [['L19', 'Software bug'], ['L20', 'Phishing'], ['L20/كلمة', 'Weak password'], ['L21', 'They get in'], ['L21/يعطل', 'Services down']], prop: 'lock', pose: 'point', draw: sWays },
    { id: 'cyber', at: 'L22', spot: 230, moves: [['L24', 850]], titles: [['L22', 'Cyber Security'], ['L23', 'Find open windows first'], ['L24', 'What experts do']], prop: 'hat', pose: 'point', draw: sCheck },
    { id: 'think', at: 'L29', mode: 'full', titles: [['L29', 'Think with me']], pose: 'finger' },
    { id: 'demand', at: 'L30', spot: 830, moves: [['L31', 250]], titles: [['L30', 'Governments need them'], ['L31', 'Future demand'], ['L32', 'Not just a major']], prop: 'mega', pose: 'open', draw: sMeter },
    { id: 'defense', at: 'L33', mode: 'full', titles: [['L33', 'First line of defense']], pose: 'shield' },
    { id: 'academy', at: 'L34', spot: 250, moves: [['L35/الأساس', 830]], titles: [['L34', 'Learn from zero'], ['L35', 'Progma Academy'], ['L35/خطوة', 'Step by step']], prop: 'mega', pose: 'point', draw: sAcademy },
    { id: 'future', at: 'L36', mode: 'full', titles: [['L36', 'Cyber Security']], pose: 'open' },
    { id: 'cta', at: [VEND, 0], mode: 'full', titles: [[[VEND, 0], 'Comment']], pose: 'cta' },
  ];
  const SC = SCENES.map((s, i) => ({ ...s, i, t0: i === 0 ? 0 : T(s.at) - .05 }));
  SC.forEach((s, i) => { s.t1 = i < SC.length - 1 ? SC[i + 1].t0 : END; s.tl = s.titles.map(([b, x]) => [b === 0 ? 0 : Math.max(s.t0, T(b) - .05), x]); });
  SC.forEach((s, i) => { if (i) ev(s.t0, 'whoosh'); s.tl.slice(1).forEach(([a]) => ev(a, 'swipe')); });

  // ---------------------------------------------------------------- S1 lock screen alerts
  const NOTES = [[.15, 'News', 'Breaking', 'Major cyber attack reported', '#E5484D'], ['L1/العالم', 'World', 'Data breach', 'Millions of records exposed', '#2F6FEB'], ['L2/مؤخرا', 'Tech', 'Systems hacked', 'Companies and governments hit', '#D97757']];
  NOTES.forEach(n => ev(T(n[0]), 'ping'));
  function sAlerts(c) {
    const { t } = c; const A = AREA; let n = 0; NOTES.forEach((x, i) => { if (t >= T(x[0]) - .05) n = i + 1; });
    P.phone(g, 540, A.y + 12, 1.45, (q) => { UIlock(q);
      for (let i = 0; i < n; i++) { const [b, app, ti, body, col] = NOTES[i]; const ki = out(seg(t, T(b) - .05, T(b) + .35)); const slot = n - 1 - i; const y = 250 + slot * 92 - (1 - ki) * 60;
        q.save(); q.globalAlpha = clamp(ki * 2); q.translate(195, y + 40); const e = lerp(.92, 1, back(ki)); q.scale(e, e); q.translate(-195, -(y + 40));
        rr(q, 12, y, 366, 82, 22); q.fillStyle = 'rgba(246,246,248,.86)'; q.fill();
        rr(q, 24, y + 19, 38, 38, 9); q.fillStyle = col; q.fill(); txt(q, app[0], 43, y + 39, 19, '#fff', { w: 900 });
        txt(q, ti, 74, y + 27, 15, '#000', { align: 'left', w: 700, maxW: 230 }); txt(q, 'now', 364, y + 27, 13, '#6E6E73', { align: 'right', w: 500 });
        txt(q, body, 74, y + 48, 14, '#1C1C1E', { align: 'left', w: 500, maxW: 280 }); txt(q, app, 74, y + 67, 12, '#6E6E73', { align: 'left', w: 500 }); q.restore(); }
    }, { dark: true });
    deviceFade(A.y + A.h + 30, 540 - 440, 540 + 440);
  }
  function UIlock(q) { const gr = q.createLinearGradient(0, 0, 390, 844); gr.addColorStop(0, '#2E4A6B'); gr.addColorStop(.55, '#B7826A'); gr.addColorStop(1, '#E7B48F'); q.fillStyle = gr; q.fillRect(0, 0, 390, 844);
    const r = q.createRadialGradient(300, 180, 10, 300, 180, 260); r.addColorStop(0, 'rgba(255,220,190,.45)'); r.addColorStop(1, 'rgba(255,220,190,0)'); q.fillStyle = r; q.fillRect(0, 0, 390, 844);
    txt(q, 'Tuesday 17 December', 195, 90, 19, 'rgba(255,255,255,.92)', { w: 600 }); txt(q, '9:41', 195, 160, 88, '#fff', { w: 600, font: 'Inter' });
    for (const x of [62, 328]) { dot(q, x, 770, 25, 'rgba(255,255,255,.18)'); } q.save(); q.strokeStyle = '#fff'; q.lineWidth = 2; rr(q, 56, 760, 12, 20, 3); q.stroke(); rr(q, 318, 763, 20, 14, 3); q.stroke(); q.beginPath(); q.arc(328, 770, 4, 0, TAU); q.stroke(); q.restore(); }


  // ---------------------------------------------------------------- S2 news card stack
  const NEWS = [
    { at: 'L3', src: 'Business Daily', col: '#0F8F5B', key: 'L3/للاختراق', lines: [{ t: 'شركة Nestlé تعرضت' }, { t: 'للاختراق الإلكتروني', key: 1 }] },
    { at: 'L4', src: 'World News', col: '#2F6FEB', key: 'L4/أدوات', lines: [{ t: 'الحكومة الكندية تعلن اختراق' }, { t: 'أنظمتها باستعمال أدوات' }, { t: 'مدعومة بالذكاء الاصطناعي', key: 1 }] },
    { at: 'L5', src: 'Tech Report', col: '#C2410C', key: 'L5/اختراق', hi: 'L5/ملايين', lines: [{ t: 'Australia Post تكشف' }, { t: 'اختراق بيانات' }, { t: 'ملايين الزبناء', key: 1 }] },
    { at: 'L6', src: 'Global Wire', col: '#B45309', key: 'L6/هجمات', lines: [{ t: 'مؤسسات حكومية كبرى' }, { t: 'تواجه هجمات إلكترونية متطورة', key: 1 }] },
  ];
  NEWS.forEach(n => { ev(T(n.at), 'ping'); ev(T(n.key) + .1, 'snap'); if (n.hi) ev(T(n.hi), 'swipe'); });
  // fade a device that runs below the card zone back into the paper (screen space)
  function deviceFade(yA, x0, x1) { const M = g.getTransform(); const y = M.d * yA + M.f; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); P.paperFade(g, y - 90, y, Math.max(0, M.a * x0 + M.e), Math.min(1080, M.a * x1 + M.e)); g.restore(); }
  // a news-app story in phone points (390 wide); returns key box in points
  function story(q, n, y0, t) {
    const tk = T(n.key), khi = n.hi ? seg(t, T(n.hi), T(n.hi) + .3) : undefined;
    rr(q, 16, y0, 358, 116, 16); const gr = q.createLinearGradient(16, y0, 374, y0 + 140); gr.addColorStop(0, '#2B3140'); gr.addColorStop(1, '#4A3A35'); q.fillStyle = gr; q.fill();
    q.save(); rr(q, 16, y0, 358, 116, 16); q.clip(); for (let i = 0; i < 40; i++) { q.fillStyle = `rgba(255,255,255,${.04 + rnd(i * 3 + n.at.length) * .08})`; q.fillRect(16 + rnd(i * 7.1) * 358, y0 + rnd(i * 5.3) * 140, 2 + rnd(i) * 40, 1.5); } q.restore();
    P.padlock(q, 195, y0 + 64, .55, seg(t, tk + .1, tk + .5), seg(t, tk + .1, tk + .6));
    rr(q, 16, y0 + 130, 22, 22, 6); q.fillStyle = n.col; q.fill(); txt(q, n.src[0], 27, y0 + 141, 13, '#fff', { w: 900 });
    txt(q, n.src, 46, y0 + 141, 14, INK, { align: 'left', w: 800 }); txt(q, '· ' + (n.ago ?? '2h ago'), 46 + P.measure(q, n.src, 14, { w: 800 }) + 6, y0 + 141, 13, GREY, { align: 'left', w: 500 });
    let kb = null; n.lines.forEach((l, i) => { const ly = y0 + 178 + i * 32; const tw = Math.min(P.measure(q, l.t, 23, { w: 800 }), 350); const bx = [374 - tw - 6, ly - 15, tw + 12, 30];
      if (l.key && khi !== undefined) hilite(q, ...bx, khi); txt(q, l.t, 374, ly, 23, INK, { align: 'right', w: 800, dir: 'rtl', maxW: 350 }); if (l.key) kb = bx; });
    if (kb) outline(q, kb[0], kb[1], kb[2], kb[3], seg(t, tk, tk + .6), { lw: 3.5, r: 10 });
  }
  function sNews(c) {
    const { t } = c; const A = AREA; const ts = NEWS.map(n => T(n.at) - .05); let cur = 0; ts.forEach((a, i) => { if (t >= a) cur = i; });
    P.phone(g, 540, A.y + 12, 1.45, (q) => {
      txt(q, 'TUESDAY, DECEMBER 17', 20, 78, 13, GREY, { align: 'left', w: 700 }); txt(q, 'Top Stories', 20, 108, 32, INK, { align: 'left', w: 900 });
      dot(q, 352, 100, 17, '#E9E6E1'); txt(q, 'A', 352, 101, 15, INK, { w: 800 });
      for (let i = Math.max(0, cur - 1); i <= cur; i++) { const k = ease(seg(t, ts[cur], ts[cur] + .5)); const off = i === cur ? (cur ? (1 - k) * 520 : 0) : -k * 520;
        q.save(); q.globalAlpha = i === cur ? 1 : 1 - k; story(q, NEWS[i], 138 + off, t); q.restore(); }
    });
    deviceFade(A.y + A.h + 30, 540 - 440, 540 + 440);
  }
  // ---------------------------------------------------------------- S3b one thing to know (sticky note)
  function sThing(c) {
    const { t, s } = c; const A = AREA; const k = back(seg(t, s.t0, s.t0 + .4)); g.save(); g.translate(540, 680); g.rotate(-.03); g.scale(k, k);
    g.shadowColor = 'rgba(90,60,30,.2)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = '#FFF1A8'; g.fillRect(-330, -260, 660, 520); g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.fillStyle = 'rgba(217,119,87,.55)'; g.fillRect(-90, -282, 180, 44); g.restore();
    hand(g, 'One thing', 540, 600, 120, seg(t, T('L9/خاصك') - .1, T('L9/خاصك') + .5), { rot: -.05 });
    hand(g, 'to know…', 540, 740, 120, seg(t, T('L9/واحد') - .1, T('L9/واحد') + .5), { rot: -.05, under: ORANGE });
    const kq = back(seg(t, s.t0 + .3, s.t0 + .7)); if (kq > 0) { g.save(); g.translate(790, 470); g.scale(kq, kq); g.rotate(.15 + Math.sin(t * 3) * .05); txt(g, '?', 0, 0, 150, ORANGE, { w: 900 }); g.restore(); }
  }

  // ---------------------------------------------------------------- S4 Canada: government system, counters, documents
  function folder(q, x, y, s, open) { q.save(); q.translate(x, y); q.scale(s, s); rr(q, -90, -60, 180, 130, 14); q.fillStyle = '#E8A33D'; q.fill(); q.lineWidth = 5; q.strokeStyle = INK; q.stroke();
    q.save(); q.translate(-90, 70); q.transform(1, 0, -.25 * open, 1, 0, 0); q.translate(90, -70); rr(q, -90, -40, 180, 110, 14); q.fillStyle = '#F5BF5A'; q.fill(); q.stroke(); q.restore(); q.restore(); }
  function doc(q, x, y, s, r) { q.save(); q.translate(x, y); q.rotate(r); q.scale(s, s); rr(q, -34, -44, 68, 88, 6); q.fillStyle = '#fff'; q.fill(); q.lineWidth = 3; q.strokeStyle = INK; q.stroke();
    q.fillStyle = '#C9CED6'; for (let i = 0; i < 5; i++) q.fillRect(-22, -30 + i * 14, i === 4 ? 26 : 44, 6); q.restore(); }
  function sCanada(c) {
    const { t, s } = c; const A = AREA; P.win(g, A.x, A.y, A.w, A.h, { dark: true, title: 'NEXOL — Government system · Foreign Affairs, Canada' });
    const kb = seg(t, T('L10/نظام'), T('L10/نظام') + .4); if (kb > 0) pill(g, 'BREACH', A.x + A.w - 170, A.y + 140, { size: 28, k: kb, bg: RED, col: '#fff', dot: '#fff' });
    // counters (rolling) with the highlighter
    const t1 = T('L11/4600'), t2 = T('L12/125'); const n1 = Math.round(4600 * ease(seg(t, t1 - .3, t1 + .8))), n2 = Math.round(125000 * ease(seg(t, t2 - .3, t2 + .9)));
    const box = (x, y, n, label, kk, khi) => { if (kk <= 0) return; g.save(); g.globalAlpha = clamp(kk * 3); rr(g, x, y, 400, 190, 26); g.fillStyle = '#2A2E37'; g.fill();
      const w = P.measure(g, K.fmt(n), 76, { w: 900 }); hilite(g, x + 200 - w / 2 - 14, y + 44, w + 28, 70, khi, { rtl: false }); txt(g, K.fmt(n), x + 200, y + 82, 76, khi > .5 ? INK : '#fff', { w: 900 }); txt(g, label, x + 200, y + 150, 24, '#C9CED6', { w: 600 }); g.restore(); };
    box(A.x + 60, A.y + 210, n1, 'people & organisations', seg(t, t1 - .4, t1 - .1), seg(t, t1 + .8, t1 + 1.05));
    box(A.x + A.w - 460, A.y + 210, n2, 'documents affected', seg(t, t2 - .4, t2 - .1), seg(t, t2 + .9, t2 + 1.15));
    // documents flying out of a folder
    const ko = seg(t, t2 - .2, t2 + .3); folder(g, 540, A.y + 520, 1, ko);
    for (let i = 0; i < 9; i++) { const ts = t2 + i * .22; const p = (t - ts) / 1.4; if (p < 0 || p > 1) continue; const dir = (i % 2 ? 1 : -1) * (.4 + rnd(i) * .6);
      doc(g, 540 + dir * 420 * p, A.y + 480 - 260 * Math.sin(Math.PI * p * .8) + 120 * p, .9, dir * p * 3); }
  }
  ev(T('L11/4600'), 'count'); ev(T('L12/125'), 'count'); ev(T('L12/125') + .9, 'swipe');

  // ---------------------------------------------------------------- S5 not just Instagram → data centre
  function sInsta(c) {
    const { t, s } = c; const A = AREA; const t14 = T('L14') - .1; const kz = ease(seg(t, t14 - .2, t14 + .8));
    card(g, A.x, A.y, A.w, A.h, { r: 40 }); g.save(); rr(g, A.x, A.y, A.w, A.h, 40); g.clip();
    // data centre (revealed as the phone shrinks)
    g.save(); g.globalAlpha = kz; const dz = lerp(1.5, 1, kz); g.translate(540, 700); g.scale(dz, dz); g.translate(-540, -700);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 130 + i * 140, y = 420 + r * 280; rr(g, x, y, 120, 250, 10); g.fillStyle = '#2B313C'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      for (let j = 0; j < 7; j++) { rr(g, x + 12, y + 14 + j * 33, 96, 24, 4); g.fillStyle = '#3B4350'; g.fill(); dot(g, x + 26, y + 26 + j * 33, 4, (Math.floor(t * 4 + i + j * 3 + r) % 5) ? GREEN : HI); dot(g, x + 40, y + 26 + j * 33, 4, '#6C7787'); } }
    g.restore();
    txt(g, 'Data centre · sensitive government data', 540, A.y + 50, 26, INK, { w: 800, alpha: kz });
    // phone with a generic social login, shrinking away
    const ps = lerp(1, .18, kz), pa = 1 - seg(t, t14 + .5, t14 + .9); if (pa > 0) { g.save(); g.globalAlpha = pa; g.translate(540, 690); g.scale(ps, ps);
      P.phone(g, 0, -300, .68, (q) => {
        q.fillStyle = '#8E8E93'; txt(q, 'English (US)', 195, 92, 15, '#8E8E93', { w: 500, font: UI });
        rr(q, 160, 170, 70, 70, 20); q.fillStyle = '#3B82F6'; q.fill(); rr(q, 176, 188, 38, 28, 10); q.fillStyle = '#fff'; q.fill(); q.beginPath(); q.moveTo(184, 214); q.lineTo(182, 226); q.lineTo(194, 215); q.fill();
        txt(q, 'Social app', 195, 268, 22, INK, { w: 700, font: UI });
        for (const [i, lab] of [[0, 'Username, email or mobile number'], [1, 'Password']]) { rr(q, 24, 300 + i * 70, 342, 56, 12); q.fillStyle = '#fff'; q.fill(); q.lineWidth = 1.2; q.strokeStyle = '#DBDBDB'; q.stroke(); txt(q, i ? '••••••••••' : lab, 42, 328 + i * 70, 15, i ? INK : '#8E8E93', { align: 'left', w: 500, font: UI }); }
        rr(q, 24, 446, 342, 48, 24); q.fillStyle = '#0064E0'; q.fill(); txt(q, 'Log in', 195, 470, 16, '#fff', { w: 700, font: UI });
        txt(q, 'Forgot password?', 195, 524, 15, INK, { w: 600, font: UI });
        rr(q, 24, 720, 342, 48, 24); q.lineWidth = 1.4; q.strokeStyle = '#0064E0'; q.stroke(); txt(q, 'Create new account', 195, 744, 16, '#0064E0', { w: 700, font: UI });
      }, { bg: '#F7F9FC' });
      const kx = seg(t, T('L13/تسرق'), T('L13/تسرق') + .3); if (kx > 0) pill(g, 'Account stolen?', 0, 220, { size: 24, k: kx, bg: RED }); g.restore(); }
    g.restore();
    const kp = seg(t, T('L14/حساسة'), T('L14/حساسة') + .3); if (kp > 0) pill(g, 'Sensitive', 540, A.y + A.h - 60, { size: 32, k: kp, bg: HI, col: INK, w: 800 });
  }
  ev(T('L14') - .1, 'whoosh');

  // ---------------------------------------------------------------- S6 the door and the small window
  const LOCKS = [[-120, 'L16/كتحميه'], [0, 'L16/بأقفال'], [120, 'L16/متطورة']];
  LOCKS.forEach(([, b]) => { ev(T(b), 'stamp'); ev(T(b) + .2, 'ding'); }); ev(T('L17/شباك'), 'swipe'); ev(T('L18/vulnerability'), 'pop');
  function house(q, t, kWin) { // the company building: big door with locks, small window top-right
    rr(q, 250, 420, 580, 560, 18); q.fillStyle = '#EADFCF'; q.fill(); q.lineWidth = 6; q.strokeStyle = INK; q.stroke();
    q.beginPath(); q.moveTo(220, 430); q.lineTo(540, 300); q.lineTo(860, 430); q.closePath(); q.fillStyle = '#C8623F'; q.fill(); q.stroke();
    txt(q, 'COMPANY', 540, 390, 30, '#fff', { w: 900 });
    rr(q, 430, 640, 220, 340, 14); q.fillStyle = '#6B4A2F'; q.fill(); q.stroke(); dot(q, 620, 820, 10, HI);
    LOCKS.forEach(([dy, b], i) => { const k = seg(t, T(b) - .15, T(b) + .1); const y = 810 + dy * .9; P.padlock(q, 540, y - 20 * (1 - k), .5, 1 - k); check(q, 600, y - 10, 16, seg(t, T(b) + .1, T(b) + .4)); });
    // windows: two closed, one small open
    for (const x of [300, 700]) { rr(q, x, 470, 90, 90, 8); q.fillStyle = '#BFD9EF'; q.fill(); q.stroke(); q.beginPath(); q.moveTo(x + 45, 470); q.lineTo(x + 45, 560); q.moveTo(x, 515); q.lineTo(x + 90, 515); q.stroke(); }
    rr(q, 740, 610, 56, 56, 6); q.fillStyle = '#1B1C20'; q.fill(); q.stroke(); q.save(); q.translate(740, 610); q.transform(1, 0, -.0, 1, 0, 0); q.beginPath(); q.moveTo(0, 0); q.lineTo(-26, 8); q.lineTo(-26, 64); q.lineTo(0, 56); q.closePath(); q.fillStyle = '#BFD9EF'; q.fill(); q.stroke(); q.restore();
    outline(q, 740, 610, 56, 56, kWin, { r: 12, lw: 7 });
  }
  function sDoor(c) {
    const { t, s } = c; const A = AREA; card(g, A.x, A.y, A.w, A.h, { r: 40, grad: true }); g.save(); rr(g, A.x, A.y, A.w, A.h, 40); g.clip();
    const t17 = T('L17/شباك'); const kz = ease(seg(t, t17 - .3, t17 + .9)); const z = lerp(.86, 2.1, kz); const fx = lerp(540, 768, kz), fy = lerp(640, 638, kz);
    g.translate(540, 680); g.scale(z, z); g.translate(-fx, -fy);
    const kh = back(seg(t, T('L16') - .1, T('L16') + .4)); if (kh > 0) { g.save(); g.translate(540, 980); g.scale(kh, kh); g.translate(-540, -980); house(g, t, seg(t, t17 + .4, t17 + 1.2)); g.restore(); }
    g.restore();
    const kq = seg(t, s.t0, s.t0 + .3), kqo = 1 - seg(t, T('L16') - .3, T('L16')); if (kq > 0 && kqo > 0) { g.save(); g.globalAlpha = kqo; txt(g, '?', 540, 690, 260, ORANGE, { w: 900 }); g.restore(); P.mascot(g, 760, 560, 1.2 * back(kq), 'magnifier', t, kqo); }
    // definition card
    const tv = T('L18/vulnerability'); const kd = out(seg(t, tv - .1, tv + .4)); if (kd > 0) { g.save(); g.translate(0, (1 - kd) * 420); card(g, A.x + 60, A.y + A.h - 290, A.w - 120, 250, { r: 30 });
      txt(g, 'Vulnerability', A.x + 110, A.y + A.h - 220, 50, INK, { align: 'left', w: 900 }); txt(g, 'noun', A.x + 450, A.y + A.h - 216, 26, GREY, { align: 'left', w: 500 });
      txt(g, 'ثغرة أمنية: نقطة ضعف كيدخل منها الهاكر', A.x + A.w - 110, A.y + A.h - 125, 40, INK, { align: 'right', w: 700, dir: 'rtl', maxW: A.w - 220 });
      const kh2 = seg(t, T('L18/ثغرة'), T('L18/ثغرة') + .3); if (kh2 > 0) { const w = P.measure(g, 'ثغرة أمنية', 40, { w: 700 }); hilite(g, A.x + A.w - 110 - w - 6, A.y + A.h - 150, w + 12, 52, kh2); txt(g, 'ثغرة أمنية: نقطة ضعف كيدخل منها الهاكر', A.x + A.w - 110, A.y + A.h - 125, 40, INK, { align: 'right', w: 700, dir: 'rtl', maxW: A.w - 220 }); }
      g.restore(); }
  }

  // ---------------------------------------------------------------- S7 three ways in, then the hacker, services down
  function sWays(c) {
    const { t, s } = c; const A = AREA; const t21 = T('L21') - .05;
    if (t < t21) {
      const tA = s.t0, tB = T('L20') - .05, tC = T('L20/كلمة') - .1; const which = t < tB ? 0 : t < tC ? 1 : 2; const st = [tA, tB, tC][which]; const lt = t - st;
      // three mini tabs on top
      ['Bug', 'Phishing', 'Password'].forEach((lab, i) => pill(g, lab, 260 + i * 280, A.y + 40, { size: 26, bg: i === which ? INK : '#fff', col: i === which ? '#fff' : GREY, k: seg(t, s.t0 + i * .1, s.t0 + .3 + i * .1) }));
      const ent = out(clamp(lt / .35)); g.save(); g.translate((1 - ent) * 300, 0); g.globalAlpha = clamp(lt / .2);
      if (which === 0) { // code editor, one line turns red
        P.win(g, A.x + 20, A.y + 100, A.w - 40, A.h - 110, { dark: true, tab: 'login.js' }); const code = ['function login(user, pass) {', '  const q = "SELECT * FROM users', '    WHERE name=\'" + user + "\'";', '  return db.run(q);', '}'];
        const kr = seg(t, T('L19/ثغرة'), T('L19/ثغرة') + .3); code.forEach((l, i) => { const y = A.y + 190 + i * 70; if (i === 2 && kr > 0) { g.save(); g.globalAlpha = kr; rr(g, A.x + 40, y - 30, A.w - 80, 60, 10); g.fillStyle = 'rgba(229,72,77,.25)'; g.fill(); g.restore(); }
          txt(g, String(i + 1), A.x + 70, y, 26, '#5C6370', { w: 500, font: '"DejaVu Sans Mono", monospace' }); txt(g, l, A.x + 110, y, 28, i === 2 && kr > .5 ? '#FF8A8A' : '#D7DAE0', { align: 'left', w: 500, font: '"DejaVu Sans Mono", monospace', maxW: A.w - 180 }); });
        if (kr > 0) pill(g, 'Bug: injection', A.x + A.w - 200, A.y + A.h - 70, { size: 26, k: kr, bg: RED });
      } else if (which === 1) { // email inbox, the cursor clicks a bad link
        P.win(g, A.x + 20, A.y + 100, A.w - 40, A.h - 110, { tab: 'Inbox (1)', url: 'mail.company.com/inbox' }); const x0 = A.x + 60, y0 = A.y + 130;
        dot(g, x0 + 34, y0 + 120, 26, '#E8A33D'); txt(g, 'IT', x0 + 34, y0 + 120, 20, '#fff', { w: 800 }); txt(g, 'IT Support', x0 + 76, y0 + 104, 26, INK, { align: 'left', w: 800 }); txt(g, '<it-support@secure-l0gin.net>', x0 + 76, y0 + 136, 19, GREY, { align: 'left', w: 500 });
        txt(g, 'Urgent: verify your password', x0, y0 + 200, 32, INK, { align: 'left', w: 800 }); txt(g, 'Your account will be closed today. Click below:', x0, y0 + 250, 22, '#3C3C43', { align: 'left', w: 500 });
        const lb = [x0, y0 + 290, 340, 60]; rr(g, ...lb, 12); g.fillStyle = BLUE; g.fill(); txt(g, 'Verify account', x0 + 170, y0 + 320, 24, '#fff', { w: 800 });
        const tcl = T('L20/يخدع'); outline(g, ...lb, seg(t, tcl + .2, tcl + .7), { col: RED, r: 16 }); if (t > tcl + .1) pill(g, 'Phishing link', x0 + 560, y0 + 320, { size: 24, k: seg(t, tcl + .2, tcl + .5), bg: RED });
        cursorAt(g, [[st + .1, x0 + 600, y0 + 420], [tcl, x0 + 170, y0 + 322, 1]], t);
      } else { // login, typing 123456
        P.win(g, A.x + 140, A.y + 100, A.w - 280, A.h - 110, { title: 'login.company.com' }); const x0 = A.x + 190, w = A.w - 380;
        txt(g, 'Sign in', 540, A.y + 180, 40, INK, { w: 900 }); rr(g, x0, A.y + 240, w, 74, 14); g.fillStyle = '#F2F2F4'; g.fill(); txt(g, 'employee@company.com', x0 + 26, A.y + 277, 24, INK, { align: 'left', w: 500 });
        rr(g, x0, A.y + 340, w, 74, 14); g.fillStyle = '#F2F2F4'; g.fill(); const ty = seg(t, T('L20/كلمة'), T('L20/كلمة') + .8); const s6 = '123456'.slice(0, Math.round(6 * ty)); txt(g, s6, x0 + 26, A.y + 378, 30, INK, { align: 'left', w: 700, font: '"DejaVu Sans Mono", monospace' });
        if (ty < 1 && Math.floor(t * 3) % 2) { g.fillStyle = INK; g.fillRect(x0 + 30 + s6.length * 18.5, A.y + 358, 3, 40); }
        const kw = seg(t, T('L20/ضعيفة') - .1, T('L20/ضعيفة') + .2); if (kw > 0) { rr(g, x0, A.y + 440, w * .2, 14, 7); g.fillStyle = RED; g.fill(); rr(g, x0 + w * .2, A.y + 440, w * .8, 14, 7); g.fillStyle = '#E5E1DA'; g.fill(); pill(g, 'Weak password', 540, A.y + 520, { size: 28, k: kw, bg: RED }); }
      }
      g.restore(); return;
    }
    // the hacker slips in through the window; status card flips services to Down
    card(g, A.x, A.y, A.w, A.h, { r: 40 }); const ti = T('L21/يدخل'); const p = seg(t, ti - .6, ti + .6);
    g.save(); rr(g, A.x + 40, A.y + 40, 420, A.h - 80, 28); g.fillStyle = '#F6F0E6'; g.fill(); rr(g, A.x + 200, A.y + 170, 120, 120, 10); g.fillStyle = '#1B1C20'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    outline(g, A.x + 200, A.y + 170, 120, 120, 1, { r: 14 }); g.save(); rr(g, A.x + 40, A.y + 40, 420, A.h - 80, 28); g.clip();
    g.globalAlpha = 1 - seg(p, .75, 1); K.stick(g, 'hacker', { x: lerp(A.x + 110, A.x + 260, ease(p)), y: lerp(A.y + 560, A.y + 300, ease(p)), s: lerp(.5, .16, ease(seg(p, .4, 1))), face: 1, lean: 25, arms: [[120 + Math.sin(t * 12) * 20, 160], [100 - Math.sin(t * 12) * 20, 150]], legs: [[-30 + Math.sin(t * 12) * 25, 20], [30 - Math.sin(t * 12) * 25, -20]], eyes: 'half', mouth: 'smirk' }); g.restore(); g.restore();
    const svc = [['Website', 'L21/للنظام'], ['Database', 'L21/للبيانات'], ['Payments', 'L21/يعطل'], ['Email', 'L21/الخدمات']];
    txt(g, 'System status', A.x + 500, A.y + 80, 30, INK, { align: 'left', w: 900 });
    svc.forEach(([lab, b], i) => { const y = A.y + 150 + i * 105; const kd = seg(t, T(b), T(b) + .25); rr(g, A.x + 500, y, 420, 84, 20); g.fillStyle = kd > .5 ? 'rgba(229,72,77,.1)' : '#F6F3EE'; g.fill();
      dot(g, A.x + 536, y + 42, 10, kd > .5 ? RED : GREEN); txt(g, lab, A.x + 560, y + 42, 28, INK, { align: 'left', w: 700 }); txt(g, kd > .5 ? 'Down' : 'Online', A.x + 895, y + 42, 26, kd > .5 ? RED : GREEN, { align: 'right', w: 800 }); });
  }
  ev(T('L19/ثغرة'), 'buzz'); ev(T('L20/يخدع'), 'click'); for (let i = 0; i < 6; i++) ev(T('L20/كلمة') + i * .13, 'type'); ev(T('L20/ضعيفة'), 'buzz');
  ['L21/للنظام', 'L21/للبيانات', 'L21/يعطل', 'L21/الخدمات'].forEach(b => ev(T(b), 'tick')); ev(T('L21/يدخل') - .3, 'whoosh');

  // ---------------------------------------------------------------- S8 checklist of what experts do
  const TASKS = [['Test the systems', 'L24'], ['Find the vulnerabilities', 'L25'], ['Secure the networks', 'L26'], ['Watch for suspicious activity', 'L27'], ['Be ready for attacks', 'L28']];
  TASKS.forEach(([, b]) => { ev(T(b), 'tick'); ev(T(b) + .2, 'ding'); });
  function sCheck(c) {
    const { t, s } = c; const A = AREA; const t24 = T('L24') - .3;
    if (t < t24) { card(g, A.x, A.y, A.w, A.h, { r: 40, grad: true });
      txt(g, 'Cyber Security', 540, A.y + 200, 84, INK, { w: 900 }); const k = seg(t, T('L23'), T('L23') + .4);
      txt(g, 'Find the open windows', 540, A.y + 320, 46, INK, { w: 700, alpha: k }); txt(g, 'before attackers do', 540, A.y + 380, 46, INK, { w: 700, alpha: seg(t, T('L23/قبل'), T('L23/قبل') + .3) });
      const kh = seg(t, T('L23/قبل'), T('L23/قبل') + .3); if (kh > 0) { const w = P.measure(g, 'before attackers do', 46); hand(g, '', 0, 0, 10, 0); g.save(); g.strokeStyle = ORANGE; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(540 - w / 2, A.y + 412); g.lineTo(540 - w / 2 + w * ease(kh), A.y + 410); g.stroke(); g.restore(); }
      P.mascot(g, 540, A.y + 520, 1.1, 'magnifier', t, seg(t, T('L23/النوافذ') - .2, T('L23/النوافذ') + .2)); return; }
    card(g, A.x, A.y, A.w, A.h, { r: 40 }); txt(g, 'Cyber security expert · tasks', A.x + 50, A.y + 60, 30, INK, { align: 'left', w: 800 });
    TASKS.forEach(([lab, b], i) => { const y = A.y + 120 + i * 98; const k = seg(t, T(b), T(b) + .3); const ka = seg(t, t24 + i * .1, t24 + .3 + i * .1); if (ka <= 0) return;
      g.save(); g.globalAlpha = clamp(ka * 2); rr(g, A.x + 40, y, A.w - 80, 82, 20); g.fillStyle = k > .5 ? 'rgba(34,165,91,.1)' : '#F6F3EE'; g.fill();
      rr(g, A.x + 66, y + 21, 40, 40, 10); g.lineWidth = 3; g.strokeStyle = k > .5 ? GREEN : '#B9B3AA'; g.stroke(); check(g, A.x + 86, y + 41, 20, k);
      txt(g, lab, A.x + 130, y + 41, 32, INK, { align: 'left', w: 700 }); g.restore(); });
    const done = TASKS.filter(([, b]) => t >= T(b) + .3).length; pill(g, `${done}/5`, A.x + A.w - 110, A.y + 60, { size: 26, bg: done === 5 ? GREEN : INK });
  }

  // ---------------------------------------------------------------- S9 demand meter (no numbers)
  function sMeter(c) {
    const { t, s } = c; const A = AREA; card(g, A.x, A.y, A.w, A.h, { r: 40 });
    const t31 = T('L31'); txt(g, 'Demand for cyber security experts', 540, A.y + 70, 32, INK, { w: 800 });
    const v = .18 + .35 * ease(seg(t, s.t0 + .3, t31)) + .42 * ease(seg(t, t31, T('L31/المستقبل') + .3)) + .02 * Math.sin(t * 9);
    const cx = 540, cy = A.y + 470, R = 300; g.save(); g.lineCap = 'round'; g.lineWidth = 46; g.strokeStyle = '#EFEAE2'; g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.stroke();
    const gr = g.createLinearGradient(cx - R, 0, cx + R, 0); gr.addColorStop(0, '#F5B82E'); gr.addColorStop(1, ORANGE); g.strokeStyle = gr; g.beginPath(); g.arc(cx, cy, R, Math.PI, Math.PI + Math.PI * clamp(v)); g.stroke(); g.restore();
    const a = Math.PI + Math.PI * clamp(v); g.save(); g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = INK; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (R - 70), cy + Math.sin(a) * (R - 70)); g.stroke(); dot(g, cx, cy, 22, INK); g.restore();
    txt(g, 'Low', cx - R, cy + 60, 24, GREY, { w: 700 }); txt(g, 'Very high', cx + R, cy + 60, 24, GREY, { w: 700 });
    const lab = v < .4 ? 'Growing' : v < .75 ? 'High' : 'Very high'; txt(g, lab, cx, cy - 110, 58, INK, { w: 900 });
    ['Governments', 'Global companies'].forEach((x, i) => { const k = seg(t, T(i ? 'L30/والشركات' : 'L30/الحكومات'), T(i ? 'L30/والشركات' : 'L30/الحكومات') + .3); if (k > 0) pill(g, x, 330 + i * 420, A.y + 160, { size: 26, k }); });
    const k32 = seg(t, T('L32'), T('L32') + .3); if (k32 > 0) { pill(g, 'A skill, not just a major', 540, A.y + A.h - 80, { size: 32, k: k32, bg: HI, col: INK, w: 800 }); }
  }
  ev(T('L31/المستقبل'), 'rise');

  // ---------------------------------------------------------------- S10 Progma Academy course page in a laptop browser
  const STEPS = [['Step 1', 'Foundations', 'L35/خطوة'], ['Step 2', 'Build your base', 'L35/الأساس'], ['Step 3', 'Grow your skills', 'L35/تطور']];
  STEPS.forEach(([, , b]) => { ev(T(b), 'pop'); ev(T(b) + .25, 'ding'); }); ev(T('L35') + .1, 'click');
  function sAcademy(c) {
    const { t, s } = c; const A = AREA; const lx = A.x + 30, ly = A.y + 10, lw = A.w - 60, lh = A.h - 70;
    // laptop: aluminium base + black bezel
    g.save(); g.shadowColor = 'rgba(40,25,10,.28)'; g.shadowBlur = 40; g.shadowOffsetY = 18; rr(g, lx, ly, lw, lh, 26); g.fillStyle = '#1B1C20'; g.fill(); g.restore();
    const bs = g.createLinearGradient(0, ly + lh - 4, 0, ly + lh + 30); bs.addColorStop(0, '#E3E5E9'); bs.addColorStop(1, '#A9ADB5'); rr(g, lx - 50, ly + lh - 4, lw + 100, 34, 14); g.fillStyle = bs; g.fill(); rr(g, 540 - 80, ly + lh - 4, 160, 12, 6); g.fillStyle = '#9AA3B2'; g.fill();
    const sx = lx + 16, sy = ly + 16, sw = lw - 32, sh = lh - 36;
    // which page: public site -> student dashboard -> course player
    const t1 = T('L35/خطوة') - .15, t2 = T('L35/الأساس') - .1; const pg = t < t1 ? 0 : t < t2 ? 1 : 2;
    const url = ['academy.progma.ai', 'academy.progma.ai/student/courses', 'academy.progma.ai/student/learn'][pg];
    const box = P.win(g, sx, sy, sw, sh, { r: 14, tab: ['Progma Academy', 'My courses', 'Course player'][pg], url });
    const im = IMG[['desk', 'courses', 'player'][pg]]; const k = box.w / im.width;   // screen px per image px (images are 1736 wide = 2880 site px * .603)
    const Z = pg === 0 ? 1.22 : 1; const F = 1736 / 2880 * Z; const P2 = (fx, fy, scroll = 0) => [box.x + box.w / 2 + (fx - 1440) * F * k, box.y + (fy - scroll) * F * k];
    const pt = [s.t0, t1, t2][pg]; const fade = clamp((t - pt) / .25);
    let scroll = 0; if (pg === 0) scroll = 330 + 2000 * ease(seg(t, T('L35') + .55, T('L35') + 1.15));   // hero -> offers
    g.save(); rr(g, box.x, box.y, box.w, box.h, 0); g.clip(); g.fillStyle = '#fff'; g.fillRect(box.x, box.y, box.w, box.h);
    g.globalAlpha = pg ? fade : 1; const sy0 = scroll * F / Z, shh = Math.min(im.height - sy0, box.h / k / Z), sw0 = im.width / Z;
    g.drawImage(im, (im.width - sw0) / 2, sy0, sw0, shh, box.x, box.y, box.w, shh * k * Z); g.globalAlpha = 1;
    if (pg === 0) {
      const tc = T('L34/الأمن'); const [cx0, cy0] = P2(560, 1060, scroll), [cx1, cy1] = P2(1150, 1600, scroll);
      if (scroll < 700) outline(g, cx0, cy0, cx1 - cx0, cy1 - cy0, seg(t, tc, tc + .5), { col: ORANGE, r: 14 });
      const [ox0, oy0] = P2(1846, 2250, scroll), [ox1, oy1] = P2(2612, 3690, scroll); outline(g, ox0, oy0, ox1 - ox0, oy1 - oy0, seg(t, T('L35/Academy') + .5, T('L35/Academy') + 1), { col: ORANGE, r: 18 });
    } else if (pg === 1) {
      const [bx0, by0] = P2(600, 940), [bx1, by1] = P2(1260, 1036); outline(g, bx0, by0, bx1 - bx0, by1 - by0, seg(t, t1 + .4, t1 + .8), { col: ORANGE, r: 10 });
    } else {
      const [lx0, ly0] = P2(30, 150), [lx1, ly1] = P2(750, 1350); outline(g, lx0, ly0, lx1 - lx0, ly1 - ly0, seg(t, t2 + .3, t2 + .8), { col: ORANGE, r: 12 });
      const tv = T('L35/تطور'); const [px0, py0] = P2(370, 66), [px1, py1] = P2(780, 102); hilite(g, px0 - 6, py0 - 4, px1 - px0 + 12, py1 - py0 + 8, seg(t, tv, tv + .4), { a: .45 });
    }
    g.restore();
    const kz = seg(t, T('L34/الصفر'), T('L34/الصفر') + .3); if (kz > 0 && pg === 0) pill(g, 'From zero', sx + 130, sy + sh - 44, { size: 24, k: kz, bg: HI, col: INK });
    // cursor acting
    const C1 = P2(855, 1330, 330), C2 = P2(2230, 3480, 2330), C3 = P2(930, 990), C4 = P2(400, 330);
    cursorAt(g, [[s.t0 + .2, 900, 950], [T('L34/الأمن') + .3, C1[0], C1[1]], [T('L35') + .3, C1[0], C1[1]], [T('L35/Academy') + .6, C2[0], C2[1]], [t1 + .3, C2[0], C2[1]], [t1 + .9, C3[0], C3[1], 1], [t2 + .5, C3[0], C3[1]], [t2 + 1.1, C4[0], C4[1], 1]], t);
  }

  // ---------------------------------------------------------------- full-frame beats (Anass big, free on the paper)
  function sticker(x, y, sc, k, draw) { if (k <= 0) return; g.save(); const e = back(k); g.translate(x, y); g.scale(e * sc, e * sc); g.rotate(-.04); draw(); g.restore(); }
  function progmaBox(x, y, sc, k) { sticker(x, y, sc, k, () => { g.shadowColor = 'rgba(60,40,20,.3)'; g.shadowBlur = 24; g.shadowOffsetY = 10; rr(g, -270, -80, 540, 160, 28); g.fillStyle = HI; g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0; g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); txt(g, 'PROGMA', 0, 6, 104, INK, { w: 900 }); }); }
  function full(c, s) {
    const { t, lt } = c; const z = 1 + .04 * ease(clamp(lt / (s.t1 - s.t0))); const cta = s.id === 'cta', side = cta || s.id === 'future';
    g.save(); g.translate(540, 1500); g.scale(z, z); g.translate(-540, -1500);
    const ent = out(clamp(lt / .35)); SHIELD = null;
    anassAt(t, { x: side ? 330 : 540, y: 1515, s: 1.72 * lerp(.92, 1, ent), face: 1, pose: s.id === 'future' ? 'cta' : s.pose, eyes: s.id === 'war' ? 'wide' : 'n', brows: s.id === 'war' ? [-8, -8] : s.id === 'think' ? [6, 6] : undefined, look: side ? [5, 3] : [0, 0] });
    if (s.id === 'defense' && SHIELD) { const [hx0, hy0, hr] = SHIELD;
      for (let i = 0; i < 6; i++) { const ta = s.t0 + .4 + i * .75; const p = (t - ta) / .7; if (p < 0 || p > 1.6) continue; const yy = hy0 + ((i % 3) - 1) * hr * .45, hx = hx0 + hr * .75;
        g.save(); g.globalAlpha = clamp(2 - p * 1.25); let x, y, a; if (p < 1) { x = lerp(1100, hx, p); y = yy; a = Math.PI; } else { const q = p - 1; x = hx + 260 * q; y = yy - 300 * q + 200 * q * q; a = -1.1; }
        g.translate(x, y); g.rotate(a); g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 0); g.lineTo(0, -20); g.lineTo(0, -8); g.lineTo(-70, -8); g.lineTo(-70, 8); g.lineTo(0, 8); g.lineTo(0, 20); g.closePath(); g.fill(); g.stroke(); g.restore();
        if (p >= 1 && p < 1.25) { g.save(); g.globalAlpha = 1 - (p - 1) * 4; g.strokeStyle = HI; g.lineWidth = 6; for (let j = 0; j < 6; j++) { const a2 = j * TAU / 6; g.beginPath(); g.moveTo(hx + Math.cos(a2) * 30, yy + Math.sin(a2) * 30); g.lineTo(hx + Math.cos(a2) * 60, yy + Math.sin(a2) * 60); g.stroke(); } g.restore(); } } }
    g.restore();
    if (s.id === 'war') { const k = seg(t, T('L8/حرب'), T('L8/حرب') + .3); if (k > 0) pill(g, 'Cyber war?', 800, 760, { size: 44, k, bg: RED }); }
    if (s.id === 'future') { const tf = T('L36/المستقبل'); const k = seg(t, tf - .2, tf + .15);
      sticker(760, 820, .85, k, () => { card(g, -250, -150, 500, 300, { r: 30 }); const w1 = P.measure(g, 'المستقبل', 60, { w: 800 }); hilite(g, 200 - w1 - 8, -110, w1 + 16, 76, seg(t, tf, tf + .3));
        txt(g, 'المستقبل', 200, -70, 60, INK, { align: 'right', dir: 'rtl', w: 800 }); txt(g, 'محتاج ناس', 200, 10, 60, INK, { align: 'right', dir: 'rtl', w: 800 }); txt(g, 'كيعرفو يحميوه', 200, 90, 60, INK, { align: 'right', dir: 'rtl', w: 800 }); }); }
    if (cta) { const tc = s.t0 + .05, tp = s.t0 + .45;
      sticker(760, 820, .82, seg(t, tc - .1, tc + .15), () => card(g, -230, -85, 460, 170, { r: 30 }));
      g.save(); g.translate(760, 808); g.scale(.82, .82); hand(g, 'Comment', 0, 0, 120, seg(t, tc, tc + .45), { under: ORANGE }); g.restore();
      progmaBox(760, 1000, .8, seg(t, tp, tp + .3));
      const km = seg(t, tp + .25, tp + .7); if (km > 0) { g.save(); g.globalAlpha = km; g.translate(0, (1 - out(km)) * 60);
        P.phone(g, 760, 1105, .44, (q) => { q.fillStyle = '#F4F0FF'; q.fillRect(0, 0, 390, 844); q.drawImage(IMG.mobile, 0, 0, 780, 1688 - 100, 0, 50, 390, 794); }); g.restore(); } }
  }
  ev(VEND + .05, 'swipe'); ev(VEND + .45, 'pop'); ev(T('L36/المستقبل'), 'swipe'); ev(T('L8/حرب'), 'boom'); ev(T('L29'), 'pop');

  // ---------------------------------------------------------------- Anass blocking: where he stands per scene, walks between spots
  const KF = []; SC.forEach((s, i) => { if (s.mode === 'full') return; KF.push([s.t0, s.spot ?? (i % 2 ? 830 : 250)]); (s.moves ?? []).forEach(([b, x]) => KF.push([T(b) - .1, x])); });
  KF.sort((a, b) => a[0] - b[0]);
  function stage(t, s) {
    let j = 0; KF.forEach((k, i) => { if (t >= k[0]) j = i; }); const [t0, x1] = KF[j], x0 = j ? KF[j - 1][1] : x1; const dist = Math.abs(x1 - x0), dur = Math.max(.01, dist / 700);
    const k = clamp((t - t0) / dur), x = lerp(x0, x1, ease(k)), walking = k < 1 && dist > 5; const face = walking ? Math.sign(x1 - x0) : (x < 540 ? 1 : -1);
    let pose = 'talk'; if (!walking) { const since = t - (t0 + dur); const cyc = [s.pose ?? 'point', 'talk', 'point', 'open', 'pointSide', 'talk']; pose = since < 1.6 ? 'point' : cyc[Math.floor((t - s.t0) / 2.3) % cyc.length]; }
    return { x, face, walk: walking ? Math.min(1, Math.sin(Math.PI * k) * 2) : 0, pose };
  }
  // ---------------------------------------------------------------- render
  async function renderAt(t) {
    t = clamp(t, 0, END - 1e-3); const s = SC.find(x => t >= x.t0 && t < x.t1) || SC.at(-1); const lt = t - s.t0, d = s.t1 - s.t0;
    const c = { t, lt, d, s };
    g.setTransform(1, 0, 0, 1, 0, 0); P.bg(g, mk);
    if (s.mode === 'full') { P.title(g, s.tl, t, 200); full(c, s); if (s.id !== 'cta') P.captions(g, chunks, t, 350, VEND); return true; }
    P.title(g, s.tl, t, 200);
    const z = 1 + (s.z ?? .08) * ease(clamp(lt / d)), ent = out(clamp(lt / .3));
    g.save(); g.translate(0, -100); g.translate(AREA.cx, AREA.cy); g.scale(z * lerp(.96, 1, ent), z * lerp(.96, 1, ent)); g.translate(-AREA.cx, -AREA.cy + (1 - ent) * 30); g.globalAlpha = clamp(lt / .15);
    s.draw(c); if (s.prop) mascot(g, AREA.x + AREA.w - 40, AREA.y + 4, .78, s.prop, t, seg(t, s.t0 + .25, s.t0 + .6));
    g.restore();
    P.captions(g, chunks, t, 975, VEND);
    const st = stage(t, s); anassAt(t, { x: st.x, y: 1500, s: .8, face: st.face, walk: st.walk, pose: st.pose, look: st.pose === 'point' ? [st.face * 4, -8] : [st.face * 3, -2] });
    return true;
  }
  return { duration: END, events: events.filter(e => e.t >= 0 && e.t < END).sort((a, b) => a.t - b.t), scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })), renderAt };
}
