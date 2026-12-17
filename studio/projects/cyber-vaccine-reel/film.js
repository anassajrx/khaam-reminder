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
  const talking = t => words.some(w => t >= w.t - .03 && t <= w.te + .05);
  const mouth = t => { if (!talking(t)) return 0; if (env) { const i = Math.floor(t * env.fps); const v = Math.max(env.rms[i] ?? 0, env.rms[i + 1] ?? 0); return v < env.q[0] ? 0 : v < env.q[1] ? 1 : v < env.q[2] ? 2 : 3; } return [1, 2, 3, 2][Math.floor(t * 12) % 4]; };
  const blink = t => (t % 3.4) < .11 ? 1 : 0;
  const chunks = P.makeChunks(words, LINES.map((_, i) => i + 1));
  const events = []; const ev = (t, type) => events.push({ t, type });

  // ---------------------------------------------------------------- Anass
  function anass(t, b, o = {}) {
    const s = o.s ?? .9, x = o.x ?? b.x + b.w / 2, y = o.y ?? b.y + 32 + 475 * s, sw = Math.sin(t * 4.2) * 7, face = o.face ?? 1;
    let arms = [[-24 + sw * .4, -14], [26 - sw * .3, 60 + sw]];
    if (o.pose === 'finger') arms = [[-22, -12], [-118 + sw * .2, -178]];
    if (o.pose === 'point') arms = [[-22, -12], [100 + sw * .3, 96]];
    if (o.pose === 'shield') arms = [[-24, -14], [72, 150]];
    if (o.pose === 'cta') arms = [[-24 + sw * .3, -14], [42, 28]];
    if (o.pose === 'open') arms = [[-60 - sw * .4, -120], [60 + sw * .4, 120]];
    const hold = o.pose === 'finger' ? (q, h) => { q.save(); q.lineCap = 'round'; q.lineWidth = 13; q.strokeStyle = C_INK; q.beginPath(); q.moveTo(h[0], h[1]); q.lineTo(h[0] + 4, h[1] - 38); q.stroke(); q.restore(); }
      : o.pose === 'shield' ? (q, h) => K.shield(q, h[0] + 20, h[1] - 20, 80, GREEN, INK, true) : undefined;
    P.anassIn(g, b, { x, y, s, face, arms, eyes: o.eyes ?? 'n', brows: o.brows, mouth: mouth(t), blink: blink(t), bob: Math.sin(t * 2.6) * 4, lean: o.lean ?? 0, look: o.look ?? [0, 0], hold });
  }
  const C_INK = '#22202A';

  // ---------------------------------------------------------------- scenes
  // each: at (beat), titles [[beat, text]], mode 'split'|'full', mascot prop, draw(c), pose
  const SCENES = [
    { id: 'vaccine', at: 0, titles: [[0, 'The Cyber Vaccine'], ['L2/القيمة', 'Your value?']], prop: 'magnifier', pose: 'open', draw: sVaccine },
    { id: 'attacks', at: 'L3', titles: [['L3', 'Cyber Attacks'], ['L4', 'Just these days']], prop: 'magnifier', draw: sMap },
    { id: 'news', at: 'L5', titles: [['L5', 'NASA'], ['L5/مدعومة', 'AI-powered attacks'], ['L6', 'Woolworths'], ['L6/عطل', 'Online shopping down'], ['L7', 'Australia Post'], ['L7/خمسة', '5 million customers'], ['L8', 'Nestlé'], ['L8/لمعلومات', 'Staff & partner data']], prop: 'lock', pose: 'point', draw: sNews, z: .05 },
    { id: 'think', at: 'L9', mode: 'full', titles: [['L9', 'Stop. Think.']], pose: 'finger', draw: null },
    { id: 'budget', at: 'L10', titles: [['L10', 'Big budget'], ['L11/ماشي', 'Still hacked']], prop: 'hat', pose: 'point', draw: sBudget },
    { id: 'small', at: 'L12', titles: [['L12', 'Small companies'], ['L12/آلاف', 'Thousands of them'], ['L12/فريق', 'No security team']], prop: 'lock', draw: sSmall },
    { id: 'message', at: 'L13', titles: [['L13', 'A clear message'], ['L14', 'Cyber Security'], ['L15', 'In demand'], ['L15/المستقبل', 'The future']], prop: 'mega', pose: 'open', draw: sChart },
    { id: 'defense', at: 'L16', mode: 'full', titles: [['L16', 'Cyber Security'], ['L16/خط', 'First line of defense']], pose: 'shield', draw: null },
    { id: 'wanted', at: 'L17', titles: [['L17', 'Companies need you'], ['L18/كتكتسب', 'A skill the world needs']], prop: 'mega', pose: 'open', draw: sPhone },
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
    const { t, s } = c; const A = AREA; card(g, A.x, A.y, A.w, A.h, { r: 40 });
    txt(g, 'Live threat map', A.x + 50, A.y + 56, 30, INK, { align: 'left', w: 800 }); pill(g, 'LIVE', A.x + A.w - 170, A.y + 56, { size: 22, bg: 'rgba(229,72,77,.12)', col: RED, dot: RED });
    const W = K.WORLD, cols = 72, rows = W.length, w = 880, cell = w / cols, x0 = 540 - w / 2, y0 = A.y + 110;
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
  function sNews(c) {
    const { t } = c; const ts = NEWS.map(n => T(n.at) - .05); let cur = 0; ts.forEach((a, i) => { if (t >= a) cur = i; });
    for (let i = Math.max(0, cur - 2); i <= cur; i++) { const n = NEWS[i], depth = cur - i; const kin = out(seg(t, ts[i], ts[i] + .45)); const knext = i < cur ? ease(seg(t, ts[i + 1], ts[i + 1] + .45)) : 0;
      const dd = depth - 1 + knext; // how far back this card is
      g.save(); const sc = i === cur ? 1 : lerp(1, .9, clamp(dd + 1 - (depth - 1)) ) ** (depth) ; const y = 380 + (1 - kin) * 700 - (i < cur ? 70 * (depth - 1 + knext) : 0);
      g.translate(540, y + 300); g.rotate(i < cur ? -.045 * (depth - 1 + knext) : (1 - kin) * .06); g.scale(i < cur ? Math.pow(.92, depth - 1 + knext) : 1, i < cur ? Math.pow(.92, depth - 1 + knext) : 1); g.translate(-540, -(y + 300));
      if (i < cur) g.globalAlpha = 1 - .35 * (depth - 1 + knext);
      const tk = T(n.key), khi = n.hi ? seg(t, T(n.hi), T(n.hi) + .3) : undefined;
      const r = P.newsCard(g, 80, y, 920, n.src, n.lines, { col: n.col, size: 50, lh: 72, imgH: 150, hi: khi, img: (q, ix, iy, iw, ih) => { P.padlock(q, ix + iw / 2, iy + ih / 2 - 10, .95, seg(t, tk + .1, tk + .5), seg(t, tk + .1, tk + .6)); } });
      const kb = r.boxes[0]; if (kb) outline(g, kb[0], kb[1], kb[2], kb[3], seg(t, tk, tk + .6));
      g.restore(); }
  }

  // ---------------------------------------------------------------- S5 big budget settings
  const ROWS = [['Budget', 'L10/ميزانيات'], ['Tech teams', 'L10/فرق'], ['Experts', 'L10/وخبراء']];
  ROWS.forEach(([, b]) => { ev(T(b) - .02, 'click'); ev(T(b) + .15, 'tick'); ev(T(b) + .35, 'ding'); }); ev(T('L11/ماشي'), 'buzz');
  function sBudget(c) {
    const { t } = c; const A = AREA; card(g, A.x, A.y, A.w, A.h, { r: 40 });
    txt(g, 'Company security', A.x + 50, A.y + 62, 34, INK, { align: 'left', w: 900 }); txt(g, 'Settings', A.x + A.w - 50, A.y + 62, 26, GREY, { align: 'right', w: 600 });
    const path = [[c.s.t0 + .2, 900, 960]]; ROWS.forEach(([, b], i) => path.push([T(b) - .02, A.x + A.w - 100, A.y + 160 + i * 112, 1]));
    ROWS.forEach(([lab, b], i) => P.toggleRow(g, A.x + 40, A.y + 114 + i * 112, A.w - 80, lab, seg(t, T(b), T(b) + .25)));
    const tm = T('L11/ماشي'); const kr = seg(t, tm, tm + .5);
    P.toggleRow(g, A.x + 40, A.y + 114 + 3 * 112, A.w - 80, 'Attacks stopped?', 0, { red: t >= tm, shake: t >= tm ? kr : 0 });
    if (t >= tm) { const kk = seg(t, tm + .3, tm + .6); pill(g, 'Not always', A.x + A.w / 2, A.y + 114 + 4 * 112 + 30, { size: 30, k: kk, bg: RED, col: '#fff' }); }
    path.push([tm - .3, A.x + A.w / 2, A.y + 590]); cursorAt(g, path, t);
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
    g.beginPath(); g.moveTo(gx, gy); for (let i = 0; i <= m; i++) g.lineTo(...pts[i]); g.lineTo(pts[m][0], gy); g.closePath(); const gr = g.createLinearGradient(0, gy - gh, 0, gy); gr.addColorStop(0, 'rgba(217,119,87,.35)'); gr.addColorStop(1, 'rgba(217,119,87,0)'); g.fillStyle = gr; g.fill();
    g.beginPath(); for (let i = 0; i <= m; i++) i ? g.lineTo(...pts[i]) : g.moveTo(...pts[i]); g.lineWidth = 10; g.strokeStyle = ORANGE; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); dot(g, ...pts[m], 14, ORANGE); dot(g, ...pts[m], 6, '#fff'); g.restore();
    txt(g, 'Today', gx + gw * .45, gy + 40, 24, GREY, { w: 700 }); txt(g, 'Future', gx + gw - 30, gy + 40, 24, GREY, { w: 700 });
    const kt = seg(t, T('L15/اليوم'), T('L15/اليوم') + .3); if (kt > 0) pill(g, 'Needed today', gx + gw * .45, gy - gh * .3, { size: 26, k: kt });
    const kf = seg(t, tf, tf + .3); if (kf > 0) { pill(g, 'Even more ↑', gx + gw - 140, A.y + 150, { size: 30, k: kf, bg: HI, col: INK, w: 800 }); }
  }
  ev(T('L15/المستقبل'), 'rise');

  // ---------------------------------------------------------------- S8 notifications on a lock screen
  const NOTES = [['L17/الشركات', 'Security team', 'We need you', 'Can you protect our systems?', '#2F6FEB'], ['L18', 'Recruiter', 'Job offer', 'Cyber security analyst role', '#0F8F5B'], ['L18/مهارة', 'Careers', 'Interview request', 'Your skills are in demand', '#D97757']];
  NOTES.forEach(n => ev(T(n[0]), 'ping'));
  function sPhone(c) {
    const { t } = c; const A = AREA, PW = 560, px = 540 - PW / 2, py = A.y - 10, ph = A.h + 20;
    g.save(); g.beginPath(); g.rect(px - 60, py - 60, PW + 120, ph + 60); g.clip();
    g.save(); rr(g, px, py, PW, ph + 200, 70); g.shadowColor = 'rgba(60,40,20,.25)'; g.shadowBlur = 40; g.shadowOffsetY = 14; g.fillStyle = '#1B1C20'; g.fill(); g.restore();
    g.save(); rr(g, px + 14, py + 14, PW - 28, ph + 200, 58); g.clip(); const s = (PW - 28) / 390; g.translate(px + 14, py + 14); g.scale(s, s); UIlock(g); g.restore();
    rr(g, 540 - 70, py + 30, 140, 40, 20); g.fillStyle = '#000'; g.fill();
    let n = 0; NOTES.forEach((x, i) => { if (t >= T(x[0]) - .05) n = i + 1; });
    for (let i = 0; i < n; i++) { const [b, app, ti, body, col] = NOTES[i]; const ki = out(seg(t, T(b) - .05, T(b) + .35)); const slot = n - 1 - i; const y = py + 300 + slot * 128 - (1 - ki) * 120;
      if (y > py + ph - 20) continue; g.save(); g.globalAlpha = clamp(ki * 2) * (slot > 1 ? .7 : 1); const x = px + 30, w = PW - 60; rr(g, x, y, w, 114, 30); g.fillStyle = 'rgba(250,250,252,.95)'; g.fill();
      rr(g, x + 18, y + 24, 54, 54, 14); g.fillStyle = col; g.fill(); txt(g, app[0], x + 45, y + 52, 28, '#fff', { w: 900 });
      txt(g, app.toUpperCase(), x + 88, y + 32, 16, GREY, { align: 'left', w: 700 }); txt(g, 'now', x + w - 20, y + 32, 16, GREY, { align: 'right', w: 500 });
      txt(g, ti, x + 88, y + 62, 28, INK, { align: 'left', w: 800, maxW: w - 110 }); txt(g, body, x + 88, y + 92, 19, '#3C3C43', { align: 'left', w: 500, maxW: w - 110 }); g.restore(); }
    g.restore();
    // soft fade where the phone leaves the card zone
    const fg = g.createLinearGradient(0, py + ph - 70, 0, py + ph); fg.addColorStop(0, 'rgba(247,242,233,0)'); fg.addColorStop(1, 'rgba(247,242,233,1)'); g.fillStyle = fg; g.fillRect(px - 20, py + ph - 70, PW + 40, 72);
  }
  function UIlock(q) { const gr = q.createLinearGradient(0, 0, 390, 640); gr.addColorStop(0, '#A9CBEA'); gr.addColorStop(1, '#F6CDB3'); q.fillStyle = gr; q.fillRect(0, 0, 390, 700);
    txt(q, '9:41', 40, 24, 14, '#fff', { align: 'left', w: 700 }); txt(q, 'Tuesday 17 December', 195, 64, 14, 'rgba(255,255,255,.9)', { w: 600 }); txt(q, '9:41', 195, 112, 64, '#fff', { w: 700 }); }

  // ---------------------------------------------------------------- full-frame beats
  function full(c, s) {
    const { t, lt } = c; const z = 1 + .05 * ease(clamp(lt / (s.t1 - s.t0)));
    g.save(); g.translate(540, 800); g.scale(z, z); g.translate(-540, -800);
    const b = FULLBOX; anass(t, b, { s: 2.1, y: b.y + 160 + 530 * 2.1, pose: s.pose, eyes: s.id === 'think' ? 'n' : 'n', brows: s.id === 'think' ? [6, 6] : undefined });
    if (s.id === 'defense') { // red arrows bouncing off the shield
      for (let i = 0; i < 6; i++) { const ta = s.t0 + .5 + i * .75; const p = (t - ta) / .7; if (p < 0 || p > 1.6) continue; const yy = b.y + 560 + (i % 3) * 90 - 90;
        const hx = 830; g.save(); g.globalAlpha = clamp(2 - p * 1.25); let x, y, a; if (p < 1) { x = lerp(1060, hx, p); y = yy; a = Math.PI; } else { const q = p - 1; x = hx + 260 * q; y = yy - 300 * q + 200 * q * q; a = -1.1; }
        g.translate(x, y); g.rotate(a); g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 0); g.lineTo(0, -20); g.lineTo(0, -8); g.lineTo(-70, -8); g.lineTo(-70, 8); g.lineTo(0, 8); g.lineTo(0, 20); g.closePath(); g.fill(); g.stroke(); g.restore();
        if (p >= 1 && p < 1.25) { g.save(); g.globalAlpha = 1 - (p - 1) * 4; g.strokeStyle = HI; g.lineWidth = 6; for (let j = 0; j < 6; j++) { const a2 = j * TAU / 6; g.beginPath(); g.moveTo(hx + Math.cos(a2) * 30, yy + Math.sin(a2) * 30); g.lineTo(hx + Math.cos(a2) * 60, yy + Math.sin(a2) * 60); g.stroke(); } g.restore(); } }
    }
    g.restore();
    if (s.id === 'cta') { // handwritten "Comment" + yellow PROGMA box
      const tc = T('L19/تعليق') - .2, tp = T('L19/فيه'); { const kc = seg(t, tc - .15, tc + .1); if (kc > 0) { g.save(); const e = back(kc); g.translate(540, 1005); g.scale(e, e); g.rotate(-.04); card(g, -230, -85, 460, 170, { r: 30 }); g.restore(); } } hand(g, 'Comment', 540, 990, 120, seg(t, tc, tc + .5), { under: ORANGE });
      const kp = seg(t, tp, tp + .3); if (kp > 0) { g.save(); const e = back(kp); g.translate(540, 1185); g.scale(e, e); g.rotate(-.03); g.shadowColor = 'rgba(60,40,20,.3)'; g.shadowBlur = 24; g.shadowOffsetY = 10; rr(g, -270, -80, 540, 160, 28); g.fillStyle = HI; g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0; g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); txt(g, 'PROGMA', 0, 6, 104, INK, { w: 900 }); g.restore(); }
    }
  }
  ev(T('L19/تعليق') - .2, 'swipe'); ev(T('L19/فيه'), 'pop'); ev(T('L9'), 'pop');

  // ---------------------------------------------------------------- render
  async function renderAt(t) {
    t = clamp(t, 0, END - 1e-3); const s = SC.find(x => t >= x.t0 && t < x.t1) || SC.at(-1); const lt = t - s.t0, d = s.t1 - s.t0;
    const c = { t, lt, d, s };
    g.setTransform(1, 0, 0, 1, 0, 0); P.bg(g, mk);
    if (s.mode === 'full') { P.title(g, s.tl, t, 250); full(c, s); P.captions(g, chunks, t, 1400, END); return true; }
    P.title(g, s.tl, t, 262);
    const z = 1 + (s.z ?? .1) * ease(clamp(lt / d)), ent = out(clamp(lt / .3));
    g.save(); g.translate(AREA.cx, AREA.cy); g.scale(z * lerp(.96, 1, ent), z * lerp(.96, 1, ent)); g.translate(-AREA.cx, -AREA.cy + (1 - ent) * 30); g.globalAlpha = clamp(lt / .15);
    s.draw(c); if (s.prop) mascot(g, AREA.x + AREA.w - 40, AREA.y + 4, .78, s.prop, t, seg(t, s.t0 + .25, s.t0 + .6));
    g.restore();
    P.captions(g, chunks, t, P.CAPY, END);
    anass(t, BOX, { pose: s.pose, look: s.pose === 'point' ? [3, -6] : [0, 0] });
    return true;
  }
  return { duration: END, events: events.filter(e => e.t >= 0 && e.t < END).sort((a, b) => a.t - b.t), scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })), renderAt };
}
