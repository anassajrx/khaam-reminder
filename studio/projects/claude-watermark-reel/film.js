// Claude watermark reel — renderAt(t) depends only on t. Texts, colours and scenes in config.js; word times in timing.json; mouth from env.json.
// Neon purple set, Anass (stickman in his suit) in every scene, HUD overlays in the explainer's style, real article screenshots (article/page.png).
import { LINES, SCENES, TEXT, CAPTION, KEYWORDS, COLORS as C, FONTS, LOOP, VOICE } from './config.js';
import * as D from './draw.js';
import * as H from './hud.js';
const { clamp, lerp, seg, ease, out, back, rnd, rr, dot, line, ink } = D;
const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»]/g, '');
const TAU = Math.PI * 2;

function fakeTiming(dur = 71) {
  const ws = []; const tot = LINES.reduce((a, l) => a + l.text.length + 14, 0); let t = .2;
  LINES.forEach((L, i) => { const d = (L.text.length + 14) / tot * (dur - 1); const parts = L.text.split(/\s+/); const per = (d - .4) / parts.length;
    parts.forEach((w, k) => ws.push({ w, s: t + k * per, e: t + (k + .85) * per, line: i + 1 })); t += d; });
  return { words: ws };
}

// article page (Playwright, 1065 px wide): spots in page pixels
const PG = { head: [382, 684, 200, 224], date: [48, 132, 362, 384], published: [48, 112, 332, 350],
  b1: [212, 742, 490, 515], b4: [212, 437, 564, 589], c1: [456, 774, 5466, 5491], c2: [212, 707, 5491, 5516], cHead: [212, 746, 5418, 5444] };

