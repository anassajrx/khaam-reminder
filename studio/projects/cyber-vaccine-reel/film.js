// Reel B "the cyber vaccine" (9:16, 1080x1920, 30 fps). renderAt(t) depends only on t.
// Paper look: section title on top, one UI card, caption pill, Anass in a camera box below (bottom edge 1520). Full-frame Anass on the big beats.
// timing.json = script words (Whisper medium, hand-fixed); env.json = voice loudness per frame (mouth).
import { LINES } from './script.js';
import * as K from './lib/kit.js';
import * as P from './lib/paper.js';
import { seg } from './lib/rig.js';
const { clamp, lerp, ease, out, back, rnd, rr, dot } = K;
const { ORANGE, INK, HI, GREEN, RED, BLUE, GREY, AREA, BOX, txt, card, pill, hilite, outline, hand, mascot, cursorAt, check } = P;
const TAU = Math.PI * 2;
export const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»'’]/g, '').toLowerCase();
const FULLBOX = { x: 70, y: 330, w: 940, h: 960, r: 48 };

export async function init(canvas, opt = {}) {
  const mk = opt.mk; const load = opt.load;
  const timing = await load('timing.json'); let env = null; try { env = await load('env.json'); } catch { }
  const words = timing.words.map(w => ({ ...w, t: w.s, te: w.e }));
  const END = Math.min(80.96, words.at(-1).te + .3);
  const lineWords = n => words.filter(w => w.line === n);
  const find = ref => { const [L, q] = ref.split('/'), n = +L.slice(1), ws = lineWords(n); if (!ws.length) throw new Error('no line ' + ref);
    if (!q) return ws[0]; const w = ws.find(x => strip(x.w) === strip(q)) || ws.find(x => strip(x.w).startsWith(strip(q))); if (!w) { globalThis.WMISS?.add(ref); throw new Error('no word ' + ref); } return w; };
  const T = b => typeof b === 'number' ? b : Array.isArray(b) ? T(b[0]) + b[1] : find(b).t;
  const TE = b => find(b).te;
  const g = canvas.getContext('2d');
  const { NC } = await import('./fonts.mjs'); const IMG = { mobile: await NC.loadImage(new URL('./assets/progma/academy-mobile.jpg', import.meta.url).pathname) };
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
  // each: at (beat), titles [[beat, text]], mode 'split'|'full', mascot prop, draw(c), pose
  const SCENES = [
    { id: 'vaccine', at: 0, spot: 220, titles: [[0, 'The Cyber Vaccine'], ['L2/القيمة', 'Your value?']], prop: 'magnifier', pose: 'open', draw: sVaccine },
    { id: 'attacks', at: 'L3', spot: 840, moves: [['L3/المؤسسات', 560]], titles: [['L3', 'Cyber Attacks'], ['L4', 'Just these days']], prop: 'magnifier', draw: sMap },
    { id: 'news', at: 'L5', spot: 230, moves: [['L6', 850], ['L7', 230], ['L8', 850]], titles: [['L5', 'NASA'], ['L5/مدعومة', 'AI-powered attacks'], ['L6', 'Woolworths'], ['L6/عطل', 'Online shopping down'], ['L7', 'Australia Post'], ['L7/خمسة', '5 million customers'], ['L8', 'Nestlé'], ['L8/لمعلومات', 'Staff & partner data']], prop: 'lock', pose: 'point', draw: sNews, z: .05 },
    { id: 'think', at: 'L9', mode: 'full', titles: [['L9', 'Stop. Think.']], pose: 'finger', draw: null },
    { id: 'budget', at: 'L10', spot: 250, moves: [['L11/ماشي', 820]], titles: [['L10', 'Big budget'], ['L11/ماشي', 'Still hacked']], prop: 'hat', pose: 'point', draw: sBudget },
    { id: 'small', at: 'L12', spot: 840, moves: [['L12/فريق', 540]], titles: [['L12', 'Small companies'], ['L12/آلاف', 'Thousands of them'], ['L12/فريق', 'No security team']], prop: 'lock', draw: sSmall },
    { id: 'message', at: 'L13', spot: 250, moves: [['L15', 830]], titles: [['L13', 'A clear message'], ['L14', 'Cyber Security'], ['L15', 'In demand'], ['L15/المستقبل', 'The future']], prop: 'mega', pose: 'open', draw: sChart },
    { id: 'defense', at: 'L16', mode: 'full', titles: [['L16', 'Cyber Security'], ['L16/خط', 'First line of defense']], pose: 'shield', draw: null },
    { id: 'wanted', at: 'L17', spot: 220, moves: [['L18/مهارة', 860]], titles: [['L17', 'Companies need you'], ['L18/كتكتسب', 'A skill the world needs']], prop: 'mega', pose: 'open', draw: sPhone },
    { id: 'cta', at: 'L19', mode: 'full', titles: [['L19', 'Want to know more?']], pose: 'cta', draw: null },
  ];
  const SC = SCENES.map((s, i) => ({ ...s, i, t0: i === 0 ? 0 : T(s.at) - .05 }));
  SC.forEach((s, i) => { s.t1 = i < SC.length - 1 ? SC[i + 1].t0 : END; s.tl = s.titles.map(([b, x]) => [b === 0 ? 0 : Math.max(s.t0, T(b) - .05), x]); });
  SC.forEach((s, i) => { if (i) ev(s.t0, 'whoosh'); s.tl.slice(1).forEach(([a]) => ev(a, 'swipe')); });

  // ---------------------------------------------------------------- S1 vaccine → global company
  function sVaccine(c) {
    const { t } = c; const A = AREA; card(g, A.x, A.y, A.w, A.h, { r: 40 });
    const bx = 770, by = 860; // building card
    const kB = back(seg(t, .5, .9)); if (kB > 0) { g.save(); g.translate(bx, by - 170); g.scale(kB, kB); card(g, -170, -190, 340, 400, { r: 32, grad: true }); P.building(g, 0, 150, .95, { w: 180, h: 270, seed: 3 });
      txt(g, 'Global Company', 0, -150, 30, INK, { w: 800 }); const kh = seg(t, T('L1/شركة'), T('L1/شركة') + .3); if (kh > 0) { hilite(g, -125, -172, 250, 44, kh); txt(g, 'Global Company', 0, -150, 30, INK, { w: 800 }); } g.restore(); }
    // ring that closes around the building once the vaccine lands
    const drop = 3.5, kr = seg(t, drop + .1, drop + .9);
    if (kr > 0) { g.save(); g.lineWidth = 14; g.strokeStyle = GREEN; g.lineCap = 'round'; g.beginPath(); g.arc(bx, by - 170, 230, -Math.PI / 2, -Math.PI / 2 + TAU * ease(kr)); g.stroke();
      if (kr >= 1) { g.globalAlpha = .25 * (1 - seg(t, drop + .9, drop + 1.6)); g.lineWidth = 30; g.beginPath(); g.arc(bx, by - 170, 230 + 40 * seg(t, drop + .9, drop + 1.6), 0, TAU); g.stroke(); } g.restore(); check(g, bx + 165, by - 330, 30, seg(t, drop + .8, drop + 1.2)); }
    // vial: pops in, grabbed, dragged onto the building
    const path = [[1.0, 420, 820], [1.4, 300, 700, 1], [3.4, bx - 40, by - 200], [3.5, bx - 40, by - 200, 1], [4.6, 620, 560]];
    const kv = back(seg(t, .2, .6)); const grab = t >= 1.4 && t < 3.5; let vx = 300, vy = 700, vs = 1.15 * kv, vr = Math.sin(t * 2) * .05;
    if (t >= 1.4) { const k = ease(seg(t, 1.45, 3.4)); vx = lerp(300, bx - 40, k); vy = lerp(700, by - 200, k) - Math.sin(Math.PI * k) * 120; vr = lerp(0, .25, Math.sin(Math.PI * k)); }
    if (t >= 3.5) { const k = seg(t, 3.5, 3.9); vs = 1.15 * lerp(1, .55, ease(k)); vx = bx - 40 + 150 * ease(k); vy = by - 200 - 150 * ease(k); }
    if (kv > 0) P.vial(g, vx, vy, vs * (grab ? 1.06 : 1), vr);
    if (t < 1.4) txt(g, 'Cyber Vaccine', 300, 920, 30, GREY, { w: 700, alpha: clamp(seg(t, .5, .8)) });
    // price chip on "القيمة"
    const tq = T('L2/القيمة'); const kp = seg(t, tq, tq + .35);
    if (kp > 0) { pill(g, '$???', 330, 520, { size: 64, k: kp, bg: '#fff', col: INK, w: 900 }); const kh = seg(t, tq + .3, tq + .55); if (kh > 0) { g.save(); g.globalCompositeOperation = 'multiply'; hilite(g, 250, 488, 160, 66, kh); g.restore(); } }
    cursorAt(g, path, t);
  }
  ev(1.4, 'click'); ev(3.5, 'pop'); ev(4.3, 'ding');

  // ---------------------------------------------------------------- S2 world map, attacks
  function sMap(c) {
    const { t, s } = c; const A = AREA; P.win(g, A.x, A.y, A.w, A.h, { tab: 'Threat monitor', url: 'monitor.company.com/live' });
    txt(g, 'Live attacks', A.x + 40, A.y + 128, 26, INK, { align: 'left', w: 800 }); pill(g, 'LIVE', A.x + A.w - 170, A.y + 128, { size: 20, bg: 'rgba(229,72,77,.12)', col: RED, dot: RED });
    const W = K.WORLD, cols = 72, rows = W.length, w = 860, cell = w / cols, x0 = 540 - w / 2, y0 = A.y + 160;
    let n = 0; const t0 = s.t0 + .3;
    for (let r = 0; r < rows; r++) for (let cc = 0; cc < cols; cc++) { if (W[r][cc] !== '#') continue; const x = x0 + cc * cell + cell / 2, y = y0 + r * cell + cell / 2;
      const hit = rnd(r * 13.1 + cc * 7.7) < .09, th = t0 + rnd(r * 3.3 + cc * 1.9) * 5.2; dot(g, x, y, cell * .36, '#D9D2C6');
      if (hit && t >= th) { n++; const k = seg(t, th, th + .3), p = (t - th) % 1.4 / 1.4; dot(g, x, y, cell * .55 * back(k), RED); g.save(); g.globalAlpha = .45 * (1 - p); g.beginPath(); g.arc(x, y, cell * (.6 + 1.8 * p), 0, TAU); g.strokeStyle = RED; g.lineWidth = 3; g.stroke(); g.restore(); } }
    // counter of red dots on the map
    const cy = A.y + A.h - 80; rr(g, A.x + 40, cy - 46, 330, 92, 24); g.fillStyle = '#F6F3EE'; g.fill(); dot(g, A.x + 82, cy, 12, RED);
    txt(g, K.fmt(n), A.x + 110, cy - 10, 44, INK, { align: 'left', w: 900 }); txt(g, 'attacks on the map', A.x + 112, cy + 26, 20, GREY, { align: 'left', w: 600 });
    const k4 = seg(t, T('L4') - .05, T('L4') + .3); if (k4 > 0) pill(g, 'This week', A.x + A.w - 170, cy, { size: 32, k: k4, bg: HI, col: INK, w: 800 });
    const ka = seg(t, T('L3/المؤسسات') - .1, T('L3/المؤسسات') + .25); if (ka > 0) pill(g, 'Big companies too', 540, cy, { size: 26, k: ka, dot: RED });
  }

  // ---------------------------------------------------------------- S3 four news cards (stack)
  const NEWS = [
    { at: 'L5', src: 'World News', col: '#2F6FEB', key: 'L5/مدعومة', lines: [{ t: 'ناسا ضمن مؤسسات حكومية أمريكية' }, { t: 'تعرضت لهجمات إلكترونية' }, { t: 'مدعومة بالذكاء الاصطناعي', key: 1 }] },
    { at: 'L6', src: 'Business Daily', col: '#0F8F5B', key: 'L6/عطل', lines: [{ t: 'Woolworths: هجوم إلكتروني' }, { t: 'عطّل التسوق الإلكتروني', key: 1 }, { t: 'وتسبب في خسائر كبيرة' }] },
    { at: 'L7', src: 'Tech Report', col: '#C2410C', key: 'L7/اختراق', hi: 'L7/خمسة', lines: [{ t: 'Australia Post تعلن اختراق' }, { t: 'معلومات شخصية ديال حوالي' }, { t: '5 ملايين زبون', key: 1 }] },
    { at: 'L8', src: 'Global Wire', col: '#7C3AED' && '#B45309', key: 'L8/أنظمتها', lines: [{ t: 'Nestlé تؤكد اختراق أنظمتها', key: 1 }, { t: 'والوصول لمعلومات موظفين' }, { t: 'وزبناء وشركاء' }] },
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
  // ---------------------------------------------------------------- S5 big budget settings
  const ROWS = [['Budget', 'L10/ميزانيات'], ['Tech teams', 'L10/فرق'], ['Experts', 'L10/وخبراء']];
  ROWS.forEach(([, b]) => { ev(T(b) - .02, 'click'); ev(T(b) + .15, 'tick'); ev(T(b) + .35, 'ding'); }); ev(T('L11/ماشي'), 'buzz');
  function sBudget(c) {
    const { t } = c; const A = AREA; P.win(g, A.x, A.y, A.w, A.h, { tab: 'Security settings', url: 'admin.company.com/security' });
    g.fillStyle = '#F6F4F0'; g.fillRect(A.x + 1, A.y + 94, 200, A.h - 96); ['Overview', 'Security', 'Team', 'Billing'].forEach((l, i) => { if (i === 1) { rr(g, A.x + 14, A.y + 112 + i * 52, 172, 42, 10); g.fillStyle = '#E8E4DD'; g.fill(); } txt(g, l, A.x + 34, A.y + 133 + i * 52, 20, i === 1 ? INK : GREY, { align: 'left', w: i === 1 ? 700 : 500 }); });
    const RX = A.x + 220, RW = A.w - 250;
    const path = [[c.s.t0 + .2, 900, 960]]; ROWS.forEach(([, b], i) => path.push([T(b) - .02, RX + RW - 90, A.y + 112 + 42 + i * 104, 1]));
    ROWS.forEach(([lab, b], i) => P.toggleRow(g, RX, A.y + 112 + i * 104, RW, lab, seg(t, T(b), T(b) + .25), { h: 84 }));
    const tm = T('L11/ماشي'); const kr = seg(t, tm, tm + .5);
    P.toggleRow(g, RX, A.y + 112 + 3 * 104, RW, 'Attacks stopped?', 0, { red: t >= tm, shake: t >= tm ? kr : 0, h: 84 });
    if (t >= tm) { const kk = seg(t, tm + .3, tm + .6); pill(g, 'Not always', RX + RW / 2, A.y + 112 + 4 * 104 + 40, { size: 30, k: kk, bg: RED, col: '#fff' }); }
    path.push([tm - .3, RX + RW / 2 + 200, A.y + 600]); cursorAt(g, path, t);
  }

  // ---------------------------------------------------------------- S6 small companies, pull back
  function shop(q, x, y, s, open, seed) { q.save(); q.translate(x, y); q.scale(s, s); card(q, -70, -80, 140, 160, { r: 20, blur: 14, dy: 5 });
    const cols = ['#F4A261', '#2A9D8F', '#E76F51', '#8AB17D', '#6C8EBF']; rr(q, -50, -60, 100, 26, 8); q.fillStyle = cols[seed % 5]; q.fill();
    for (let i = 0; i < 5; i++) { q.fillStyle = i % 2 ? '#fff' : cols[seed % 5]; q.beginPath(); q.arc(-40 + i * 20, -34, 10, 0, Math.PI); q.fill(); }
    rr(q, -44, -14, 40, 54, 6); q.fillStyle = '#CFE6FA'; q.fill(); rr(q, 6, -14, 38, 54, 6); q.fillStyle = '#5B4636'; q.fill();
    P.padlock(q, 38, -70, .42, open); q.restore(); }
  function sSmall(c) {
    const { t, s } = c; const A = AREA; card(g, A.x, A.y, A.w, A.h, { r: 40 }); g.save(); rr(g, A.x, A.y, A.w, A.h, 40); g.clip();
    const z = lerp(1.7, .42, ease(seg(t, T('L12/آلاف') - .4, T('L12/آلاف') + 1.2))); g.translate(540, 680); g.scale(z, z);
    for (let r = -9; r <= 9; r++) for (let cc = -12; cc <= 12; cc++) { const x = cc * 180, y = r * 200; if (Math.abs(x * z) > 560 || Math.abs(y * z) > 400) continue;
      const d = Math.abs(r) + Math.abs(cc); const k = back(seg(t, s.t0 + .1 + d * .06, s.t0 + .4 + d * .06)); if (k <= 0) continue; shop(g, x, y, k, seg(t, s.t0 + .5 + rnd(r * 9 + cc) * 1.5, s.t0 + .9 + rnd(r * 9 + cc) * 1.5), Math.abs(r * 7 + cc * 3)); }
    g.restore(); const kf = seg(t, T('L12/فريق') - .05, T('L12/فريق') + .3); if (kf > 0) pill(g, '0 security team', 540, A.y + A.h - 70, { size: 34, k: kf, bg: RED, col: '#fff', w: 800 });
  }
  ev(T('L12/آلاف'), 'whoosh');

  // ---------------------------------------------------------------- S7 message → demand chart
  function sChart(c) {
    const { t } = c; const A = AREA; const t15 = T('L15') - .05;
    if (t < t15) { // the message card
      card(g, A.x + 40, A.y + 70, A.w - 80, A.h - 140, { r: 40, grad: true }); P.mascot(g, A.x + 160, A.y + 210, .9, 'mega', t, seg(t, c.s.t0, c.s.t0 + .4));
      txt(g, 'Cyber Security', 600, A.y + 210, 70, INK, { w: 900 }); const k14 = seg(t, T('L14') - .05, T('L14') + .3);
      txt(g, 'is not just a tech major', 540, A.y + 330, 54, INK, { w: 700, alpha: k14 });
      const km = seg(t, T('L14/مجرد'), T('L14/مجرد') + .5); if (km > 0) { g.save(); g.strokeStyle = ORANGE; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(280, A.y + 374); g.lineTo(lerp(280, 800, ease(km)), A.y + 368 + Math.sin(km * 9) * 3); g.stroke(); g.restore(); }
      const kk = seg(t, T('L14/تقني') + .2, T('L14/تقني') + .5); if (kk > 0) pill(g, 'It’s a frontline job', 540, A.y + 450, { size: 34, k: kk, bg: INK });
      return; }
    card(g, A.x, A.y, A.w, A.h, { r: 40 }); txt(g, 'Demand for cyber security experts', A.x + 50, A.y + 60, 30, INK, { align: 'left', w: 800, maxW: 700 });
    const gx = A.x + 90, gy = A.y + A.h - 90, gw = A.w - 160, gh = A.h - 210;
    g.save(); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(gx, gy - gh * i / 4); g.lineTo(gx + gw, gy - gh * i / 4); g.stroke(); } g.restore();
    const tf = T('L15/المستقبل'); const k = seg(t, t15 + .2, tf + .4); const N = 60; const pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N; const v = .08 + .35 * u + .9 * Math.pow(u, 3.2) + .03 * Math.sin(u * 30); pts.push([gx + gw * u, gy - gh * v]); }
    const m = Math.max(1, Math.floor(N * ease(k))); g.save(); rr(g, A.x, A.y - 400, A.w, A.h + 400, 40); g.clip();
    g.beginPath(); g.moveTo(gx, gy); for (let i = 0; i <= m; i++) g.lineTo(...pts[i]); g.lineTo(pts[m][0], gy); g.closePath(); const gr = g.createLinearGradient(0, gy - gh, 0, gy); gr.addColorStop(0, 'rgba(139,92,246,.35)'); gr.addColorStop(1, 'rgba(139,92,246,0)'); g.fillStyle = gr; g.fill();
    g.beginPath(); for (let i = 0; i <= m; i++) i ? g.lineTo(...pts[i]) : g.moveTo(...pts[i]); g.lineWidth = 10; g.strokeStyle = ORANGE; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); dot(g, ...pts[m], 14, ORANGE); dot(g, ...pts[m], 6, '#fff'); g.restore();
    txt(g, 'Today', gx + gw * .45, gy + 40, 24, GREY, { w: 700 }); txt(g, 'Future', gx + gw - 30, gy + 40, 24, GREY, { w: 700 });
    const kt = seg(t, T('L15/اليوم'), T('L15/اليوم') + .3); if (kt > 0) pill(g, 'Needed today', gx + gw * .45, gy - gh * .3, { size: 26, k: kt });
    const kf = seg(t, tf, tf + .3); if (kf > 0) { pill(g, 'Even more ↑', gx + gw - 140, A.y + 150, { size: 30, k: kf, bg: HI, col: INK, w: 800 }); }
  }
  ev(T('L15/المستقبل'), 'rise');

  // ---------------------------------------------------------------- S8 notifications on a lock screen
  const NOTES = [['L17/الشركات', 'Security team', 'We need you', 'Can you protect our systems?', '#2F6FEB'], ['L18', 'Recruiter', 'Job offer', 'Cyber security analyst role', '#0F8F5B'], ['L18/مهارة', 'Careers', 'Interview request', 'Your skills are in demand', '#8B5CF6']];
  NOTES.forEach(n => ev(T(n[0]), 'ping'));
  function sPhone(c) {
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

  // ---------------------------------------------------------------- full-frame beats (Anass big, free on the paper)
  function full(c, s) {
    const { t, lt } = c; const z = 1 + .04 * ease(clamp(lt / (s.t1 - s.t0))); const cta = s.id === 'cta';
    g.save(); g.translate(540, 1500); g.scale(z, z); g.translate(-540, -1500);
    const ent = out(clamp(lt / .35)); SHIELD = null;
    anassAt(t, { x: cta ? 330 : 540, y: 1515, s: 1.72 * lerp(.92, 1, ent), face: 1, pose: s.pose, brows: s.id === 'think' ? [6, 6] : undefined, look: cta ? [5, 3] : [0, 0] });
    if (s.id === 'defense' && SHIELD) { const [hx0, hy0, hr] = SHIELD;
      for (let i = 0; i < 6; i++) { const ta = s.t0 + .5 + i * .75; const p = (t - ta) / .7; if (p < 0 || p > 1.6) continue; const yy = hy0 + ((i % 3) - 1) * hr * .45, hx = hx0 + hr * .75;
        g.save(); g.globalAlpha = clamp(2 - p * 1.25); let x, y, a; if (p < 1) { x = lerp(1100, hx, p); y = yy; a = Math.PI; } else { const q = p - 1; x = hx + 260 * q; y = yy - 300 * q + 200 * q * q; a = -1.1; }
        g.translate(x, y); g.rotate(a); g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 0); g.lineTo(0, -20); g.lineTo(0, -8); g.lineTo(-70, -8); g.lineTo(-70, 8); g.lineTo(0, 8); g.lineTo(0, 20); g.closePath(); g.fill(); g.stroke(); g.restore();
        if (p >= 1 && p < 1.25) { g.save(); g.globalAlpha = 1 - (p - 1) * 4; g.strokeStyle = HI; g.lineWidth = 6; for (let j = 0; j < 6; j++) { const a2 = j * TAU / 6; g.beginPath(); g.moveTo(hx + Math.cos(a2) * 30, yy + Math.sin(a2) * 30); g.lineTo(hx + Math.cos(a2) * 60, yy + Math.sin(a2) * 60); g.stroke(); } g.restore(); } } }
    g.restore();
    if (cta) { // handwritten "Comment" + yellow PROGMA box, right of Anass
      const tc = T('L19/تعليق') - .2, tp = T('L19/فيه'); { const kc = seg(t, tc - .15, tc + .1); if (kc > 0) { g.save(); const e = back(kc); g.translate(760, 820); g.scale(e * .82, e * .82); g.rotate(-.05); card(g, -230, -85, 460, 170, { r: 30 }); g.restore(); } }
      g.save(); g.translate(760, 808); g.scale(.82, .82); hand(g, 'Comment', 0, 0, 120, seg(t, tc, tc + .5), { under: ORANGE }); g.restore();
      const kp = seg(t, tp, tp + .3); if (kp > 0) { g.save(); const e = back(kp); g.translate(760, 1000); g.scale(e * .8, e * .8); g.rotate(-.03); g.shadowColor = 'rgba(60,40,20,.3)'; g.shadowBlur = 24; g.shadowOffsetY = 10; rr(g, -270, -80, 540, 160, 28); g.fillStyle = HI; g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0; g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); txt(g, 'PROGMA', 0, 6, 104, INK, { w: 900 }); g.restore(); }
      const km = seg(t, tp + .25, tp + .7); if (km > 0) { g.save(); g.globalAlpha = km; g.translate(0, (1 - out(km)) * 60);
        P.phone(g, 760, 1105, .44, (q) => { q.fillStyle = '#F4F0FF'; q.fillRect(0, 0, 390, 844); q.drawImage(IMG.mobile, 0, 0, 780, 1688 - 100, 0, 50, 390, 794); }); g.restore(); }
    }
  }
  ev(T('L19/تعليق') - .2, 'swipe'); ev(T('L19/فيه'), 'pop'); ev(T('L9'), 'pop');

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
    if (s.mode === 'full') { P.title(g, s.tl, t, 200); full(c, s); P.captions(g, chunks, t, 350, END); return true; }
    P.title(g, s.tl, t, 200);
    const z = 1 + (s.z ?? .08) * ease(clamp(lt / d)), ent = out(clamp(lt / .3));
    g.save(); g.translate(0, -100); g.translate(AREA.cx, AREA.cy); g.scale(z * lerp(.96, 1, ent), z * lerp(.96, 1, ent)); g.translate(-AREA.cx, -AREA.cy + (1 - ent) * 30); g.globalAlpha = clamp(lt / .15);
    s.draw(c); if (s.prop) mascot(g, AREA.x + AREA.w - 40, AREA.y + 4, .78, s.prop, t, seg(t, s.t0 + .25, s.t0 + .6));
    g.restore();
    P.captions(g, chunks, t, 975, END);
    const st = stage(t, s); anassAt(t, { x: st.x, y: 1500, s: .8, face: st.face, walk: st.walk, pose: st.pose, look: st.pose === 'point' ? [st.face * 4, -8] : [st.face * 3, -2] });
    return true;
  }
  return { duration: END, events: events.filter(e => e.t >= 0 && e.t < END).sort((a, b) => a.t - b.t), scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })), renderAt };
}
