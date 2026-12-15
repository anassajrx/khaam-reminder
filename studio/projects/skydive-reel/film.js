// Skydive reel — renderAt(t) depends only on t. Texts, colours and scenes live in config.js; word times in timing.json; mouth from env.json.
// Stickman studio look; real footage (Peter Yang's test, console football gameplay) is shown from frames in clips/<name>/ (see prep.sh).
import { LINES, SCENES, TEXT, CAPTION, KEYWORDS, COLORS as C, FONTS, LOOP, VOICE } from './config.js';
import * as D from './draw.js';
const { clamp, lerp, seg, ease, out, back, rnd, rr, dot, line, ink } = D;
const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»]/g, '');
const TAU = Math.PI * 2;

function fakeTiming(dur = 46) {
  const ws = []; const tot = LINES.reduce((a, l) => a + l.text.length + 14, 0); let t = .2;
  LINES.forEach((L, i) => { const d = (L.text.length + 14) / tot * (dur - 1); const parts = L.text.split(/\s+/); const per = (d - .4) / parts.length;
    parts.forEach((w, k) => ws.push({ w, s: t + k * per, e: t + (k + .85) * per, line: i + 1 })); t += d; });
  return { words: ws };
}

export async function init(canvas, opt = {}) {
  const mk = opt.mk || ((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
  const load = opt.load || (async f => { const r = await fetch('./' + f); if (!r.ok) throw 0; return r.json(); });
  const imgLoad = opt.img || (f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = './' + f; }));
  let timing; try { timing = await load('timing.json'); } catch { timing = fakeTiming(); }
  let env = null; try { env = await load('env.json'); } catch { }

  const SP = VOICE.speed, words = timing.words.map(w => ({ ...w, t: w.s / SP, te: w.e / SP }));
  const END = words.at(-1).te + LOOP.tail;
  const lineWords = n => words.filter(w => w.line === n);
  const find = ref => { const [L, q] = ref.split('/'), n = +L.slice(1), ws = lineWords(n); if (!ws.length) throw new Error('no line ' + ref);
    if (!q) return ws[0]; const w = ws.find(x => strip(x.w).toLowerCase().includes(strip(q).toLowerCase())); if (!w) throw new Error('no word ' + ref); return w; };
  const T = b => typeof b === 'number' ? b : Array.isArray(b) ? T(b[0]) + b[1] : find(b).t;
  const SC = SCENES.map((s, i) => ({ ...s, t0: i === 0 ? 0 : T(s.at) - .06 }));
  SC.forEach((s, i) => s.t1 = i < SC.length - 1 ? SC[i + 1].t0 : END);
  const byId = Object.fromEntries(SC.map(s => [s.id, s]));
  // punch-in cuts so a new framing comes at least every ~1.8 s, snapped to word starts
  SC.forEach(s => { s.cuts = [s.t0]; const d = s.t1 - s.t0, k = Math.ceil(d / 1.8);
    for (let i = 1; i < k; i++) { const want = s.t0 + d * i / k; const w = words.filter(x => x.t > s.t0 + .6 && x.t < s.t1 - .5).sort((a, b) => Math.abs(a.t - want) - Math.abs(b.t - want))[0];
      if (w && w.t - s.cuts.at(-1) > 1.0) s.cuts.push(w.t - .03); } });
  const talking = t => words.some(w => t >= w.t - .03 && t <= w.te + .05);
  const mouth = t => { if (!talking(t)) return 0;
    if (env) { const i = Math.floor(t * SP * env.fps); const v = Math.max(env.rms[i] ?? 0, env.rms[i + 1] ?? 0); return v < env.q[0] ? 0 : v < env.q[1] ? 1 : v < env.q[2] ? 2 : 3; }
    return [1, 2, 3, 2, 1, 2][Math.floor(t * 13) % 6]; };
  const blink = (t, o = 0) => ((t + o) % 3.1) < .11 ? 1 : 0;
  const bob = (t, o = 0, a = 5) => Math.sin((t + o) * 2.6) * a;
  const K = (t, b, d = .3) => { try { return seg(t, T(b), T(b) + d); } catch { return 0; } };
  const at = b => { try { return T(b); } catch { return 1e9; } };
  const pop = (t, b, d = .35) => back(K(t, b, d));

  // ---------- footage: frames in clips/<name>/f0001.jpg (30 fps); missing clip → drawn placeholder
  const fcount = {}, cache = new Map();
  async function frame(name, lt) {
    if (fcount[name] === 0) return null;
    const n = fcount[name] ?? 1e9, i = Math.max(1, Math.min(n, 1 + Math.floor(Math.max(0, lt) * 30)));
    const key = name + i; if (cache.has(key)) return cache.get(key);
    try { const im = await imgLoad(`clips/${name}/f${String(i).padStart(4, '0')}.jpg`); cache.set(key, im); if (cache.size > 40) cache.delete(cache.keys().next().value); return im; }
    catch { if (i === 1) { fcount[name] = 0; return null; } fcount[name] = i - 1; return frame(name, lt); }
  }
  // draw image covering box (focus fx,fy in 0..1), with zoom
  function cover(im, x, y, w, h, z = 1, fx = .5, fy = .5) {
    const s = Math.max(w / im.width, h / im.height) * z, iw = im.width * s, ih = im.height * s;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(im, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih); g.restore();
  }
  function placeholder(x, y, w, h, title) { g.save(); g.fillStyle = '#1B1D26'; g.fillRect(x, y, w, h); g.strokeStyle = '#3A3E50'; g.lineWidth = 3; g.setLineDash([18, 12]); g.strokeRect(x + 20, y + 20, w - 40, h - 40);
    g.font = `800 40px ${FONTS.ui}`; g.fillStyle = '#8A90A8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, x + w / 2, y + h / 2); g.restore(); }
  function credit(x, y) { g.save(); g.font = `700 26px ${FONTS.ui}`; const tw = g.measureText(TEXT.credit).width; rr(g, x, y, tw + 28, 42, 10); g.fillStyle = 'rgba(0,0,0,.6)'; g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(TEXT.credit, x + 14, y + 22); g.restore(); }

  // ---------- sound events
  const events = [];
  SC.forEach((s, i) => { if (i) events.push({ t: s.t0, type: 'whoosh' }); s.cuts.slice(1).forEach(c => events.push({ t: c, type: 'tick' })); });
  const ev = (b, v) => { const t = at(b); if (t < 1e8) events.push({ t, type: v }); };
  events.push({ t: 0, type: 'whoosh' });
  ev('L1/FIFA', 'pop'); for (let i = 0; i < 6; i++) ev(['L1', .3 + i * .28], 'click');
  ev('L1/لـChatGPT', 'pop'); ev('L1/لعب', 'pop'); ev('L1/غادي', 'step'); ev(['L1/غادي', .3], 'step'); for (let i = 0; i < 5; i++) ev(['L1/نشرب', i * .16], 'click');
  ev('L1/رجعتي', 'step'); ev('L1/سجل', 'cheer'); ev(['L1/سجل', .05], 'hit'); ev('L1/أهداف', 'cheer'); ev(['L1/أهداف', .05], 'pop');
  ev('L2/راه', 'glitch'); ev('L2/حقيقة', 'sparkle');
  ev('L3/Skydive', 'pop'); ev('L3/كتهضر', 'pop'); ev('L3/كيشوف', 'pop'); ev('L3/كيحرك', 'click'); ev(['L3/كيحرك', .25], 'click'); for (let i = 0; i < 6; i++) ev(['L3/وكيكتب', i * .09], 'key');
  ev('L4/Peter', 'pop'); ev('L4/فـStarCraft', 'pop'); ev('L4/send', 'pop'); ev('L4/تحرك', 'pop');
  ev('L5/وربح', 'ding'); ev('L5/يقيس', 'pop');
  ev('L6/ماشي', 'hit'); ev('L6/الخدمة', 'ding'); ev('L6/دقيقة', 'pop'); ev('L6/ربعتاش', 'pop'); ev('L6/فـGoogle', 'pop');
  ev('L7/ساعة', 'pop'); for (let i = 0; i < 8; i++) ev(['L7/ساعة', .1 + i * .09], 'tick'); ev('L7/كيديرها', 'ding');
  ev('L8/يلعب', 'pop'); ev('L8/يخدم', 'pop'); ev('L8/كتب', 'pop');
  ev('L9/follow', 'click'); ev(['L9/follow', .15], 'pop'); ev('L9/فالـAI', 'sparkle');
  events.push({ t: 0, type: 'cue', v: 'start' }, { t: END, type: 'cue', v: 'end' });
  events.sort((a, b) => a.t - b.t);

  const g = canvas.getContext('2d');
  const isKey = w => KEYWORDS.some(k => strip(w) === strip(k) || (strip(k).length > 2 && strip(w).includes(strip(k))));

  // ======================================================= sets
  // living room: wall, TV on the wall, sofa (side view, backrest on the right), floor
  const ROOM = mk(1080, 1920); { const sg = ROOM.getContext('2d');
    const wg = sg.createLinearGradient(0, 0, 0, 1480); wg.addColorStop(0, '#2E3550'); wg.addColorStop(1, '#3C4466'); sg.fillStyle = wg; sg.fillRect(0, 0, 1080, 1480);
    sg.fillStyle = 'rgba(255,255,255,.03)'; for (let x = 0; x < 1080; x += 90) sg.fillRect(x, 0, 40, 1480);
    // TV glow on the wall
    const gl = sg.createRadialGradient(540, 520, 100, 540, 520, 700); gl.addColorStop(0, 'rgba(120,200,255,.25)'); gl.addColorStop(1, 'rgba(120,200,255,0)'); sg.fillStyle = gl; sg.fillRect(0, 0, 1080, 1300);
    // floor + rug
    const fg = sg.createLinearGradient(0, 1480, 0, 1920); fg.addColorStop(0, '#8A6448'); fg.addColorStop(1, '#6E4E38'); sg.fillStyle = fg; sg.fillRect(0, 1480, 1080, 440);
    line(sg, [[0, 1480], [1080, 1480]], 6, 'rgba(0,0,0,.4)');
    sg.beginPath(); sg.ellipse(540, 1640, 470, 90, 0, 0, TAU); sg.fillStyle = '#B0435A'; sg.fill(); ink(sg, 5);
    sg.beginPath(); sg.ellipse(540, 1640, 400, 64, 0, 0, TAU); sg.lineWidth = 6; sg.strokeStyle = '#E6B35A'; sg.stroke();
    // TV stand
    rr(sg, 250, 860, 580, 70, 12); sg.fillStyle = '#5A4232'; sg.fill(); ink(sg, 5); line(sg, [[300, 930], [300, 980]], 12); line(sg, [[780, 930], [780, 980]], 12);
    // a plant
    for (let i = 0; i < 6; i++) { sg.save(); sg.translate(130, 1400); sg.rotate(-1.1 + i * .44); sg.beginPath(); sg.ellipse(0, -60, 18, 60, 0, 0, TAU); sg.fillStyle = i % 2 ? '#3FA36B' : '#2F8A57'; sg.fill(); ink(sg, 3); sg.restore(); }
    rr(sg, 90, 1400, 80, 90, 12); sg.fillStyle = '#E07A5F'; sg.fill(); ink(sg, 4);
  }
  const TV = { x: 70, y: 250, w: 940, h: 529 };
  function tvFrame() { const { x, y, w, h } = TV; rr(g, x - 20, y - 20, w + 40, h + 40, 18); g.fillStyle = '#0D0E12'; g.fill(); ink(g, 6); dot(g, x + w - 6, y + h + 10, 4, '#46F08B'); }
  async function tvScreen(name, lt, overlay) {
    const { x, y, w, h } = TV; const im = await frame(name, lt);
    if (im) cover(im, x, y, w, h); else placeholder(x, y, w, h, 'football gameplay');
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .3, y); g.lineTo(x, y + h * .5); g.closePath(); g.fill(); if (overlay) overlay(); g.restore();
  }
  // sofa side view (seat top at y 1290, backrest on the right)
  function sofa(x0 = 380, x1 = 1000) {
    rr(g, x1 - 70, 1040, 110, 330, 30); g.fillStyle = '#C0502E'; g.fill(); ink(g, 6);
    rr(g, x0, 1290, x1 - x0, 120, 24); g.fillStyle = '#D9643A'; g.fill(); ink(g, 6);
    rr(g, x0 - 30, 1220, 90, 190, 26); g.fillStyle = '#C0502E'; g.fill(); ink(g, 6);
    for (const xx of [x0 + 30, x1 - 30]) { line(g, [[xx, 1410], [xx, 1480]], 16, '#3A2A20'); }
  }
  // a game controller
  function pad(gg, x, y, s, rot = 0, col = '#2A2D36') { gg.save(); gg.translate(x, y); gg.rotate(rot); gg.scale(s, s);
    gg.beginPath(); gg.moveTo(-50, -18); gg.quadraticCurveTo(0, -30, 50, -18); gg.quadraticCurveTo(76, -10, 70, 26); gg.quadraticCurveTo(64, 44, 44, 30); gg.lineTo(-44, 30); gg.quadraticCurveTo(-64, 44, -70, 26); gg.quadraticCurveTo(-76, -10, -50, -18); gg.closePath();
    gg.fillStyle = col; gg.fill(); ink(gg, 5); line(gg, [[-46, -2], [-30, -2]], 6, '#fff'); line(gg, [[-38, -10], [-38, 6]], 6, '#fff');
    dot(gg, 32, -8, 6, '#46C37B'); dot(gg, 44, 2, 6, '#FF4040'); dot(gg, 20, 2, 6, '#4DA3FF'); dot(gg, 32, 12, 6, '#FFD23F'); gg.restore(); }
  function glass(gg, x, y, s, fill = .7) { gg.save(); gg.translate(x, y); gg.scale(s, s); gg.beginPath(); gg.moveTo(-18, -40); gg.lineTo(18, -40); gg.lineTo(14, 30); gg.lineTo(-14, 30); gg.closePath();
    gg.fillStyle = 'rgba(220,240,255,.55)'; gg.fill(); gg.save(); gg.clip(); gg.fillStyle = '#7CC8FF'; gg.fillRect(-20, 30 - 70 * fill, 40, 70); gg.restore(); ink(gg, 4); gg.restore(); }
  // generic AI assistant icon (no real logo): green rounded square with a white spark
  function aiIcon(gg, x, y, r) { gg.save(); gg.translate(x, y); rr(gg, -r, -r, 2 * r, 2 * r, r * .45); gg.fillStyle = C.gpt; gg.fill(); ink(gg, 4);
    gg.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr2 = i % 2 ? r * .22 : r * .62; gg.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } gg.closePath(); gg.fillStyle = '#fff'; gg.fill(); gg.restore(); }
  function bubble(x, y, w, h, k, tailX, draw) { if (k <= 0) return; g.save(); g.translate(x, y); const s = back(k); g.scale(s, s);
    rr(g, -w / 2, -h / 2, w, h, 30); g.fillStyle = '#fff'; g.fill(); ink(g, 6);
    g.beginPath(); g.moveTo(tailX - 20, h / 2 - 2); g.lineTo(tailX + 30, h / 2 + 50); g.lineTo(tailX + 30, h / 2 - 2); g.closePath(); g.fillStyle = '#fff'; g.fill();
    line(g, [[tailX - 20, h / 2], [tailX + 30, h / 2 + 50], [tailX + 30, h / 2]], 6); draw(); g.restore(); }
  function scorebug(a, b, clock, k = 1) { // our score banner over the TV corner (team codes from config)
    g.save(); g.globalAlpha = clamp(k); const x = TV.x + 24, y = TV.y + 22; rr(g, x, y, 330, 54, 8); g.fillStyle = 'rgba(10,14,30,.9)'; g.fill();
    g.font = `800 30px ${FONTS.ui}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(TEXT.teams[0], x + 14, y + 28);
    rr(g, x + 96, y + 8, 92, 38, 6); g.fillStyle = '#fff'; g.fill(); g.fillStyle = '#0A0E1E'; g.textAlign = 'center'; g.fillText(`${a} - ${b}`, x + 142, y + 28);
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(TEXT.teams[1], x + 200, y + 28); g.font = `700 24px ${FONTS.ui}`; g.fillStyle = '#9FE7FF'; g.fillText(clock, x + 270, y + 28); g.restore(); }

  // the stage for split scenes: bottom 55% (y 864..1920)
  const SPLIT = 864;
  function lowerStage() { const wg = g.createLinearGradient(0, SPLIT, 0, 1920); wg.addColorStop(0, '#F6E9D6'); wg.addColorStop(1, '#EEDCC2'); g.fillStyle = wg; g.fillRect(0, SPLIT, 1080, 1056);
    const fg = g.createLinearGradient(0, 1760, 0, 1920); fg.addColorStop(0, '#E2BC92'); fg.addColorStop(1, '#C89A6C'); g.fillStyle = fg; g.fillRect(0, 1760, 1080, 160); line(g, [[0, 1760], [1080, 1760]], 5, 'rgba(90,60,40,.5)'); }
  async function topClip(name, lt, opt = {}) {
    g.fillStyle = '#0B0C10'; g.fillRect(0, 0, 1080, SPLIT); const im = await frame(name, lt);
    if (im) { g.save(); g.filter = 'blur(18px) brightness(.45)'; cover(im, 0, 0, 1080, SPLIT, 1.05); g.restore(); const z = opt.z ?? 1.18, w = 1080 * z, h = w * im.height / im.width, x = (1080 - w) * (opt.fx ?? .5), y = (SPLIT - h) / 2;
      g.save(); g.beginPath(); g.rect(0, 0, 1080, SPLIT); g.clip(); g.drawImage(im, x, y, w, h); g.restore(); }
    else placeholder(0, 0, 1080, SPLIT, name);
    line(g, [[0, SPLIT], [1080, SPLIT]], 8, C.ink); credit(24, SPLIT - 62);
  }
  const anassUp = (t, P = {}) => D.person(g, 'anass', { x: 860, y: 1840, s: .82, face: -1, mouth: mouth(t), blink: blink(t), bob: bob(t, 0, 3), arms: [[-14, -8], [-150, -170]], point: 1, ...P });
  function chip(x, y, text, k, col = '#fff', bg = C.violet, size = 46) { if (k <= 0) return; D.label(g, x, y, text, col, bg, size, clamp(k * 3), .6 + .4 * back(k)); }

  // ======================================================= scenes
  const SCN = {};
  // 1 · hook: Anass on the sofa playing; asks the assistant; walks off for water; controller plays by itself
  SCN.hook = async (t, s) => {
    g.drawImage(ROOM, 0, 0); tvFrame();
    const kAsk = K(t, 'L1/لـChatGPT', .35), kGo = K(t, 'L1/غادي', 1.1), away = kGo > 0;
    await tvScreen('fifa1', t, () => { if (!opt.realHud) scorebug(0, 0, `${12 + Math.floor(t)}:${String(Math.floor(t * 7) % 60).padStart(2, '0')}`); });
    sofa();
    const walk = kGo > 0 && kGo < 1 ? Math.sin(t * 16) : 0;
    if (!away) D.person(g, 'anass', { x: 760, y: 1490, s: 1, face: -1, legs: [[-90, 0], [-80, 0]], arms: [[-55, -120], [-45, -110]], mouth: mouth(t), blink: blink(t), eyes: 'n', look: [-3, -2],
      hold: (gg, h, h2) => pad(gg, (h[0] + h2[0]) / 2, (h[1] + h2[1]) / 2 - 6, .85, Math.sin(t * 12) * .05) });
    else D.person(g, 'anass', { x: lerp(780, 1240, out(kGo)), y: 1560, s: 1, face: 1, mouth: mouth(t), blink: blink(t), legs: [[-22 * walk, 0], [22 * walk, 0]], arms: [[-14, -8], [20, 160]], hold: (gg, h) => glass(gg, h[0] + 6, h[1] - 30, .9, .2) });
    if (away) { const jig = Math.sin(t * 30) * 4; pad(g, 600 + jig, 1270, 1.1, Math.sin(t * 22) * .12); D.motionLines(g, 520, 1270, 3, 30, 1, .9, '#fff'); D.motionLines(g, 690, 1270, 3, 30, -1, .9, '#fff'); }
    bubble(380, 1010, 420, 150, kAsk, 80, () => { aiIcon(g, -150, 0, 42); g.font = `800 50px ${FONTS.ui}`; g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(TEXT.chatAsk, -92, 2); });
    if (t < .9) { const k = seg(t, 0, .25); D.label(g, 540, 960, 'FIFA 🎮', C.ink, C.yellow, 64, k, .5 + .5 * back(k)); }
    return { punch: t < .5 ? 1 + (1 - out(t / .5)) * .12 : 0 };
  };
  // 1b · back from the kitchen: two goals on the TV, jaw drop
  SCN.goal = async (t, s) => {
    g.drawImage(ROOM, 0, 0); tvFrame();
    const g1 = at('L1/سجل'), g2 = at('L1/أهداف'), score = t >= g2 ? 2 : t >= g1 ? 1 : 0, kIn = seg(t, s.t0, s.t0 + .7);
    const clipName = t < g2 - .25 ? 'goal1' : 'goal2', lt = clipName === 'goal1' ? t - (g1 - 1.6) : t - (g2 - .6);
    await tvScreen(clipName, lt, () => { if (!opt.realHud) scorebug(score, 0, '78:12');
      const kg = Math.max(K(t, 'L1/سجل', .4) * (t < g2 - .25 ? 1 : 0), K(t, 'L1/أهداف', .4));
      if (kg > 0) { g.save(); g.translate(TV.x + TV.w / 2, TV.y + TV.h / 2); const sc = back(kg) * 1.0; g.scale(sc, sc); g.font = `900 150px ${FONTS.ui}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 18; g.strokeStyle = '#0A0E1E'; g.strokeText('GOAL!', 0, 0); const gr = g.createLinearGradient(0, -70, 0, 70); gr.addColorStop(0, '#FFF27A'); gr.addColorStop(1, '#FF9E1B'); g.fillStyle = gr; g.fillText('GOAL!', 0, 0); g.restore(); } });
    sofa(); pad(g, 600, 1270, 1.1, Math.sin(t * 22) * .08);
    const jaw = t >= g1 - .1, walk = kIn < 1 ? Math.sin(t * 16) : 0;
    D.person(g, 'anass', { x: lerp(1240, 860, out(kIn)), y: 1560, s: 1, face: -1, mouth: jaw ? 'jaw' : mouth(t), eyes: jaw ? 'wide' : 'n', browUp: jaw ? [16, 16] : [0, 0], blink: jaw ? 0 : blink(t),
      legs: [[-22 * walk, 0], [22 * walk, 0]], arms: jaw ? [[-150, -170], [-14, -8]] : [[-14, -8], [-20, -160]], hold: (gg, h, h2) => glass(gg, h2[0] - 6, h2[1] - 30, .9, .2) });
    if (jaw) { D.qmark(g, 900, 1010, .7, 1, '!', '#FF4040'); D.qmark(g, 1000, 980, .55, 1, '!', '#FF4040'); }
    if (score) D.label(g, 540, 870, `${score} - 0`, '#fff', '#E5383B', 70, 1, back(seg(t, score === 2 ? g2 : g1, (score === 2 ? g2 : g1) + .35)));
  };
  // 2 · zoom into the TV, glitch, title card
  const BUF = mk(1080, 1920), bg2 = BUF.getContext('2d');
  SCN.real = async (t, s) => {
    const lt = t - s.t0, kZ = seg(lt, 0, .55), kTitle = seg(lt, .75, 1.1);
    if (kTitle <= 0) { g.save(); const e = ease(kZ), z = 1 + e * 1.3, cx = TV.x + TV.w / 2, cy = TV.y + TV.h / 2; g.translate(540, 960); g.scale(z, z); g.translate(-lerp(540, cx, e), -lerp(960, cy, e));
      g.drawImage(ROOM, 0, 0); tvFrame(); await tvScreen('goal2', 4 + lt); g.restore(); }
    else { const gr = g.createRadialGradient(540, 860, 50, 540, 900, 1100); gr.addColorStop(0, '#16352C'); gr.addColorStop(1, '#07090C'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(70,240,160,${.05 + rnd(i) * .08})`; g.fillRect(rnd(i * 3) * 1080, ((rnd(i * 7) * 1920) + lt * 200 * (1 + rnd(i))) % 1920, 3, 40); }
      g.save(); g.translate(540, 800); const k = back(kTitle); g.scale(k, k); aiIcon(g, 0, -230, 70);
      g.font = `900 170px ${FONTS.ui}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#46F0A0'; g.shadowBlur = 50; g.fillStyle = '#fff'; g.fillText(TEXT.title, 0, 0); g.shadowBlur = 0;
      g.font = `700 64px ${FONTS.ui}`; g.fillStyle = '#8FF5C4'; g.fillText(TEXT.sub, 0, 130); g.restore();
      if (K(t, 'L2/حقيقة') > 0) D.label(g, 540, 1180, 'حقيقة ✅', C.ink, C.yellow, 56, 1, pop(t, 'L2/حقيقة')); }
    // glitch around the switch
    const gk = 1 - Math.abs(lt - .7) / .25; if (gk > 0) { bg2.clearRect(0, 0, 1080, 1920); bg2.drawImage(canvas, 0, 0);
      for (let i = 0; i < 14; i++) { const y = Math.floor(rnd(i + Math.floor(t * 30)) * 1900), h = 20 + rnd(i * 5) * 90, dx = (rnd(i * 11 + Math.floor(t * 30)) - .5) * 160 * gk; g.drawImage(BUF, 0, y, 1080, h, dx, y, 1080, h); }
      g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .5 * gk; g.drawImage(BUF, 12, 0); g.restore(); }
  };
  // 3 · what Skydive does: drawn demo on top, Anass explaining below
  SCN.explain = async (t, s) => {
    // top: a desktop with the assistant panel
    g.fillStyle = '#12141B'; g.fillRect(0, 0, 1080, SPLIT); const kV = K(t, 'L3/كتهضر', .35), kS = K(t, 'L3/كيشوف', .35), kM = K(t, 'L3/كيحرك', .9), kT = K(t, 'L3/وكيكتب', .9);
    rr(g, 40, 60, 640, 740, 18); g.fillStyle = '#1F2230'; g.fill(); ink(g, 4, '#000'); rr(g, 40, 60, 640, 50, 18); g.fillStyle = '#2A2E40'; g.fill(); [0, 1, 2].forEach(i => dot(g, 70 + i * 26, 85, 8, ['#FF5F57', '#FEBC2E', '#28C840'][i]));
    for (let i = 0; i < 6; i++) { rr(g, 80, 150 + i * 90, 560 - (i % 3) * 90, 40, 8); g.fillStyle = '#2C3144'; g.fill(); }
    rr(g, 80, 700, 560, 70, 14); g.fillStyle = '#fff'; g.fill(); ink(g, 3);
    const typed = 'Book the cheapest flight'.slice(0, Math.round(24 * kT)); g.font = `600 34px ${FONTS.ui}`; g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(typed || '', 100, 736);
    if (kT > 0 && Math.floor(t * 4) % 2) { const cw = g.measureText(typed).width; line(g, [[104 + cw, 712], [104 + cw, 760]], 4, C.gpt); }
    // assistant side panel
    rr(g, 710, 60, 330, 740, 18); g.fillStyle = '#0F2A22'; g.fill(); ink(g, 4, '#000'); aiIcon(g, 875, 150, 46); g.font = `800 36px ${FONTS.ui}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(TEXT.title, 875, 240);
    if (kV > 0) { for (let i = 0; i < 9; i++) { const h = 20 + Math.abs(Math.sin(t * 9 + i * 1.3)) * 70 * (talking(t) ? 1 : .2); rr(g, 760 + i * 30, 380 - h / 2, 16, h, 8); g.fillStyle = '#46F0A0'; g.fill(); } }
    if (kS > 0) { g.save(); g.globalAlpha = .9; g.setLineDash([22, 14]); g.lineDashOffset = -t * 60; rr(g, 30, 50, 660, 760, 22); g.lineWidth = 7; g.strokeStyle = '#46F0A0'; g.stroke(); g.restore();
      const sy = 60 + ((t - at('L3/كيشوف')) * 600) % 740; g.fillStyle = 'rgba(70,240,160,.25)'; g.fillRect(40, sy, 640, 14); }
    if (kM > 0) { const p = ease(clamp(kM * 1.3)); const cx = lerp(560, 300, p), cy = lerp(300, 425, p); if (kM > .75) dot(g, 300, 425, 30 * (1 - (kM - .75) * 4), 'rgba(70,240,160,.6)'); D.cursorArrow?.(g, cx, cy); g.save(); g.translate(cx, cy); g.scale(.9, .9); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 64); g.lineTo(16, 50); g.lineTo(28, 76); g.lineTo(40, 70); g.lineTo(28, 46); g.lineTo(48, 46); g.closePath(); g.fillStyle = '#fff'; g.fill(); ink(g, 5); g.restore(); }
    line(g, [[0, SPLIT], [1080, SPLIT]], 8, C.ink);
    // bottom
    lowerStage(); anassUp(t);
    chip(330, 960, 'OpenAI → Skydive', K(t, 'L3/Skydive', .35), '#fff', '#0F2A22', 46);
    chip(200, 1100, '🎙️ voice', kV, C.ink, '#BDF5DA', 44); chip(470, 1100, '👀 screen', kS, C.ink, '#BDF5DA', 44);
    chip(200, 1240, '👆 click', kM, C.ink, '#BDF5DA', 44); chip(470, 1240, '✍️ type', kT, C.ink, '#BDF5DA', 44);
  };
  SCN.ask = async (t, s) => { await topClip('ask', t - s.t0, { z: 1.12 }); lowerStage(); anassUp(t);
    chip(330, 1000, 'Peter Yang', K(t, 'L4/Peter', .35), '#fff', C.ink, 48); chip(330, 1160, 'StarCraft 🎮', K(t, 'L4/فـStarCraft', .35), C.ink, C.yellow, 54); };
  SCN.marines = async (t, s) => { await topClip('marines', t - s.t0, { z: 1.12 }); lowerStage(); anassUp(t, { arms: [[-14, -8], [-150, -170]] });
    bubble(380, 1060, 600, 130, K(t, 'L4/send', .35), 180, () => { g.font = `800 44px ${FONTS.ui}`; g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🎙 send all the marines', 0, 2); });
    chip(330, 1260, '🤖 auto', K(t, 'L4/تحرك', .35), '#fff', C.gpt, 50); };
  SCN.win = async (t, s) => { const lt = t - s.t0, full = lt < 1.5;
    if (full) { g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920); const im = await frame('win', lt); if (im) cover(im, 0, 0, 1080, 1920, 1.0, .5, .5); else placeholder(0, 0, 1080, 1920, 'win'); credit(24, 1500);
      D.label(g, 540, 1280, 'WIN 🏆', C.ink, C.yellow, 90, 1, back(seg(lt, .1, .45))); return { punch: 1 + (1 - out(seg(lt, 0, .4))) * .1 }; }
    await topClip('win', lt, { z: 1.15 }); lowerStage(); anassUp(t, { eyes: 'wide', mouth: mouth(t) || 'o' });
    chip(330, 1000, 'WIN 🏆', 1, C.ink, C.yellow, 54); chip(330, 1160, '🙌 hands-free', K(t, 'L5/يقيس', .35), '#fff', '#E5383B', 50); };
  SCN.doc = async (t, s) => { const tW = at('L6/الخدمة') - .1, tD = at('L6/ودارهم') - .9;
    if (t < tW) { g.fillStyle = '#12141B'; g.fillRect(0, 0, 1080, SPLIT); pad(g, 540, 420, 2.6); const kX = K(t, 'L6/ماشي', .3);
      if (kX > 0) { line(g, [[340, 240], [lerp(340, 740, kX), lerp(240, 600, kX)]], 34, '#E5383B'); line(g, [[740, 240], [lerp(740, 340, kX), lerp(240, 600, kX)]], 34, '#E5383B'); }
      line(g, [[0, SPLIT], [1080, SPLIT]], 8, C.ink); }
    else if (t < tD) await topClip('charts', t - tW, { z: 1.25, fx: .35 }); else await topClip('gdoc', t - tD, { z: 1.25, fx: .4 });
    lowerStage(); anassUp(t);
    if (t >= tW) chip(330, 960, 'الخدمة 💼', 1, '#fff', C.gpt, 50); else chip(330, 960, 'ماشي اللعب', K(t, 'L6/ماشي', .3), '#fff', '#E5383B', 50);
    chip(260, 1110, '⏱ < 1 min', K(t, 'L6/دقيقة', .35), C.ink, C.yellow, 50); chip(330, 1250, '14 days of tweets', K(t, 'L6/ربعتاش', .35), '#fff', C.ink, 44); chip(330, 1370, '→ Google Doc 📄', K(t, 'L6/فـGoogle', .35), '#fff', '#4D7CFE', 48); };
  // 4 · sipping water while the laptop does the work; clock 1 h → under 1 min
  SCN.water = async (t, s) => {
    g.drawImage(ROOM, 0, 0); tvFrame(); g.fillStyle = '#0A0C12'; g.fillRect(TV.x, TV.y, TV.w, TV.h);
    sofa(240, 1000);
    // laptop on a side table, filling a doc by itself
    rr(g, 60, 1180, 260, 24, 6); g.fillStyle = '#6E4E38'; g.fill(); ink(g, 4); line(g, [[90, 1204], [90, 1480]], 14, '#4A3528'); line(g, [[290, 1204], [290, 1480]], 14, '#4A3528');
    rr(g, 80, 990, 220, 150, 10); g.fillStyle = '#2A2C33'; g.fill(); ink(g, 5); rr(g, 92, 1002, 196, 126, 4); g.fillStyle = '#fff'; g.fill();
    const lines = Math.floor(seg(t, s.t0 + .2, s.t1 - .3) * 9); for (let i = 0; i < lines; i++) { rr(g, 102, 1012 + i * 13, 170 - (i % 3) * 30, 7, 3); g.fillStyle = i % 4 === 0 ? '#4D7CFE' : '#B9BECB'; g.fill(); }
    g.beginPath(); g.moveTo(70, 1180); g.lineTo(310, 1180); g.lineTo(300, 1140); g.lineTo(80, 1140); g.closePath(); g.fillStyle = '#A9B0BE'; g.fill(); ink(g, 4);
    const sip = Math.sin(t * 2.2) > 0;
    D.person(g, 'anass', { x: 640, y: 1490, s: 1, face: -1, legs: [[-90, 0], [-80, 0]], mouth: talking(t) ? mouth(t) : 'smirk', eyes: talking(t) ? 'n' : 'happy', blink: blink(t),
      arms: [[-14, -8], sip && !talking(t) ? [-150, -175] : [-40, -150]], hold: (gg, h, h2) => glass(gg, h2[0] - 4, h2[1] - 26, .9, .6) });
    // clock
    const kC = K(t, 'L7/ساعة', .25), spin = seg(t, at('L7/ساعة'), at('L7/كيديرها')); g.save(); g.translate(800, 600); const cs = back(Math.max(kC, seg(t, s.t0, s.t0 + .3))); g.scale(cs, cs);
    dot(g, 0, 0, 170, '#fff'); g.beginPath(); g.arc(0, 0, 170, 0, TAU); ink(g, 10); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(g, [[Math.cos(a) * 140, Math.sin(a) * 140], [Math.cos(a) * 158, Math.sin(a) * 158]], 6); }
    const ah = -Math.PI / 2 - spin * TAU * 4; line(g, [[0, 0], [Math.cos(ah) * 120, Math.sin(ah) * 120]], 10, '#E5383B'); line(g, [[0, 0], [Math.cos(-Math.PI / 2 + spin * TAU * .3) * 80, Math.sin(-Math.PI / 2 + spin * TAU * .3) * 80]], 12); dot(g, 0, 0, 12, C.ink); g.restore();
    const done = t >= at('L7/كيديرها'); D.label(g, 800, 840, done ? '< 1 min ✅' : '1 h', done ? C.ink : '#fff', done ? '#8FF5C4' : '#E5383B', 60, 1, done ? back(K(t, 'L7/كيديرها', .35)) : back(seg(t, s.t0, s.t0 + .3)));
  };
  // 5 · CTA: play for you, or work for you?
  SCN.choice = async (t, s) => {
    const bgc = g.createLinearGradient(0, 0, 0, 1920); bgc.addColorStop(0, '#20243A'); bgc.addColorStop(1, '#141625'); g.fillStyle = bgc; g.fillRect(0, 0, 1080, 1920);
    const kL = K(t, 'L8/يلعب', .35), kR = K(t, 'L8/يخدم', .35), k0 = back(seg(t, s.t0, s.t0 + .35));
    const card = (x, text, emoji, k, col) => { g.save(); g.translate(x, 640); const sc = k0 * (1 + .08 * back(k)); g.scale(sc, sc); rr(g, -230, -260, 460, 520, 40); g.fillStyle = k > 0 ? col : '#2E3350'; g.fill(); ink(g, 8, k > 0 ? '#fff' : C.ink);
      g.font = `140px ${FONTS.ui}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 0, -70); g.font = `800 58px ${FONTS.ar}`; g.fillStyle = '#fff'; g.direction = 'rtl'; g.fillText(text, 0, 140); g.restore(); };
    card(285, 'يلعب بلاصتك', '🎮', kL, '#4D7CFE'); card(795, 'يخدم بلاصتك', '💼', kR, C.gpt);
    g.save(); g.font = `900 90px ${FONTS.ui}`; g.fillStyle = C.yellow; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = k0; g.fillText('?', 540, 640); g.restore();
    D.person(g, 'anass', { x: 540, y: 1760, s: .9, face: 1, mouth: mouth(t), blink: blink(t), bob: bob(t, 0, 3), arms: kR > 0 ? [[-14, -8], [150, 165]] : kL > 0 ? [[-150, -165], [14, 8]] : [[-14, -8], [14, 8]], point: kR > 0 ? 1 : 0 });
    const kC = K(t, 'L8/كتب', .4); if (kC > 0) { D.label(g, 540, 1040, TEXT.comment, C.ink, C.yellow, 60, 1, back(kC)); const p = (t * 1.6) % 1; line(g, [[880, 1050 + p * 30], [880, 1160 + p * 30]], 14, C.yellow); line(g, [[845, 1120 + p * 30], [880, 1165 + p * 30], [915, 1120 + p * 30]], 14, C.yellow); }
  };
  SCN.follow = async (t, s) => {
    const bgc = g.createLinearGradient(0, 0, 0, 1920); bgc.addColorStop(0, '#20243A'); bgc.addColorStop(1, '#141625'); g.fillStyle = bgc; g.fillRect(0, 0, 1080, 1920);
    const kF = K(t, 'L9/follow', .3), kA = K(t, 'L9/فالـAI', .35), k0 = back(seg(t, s.t0, s.t0 + .4)), done = kF >= 1;
    g.save(); g.translate(540, 640); const pr = kF > 0 && kF < 1 ? .93 : 1; g.scale(k0 * pr, k0 * pr); g.shadowColor = C.violet; g.shadowBlur = 40;
    rr(g, -300, -80, 600, 160, 40); g.fillStyle = done ? '#fff' : C.violet; g.fill(); g.shadowBlur = 0; ink(g, 6);
    g.font = `900 80px ${FONTS.ui}`; g.fillStyle = done ? C.violet : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(done ? 'Following ✓' : TEXT.follow, 0, 5); g.restore();
    if (kF > 0) { g.save(); g.translate(640, 670); g.scale(1.3, 1.3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 64); g.lineTo(16, 50); g.lineTo(28, 76); g.lineTo(40, 70); g.lineTo(28, 46); g.lineTo(48, 46); g.closePath(); g.fillStyle = '#fff'; g.fill(); ink(g, 5); g.restore(); }
    if (kA > 0) { D.label(g, 540, 870, TEXT.niche, C.ink, C.yellow, 54, 1, back(kA)); for (let i = 0; i < 5; i++) D.sparkle(g, 540 + Math.cos(i * 1.3) * 380, 700 + Math.sin(i * 1.3) * 230, 22, .6 + .4 * Math.sin(t * 6 + i)); }
    D.person(g, 'anass', { x: 540, y: 1760, s: .9, face: 1, mouth: mouth(t) || 'grin', eyes: kF > 0 ? 'happy' : 'n', blink: blink(t), arms: [[-14, -8], [150 + Math.sin(t * 10) * 18, 150]], bob: bob(t) });
  };

  // ======================================================= render
  async function renderAt(t) {
    const s = SC.find(x => t >= x.t0 && t < x.t1) ?? SC.at(-1);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
    const ci = s.cuts.filter(c => c <= t).length - 1, Z0 = [1, 1.03, 1.015, 1.035][ci % 4];
    // render the scene; a scene may ask for a punch zoom (hook whoosh, the full-screen win)
    g.save(); g.setTransform(Z0, 0, 0, Z0, 540 - 540 * Z0, 960 - 960 * Z0); const r = await SCN[s.id](t, s) || {}; g.restore();
    if (r.punch && r.punch > 1) { bg2.clearRect(0, 0, 1080, 1920); bg2.drawImage(canvas, 0, 0); const Z = r.punch; g.drawImage(BUF, 540 - 540 * Z, 960 - 960 * Z, 1080 * Z, 1920 * Z); }
    const fl = 1 - seg(t, s.t0, s.t0 + .12); if (fl > 0 && s.t0 > 0) { g.save(); g.globalAlpha = fl * .35; g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    D.grain(g, mk, .04);
    // captions: the current phrase, word by word (lower third of the bottom half)
    const cw = words.filter(w => t >= w.t - .02);
    if (cw.length && t < END - .1 && !opt.noCaptions) {
      const last = cw.at(-1); const lw = lineWords(last.line);
      const ph = []; let cur = []; lw.forEach((w, i) => { cur.push(w); if (/[،.؟?!:…]$/.test(w.w) || cur.length >= 4 || i === lw.length - 1) { ph.push(cur); cur = []; } });
      const P = ph.find(p => p.includes(last)); const gap = t - last.te;
      if (P && gap < .9) { const show = P.filter(w => t >= w.t - .02).map(w => ({ w: w.w.replace(/[،.:…]+$/, ''), on: seg(t, w.t - .02, w.t + .14) }));
        const lat = w => /^[A-Za-z0-9'’\-]+[!?]?$/.test(w), grp = [];
        for (const o of show) { const p = grp.at(-1); if (p && lat(o.w) && p.lat) { p.w += ' ' + o.w; p.on = Math.min(p.on, o.on); p.key ||= isKey(o.w); } else grp.push({ ...o, lat: lat(o.w), key: isKey(o.w) }); }
        D.caption(g, grp, CAPTION.y, CAPTION.size, w => grp.some(x => x.w === w && x.key), CAPTION.maxW); }
    }
    g.restore();
  }
  return { duration: END, events, scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })), renderAt, sceneTime: id => byId[id] };
}