export async function init(canvas, opt = {}) {
  const mk = opt.mk || ((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
  const load = opt.load || (async f => { const r = await fetch('./' + f); if (!r.ok) throw 0; return r.json(); });
  const imgLoad = opt.img || (f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = './' + f; }));
  let timing; try { timing = await load('timing.json'); } catch { timing = fakeTiming(); }
  let env = null; try { env = await load('env.json'); } catch { }
  let PAGE = null; try { PAGE = await imgLoad('article/page.png'); } catch { }

  const SP = VOICE.speed, words = timing.words.map(w => ({ ...w, t: w.s / SP, te: w.e / SP }));
  const END = words.at(-1).te + LOOP.tail;
  const lineWords = n => words.filter(w => w.line === n);
  const find = ref => { const [L, q] = ref.split('/'), n = +L.slice(1), ws = lineWords(n); if (!ws.length) throw new Error('no line ' + ref);
    if (!q) return ws[0]; const w = ws.find(x => strip(x.w).toLowerCase().includes(strip(q).toLowerCase())); if (!w) throw new Error('no word ' + ref); return w; };
  const T = b => typeof b === 'number' ? b : Array.isArray(b) ? T(b[0]) + b[1] : find(b).t;
  const SC = SCENES.map((s, i) => ({ ...s, t0: i === 0 ? 0 : T(s.at) - .06 }));
  SC.forEach((s, i) => s.t1 = i < SC.length - 1 ? SC[i + 1].t0 : END);
  const byId = Object.fromEntries(SC.map(s => [s.id, s]));
  // punch-in framings so something changes at least every ~1.8 s, snapped to word starts
  SC.forEach(s => { s.cuts = [s.t0]; const d = s.t1 - s.t0, k = Math.ceil(d / 1.8);
    for (let i = 1; i < k; i++) { const want = s.t0 + d * i / k; const w = words.filter(x => x.t > s.t0 + .6 && x.t < s.t1 - .5).sort((a, b) => Math.abs(a.t - want) - Math.abs(b.t - want))[0];
      if (w && w.t - s.cuts.at(-1) > 1.0) s.cuts.push(w.t - .03); } });
  const talking = t => words.some(w => t >= w.t - .03 && t <= w.te + .05);
  const mouth = t => { if (!talking(t)) return 0;
    if (env) { const i = Math.floor(t * SP * env.fps); const v = Math.max(env.rms[i] ?? 0, env.rms[i + 1] ?? 0); return v < env.q[0] ? 0 : v < env.q[1] ? 1 : v < env.q[2] ? 2 : 3; }
    return [1, 2, 3, 2, 1, 2][Math.floor(t * 13) % 6]; };
  const blink = (t, o = 0) => ((t + o) % 3.1) < .11 ? 1 : 0;
  const bob = (t, o = 0, a = 5) => Math.sin((t + o) * 2.6) * a;
  const at = b => { try { return T(b); } catch { return 1e9; } };
  const K = (t, b, d = .3) => { const a = at(b); return a > 1e8 ? 0 : seg(t, a, a + d); };
  const pop = (t, b, d = .35) => back(K(t, b, d));

  // ---------- sound events
  const events = [];
  SC.forEach((s, i) => { if (i) events.push({ t: s.t0, type: 'whoosh' }); s.cuts.slice(1).forEach(c => events.push({ t: c, type: 'tick' })); });
  const ev = (b, v) => { const t = at(b); if (t < 1e8) events.push({ t, type: v }); };
  const g = canvas.getContext('2d');
  const isKey = w => KEYWORDS.some(k => strip(w).toLowerCase() === strip(k).toLowerCase() || (strip(k).length > 2 && strip(w).toLowerCase().includes(strip(k).toLowerCase())));

  // ======================================================= shared pieces
  const anass = (t, P = {}) => { const x = P.x ?? 880, y = P.y ?? 1500, s = P.s ?? .72; H.spot(g, x, y - 230 * s / .72, 330 * s / .72);
    return D.person(g, 'anass', { x, y, s, face: -1, mouth: mouth(t), blink: blink(t), bob: bob(t, 0, 3), arms: [[-14, -8], [-150, -170]], point: 1, ...P }); };
  // the article page: region around page point (px, py) at scale sc, into box (x,y,w,h); returns page→screen mapper
  function page(x, y, w, h, px, py, sc) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#FAF9F5'; g.fillRect(x, y, w, h);
    const ox = x + w / 2 - px * sc, oy = y + h / 2 - py * sc; if (PAGE) g.drawImage(PAGE, ox, oy, PAGE.width * sc, PAGE.height * sc);
    g.restore(); return (X, Y) => [ox + X * sc, oy + Y * sc]; }
  // yellow highlighter sweeping across page spans (in order), k 0..1 over all of them
  function marker(map, spans, k, clip) { if (k <= 0) return; const tot = spans.reduce((a, s) => a + s[1] - s[0], 0); let left = k * tot;
    g.save(); if (clip) { g.beginPath(); g.rect(...clip); g.clip(); } g.globalCompositeOperation = 'multiply';
    for (const [x0, x1, y0, y1] of spans) { const d = Math.min(left, x1 - x0); if (d <= 0) break; const [a, b] = map(x0 - 3, y0 - 1), [c, e] = map(x0 + d + 3, y1 + 1);
      rr(g, a, b, c - a, e - b, 6); g.fillStyle = 'rgba(255,226,40,.85)'; g.fill(); left -= d; }
    g.restore(); }
  function laptop(x, y, w, drawScreen) { // front view: lid + screen (16:10) + base
    const h = w * .64; g.save(); g.shadowColor = 'rgba(170,90,255,.55)'; g.shadowBlur = 50; rr(g, x - w / 2, y - h, w, h, 26); g.fillStyle = '#1A1A20'; g.fill(); g.shadowBlur = 0; g.lineWidth = 5; g.strokeStyle = '#3B3B46'; g.stroke(); g.restore();
    const sx = x - w / 2 + 18, sy = y - h + 18, sw = w - 36, sh = h - 36; g.save(); rr(g, sx, sy, sw, sh, 10); g.clip(); drawScreen(sx, sy, sw, sh); g.restore();
    g.beginPath(); g.moveTo(x - w / 2 - 40, y); g.lineTo(x + w / 2 + 40, y); g.lineTo(x + w / 2 + 70, y + 34); g.lineTo(x - w / 2 - 70, y + 34); g.closePath(); g.fillStyle = '#B9BCC8'; g.fill(); ink(g, 5);
    rr(g, x - 70, y + 4, 140, 12, 6); g.fillStyle = '#8D909C'; g.fill(); return { sx, sy, sw, sh }; }
  function deskTop(y) { const dg = g.createLinearGradient(0, y, 0, y + 400); dg.addColorStop(0, '#2B1550'); dg.addColorStop(1, '#170A2C'); g.fillStyle = dg; g.fillRect(0, y, 1080, 400); line(g, [[0, y], [1080, y]], 6, '#C77DFF'); }
  const big = (text, x, y, size, col = '#fff', k = 1) => { if (k <= 0) return; g.save(); g.translate(x, y); const s = .5 + .5 * back(k); g.scale(s, s); g.globalAlpha = clamp(k * 3);
    g.font = `900 ${size}px ${/[A-Za-z]/.test(text) ? FONTS.ui : FONTS.ar}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .16; g.strokeStyle = '#10061F'; g.strokeText(text, 0, 0);
    g.shadowColor = col; g.shadowBlur = 24; g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); };
  const tag = (text, x, y, k, bg = '#FF3B4E', rot = -.06, size = 64) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); const s = lerp(2.2, 1, out(clamp(k * 1.6))); g.scale(s, s); g.globalAlpha = clamp(k * 4);
    g.font = `900 ${size}px ${FONTS.ui}`; const w = g.measureText(text).width + size * 1.1; g.shadowColor = bg; g.shadowBlur = 40; rr(g, -w / 2, -size * .78, w, size * 1.56, 18); g.fillStyle = bg; g.fill(); g.shadowBlur = 0;
    g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4); g.restore(); };

  // ======================================================= scenes
  const SCN = {};
  // 1 · hook: Anass at his desk, laptop on the article; punch zoom; BAD NEWS slams; the page scrolls to the date + headline
  SCN.hook = async (t, s) => {
    const kZ = ease(seg(t, .05, .45)), kS = ease(seg(t, at('L1/بالنسبة'), at('L1/كيخدمو') + .3));
    const z = lerp(1, 1.6, kZ), cx = lerp(540, 430, kZ), cy = lerp(960, 820, kZ);
    g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-cx, -cy);
    deskTop(1180);
    anass(t, { x: 900, y: 1500, s: .74, arms: [[-14, -8], [-120, -150]] });
    laptop(430, 1180, 700, (x, y, w, h) => H.browser(g, x, y, w, h, TEXT.url, (bx, by, bw, bh) => {
      const sc = bw / 1065 * 1.25; page(bx, by, bw, bh, lerp(532, 440, kS), lerp(bh / 2 / sc, 300, kS), sc); }, { scale: .62 }));
    g.restore();
    tag(TEXT.bad, 540, 330, K(t, 'L1/خبر', .3) + (t > .3 ? 0 : 0), '#FF2D46', -.08, 92);
    if (t >= at('L1/Claude') - .05) H.tok(g, 540, 500, 'Claude', K(t, 'L1/Claude', .3), { size: 60, state: 'win' });
    return { punch: t < .45 ? 1 + (1 - out(t / .45)) * .1 : 0 };
  };
  // 2 · the announcement: real article, marker on the first sentence and the EU AI Act line
  SCN.article = async (t, s) => {
    const kIn = out(seg(t, s.t0, s.t0 + .35)), kScr = ease(seg(t, s.t0 + .1, s.t0 + .8));
    const bx = 30, by = lerp(1200, 170, kIn), bw = 1020, bh = 960; let map;
    H.browser(g, bx, by, bw, bh, TEXT.url, (x, y, w, h) => { const sc = 1.55; map = page(x, y, w, h, 530, lerp(372, 540, kScr), sc); });
    marker(map, [PG.b1], K(t, 'L2/بلي', Math.max(.4, at('L2/مخبّي') - at('L2/بلي'))), [bx, by + 110, bw, bh - 110]);
    marker(map, [PG.b4], K(t, 'L2/مخبّي', .6), [bx, by + 110, bw, bh - 110]);
    if (K(t, 'L2/مخبّي') > 0) H.tok(g, 300, 1240, 'EU AI Act', pop(t, 'L2/مخبّي'), { size: 48, state: 'win' });
    if (K(t, 'L2/Claude') > 0) H.tok(g, 640, 1240, 'watermark', pop(t, 'L2/watermark'), { size: 48 });
    anass(t, { x: 930, y: 1520, s: .58 });
  };
  // 2b · invisible: assistant chat full of text, a magnifier finds nothing
  SCN.invis = async (t, s) => {
    const lt = t - s.t0, d = s.t1 - s.t0, k = seg(lt, 0, d);
    H.chatWindow(g, 50, 190, 980, 800, {});
    const mx = lerp(260, 820, ease(seg(lt, .1, d - .25))), my = 640 + Math.sin(lt * 5) * 60; H.magnifier(g, mx, my, 1.25);
    if (k > .55) D.qmark(g, mx + 110, my - 150, .7, 1, '?', '#FFD23F');
    H.tok(g, 300, 1100, '👁️ 0', pop(t, ['L2/كتشوفوش', .2]), { size: 50 });
    anass(t, { x: 860, y: 1500, s: .66, arms: [[-120, -40], [120, 40]], point: 0, eyes: 'squint', mouth: mouth(t) || 'o' });
  };
  // 2c · copy → paste: selection, right-click Copy, paste in a document, a faint purple shimmer stays on the text
  SCN.copy = async (t, s) => {
    const tP = at('L2/paste') + .12, lt = t - s.t0;
    if (t < tP) { const c = H.chatWindow(g, 50, 190, 980, 800, { sel: ease(seg(lt, 0, .22)) });
      const kM = seg(lt, .18, .3); H.contextMenu(g, 560, 700, lt > .36 ? 'Copy' : null, kM); H.cursor(g, lerp(820, 600, ease(seg(lt, .2, .4))), lerp(560, 790, ease(seg(lt, .2, .4))), 1.3);
      H.tok(g, 300, 1100, 'Ctrl + C', pop(t, s.t0 + .3), { size: 48 }); }
    else { const c = H.windowCard(g, 50, 190, 980, 800, { bg: '#FFFFFF', barBg: '#F1F3F4', title: 'Untitled document' });
      g.fillStyle = '#E8EAED'; g.fillRect(c.x, c.y, c.w, 54); g.font = `500 22px ${FONTS.ui}`; g.fillStyle = '#5F6368'; g.textAlign = 'left'; g.textBaseline = 'middle';
      ['File', 'Edit', 'View', 'Insert', 'Format'].forEach((m, i) => g.fillText(m, c.x + 30 + i * 100, c.y + 27));
      const kP = seg(t, tP, tP + .25); g.save(); g.globalAlpha = kP; g.font = `500 30px ${FONTS.ui}`; g.fillStyle = '#202124'; g.textBaseline = 'top';
      TEXT.chatA.forEach((l, i) => { g.fillText(l, c.x + 50, c.y + 110 + i * 46);
        const p = ((t - tP) * .9 - i * .1) % 1.3, lw = g.measureText(l).width, sx = c.x + 50 + (p - .15) * lw; const sg = g.createLinearGradient(sx - 140, 0, sx + 140, 0);
        sg.addColorStop(0, 'rgba(170,90,255,0)'); sg.addColorStop(.5, 'rgba(170,90,255,.38)'); sg.addColorStop(1, 'rgba(170,90,255,0)'); g.fillStyle = sg; g.fillRect(c.x + 50, c.y + 106 + i * 46, lw, 40); g.fillStyle = '#202124'; });
      g.restore(); H.tok(g, 300, 1100, 'Ctrl + V', pop(t, 'L2/paste'), { size: 48 }); H.tok(g, 640, 1100, 'watermark ✓', pop(t, 'L2/كيحيدوش'), { size: 48, state: 'win' }); }
    anass(t, { x: 900, y: 1500, s: .62 });
  };
  // 3 · what is an LLM: big chips
  SCN.llm = async (t, s) => {
    D.qmark(g, 540, 420, 1.2, pop(t, 'L3/كيفاش'), '?', '#FFD23F');
    const kL = pop(t, 'L3/LLM'), xs = [330, 540, 750];
    if (K(t, 'L3/LLM') > 0) { ['L', 'L', 'M'].forEach((ch, i) => H.tok(g, xs[i], 620, ch, clamp(K(t, 'L3/LLM', .3) * 3 - i * .6), { size: 150, w: 190 }));
      ['Large', 'Language', 'Model'].forEach((w, i) => H.tok(g, xs[i], 830, w, clamp(K(t, ['L3/LLM', .25], .3) * 3 - i * .5), { size: 38, w: 200 })); }
    else { H.tok(g, 540, 640, 'كيفاش؟', pop(t, 'L3/كيفاش'), { size: 80 }); H.tok(g, 540, 840, 'LLM = ?', pop(t, 'L3/شنو'), { size: 70, state: 'gap' }); }
    anass(t, { x: 540, y: 1500, s: .78, face: 1, arms: [[-14, -8], [150, 150]], point: 0, eyes: 'side', look: [5, -4] });
  };
  // 4 · an AI that read billions of sentences: brain made of pages, books and text lines flying in
  SCN.brain = async (t, s) => {
    const lt = t - s.t0, bx = 540, by = 640;
    for (let i = 0; i < 14; i++) { const p = (lt * .9 + rnd(i) ) % 1, a = rnd(i * 3) * TAU, r = lerp(720, 60, ease(p)); const x = bx + Math.cos(a) * r, y = by + Math.sin(a) * r * .9;
      g.save(); g.globalAlpha = Math.sin(p * Math.PI); g.translate(x, y); g.rotate(a + p * 3);
      if (i % 3 === 0) { rr(g, -46, -32, 92, 64, 6); g.fillStyle = ['#FF8A3D', '#3D8BFF', '#C77DFF'][i % 3 === 0 ? (i / 3) % 3 : 0]; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.fillRect(-6, -32, 12, 64); }
      else { for (let j = 0; j < 3; j++) { rr(g, -60, -18 + j * 16, 120 - j * 26, 8, 4); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); } } g.restore(); }
    // brain of pages
    g.save(); g.translate(bx, by); const pul = 1 + .03 * Math.sin(lt * 8); g.scale(pul, pul); g.shadowColor = '#C77DFF'; g.shadowBlur = 40;
    g.beginPath(); for (const [cx, cy, r] of [[-110, -40, 120], [0, -90, 130], [110, -40, 120], [-80, 60, 110], [80, 60, 110]]) { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, TAU); } g.fillStyle = '#F4EEFF'; g.fill(); g.shadowBlur = 0;
    g.save(); g.clip(); for (let i = 0; i < 24; i++) { rr(g, -230 + (i % 2) * 30, -210 + i * 18, 300 + rnd(i) * 150, 7, 3); g.fillStyle = 'rgba(90,60,140,.35)'; g.fill(); } g.restore();
    line(g, [[0, -200], [0, 150]], 6, '#9B7BD0'); g.beginPath(); g.arc(-60, -20, 60, -2.4, .3); g.lineWidth = 5; g.strokeStyle = '#9B7BD0'; g.stroke(); g.beginPath(); g.arc(60, 20, 60, 2.8, 5.6); g.stroke(); g.restore();
    H.tok(g, 540, 210, 'AI', pop(t, 'L4/AI'), { size: 70, state: 'win' });
    if (K(t, 'L4/مليارات') > 0) { const n = Math.floor(lerp(1, 1000000000, ease(K(t, 'L4/مليارات', .8)))); H.tok(g, 540, 970, n.toLocaleString('en-US') + '+', pop(t, 'L4/مليارات'), { size: 56 }); }
    anass(t, { x: 540, y: 1500, s: .7, face: 1, eyes: 'wide', arms: [[-150, -160], [150, 160]], point: 0 });
  };
  // 4b · next word, like the phone's autocomplete: typing, the 3-word bar updates on every letter, a finger taps one
  const SUG = [['', ['I', 'The', 'Hi']], ['T', ['The', 'This', 'Thanks']], ['The ', ['weather', 'best', 'first']], ['The w', ['weather', 'way', 'world']], ['The weather', ['weather', 'weather’s', 'weathers']],
    ['The weather ', ['is', 'today', 'in']], ['The weather i', ['is', 'in', 'it']], ['The weather is ', ['nice', 'hot', 'cold']], ['The weather is nice ', ['today', 'and', 'in']]];
  const TYPED = 'The weather is ';
  SCN.phone = async (t, s) => {
    const lt = t - s.t0, tA = s.t0 + .9, tB = at('L4/autocomplete') - .1, tTap = Math.max(tB + .25, at('L4/telephone'));
    const kUp = ease(seg(lt, 0, .8)), n = Math.floor(clamp((t - tA) / (tB - tA)) * TYPED.length), tapped = t >= tTap + .12;
    const input = tapped ? 'The weather is nice ' : TYPED.slice(0, n); let sg = SUG[0][1]; for (const [p, ss] of SUG) if (input.startsWith(p) && (p.length || !input.length)) sg = ss; if (input === '' ) sg = SUG[0][1];
    const keyDown = !tapped && t >= tA && t < tB ? (TYPED[n] === ' ' ? ' ' : (TYPED[n] || '').toLowerCase()) : null;
    // Anass holds the phone toward the camera, then the phone fills the frame
    if (kUp < 1) { anass(t, { x: 540, y: 1520, s: .82, face: 1, arms: [[-60, -150], [60, 150]], point: 0, hold: (gg, h, h2) => D.phone(gg, (h[0] + h2[0]) / 2, (h[1] + h2[1]) / 2 - 40, .9) }); }
    const ph = H.phoneUI(g, 540, lerp(1150, 780, kUp), lerp(.25, 1.22, kUp), { msgs: [{ me: false, text: 'Salam! ach katdir?' }, { me: true, text: 'Kolchi mzyan 🙌' }], input, sugg: sg, hiSugg: !tapped && t >= tTap - .05 ? 0 : null, keyDown: keyDown === null ? null : keyDown, caret: (t * 2) % 1 < .6 });
    if (kUp >= 1) {
      // fingertip over the typed key / the suggestion
      const kp = !tapped && t >= tA && t < tB ? ph.key(keyDown) : t >= tB - .05 && !tapped ? ph.sugg(0) : null;
      if (kp) H.hand(g, kp[0], kp[1], 1, (t * 8) % 1 < .5 ? 1 : 0);
      // HUD over the bar
      if (K(t, 'L4/الكلمة') > 0) { const [sx, sy] = ph.sugg(1); g.save(); g.globalAlpha = clamp(K(t, 'L4/الكلمة', .3)); rr(g, 60, sy - 34, 960, 68, 18); g.lineWidth = 5; g.strokeStyle = C.orange; g.shadowColor = C.orange; g.shadowBlur = 20; g.stroke(); g.restore();
        H.tok(g, 540, 140, 'next word →', pop(t, 'L4/الكلمة'), { size: 46, state: 'win' }); }
      if (tapped) big('nice ✓', 540, 1470, 70, '#8FF5C4', seg(t, tTap + .12, tTap + .4));
      H.tok(g, 860, 1480, 'autocomplete', pop(t, 'L4/autocomplete'), { size: 40 });
    }
  };
  // 5 · "الجو اليوم فكازا..." as token chips, Casablanca skyline, three candidates drop in with orange bars
  const ROWY = 470, CAND = [{ y: 760 }, { y: 900 }, { y: 1040 }];
  function skyline(a = .6) { g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(199,125,255,.75)'; g.lineWidth = 4; g.fillStyle = 'rgba(80,30,140,.35)'; g.shadowColor = '#C77DFF'; g.shadowBlur = 16;
    g.beginPath(); g.moveTo(0, 360); const B = [[0, 300], [70, 300], [70, 250], [140, 250], [140, 320], [200, 320], [200, 200], [260, 200], [260, 330], [330, 330], [330, 270], [400, 270], [400, 340], [690, 340], [690, 260], [760, 260], [760, 310], [830, 310], [830, 230], [900, 230], [900, 300], [980, 300], [980, 260], [1080, 260], [1080, 360]];
    for (const [x, y] of B) g.lineTo(x, y); g.closePath(); g.fill(); g.stroke();
    // minaret by the sea
    rr(g, 510, 70, 70, 270, 4); g.fill(); g.stroke(); rr(g, 500, 50, 90, 30, 4); g.fill(); g.stroke(); rr(g, 525, 10, 40, 40, 4); g.fill(); g.stroke(); line(g, [[545, 10], [545, -20]], 4, 'rgba(199,125,255,.75)');
    g.restore(); }
  function sentenceRow(t, o = {}) { // chips: الجو | اليوم | ف | كازا | gap
    const ws = [...TEXT.sentence, o.fill ?? '   ?   '], pos = H.rowRTL(g, ws, 540, 56, 16);
    ws.forEach((w, i) => { const k = i < 4 ? (o.k ? o.k[i] : 1) : (o.kGap ?? 1); H.tok(g, pos[i].x, ROWY, w, k, { size: 56, state: i === 4 ? (o.fill ? (o.fillState ?? 'win') : 'gap') : 'n', noPop: o.noPop }); });
    return pos; }
  function candidates(t, fr, o = {}) { const gx = o.gx ?? 200;
    TEXT.cands.forEach((w, i) => { const y = CAND[i].y, k = o.k ? o.k[i] : 1; if (k <= 0) return;
      H.tok(g, gx, y + (1 - out(clamp(k))) * -120, w, k, { size: 54, w: 190, state: o.state?.[i] ?? 'n', a: o.a?.[i] ?? 1 });
      H.probBar(g, 330, y, 480, fr[i] * clamp(k * 1.5), Math.round(fr[i] * 100 * clamp(k * 1.5)) + '%', k, { a: o.a?.[i] ?? 1 });
      if (o.bit) { const b = o.bit[i]; if (b != null) H.tok(g, 960, y, String(b), o.bitK ?? 1, { size: 54, w: 84, state: b ? 'green' : 'grey' }); } }); }
  SCN.tokens = async (t, s) => {
    skyline(.55 + .1 * Math.sin(t * 2)); g.save(); g.translate(0, 0); g.restore();
    const ks = ['L5/الجو', 'L5/اليوم', 'L5/فكازا', 'L5/فكازا'].map((b, i) => pop(t, [b, i === 3 ? .15 : 0]));
    const pos = sentenceRow(t, { k: ks, kGap: pop(t, ['L5/فكازا', .45]) });
    // a cloud of possible words, then the three good ones
    const kCloud = K(t, 'L5/كاينين', .4), kGood = K(t, 'L5/زوين', .3);
    if (kCloud > 0 && kGood < 1) ['حار', 'مغيم', 'كيشتي', 'رطب', 'معتدل', 'باسل'].forEach((w, i) => H.tok(g, 150 + (i % 3) * 300 + rnd(i) * 60, 700 + Math.floor(i / 3) * 170 + rnd(i * 2) * 40, w, clamp(kCloud * 3 - i * .3) * (1 - kGood), { size: 44, state: 'grey' }));
    const gx = pos[4].x; candidates(t, [.46, .32, .22], { gx, k: ['L5/زوين', 'L5/سخون', 'L5/بارد'].map(b => K(t, b, .4)) });
    if (pos) line(g, [[gx, ROWY + 50], [gx, ROWY + 150]], 3, 'rgba(255,255,255,.4)');
    anass(t, { x: 920, y: 1500, s: .6 });
  };
  // 6 · they end up with about the same probability
  SCN.equal = async (t, s) => {
    skyline(.4); const pos = sentenceRow(t, { noPop: true }), k = ease(K(t, 'L6/تقريبا', Math.max(.5, at('L6/probability') - at('L6/تقريبا'))));
    const fr = [.46, .32, .22].map(f => lerp(f, .333, k)); candidates(t, fr, { gx: pos[4].x });
    if (K(t, 'L6/probability') > 0) H.tok(g, 540, 1220, '≈ 33%  ·  33%  ·  33%', pop(t, 'L6/probability'), { size: 46, state: 'win' });
    H.tok(g, 540, 640, 'probability', pop(t, 'L6/نفس'), { size: 44 });
    anass(t, { x: 920, y: 1500, s: .6, arms: [[-80, -60], [-14, -8]], point: 0 });
  };
  // 7 · random, like a dice roll: the dice rolls above the bars, lands, one chip lights up and slides into the gap
  const pickR = 1; // سخون
  SCN.dice = async (t, s) => {
    skyline(.4); const tR = at('L7/random') - .2, tL = Math.max(tR + .9, at('L7/زهر') + .15), land = t >= tL, kSl = ease(seg(t, tL + .25, tL + .75));
    const pos = sentenceRow(t, { noPop: true, fill: kSl >= 1 ? TEXT.cands[pickR] : null, fillState: 'win' }); const gx = pos[4].x;
    candidates(t, [.333, .333, .333], { gx, state: land ? ['n', 'win', 'n'] : null, a: land ? [.45, 1, .45] : null });
    // dice path: from the right, bouncing, to above the bars
    const p = clamp((t - tR) / (tL - tR)), dx = lerp(1000, 600, ease(p)), dy = 650 - Math.abs(Math.sin(p * Math.PI * 3)) * 160 * (1 - p);
    if (t >= tR) H.dice(g, dx, dy, .9, land ? 4 : 1 + Math.floor(t * 14) % 6, land ? 0 : t * 11, 1);
    if (land) { const y = CAND[pickR].y; g.save(); g.shadowColor = C.orange; g.shadowBlur = 20; line(g, [[gx - 110, y + 50], [830, y + 50]], 6, C.orange); g.restore(); }
    if (kSl > 0 && kSl < 1) H.tok(g, lerp(gx, gx, kSl), lerp(CAND[pickR].y, ROWY, kSl), TEXT.cands[pickR], 1, { size: 56, state: 'win', noPop: true });
    H.tok(g, 540, 1220, 'random 🎲', pop(t, 'L7/random'), { size: 48 });
    anass(t, { x: 920, y: 1500, s: .6, eyes: land ? 'wide' : 'n' });
  };
  // 8 · with the watermark: the dice cracks into a golden key; a grid of word cells flips orange/blue; one candidate gets 1, it wins
  const pickK = 0; // زوين
  SCN.key = async (t, s) => {
    const tC = at('L8/الزهر'), tK = at('L8/تبدّل') + .1, tG = at('L8/الاختيار'), tS = at('L8/secret'), kWin = ease(seg(t, tS + .5, tS + 1));
    H.cellGrid(g, 60, 150, 16, 18, 60, seg(t, tG - .2, tG + 1.4), t, .2);
    const pos = sentenceRow(t, { noPop: true, fill: kWin >= 1 ? TEXT.cands[pickK] : null, fillState: 'green' }), gx = pos[4].x;
    const bitK = seg(t, tS, tS + .3); candidates(t, [.333, .333, .333], { gx, bit: bitK > 0 ? [1, 0, 0] : null, bitK, state: bitK > 0 ? ['green', 'grey', 'grey'] : null, a: bitK > 0 ? [1, .45, .45] : null });
    if (kWin > 0 && kWin < 1) H.tok(g, gx, lerp(CAND[pickK].y, ROWY, kWin), TEXT.cands[pickK], 1, { size: 56, state: 'green', noPop: true });
    // dice → key
    const kX = seg(t, tK, tK + .35), kc = seg(t, tC, tK);
    if (kX < 1) { const sh = kc > 0 ? Math.sin(t * 60) * 6 * kc : 0; H.dice(g, 600 + sh, 650, .9, 4, 0, 1 - kX, kc); if (kX > 0) for (let i = 0; i < 8; i++) { const a = i * TAU / 8; rr(g, 600 + Math.cos(a) * 160 * kX - 10, 650 + Math.sin(a) * 160 * kX - 10, 20, 20, 4); g.fillStyle = `rgba(255,255,255,${1 - kX})`; g.fill(); } }
    if (kX > 0) H.goldKey(g, 600, 650, .9 * back(kX) * (1 + .08 * K(t, 'L8/secret', .3) * Math.sin(t * 12)), -.25, 1, 1 + K(t, 'L8/secret'));
    if (K(t, 'L8/secret') > 0) H.tok(g, 540, 1220, 'secret key 🔑', pop(t, 'L8/secret'), { size: 50, state: 'win' }); else H.tok(g, 540, 1220, 'watermark', pop(t, 'L8/مع'), { size: 48 });
    anass(t, { x: 920, y: 1500, s: .6 });
  };
  // 9 · the sentence still reads normally; the detector with the same key re-does the maths, words turn green one by one
  const FULL = ['الجو', 'اليوم', 'فكازا', 'زوين', 'والشمس', 'كتضوي', 'من', 'الصباح', 'والبحر', 'هادي'];
  function chipLines(words, y0, size, states, ks) { const per = 4, rows = []; for (let i = 0; i < words.length; i += per) rows.push(words.slice(i, i + per));
    let idx = 0; rows.forEach((r, ri) => { const pos = H.rowRTL(g, r, 540, size, 14); r.forEach((w, i) => { H.tok(g, pos[i].x, y0 + ri * size * 1.9, w, ks ? ks[idx] : 1, { size, state: states[idx], noPop: !ks }); idx++; }); }); }
  SCN.detect = async (t, s) => {
    const tD = at('L9/ولكن') - .1, kD = out(seg(t, tD, tD + .4));
    if (kD < 1) { g.save(); g.globalAlpha = 1 - kD; big('الجو اليوم فكازا زوين ☀️', 540, 560, 80, '#fff', seg(t, s.t0, s.t0 + .3)); H.tok(g, 540, 760, 'طبيعية ✓', pop(t, 'L9/طبيعية'), { size: 54, state: 'green' }); g.restore(); }
    if (kD > 0) { const y0 = lerp(1300, 170, kD); const c = H.detector(g, 50, y0, 980, 960, { scan: seg(t, at('L9/كيعاود'), at('L9/تابعة') + .5) }, t);
      const tA = at('L9/كيعاود'), tB = at('L9/تابعة') + .4; const states = FULL.map((w, i) => t > lerp(tA, tB, (i + 1) / FULL.length) ? 'green' : 'n');
      g.save(); g.translate(0, y0 - 170); chipLines(FULL, 520, 46, states); H.meter(g, 540, 1020, 130, .1 + .35 * seg(t, tA, tB), 'match ' + Math.round(100 * (.1 + .35 * seg(t, tA, tB))) + '%'); g.restore(); }
    anass(t, { x: 920, y: 1520, s: .55 });
  };
  // 10 · one sentence shows nothing; a few paragraphs make a fingerprint
  SCN.finger = async (t, s) => {
    const tP = at('L10/ولكن') - .05, tF = at('L10/fingerprint'), para = t >= tP;
    H.detector(g, 50, 170, 980, 960, { scan: para ? (t - tP) % 1 : null }, t);
    if (!para) { chipLines(FULL.slice(0, 4), 520, 50, ['green', 'n', 'green', 'n']); H.meter(g, 540, 900, 150, .18 + .02 * Math.sin(t * 9), 'match 18%'); D.qmark(g, 760, 820, .7, pop(t, ['L10/والو', -.2]), '?', '#FFD23F'); }
    else { const kk = seg(t, tP, tF); for (let r = 0; r < 12; r++) { const n = 7, y = 400 + r * 34 + Math.floor(r / 4) * 26; for (let i = 0; i < n; i++) { const on = rnd(r * 9 + i) < kk * 1.1; rr(g, 120 + i * 120, y, 100 - rnd(r + i * 7) * 30, 22, 8); g.fillStyle = on ? 'rgba(70,220,130,.8)' : 'rgba(255,255,255,.16)'; g.fill(); } }
      H.meter(g, 540, 1010, 120, lerp(.2, .97, ease(seg(t, tP, tF))), 'match ' + Math.round(100 * lerp(.2, .97, ease(seg(t, tP, tF)))) + '%');
      H.tok(g, 290, 330, '3 paragraphs', pop(t, 'L10/جوج'), { size: 40 });
      const kS = seg(t, tF, tF + .3); if (kS > 0) { g.save(); g.translate(540, 640); const sc = lerp(2.3, 1, out(kS)); g.scale(sc, sc); H.fingerprint(g, 0, 0, 1.25, 1, clamp(kS * 3)); g.restore(); tag('FINGERPRINT', 540, 930, seg(t, tF + .15, tF + .45), '#FF2D46', -.05, 58); } }
    anass(t, { x: 920, y: 1520, s: .55, eyes: t >= tF ? 'wide' : 'n' });
  };
  // 11 · someone built a "watermark remover": dark repo page slides in on the laptop, Anass points at it, the title pulses
  SCN.repo = async (t, s) => {
    const kIn = out(seg(t, s.t0, s.t0 + .45)), pul = Math.max(0, Math.sin((t - at('L11/watermark')) * 6)) * K(t, 'L11/watermark', .2);
    deskTop(1180);
    const z = 1 + .25 * ease(K(t, 'L11/كيحيد', .5)); g.save(); g.translate(560, 760); g.scale(z, z); g.translate(-560, -760);
    laptop(lerp(1400, 600, kIn), 1170, 860, (x, y, w, h) => { g.fillStyle = '#0D1117'; g.fillRect(x, y, w, h); H.repoPage(g, x + 4, y + 4, w - 8, h - 8, pul, { starred: t >= at('L11/text') }); });
    g.restore();
    anass(t, { x: 150, y: 1500, s: .66, face: 1, arms: [[-14, -8], [140, 160]] });
    H.tok(g, 640, 1350, 'watermark remover', pop(t, 'L11/remover'), { size: 46, state: 'win' });
  };
  // 12 · it takes Claude's text, hands it to another AI without a watermark, which swaps the words for others with the same meaning
  const NEW = ['الطقس', 'هاد النهار', 'فالدار البيضا', 'مزيان'];
  SCN.swap = async (t, s) => {
    const tG = at('L12/كيعطيه'), tW = at('L12/وكيبدّل'), tM = at('L12/المعنى');
    H.chatWindow(g, 40, 150, 1000, 470, { title: 'Assistant · watermarked', size: 25, lines: TEXT.chatA.slice(0, 3), q: 'Weather in Casablanca?' });
    // second, different assistant window (dark)
    g.save(); const c = H.windowCard(g, 40, 700, 1000, 560, { bg: '#16161C', barBg: '#202028', barFg: '#D0D0DA', title: 'Another AI · no watermark', stroke: 'rgba(120,200,255,.5)', glow: 'rgba(80,160,255,.45)' });
    H.assistantIcon(g, c.x + 60, c.y + 50, 24, '#2FA4FF'); g.font = `600 26px ${FONTS.ui}`; g.fillStyle = '#D0D0DA'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Rewrite this with different words, same meaning.', c.x + 100, c.y + 50); g.restore();
    // words flowing from the first window into the second
    const kF = seg(t, tG, tG + .9); if (kF > 0 && kF < 1) for (let i = 0; i < 8; i++) { const p = clamp(kF * 1.6 - i * .08); if (p <= 0 || p >= 1) continue; const x = lerp(200 + i * 90, 300 + i * 60, p), y = lerp(480, 860, ease(p)); H.tok(g, x, y, ['the', 'weather', 'in', 'today', 'is', 'sunny', 'and', 'warm'][i], 1, { size: 26, noPop: true, a: 1 - p * .3 }); }
    if (K(t, 'L12/آخر') > 0) H.tok(g, 840, 660, '↓', pop(t, 'L12/آخر'), { size: 46, state: 'win' });
    // chip swap row: old words above (grey), new words scramble in one by one
    const old = TEXT.sentence.slice(0, 2).concat(['فكازا', 'زوين']); const posO = H.rowRTL(g, old, 540, 44, 14), posN = H.rowRTL(g, NEW, 540, 48, 14);
    old.forEach((w, i) => H.tok(g, posO[i].x, 1000, w, seg(t, tG + .5, tG + .8), { size: 44, state: t > lerp(tW, tM, (i + 1) / 5) ? 'grey' : 'win', noPop: true }));
    NEW.forEach((w, i) => { const ti = lerp(tW, tM, (i + 1) / 5), k = seg(t, ti, ti + .25); if (k <= 0) return;
      const sc = k < 1 ? String.fromCharCode(...[...w].map((ch, j) => 0x0627 + Math.floor(rnd(j + Math.floor(t * 30)) * 30))) : w; H.tok(g, posN[i].x, 1140, sc, 1, { size: 48, state: k < 1 ? 'blue' : 'n', noPop: true }); });
    if (K(t, 'L12/المعنى') > 0) H.tok(g, 540, 1340, 'نفس المعنى ✓', pop(t, 'L12/المعنى'), { size: 46, state: 'green' });
    // glitch on the swaps
    const gk = Math.max(...NEW.map((w, i) => { const ti = lerp(tW, tM, (i + 1) / 5); return 1 - Math.abs(t - ti - .1) / .12; })); if (gk > 0) glitch(gk * .6, t);
    anass(t, { x: 940, y: 1530, s: .5 });
  };
  // 13 · the meaning stays, the words changed: the detector rescans, words stay grey, the meter drops, the key shows "?"
  const NEWFULL = ['الطقس', 'هاد النهار', 'فالدار البيضا', 'مزيان', 'والشمس', 'طالعة', 'من', 'الفجر', 'والبحر', 'ساكت'];
  SCN.rescan = async (t, s) => {
    const tA = s.t0 + .2, tB = at('L13/والـ') + .2, kQ = K(t, 'L13/pattern', .3);
    H.detector(g, 50, 170, 980, 960, { scan: seg(t, tA, tB), keyQ: t >= at('L13/بقاش') }, t);
    chipLines(NEWFULL, 520, 46, NEWFULL.map(() => 'grey'));
    const v = lerp(.95, .06, ease(seg(t, tA, tB))); H.meter(g, 540, 1020, 130, v, 'match ' + Math.round(v * 100) + '%');
    if (K(t, 'L13/المعنى') > 0) H.tok(g, 300, 1240, 'المعنى ✓', pop(t, 'L13/المعنى'), { size: 44, state: 'green' });
    if (K(t, 'L13/الكلمات') > 0) H.tok(g, 640, 1240, 'الكلمات ✗', pop(t, 'L13/الكلمات'), { size: 44, state: 'grey' });
    if (kQ > 0) { tag('NO MATCH', 540, 440, kQ, '#6B6680', -.04, 52); D.qmark(g, 210, 280, .75, back(kQ), '?', '#FFD23F'); }
    anass(t, { x: 930, y: 1530, s: .52, eyes: 'side' });
  };
  // 14 · CTA: comment "watermark", send; the guide card flies into the DM icon; Follow; Anass points at the camera
  SCN.cta = async (t, s) => {
    const tT = at('L14/كتب'), tE = at('L14/فالـ') + .1, tSend = tE + .1, tFly = at('L14/ونصيفطو'), word = TEXT.comment;
    const n = Math.floor(clamp((t - tT) / (tE - tT)) * word.length), sent = t >= tSend + .15;
    const kIn = out(seg(t, s.t0, s.t0 + .4));
    const cs = H.commentSheet(g, 60, lerp(1900, 200, kIn), 960, { list: [{ u: 'yassine.dev', text: 'watermark 🙏', when: '2m' }, { u: 'salma_codes', text: 'watermark', when: '1m' }, ...(sent ? [{ u: TEXT.handle.replace('anass', 'you'), text: 'watermark', when: 'now' }] : [])],
      input: sent ? '' : word.slice(0, n), keyDown: !sent && t >= tT && t < tE ? word[n] : null, caret: !sent });
    if (!sent && t >= tT && t < tE && cs.key(word[n])) H.hand(g, ...cs.key(word[n]), .9, (t * 9) % 1 < .5 ? 1 : 0);
    if (t >= tE - .05 && t < tSend + .25) H.hand(g, ...cs.send, .9, 1);
    // guide card + repo, then flies into the DM icon
    const kG = pop(t, 'L14/guide'), kFly = ease(seg(t, tFly, tFly + .6));
    H.dmIcon(g, 950, 120, .9, seg(t, tFly + .55, tFly + .8));
    if (kG > 0 && kFly < 1) H.guideCard(g, lerp(330, 950, kFly), lerp(130, 120, kFly) + Math.sin(kFly * Math.PI) * -60, .75 * kG * (1 - .8 * kFly), kFly * .6, 1 - kFly * .3);
    // Follow button at the end
    const kF = seg(t, tFly + .45, tFly + .8); if (kF > 0) { g.save(); g.translate(540, 1380); const sc = back(kF); g.scale(sc, sc); g.shadowColor = C.violet; g.shadowBlur = 40; rr(g, -230, -66, 460, 132, 40); g.fillStyle = C.violet; g.fill(); g.shadowBlur = 0;
      g.font = `900 66px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(TEXT.follow, 0, 4); g.restore(); }
    anass(t, { x: 150, y: 1530, s: .55, face: 1, arms: [[-14, -8], [110 + Math.sin(t * 8) * 6, 100]], mouth: mouth(t) || 'grin' });
  };

  // ---------- glitch over the current frame
  const BUF = mk(1080, 1920), bg2 = BUF.getContext('2d');
  function glitch(k, t) { bg2.clearRect(0, 0, 1080, 1920); bg2.drawImage(canvas, 0, 0);
    for (let i = 0; i < 10; i++) { const y = Math.floor(rnd(i + Math.floor(t * 30)) * 1900), h = 14 + rnd(i * 5) * 60, dx = (rnd(i * 11 + Math.floor(t * 30)) - .5) * 90 * k; g.drawImage(BUF, 0, y, 1080, h, dx, y, 1080, h); }
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .35 * k; g.drawImage(BUF, 10, 0); g.restore(); }

  // ---------- sound map
  events.push({ t: 0, type: 'whoosh' }); ev(['L1/خبر', 0], 'hit'); ev('L1/Claude', 'pop');
  ev('L2/بلي', 'marker'); ev('L2/مخبّي', 'marker'); ev('L2/مخبّي', 'pop'); ev(['L2/كتشوفوش', .2], 'pop'); ev(['L2/كتشوفوش', .6], 'boing');
  ev(['L2/copy', .4], 'click'); ev(['L2/copy', .7], 'click'); ev('L2/paste', 'click'); ev('L2/paste', 'sparkle'); ev('L2/كيحيدوش', 'pop');
  ev('L3/كيفاش', 'pop'); ev('L3/شنو', 'pop'); for (let i = 0; i < 3; i++) ev(['L3/LLM', i * .1], 'pop'); for (let i = 0; i < 3; i++) ev(['L3/LLM', .25 + i * .08], 'tick');
  ev('L4/AI', 'pop'); ev('L4/مليارات', 'sparkle');
  { const s = byId.phone; const tA = s.t0 + .9, tB = at('L4/autocomplete') - .1; for (let i = 0; i < TYPED.length; i++) events.push({ t: lerp(tA, tB, i / TYPED.length), type: 'key' }); ev('L4/الكلمة', 'pop'); events.push({ t: Math.max(tB + .25, at('L4/telephone')), type: 'click' }); events.push({ t: Math.max(tB + .25, at('L4/telephone')) + .12, type: 'pop' }); }
  ['L5/الجو', 'L5/اليوم', 'L5/فكازا', ['L5/فكازا', .45], 'L5/زوين', 'L5/سخون', 'L5/بارد'].forEach(b => ev(b, 'pop')); ev('L5/كاينين', 'tick');
  ev('L6/نفس', 'pop'); ev('L6/probability', 'ding');
  ev(['L7/random', -.2], 'roll'); ev('L7/random', 'pop'); { const tL = Math.max(at('L7/random') + .7, at('L7/زهر') + .15); events.push({ t: tL, type: 'hit' }, { t: tL + .25, type: 'slide' }, { t: tL + .7, type: 'pop' }); }
  ev('L8/الزهر', 'crack'); ev(['L8/تبدّل', .1], 'clink'); ev('L8/الاختيار', 'flip'); ev(['L8/الاختيار', .5], 'flip'); ev('L8/secret', 'clink'); ev(['L8/secret', .5], 'ding');
  ev('L9/طبيعية', 'pop'); ev('L9/ولكن', 'slide'); { const tA = at('L9/كيعاود'), tB = at('L9/تابعة') + .4; FULL.forEach((w, i) => events.push({ t: lerp(tA, tB, (i + 1) / FULL.length), type: 'beep' })); }
  ev(['L10/والو', -.2], 'boing'); ev('L10/جوج', 'pop'); ev('L10/ولكن', 'scan'); ev('L10/fingerprint', 'stamp'); ev(['L10/fingerprint', .15], 'hit');
  ev('L11/watermark', 'pop'); ev('L11/remover', 'pop'); ev('L11/كيحيد', 'whoosh'); ev('L11/text', 'click');
  ev('L12/كيعطيه', 'slide'); ev('L12/آخر', 'pop'); { const tW = at('L12/وكيبدّل'), tM = at('L12/المعنى'); NEW.forEach((w, i) => events.push({ t: lerp(tW, tM, (i + 1) / 5), type: 'glitch' })); } ev('L12/المعنى', 'ding');
  ev('L13', 'scan'); ev('L13/المعنى', 'pop'); ev('L13/الكلمات', 'pop'); ev('L13/بقاش', 'sad'); ev('L13/pattern', 'hit');
  ev('L14/guide', 'pop'); { const tT = at('L14/كتب'), tE = at('L14/فالـ') + .1; for (let i = 0; i < TEXT.comment.length; i++) events.push({ t: lerp(tT, tE, i / TEXT.comment.length), type: 'key' }); events.push({ t: tE + .1, type: 'click' }, { t: tE + .15, type: 'pop' }); }
  ev('L14/ونصيفطو', 'whoosh'); ev(['L14/ونصيفطو', .6], 'ding'); ev(['L14/ونصيفطو', .85], 'pop');
  events.push({ t: 0, type: 'cue', v: 'start' }, { t: END, type: 'cue', v: 'end' });
  events.sort((a, b) => a.t - b.t);

  // ======================================================= render
  async function renderAt(t) {
    const s = SC.find(x => t >= x.t0 && t < x.t1) ?? SC.at(-1);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); H.neonBG(g, mk, t);
    const ci = s.cuts.filter(c => c <= t).length - 1, Z0 = [1, 1.035, 1.015, 1.04][ci % 4];
    g.save(); g.setTransform(Z0, 0, 0, Z0, 540 - 540 * Z0, 820 - 820 * Z0); const r = await SCN[s.id](t, s) || {}; g.restore();
    if (r.punch && r.punch > 1) { bg2.clearRect(0, 0, 1080, 1920); bg2.drawImage(canvas, 0, 0); const Z = r.punch; g.drawImage(BUF, 540 - 540 * Z, 960 - 960 * Z, 1080 * Z, 1920 * Z); }
    const fl = 1 - seg(t, s.t0, s.t0 + .12); if (fl > 0 && s.t0 > 0) { g.save(); g.globalAlpha = fl * .3; g.fillStyle = '#E9D4FF'; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    H.vignette(g); D.grain(g, mk, .035);
    // captions: the current phrase, word by word
    const cw = words.filter(w => t >= w.t - .02);
    if (cw.length && t < END - .1 && !opt.noCaptions) {
      const last = cw.at(-1); const lw = lineWords(last.line);
      const ph = []; let cur = []; lw.forEach((w, i) => { cur.push(w); if (/[،.؟?!:…]$/.test(w.w) || cur.length >= 4 || i === lw.length - 1) { ph.push(cur); cur = []; } });
      const P = ph.find(p => p.includes(last)); const gap = t - last.te;
      if (P && gap < .9) { const show = P.filter(w => t >= w.t - .02).map(w => ({ w: w.w.replace(/[،.:…"!?؟]+/g, ''), on: seg(t, w.t - .02, w.t + .14) }));
        const lat = w => /^[A-Za-z0-9'’\-]+[!?؟]?$/.test(w), grp = [];
        for (const o of show) { const p = grp.at(-1); if (p && lat(o.w) && p.lat) { p.w += ' ' + o.w; p.on = Math.min(p.on, o.on); p.key ||= isKey(o.w); } else grp.push({ ...o, lat: lat(o.w), key: isKey(o.w) }); }
        D.caption(g, grp, CAPTION.y, CAPTION.size, w => grp.some(x => x.w === w && x.key), CAPTION.maxW); }
    }
    g.restore();
  }
  return { duration: END, events, scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })), renderAt, sceneTime: id => byId[id] };
}
