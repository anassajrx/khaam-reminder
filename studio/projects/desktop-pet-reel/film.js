// Desktop pet reel — renderAt(t) depends only on t. Texts, colours and scenes live in config.js; word times in timing.json.
// The pet is the little brother's real poses (assets/pet, cut from his sheet by the site's own core.js);
// the site shots are the live site recorded with Playwright (rec/site.mp4 → rec/frames/*.jpg, rec/marks.json).
import { LINES, SCENES, TEXT, CAPTION, KEYWORDS, COLORS as C, FONTS, LOOP, VOICE } from './config.js';
import * as D from './draw.js';
const { clamp, lerp, seg, ease, out, back, spring, rnd, rr } = D;
const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»]/g, '');
const TAU = Math.PI * 2;

function fakeTiming(dur = 55) {
  const ws = []; const tot = LINES.reduce((a, l) => a + l.text.length + 14, 0); let t = .2;
  LINES.forEach((L, i) => { const d = (L.text.length + 14) / tot * (dur - 1); const parts = L.text.split(/\s+/); const per = (d - .4) / parts.length;
    parts.forEach((w, k) => ws.push({ w, s: t + k * per, e: t + (k + .85) * per, line: i + 1 })); t += d; });
  return { words: ws };
}

const POSES = ['idle', 'walk1', 'walk2', 'walk3', 'walk4', 'run1', 'run2', 'run3', 'jump', 'cheer2', 'crouch', 'sit', 'point', 'play', 'car', 'lie', 'sleep', 'cheer', 'sad', 'hope', 'crawl', 'peek', 'wave'];
const FX = ['zzz', 'heart', 'star', 'dust', 'sweat', 'music', 'confetti', 'sparkle', 'hearts'];

export async function init(canvas, opt = {}) {
  const mk = opt.mk || ((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
  const load = opt.load || (async f => { const r = await fetch('./' + f); if (!r.ok) throw 0; return r.json(); });
  const img = opt.img || (f => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = './' + f; }));
  let timing; try { timing = await load('timing.json'); } catch { timing = fakeTiming(); }
  let env = null; try { env = await load('env.json'); } catch { }
  let marks = null; try { marks = await load('rec/marks.json'); } catch { }
  const PET = {}; for (const p of POSES) PET[p] = await img(`assets/pet/${p}.png`);
  const FXI = {}; for (const p of FX) FXI[p] = await img(`assets/fx/${p}.png`);
  const SHEET = await img('assets/sheet.png');
  // site frames: loaded on demand (renderAt awaits them), small cache
  const REC_FPS = 30, recCache = new Map();
  const recFrame = async i => { i = Math.max(0, Math.min((marks?.nframes ?? 99999) - 1, Math.round(i))); if (recCache.has(i)) return recCache.get(i);
    let im = null; try { im = await img(`rec/frames/${String(i + 1).padStart(5, '0')}.jpg`); } catch { }
    recCache.set(i, im); if (recCache.size > 40) recCache.delete(recCache.keys().next().value); return im; };

  const SP = VOICE.speed, words = timing.words.map(w => ({ ...w, t: w.s / SP, te: w.e / SP }));
  const END = words.at(-1).te + LOOP.tail;
  const lineWords = n => words.filter(w => w.line === n);
  const find = ref => { const [L, q] = ref.split('/'), n = +L.slice(1), ws = lineWords(n); if (!ws.length) throw new Error('no line ' + ref);
    if (!q) return ws[0]; const w = ws.find(x => strip(x.w).includes(strip(q))); if (!w) throw new Error('no word ' + ref); return w; };
  const T = b => typeof b === 'number' ? b : Array.isArray(b) ? T(b[0]) + b[1] : find(b).t;
  const SC = SCENES.map((s, i) => ({ ...s, t0: i === 0 ? 0 : T(s.at) - .06 }));
  SC.forEach((s, i) => s.t1 = i < SC.length - 1 ? SC[i + 1].t0 : END);
  const byId = Object.fromEntries(SC.map(s => [s.id, s]));
  // punch-in cuts so a new framing comes at least every ~2 s, snapped to word starts
  const SHOTS = [[1, 0, 0], [1.12, -50, -30], [1.06, 60, 20]];
  SC.forEach(s => { s.cuts = [s.t0]; if (s.noCuts) return; const d = s.t1 - s.t0, k = Math.ceil(d / 1.9);
    for (let i = 1; i < k; i++) { const want = s.t0 + d * i / k; const w = words.filter(x => x.t > s.t0 + .7 && x.t < s.t1 - .6).sort((a, b) => Math.abs(a.t - want) - Math.abs(b.t - want))[0];
      if (w && w.t - s.cuts.at(-1) > 1.1) s.cuts.push(w.t - .03); } });
  const talking = t => words.some(w => t >= w.t - .03 && t <= w.te + .05);
  const mouth = t => { if (!talking(t)) return 0;
    if (env) { const v = Math.max(env.rms[Math.floor(t * SP * env.fps)] ?? 0, env.rms[Math.floor(t * SP * env.fps) + 1] ?? 0); return v < env.q[0] ? 0 : v < env.q[1] ? 1 : v < env.q[2] ? 2 : 3; }
    return [1, 2, 3, 2, 1, 2][Math.floor(t * 13) % 6]; };
  const blink = (t, o = 0) => ((t + o) % 3.3) < .12 ? 1 : 0;
  const idleBob = (t, o = 0) => Math.sin((t + o) * 2.6) * 5;
  const A = (t, extra) => ({ blink: blink(t), mouth: mouth(t), bob: idleBob(t), ...extra });

  // ---------- sound events ----------
  const events = [];
  SC.forEach((s, i) => { if (i) events.push({ t: s.t0, type: 'whoosh' }); s.cuts.slice(1).forEach(c => events.push({ t: c, type: 'tick' })); });
  const ev = (b, v) => { try { events.push({ t: T(b), type: v }); } catch (e) { } };
  ev(['L1/كرا', .05], 'pop'); ev('L2', 'pop');
  ev('L3/كينقز', 'boing'); ev('L3/بالكورة', 'pop'); ev(['L3/بالكورة', .45], 'pop'); ev(['L3/نعسة', .1], 'snore'); ev(['L3/نعسة', 1.3], 'snore');
  ev('L4/تشدو', 'click'); ev(['L4/وكيطيح', .45], 'boing');
  ev('L5/مونسني', 'sparkle'); ev('L6/درتيه', 'pop'); ev('L7/application', 'ding'); ev('L7/website', 'sparkle');
  ev('L8/التصويرة', 'pop'); ev('L8/prompt', 'pop'); ev(['L8/prompt', .55], 'click'); ev('L8/24', 'ding');
  ev('L9/upload', 'click'); ev('L9/preview', 'pop'); ev('L9/download', 'click');
  ev('L10/zip', 'click'); ev('L10/exe', 'click'); ev(['L10/exe', .12], 'click'); ev('L7/ياخد', 'tick'); ev('L10/voilà', 'confetti'); ev('L11/pet', 'pop');
  events.push({ t: 0, type: 'cue', v: 'start' }, { t: END, type: 'cue', v: 'end' });
  events.sort((a, b) => a.t - b.t);

  const g = canvas.getContext('2d');
  const isKey = w => KEYWORDS.some(k => strip(w).includes(strip(k)) && strip(k).length > 1);

  // ======================================================= the virtual Windows-style desktop (1080 × 675)
  const DW = 1080, DH = 675, TB = 627;            // taskbar top = the pet's floor
  const PET_H = 185, PK = PET_H / 325;             // all poses share one scale, so sitting is shorter than standing
  function wallpaper(gg) {
    const gr = gg.createLinearGradient(0, 0, DW, DH); gr.addColorStop(0, '#2C2563'); gr.addColorStop(.55, '#6A4BD8'); gr.addColorStop(1, '#F49BB3');
    gg.fillStyle = gr; gg.fillRect(0, 0, DW, DH);
    for (let i = 0; i < 5; i++) { const x = 160 + i * 210 + rnd(i) * 60, y = 140 + rnd(i + 3) * 340, r = 140 + rnd(i + 7) * 120;
      const rg = gg.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,.14)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = rg; gg.fillRect(x - r, y - r, r * 2, r * 2); }
    // soft hills
    gg.fillStyle = 'rgba(30,20,70,.25)'; gg.beginPath(); gg.moveTo(0, 520); gg.quadraticCurveTo(300, 420, 620, 520); gg.quadraticCurveTo(860, 590, 1080, 480); gg.lineTo(1080, 675); gg.lineTo(0, 675); gg.fill();
  }
  const WP = mk(DW, DH); wallpaper(WP.getContext('2d'));
  function win(gg, x, y, w, h, title, dark) {
    gg.save(); gg.shadowColor = 'rgba(0,0,0,.35)'; gg.shadowBlur = 30; gg.shadowOffsetY = 10; rr(gg, x, y, w, h, 12); gg.fillStyle = dark ? '#1E1F29' : '#FFFFFF'; gg.fill(); gg.restore();
    gg.save(); rr(gg, x, y, w, h, 12); gg.clip(); gg.fillStyle = dark ? '#2A2B37' : '#F1F2F6'; gg.fillRect(x, y, w, 36);
    gg.font = `600 15px ${FONTS.ui}`; gg.fillStyle = dark ? '#C9CAD6' : '#3A3D4A'; gg.textBaseline = 'middle'; gg.textAlign = 'left'; gg.fillText(title, x + 16, y + 18);
    for (let i = 0; i < 3; i++) { gg.strokeStyle = dark ? '#9A9BA8' : '#6B6E7A'; gg.lineWidth = 1.6; const bx = x + w - 30 - i * 34;
      if (i === 0) { gg.beginPath(); gg.moveTo(bx - 5, y + 13); gg.lineTo(bx + 5, y + 23); gg.moveTo(bx + 5, y + 13); gg.lineTo(bx - 5, y + 23); gg.stroke(); }
      else if (i === 1) gg.strokeRect(bx - 5, y + 13, 10, 10); else { gg.beginPath(); gg.moveTo(bx - 5, y + 19); gg.lineTo(bx + 5, y + 19); gg.stroke(); } }
    gg.restore();
  }
  function editor(gg, x, y, w, h, t) {
    win(gg, x, y, w, h, TEXT.editorFile + ' — Code', true);
    gg.save(); rr(gg, x, y + 36, w, h - 36, 0); gg.clip();
    gg.fillStyle = '#252632'; gg.fillRect(x, y + 36, 46, h);
    const cols = ['#C792EA', '#82AAFF', '#C3E88D', '#F78C6C', '#89DDFF', '#FFCB6B'];
    const typed = Math.floor(t * 9);
    for (let i = 0; i < 14; i++) { const ly = y + 58 + i * 21; gg.fillStyle = '#5C5E70'; gg.font = `13px ${FONTS.mono}`; gg.textAlign = 'right'; gg.fillText(String(i + 1), x + 36, ly);
      let xx = x + 60 + (i % 4 === 1 || i % 4 === 2 ? 26 : 0); const n = 2 + Math.floor(rnd(i) * 4);
      for (let k = 0; k < n; k++) { const ww = 26 + rnd(i * 7 + k) * 70; if (i * 6 + k > typed + 40) break; gg.fillStyle = cols[(i + k) % cols.length]; rr(gg, xx, ly - 6, ww, 11, 5); gg.fill(); xx += ww + 9; } }
    if (Math.floor(t * 2) % 2) { gg.fillStyle = '#FFFFFF'; gg.fillRect(x + 60 + 120, y + 58 + 13 * 21 - 8, 2, 16); }
    gg.restore();
  }
  function sheetWin(gg, x, y, w, h) {
    win(gg, x, y, w, h, TEXT.sheetFile, false);
    gg.save(); rr(gg, x, y + 36, w, h - 36, 0); gg.clip();
    gg.fillStyle = '#1E8E5A'; gg.fillRect(x, y + 36, w, 6);
    const cw = 92, ch = 26; gg.font = `12px ${FONTS.ui}`; gg.textBaseline = 'middle';
    for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) { const cx = x + c * cw, cy = y + 46 + r * ch;
      gg.strokeStyle = '#E1E3EA'; gg.lineWidth = 1; gg.strokeRect(cx, cy, cw, ch);
      if (r === 0) { gg.fillStyle = '#F3F4F8'; gg.fillRect(cx + .5, cy + .5, cw - 1, ch - 1); gg.fillStyle = '#5A5E6B'; gg.textAlign = 'center'; gg.fillText('ABCDEF'[c], cx + cw / 2, cy + ch / 2); }
      else if (c === 0) { gg.fillStyle = '#3A3D4A'; gg.textAlign = 'left'; gg.fillText(['Rent', 'Food', 'Internet', 'Phone', 'Transport', 'Gym', 'Books', 'Coffee', 'Gifts', 'Savings', 'Total'][r - 1] ?? '', cx + 8, cy + ch / 2); }
      else { gg.fillStyle = r === 11 ? '#1E8E5A' : '#3A3D4A'; gg.textAlign = 'right'; gg.fillText(String(Math.round(200 + rnd(r * 9 + c) * 2800)), cx + cw - 8, cy + ch / 2); } }
    gg.restore();
  }
  function taskbar(gg, t, clock) {
    gg.save(); gg.fillStyle = 'rgba(22,20,38,.82)'; gg.fillRect(0, TB, DW, DH - TB); gg.fillStyle = 'rgba(255,255,255,.12)'; gg.fillRect(0, TB, DW, 1);
    const icons = ['#8d4af7', '#FFFFFF', '#F2B94B', '#4DA3FF', '#3B82F6', '#22A55B'], cx0 = DW / 2 - icons.length * 25;
    icons.forEach((c, i) => { const x = cx0 + i * 50, y = TB + 24;
      if (i === 0) { gg.beginPath(); gg.arc(x, y, 14, 0, TAU); gg.fillStyle = c; gg.fill(); gg.fillStyle = '#fff'; for (const a of [0, 1, 2]) { gg.beginPath(); gg.arc(x + Math.cos(a * TAU / 3 - 1.57) * 6, y + Math.sin(a * TAU / 3 - 1.57) * 6, 2.6, 0, TAU); gg.fill(); } }
      else if (i === 1) { rr(gg, x - 15, y - 11, 30, 22, 11); gg.fillStyle = 'rgba(255,255,255,.18)'; gg.fill(); gg.strokeStyle = '#fff'; gg.lineWidth = 2; gg.beginPath(); gg.arc(x - 3, y - 1, 5, 0, TAU); gg.moveTo(x + 1, y + 3); gg.lineTo(x + 6, y + 7); gg.stroke(); }
      else { rr(gg, x - 14, y - 14, 28, 28, 7); gg.fillStyle = c; gg.fill(); gg.fillStyle = 'rgba(255,255,255,.55)'; rr(gg, x - 7, y - 4, 14, 9, 2); gg.fill(); }
      if (i >= 3) { gg.fillStyle = 'rgba(255,255,255,.6)'; rr(gg, x - 5, TB + 43, 10, 3, 1.5); gg.fill(); } });
    gg.font = `500 14px ${FONTS.ui}`; gg.fillStyle = '#EDEAFB'; gg.textAlign = 'right'; gg.textBaseline = 'middle'; gg.fillText(clock || '9:41', DW - 22, TB + 17); gg.font = `400 12px ${FONTS.ui}`; gg.fillText('13/12/2026', DW - 22, TB + 34);
    gg.restore();
  }
  function cursor(gg, x, y, down = 0) {
    gg.save(); gg.translate(x, y); const s = 1.35 * (1 - .15 * down); gg.scale(s, s);
    gg.beginPath(); gg.moveTo(0, 0); gg.lineTo(0, 22); gg.lineTo(5.5, 17); gg.lineTo(9.5, 26); gg.lineTo(13, 24.5); gg.lineTo(9, 16); gg.lineTo(16, 16); gg.closePath();
    gg.shadowColor = 'rgba(0,0,0,.4)'; gg.shadowBlur = 4; gg.shadowOffsetY = 2; gg.fillStyle = '#fff'; gg.fill(); gg.shadowBlur = 0; gg.lineWidth = 1.6; gg.strokeStyle = '#111'; gg.lineJoin = 'round'; gg.stroke(); gg.restore();
  }
  function ripple(gg, x, y, k) { if (k <= 0 || k >= 1) return; gg.save(); gg.globalAlpha = 1 - k; gg.strokeStyle = C.iris2; gg.lineWidth = 4; gg.beginPath(); gg.arc(x, y, 8 + 40 * out(k), 0, TAU); gg.stroke(); gg.restore(); }
  // the pet: feet at (x, gy), same scale for every pose; flip = facing left
  function pet(gg, pose, x, gy, opt = {}) {
    const im = PET[pose]; const k = PK * (opt.s ?? 1); const w = im.width * k, h = im.height * k;
    gg.save(); gg.globalAlpha = opt.a ?? 1; gg.translate(x, gy - (opt.dy ?? 0)); if (opt.rot) gg.rotate(opt.rot); if (opt.flip) gg.scale(-1, 1);
    const sq = opt.squash ?? 0; gg.scale(1 + sq * .15, 1 - sq * .15);
    if (!opt.noShadow) { gg.save(); gg.scale(1, .18); gg.beginPath(); gg.arc(0, 0, w * .38 * (1 - Math.min(.6, (opt.dy ?? 0) / 300)), 0, TAU); gg.fillStyle = 'rgba(0,0,0,.28)'; gg.fill(); gg.restore(); }
    gg.drawImage(im, -w / 2, opt.hang ? 0 : -h, w, h); gg.restore();
    return { w, h };
  }
  function fx(gg, name, x, y, s, a = 1, rot = 0) { const im = FXI[name]; if (!im || a <= 0) return; gg.save(); gg.globalAlpha = clamp(a); gg.translate(x, y); gg.rotate(rot); const w = im.width * s, h = im.height * s; gg.drawImage(im, -w / 2, -h / 2, w, h); gg.restore(); }
  const WALK = ['walk1', 'walk2', 'walk3', 'walk4'], RUN = ['run1', 'run2', 'run3'];

  // ---------- pet behaviour on the desktop, following the KidPet brain (PetBrain.cs): walk 120 px/s at 7 fps, run 230 px/s at 11 fps,
  //            hop 70 px up over .7 s, play bounce, sleep + Zzz every 1.4 s, dragged sway, falling with gravity, land in a crouch 0.45 s.
  function petWalk(gg, lt, x0, dir, spd = 120, fps = 7) {
    lt = Math.max(0, lt); const x = x0 + dir * spd * lt, f = WALK[Math.floor(lt * fps) % 4];
    pet(gg, f, x, TB, { flip: dir < 0, dy: Math.abs(Math.sin(lt * fps * Math.PI / 2)) * 3 }); return x;
  }
  function petRun(gg, lt, x0, dir) {
    lt = Math.max(0, lt); const x = x0 + dir * 230 * lt, f = RUN[Math.floor(lt * 11) % 3];
    pet(gg, f, x, TB, { flip: dir < 0, dy: Math.abs(Math.sin(lt * 11 * Math.PI / 2)) * 6 });
    for (let i = 0; i < 4; i++) { const a = ((lt - i * .35) % 1.2 + 1.2) % 1.2 / .5; if (a < 1 && lt > i * .35) fx(gg, 'dust', x - dir * (40 + 60 * a), TB - 10 - 8 * a, .45 + .3 * a, 1 - a); }
    return x;
  }
  function zzz(gg, x, y, lt) { for (let i = 0; i < 3; i++) { const a = ((lt - i * .7) % 2.1) / 2.1; if (lt < i * .7) continue; fx(gg, 'zzz', x + 30 * a, y - 70 * a, .35 + .25 * a, Math.sin(Math.PI * a)); } }

  // the desktop scene, by mode
  function desktop(gg, t, mode, lt) {
    gg.drawImage(WP, 0, 0);
    const s = mode.scene;
    if (mode.windows) { editor(gg, 70, 60, 560, 380, t); sheetWin(gg, 560, 130, 460, 360); }
    if (mode.icons) desktopIcons(gg, t, mode);
    if (mode.folder) folderWin(gg, t, mode);
    taskbar(gg, t, mode.clock);
    mode.draw?.(gg, t, lt);
  }
  function fileIcon(gg, x, y, kind, label, sel, dark) {
    gg.save(); if (sel) { rr(gg, x - 48, y - 44, 96, 104, 8); gg.fillStyle = 'rgba(141,74,247,.35)'; gg.fill(); gg.strokeStyle = 'rgba(200,180,255,.8)'; gg.lineWidth = 1.5; gg.stroke(); }
    if (kind === 'zip') { rr(gg, x - 24, y - 34, 48, 56, 5); gg.fillStyle = '#F6C445'; gg.fill(); gg.fillStyle = '#E0A82A'; gg.fillRect(x - 24, y - 34, 48, 14); for (let i = 0; i < 5; i++) { gg.fillStyle = i % 2 ? '#3A3D4A' : '#fff'; gg.fillRect(x - 3, y - 30 + i * 8, 6, 8); } }
    else if (kind === 'folder') { gg.fillStyle = '#F2B94B'; rr(gg, x - 28, y - 28, 26, 10, 3); gg.fill(); rr(gg, x - 28, y - 22, 56, 42, 5); gg.fill(); gg.fillStyle = '#F8CF6E'; rr(gg, x - 28, y - 14, 56, 34, 5); gg.fill(); }
    else if (kind === 'exe') { rr(gg, x - 26, y - 30, 52, 52, 12); gg.fillStyle = '#624de3'; gg.fill(); gg.save(); gg.beginPath(); rr(gg, x - 26, y - 30, 52, 52, 12); gg.clip(); gg.drawImage(PET.idle, x - 12, y - 28, 24, 62); gg.restore(); }
    else if (kind === 'txt') { rr(gg, x - 20, y - 32, 40, 52, 4); gg.fillStyle = '#fff'; gg.fill(); gg.fillStyle = '#9AA0B0'; for (let i = 0; i < 4; i++) gg.fillRect(x - 12, y - 20 + i * 9, 24, 3); }
    gg.font = `500 ${dark ? 16 : 13}px ${FONTS.ui}`; gg.fillStyle = dark ? '#2A2D3A' : '#fff'; gg.textAlign = 'center'; gg.textBaseline = 'top'; if (!dark) { gg.shadowColor = 'rgba(0,0,0,.6)'; gg.shadowBlur = 4; }
    const lines = label.length > 14 ? [label.slice(0, label.lastIndexOf(' ', 14)), label.slice(label.lastIndexOf(' ', 14) + 1)] : [label];
    lines.forEach((l, i) => gg.fillText(l, x, y + 28 + i * 16)); gg.restore();
  }
  function desktopIcons(gg, t, mode) { fileIcon(gg, 90, 110, 'zip', TEXT.zip, mode.zipSel); }
  function folderWin(gg, t, mode) {
    const k = mode.folder; if (k <= 0) return; const x = 300, y = 90, w = 560, h = 330;
    gg.save(); gg.globalAlpha = clamp(k * 2); gg.translate(x + w / 2, y + h / 2); gg.scale(.85 + .15 * out(clamp(k)), .85 + .15 * out(clamp(k))); gg.translate(-(x + w / 2), -(y + h / 2));
    win(gg, x, y, w, h, 'Leo Desktop Pet', false);
    fileIcon2(gg, x + 90, y + 120, 'folder', 'pet', false); fileIcon2(gg, x + 230, y + 120, 'exe', TEXT.exe, mode.exeSel); fileIcon2(gg, x + 370, y + 120, 'txt', 'How to start.txt', false);
    gg.restore();
  }
  function fileIcon2(gg, x, y, kind, label, sel) { fileIcon(gg, x, y, kind, label, sel, true); }
  // in the light explorer window the labels are dark
  const _fi = fileIcon;

  // ======================================================= stickman world
  function room(gg, cx = 540, cy = 960, z = 1, warm = 0) {
    gg.save(); gg.translate(540, 960); gg.scale(z, z); gg.translate(-cx, -cy);
    const wl = gg.createLinearGradient(0, -200, 0, 1400); wl.addColorStop(0, '#FBF1E2'); wl.addColorStop(1, '#EBD6BA'); gg.fillStyle = wl; gg.fillRect(-400, -400, 1900, 1800);
    // window with morning light
    rr(gg, 90, 300, 330, 420, 18); gg.fillStyle = '#5B3E2A'; gg.fill();
    const sky = gg.createLinearGradient(0, 320, 0, 700); sky.addColorStop(0, warm ? '#FFC873' : '#9FD2FF'); sky.addColorStop(1, warm ? '#FFE7B0' : '#DDF0FF'); rr(gg, 108, 318, 294, 384, 10); gg.fillStyle = sky; gg.fill();
    gg.beginPath(); gg.arc(300, 420 + (warm ? 60 : 0), 46, 0, TAU); gg.fillStyle = warm ? '#FFF1B8' : '#FFFFFF'; gg.globalAlpha = .9; gg.fill(); gg.globalAlpha = 1;
    gg.fillStyle = '#5B3E2A'; gg.fillRect(250, 318, 10, 384); gg.fillRect(108, 505, 294, 10);
    // shelf with plant and books
    gg.fillStyle = '#B98557'; gg.fillRect(640, 430, 330, 16); ['#7A5CFF', '#FF6B8A', '#46C37B', '#FFD23F'].forEach((c, i) => { gg.fillStyle = c; rr(gg, 660 + i * 34, 430 - 70 + (i % 2) * 10, 28, 70 - (i % 2) * 10, 4); gg.fill(); });
    gg.fillStyle = '#C96F4A'; rr(gg, 880, 380, 56, 50, 8); gg.fill(); gg.fillStyle = '#3E8E5E'; for (let i = 0; i < 5; i++) { gg.beginPath(); gg.ellipse(908 + (i - 2) * 14, 360 - Math.abs(i - 2) * -6, 12, 34, (i - 2) * .35, 0, TAU); gg.fill(); }
    // floor
    gg.fillStyle = '#D9B48C'; gg.fillRect(-400, 1260, 1900, 800); gg.fillStyle = 'rgba(120,70,40,.15)'; for (let i = 0; i < 8; i++) gg.fillRect(-400 + i * 260, 1260, 6, 800);
    gg.fillStyle = 'rgba(120,70,40,.2)'; gg.fillRect(-400, 1256, 1900, 8);
    // warm light beam from the window
    if (warm) { gg.save(); gg.globalAlpha = .18; gg.fillStyle = '#FFE3A0'; gg.beginPath(); gg.moveTo(108, 318); gg.lineTo(402, 318); gg.lineTo(900, 1500); gg.lineTo(300, 1500); gg.fill(); gg.restore(); }
    gg.restore();
  }
  function deskTable(gg, x, y, w) { gg.fillStyle = C.desk; rr(gg, x, y, w, 30, 8); gg.fill(); gg.lineWidth = 5; gg.strokeStyle = C.ink; gg.stroke(); gg.fillStyle = C.deskDark; gg.fillRect(x + 30, y + 30, 22, 1300 - y - 30 + 260); gg.fillRect(x + w - 52, y + 30, 22, 1300 - y - 30 + 260); }
  // a monitor or laptop screen showing the virtual desktop
  const DESK = mk(DW, DH), dg = DESK.getContext('2d');
  function screenAt(gg, x, y, w, t, mode, lt, frame = 'monitor') {
    desktop(dg, t, mode, lt);
    const h = w * DH / DW, b = w * .028;
    gg.save();
    if (frame === 'laptop') { // base
      gg.fillStyle = '#9AA3B2'; gg.beginPath(); gg.moveTo(x - b * 3, y + h + b * 1.6); gg.lineTo(x + w + b * 3, y + h + b * 1.6); gg.lineTo(x + w + b * 1.2, y + h + b * 3.4); gg.lineTo(x - b * 1.2, y + h + b * 3.4); gg.closePath(); gg.fill(); gg.lineWidth = 6; gg.strokeStyle = C.ink; gg.stroke();
      gg.fillStyle = '#7D8696'; gg.fillRect(x + w / 2 - w * .08, y + h + b * 1.6, w * .16, b * .5); }
    else { gg.fillStyle = '#3A3D4A'; gg.fillRect(x + w / 2 - 22, y + h + b, 44, 120); rr(gg, x + w / 2 - 140, y + h + b + 110, 280, 22, 10); gg.fill(); }
    rr(gg, x - b, y - b, w + b * 2, h + b * 2.6, b * 1.1); gg.fillStyle = '#1B1C24'; gg.fill(); gg.lineWidth = 6; gg.strokeStyle = C.ink; gg.stroke();
    gg.drawImage(DESK, x, y, w, h);
    gg.fillStyle = 'rgba(255,255,255,.06)'; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x + w * .3, y); gg.lineTo(x, y + h * .6); gg.closePath(); gg.fill();
    gg.restore();
    return { x, y, w, h, k: w / DW };
  }
  // the same frame around a site recording frame
  function siteScreen(gg, x, y, w, im, frame = 'laptop') {
    const h = w * 675 / 1080, b = w * .028;
    gg.save();
    if (frame === 'laptop') { gg.fillStyle = '#9AA3B2'; gg.beginPath(); gg.moveTo(x - b * 3, y + h + b * 1.6); gg.lineTo(x + w + b * 3, y + h + b * 1.6); gg.lineTo(x + w + b * 1.2, y + h + b * 3.4); gg.lineTo(x - b * 1.2, y + h + b * 3.4); gg.closePath(); gg.fill(); gg.lineWidth = 6; gg.strokeStyle = C.ink; gg.stroke(); }
    rr(gg, x - b, y - b, w + b * 2, h + b * 2.6, b * 1.1); gg.fillStyle = '#1B1C24'; gg.fill(); gg.lineWidth = 6; gg.strokeStyle = C.ink; gg.stroke();
    // browser chrome (generic)
    const bh = h * .075; gg.fillStyle = '#E9EAF0'; gg.fillRect(x, y, w, bh); gg.fillStyle = '#fff'; rr(gg, x + w * .14, y + bh * .2, w * .72, bh * .6, bh * .3); gg.fill();
    gg.font = `500 ${bh * .32}px ${FONTS.ui}`; gg.fillStyle = '#4A4D5A'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('desktop-pet-maker.vercel.app', x + w / 2, y + bh / 2);
    for (let i = 0; i < 3; i++) { gg.beginPath(); gg.arc(x + bh * .5 + i * bh * .45, y + bh / 2, bh * .13, 0, TAU); gg.fillStyle = ['#FF6058', '#FFBD2E', '#28C840'][i]; gg.fill(); }
    if (im) gg.drawImage(im, x, y + bh, w, h - bh); else { gg.fillStyle = '#151718'; gg.fillRect(x, y + bh, w, h - bh); }
    gg.restore(); return { x, y, w, h };
  }

  // the presenter (Anass, suit, black hair), standing, pointing up at the screen
  function presenter(gg, t, x, y, s, opt = {}) {
    const pt = opt.point ?? 1, f = opt.face ?? -1;
    return D.stick(gg, 'anass', A(t, { x, y, s, face: f, eyes: opt.eyes ?? 'n', lean: opt.lean ?? 0, browUp: opt.browUp,
      arms: opt.arms ?? [[-25, -15], [lerp(20, -150, pt) * -f * -1 * (f < 0 ? 1 : -1) , lerp(10, -170, pt)]], legs: opt.legs, mouth: opt.mouth ?? mouth(t), tilt: opt.tilt, hold: opt.hold }));
  }
  const pointArms = (f, k = 1, wob = 0) => f < 0 ? [[-20, -10], [lerp(20, 150, k) * -1 + wob, lerp(10, 165, k) * -1]] : [[-20, -10], [lerp(20, 150, k) + wob, lerp(10, 165, k)]];

  // ======================================================= scenes
  const S = {};
  const hookFrame = (t, lt, still) => {   // also the reel's last frame (loop)
    room(g, 540, 960, 1.0);
    deskTable(g, 90, 1090, 900);
    const sc = screenAt(g, 150, 560, 780, t, { windows: true, draw: (gg, tt) => { const x = 160 + ((still ? 0 : lt) * 120) % 760; petWalk(gg, still ? 0 : lt, 260, 1); } }, lt);
    // mug + plant on the desk
    rr(g, 820, 1020, 60, 70, 10); g.fillStyle = '#FF6B8A'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
    const p = still ? 0 : 1;
    D.stick(g, 'anass', A(t, { x: 870, y: 1520, s: 1.15, face: -1, eyes: 'happy', mouth: still ? 'grin' : mouth(t), arms: [[-20, -10], [-150, -170]], browUp: [6, 6], lean: -4 }));
  };
  S.hook = (t, lt, s) => {
    room(g, 540, 960, 1.0);
    deskTable(g, 90, 1090, 900);
    const kr = T('L1/كرا') - s.t0;
    screenAt(g, 150, 560, 780, t, { windows: true, draw: (gg) => {
      if (lt < kr) petWalk(gg, lt, 300, 1);
      else { const x = 300 + 120 * kr; pet(gg, 'wave', x, TB); const k = spring(clamp((lt - kr) / .8)); if (k > 0) { gg.save(); gg.translate(x + 230, TB - 260); gg.rotate(-.12); gg.scale(k, k); D.priceCard(gg, 0, 0, 1.9, '0 DH', 0, '#FFF4D6'); D.label(gg, 0, -120, 'الكرا', '#fff', C.iris, 40); gg.restore(); } }
    } }, lt);
    rr(g, 820, 1020, 60, 70, 10); g.fillStyle = '#FF6B8A'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
    const wob = Math.sin(t * 6) * 6;
    D.stick(g, 'anass', A(t, { x: 870, y: 1520, s: 1.15, face: -1, eyes: lt > kr ? 'happy' : 'n', arms: [[-20, -10], [-150 + wob, -170]], browUp: [6, 6], lean: -4 }));
  };
  S.morning = (t, lt, s) => {
    const k = out(clamp(lt / .5));
    room(g, 540, 960, 1.02, 1);
    deskTable(g, 140, 1130, 800);
    const open = ease(clamp((lt - .4) / .6));
    g.save(); g.translate(540, 1128); const lw = 520, lh = 330;
    g.fillStyle = '#9AA3B2'; rr(g, -lw / 2 - 30, -16, lw + 60, 20, 8); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
    g.save(); g.transform(1, 0, 0, open, 0, 0); rr(g, -lw / 2, -lh - 16, lw, lh, 14); g.fillStyle = '#1B1C24'; g.fill(); g.lineWidth = 5 / Math.max(.2, open); g.stroke();
    if (open > .9) { desktop(dg, t, { windows: false, draw: gg => pet(gg, 'idle', 540, TB, { a: clamp((lt - 1) * 2) }) }, lt); g.drawImage(DESK, -lw / 2 + 12, -lh - 4, lw - 24, lh - 24); }
    g.restore(); g.restore();
    // Anass walks in with a coffee
    const x = lerp(1250, 820, k), walking = lt < .5;
    D.stick(g, 'anass', A(t, { x, y: 1560, s: 1.15, face: -1, lean: walking ? 8 : 0, legs: walking ? [[Math.sin(t * 20) * 26, 0], [-Math.sin(t * 20) * 26, 0]] : undefined, eyes: open > .9 ? 'happy' : 'half',
      arms: [[-20, -10], [-60, -110]], hold: (gg, hR) => { rr(gg, hR[0] - 26, hR[1] - 50, 46, 56, 8); gg.fillStyle = '#FFFFFF'; gg.fill(); gg.lineWidth = 5; gg.strokeStyle = C.ink; gg.stroke();
        for (let i = 0; i < 3; i++) { const a = (t * .8 + i / 3) % 1; gg.save(); gg.globalAlpha = (1 - a) * .7; gg.strokeStyle = '#B8A99A'; gg.lineWidth = 4; gg.beginPath(); gg.moveTo(hR[0] - 10 + i * 10, hR[1] - 60 - a * 50); gg.quadraticCurveTo(hR[0] + i * 10, hR[1] - 75 - a * 50, hR[0] - 10 + i * 10, hR[1] - 95 - a * 50); gg.stroke(); gg.restore(); } } }));
    // sun "good morning"
    D.sparkle(g, 300, 480, 30 * (1 + .1 * Math.sin(t * 4)), .9);
  };
  // full-screen laptop view of the desktop
  const LAP = { x: 50, y: 400, w: 980 };
  function lapDesk(t, lt, s, mode, zoomTo) {
    g.fillStyle = '#EAD7BE'; g.fillRect(0, 0, 1080, 1920); room(g, 540, 960, 1.0);
    const z = zoomTo ? lerp(1, zoomTo[2], ease(clamp(zoomTo[3] ?? 1))) : 1;
    g.save(); if (zoomTo) { const zx = LAP.x + zoomTo[0] * LAP.w / DW, zy = LAP.y + zoomTo[1] * LAP.w / DW; g.translate(zx, zy); g.scale(z, z); g.translate(-zx, -zy); }
    const sc = screenAt(g, LAP.x, LAP.y, LAP.w, t, mode, lt, 'laptop'); g.restore(); return sc;
  }
  S.desk1 = (t, lt, s) => {
    lapDesk(t, lt, s, { windows: true, draw: gg => { const x = petWalk(gg, lt, 120, 1); } }, [120 + 120 * lt, TB - 90, 1.45, lt / 1.6]);
    presenter(g, t, 880, 1640, .85, { arms: pointArms(-1, 1, Math.sin(t * 5) * 4), eyes: 'happy' });
  };
  S.tricks = (t, lt, s) => {
    const b = { run: T('L3') - s.t0, hop: T('L3/كينقز') - s.t0, play: T('L3/بالكورة') - s.t0, tired: T('L3/وإلا') - s.t0, sleep: T('L3/كيتكمش') - s.t0 };
    let px = 300, zoom = [540, TB - 60, 1.15, 1];
    const draw = (gg) => {
      if (lt < b.hop) { px = petRun(gg, lt - b.run, 200, 1); }
      else if (lt < b.play) { const x0 = 200 + 230 * (b.hop - b.run), k = clamp((lt - b.hop) / .7); px = x0 + 60 * k;
        pet(gg, k < 1 ? 'jump' : 'crouch', px, TB, { dy: Math.sin(Math.PI * k) * 110, squash: k >= 1 ? .4 * Math.exp(-(lt - b.hop - .7) * 8) : -.15 * Math.sin(Math.PI * k) }); }
      else if (lt < b.tired) { px = 200 + 230 * (b.hop - b.run) + 60; const ll = lt - b.play;
        pet(gg, 'play', px, TB, { dy: Math.abs(Math.sin(ll * 3.2)) * 10 });
        for (let i = 0; i < 2; i++) { const a = ((ll - i * 1.1) % 2.2) / 2.2; if (ll > i * 1.1) fx(gg, 'music', px + 60 + 30 * a, TB - 150 - 60 * a, .35, Math.sin(Math.PI * a)); } }
      else if (lt < b.sleep) { px = 200 + 230 * (b.hop - b.run) + 60; pet(gg, 'sad', px, TB); fx(gg, 'sweat', px + 40, TB - 120, .3, 1); }
      else { px = 200 + 230 * (b.hop - b.run) + 60; const k = clamp((lt - b.sleep) / .35); pet(gg, k < 1 ? 'crouch' : 'sleep', px, TB, { squash: k < 1 ? .2 : 0 }); if (k >= 1) zzz(gg, px - 20, TB - 110, lt - b.sleep); }
      zoom = [px, TB - 80, 1.32, 1];
    };
    // draw once to know px, then with the zoom on the pet
    desktop(dg, t, { windows: true, draw }, lt);
    lapDesk(t, lt, s, { windows: true, draw }, [px, TB - 100, lt < b.play ? 1.4 : 1.6, clamp(lt / 1.0)]);
    presenter(g, t, 880, 1640, .85, { arms: pointArms(-1, .8, Math.sin(t * 5) * 4), eyes: lt > b.sleep ? 'happy' : 'n' });
  };
  S.grab = (t, lt, s) => {
    const b = { grab: T('L4/تشدو') - s.t0, hang: T('L4/متعلق') - s.t0, drop: T('L4/وكيطيح') - s.t0 };
    const sx = 560;
    const draw = (gg) => {
      let cx, cy, down = 0;
      if (lt < b.grab) { pet(gg, 'sleep', sx, TB); zzz(gg, sx - 20, TB - 110, lt + 3); const k = ease(clamp(lt / Math.max(.3, b.grab))); cx = lerp(900, sx + 5, k); cy = lerp(200, TB - 70, k); }
      else if (lt < b.drop) { const ll = lt - b.grab, up = out(clamp(ll / .4)); cx = sx + Math.sin(ll * 2.2) * 30 * up; cy = lerp(TB - 70, 230, up); down = 1;
        const sw = Math.sin(ll * 6) * .12 * up; gg.save(); gg.translate(cx, cy); gg.rotate(sw); pet(gg, 'cheer2', 0, -6, { hang: true, noShadow: true }); gg.restore();
        if (lt > b.hang) fx(gg, 'sweat', cx + 55, cy + 30, .3, 1, 0); ripple(gg, sx + 5, TB - 70, ll / .5); }
      else { const ll = lt - b.drop, x0 = sx + Math.sin((b.drop - b.grab) * 2.2) * 30; cx = x0 + 40 + ll * 60; cy = 230 - ll * 30;
        const fall = 2600 / .45 * .5 * ll * ll * .32, y = Math.min(TB, 230 + 265 * PK * 0 + fall + 60), landed = 230 + 60 + fall >= TB;
        const lt2 = ll - Math.sqrt((TB - 290) / (2600 / .45 * .5 * .32));
        if (!landed) pet(gg, 'jump', x0, y, { dy: 0 });
        else if (lt2 < .45) { pet(gg, 'crouch', x0, TB, { squash: .5 * Math.exp(-lt2 * 9) }); fx(gg, 'dust', x0 - 70, TB - 15, .5, 1 - lt2 * 2); fx(gg, 'dust', x0 + 70, TB - 15, .5, 1 - lt2 * 2); }
        else { pet(gg, 'hope', x0, TB); for (let i = 0; i < 3; i++) fx(gg, 'star', x0 + Math.cos(t * 4 + i * 2.1) * 60, TB - 175 + Math.sin(t * 4 + i * 2.1) * 14, .22, 1); } }
      cursor(gg, cx, cy, down);
    };
    lapDesk(t, lt, s, { windows: true, draw }, [sx, 420, 1.42, clamp(lt / .8)]);
    presenter(g, t, 880, 1640, .85, { arms: pointArms(-1, .9, Math.sin(t * 5) * 4), eyes: lt > b.drop ? 'wide' : 'n', mouth: lt > b.drop + .3 && lt < b.drop + 1.2 ? 'o' : undefined });
  };
  S.work = (t, lt, s) => {
    const b = { sw: T('L5/مونسني') - s.t0 };
    room(g, 540, 960, 1.0);
    deskTable(g, 60, 1150, 960);
    const hrs = 9 + Math.floor(clamp(lt / (s.t1 - s.t0)) * 8);
    screenAt(g, 110, 520, 700, t, { windows: true, clock: `${hrs}:${String(Math.floor(lt * 40) % 60).padStart(2, '0')}`, draw: gg => { pet(gg, lt > b.sw ? 'hope' : (lt % 4 < 2 ? 'sit' : 'lie'), 980, TB); if (lt > b.sw) fx(gg, 'hearts', 980, TB - 190, .5 * spring(clamp((lt - b.sw) / .8)), 1); } }, lt);
    // keyboard
    rr(g, 300, 1112, 360, 30, 8); g.fillStyle = '#D8DCE6'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
    const typing = lt < b.sw, wob = Math.sin(t * 30) * 8;
    D.stick(g, 'anass', A(t, { x: 870, y: 1560, s: 1.1, face: -1, eyes: lt > b.sw ? 'happy' : 'n', arms: typing ? [[-40 + wob, -60], [-60 - wob, -80]] : [[-20, -10], [-30, -40]], tilt: lt > b.sw ? -8 : 0 }));
    if (lt > b.sw) for (let i = 0; i < 3; i++) { const a = ((lt - b.sw) * .7 + i / 3) % 1; fx(g, 'heart', 760 + i * 40, 900 - a * 160, .35, Math.sin(Math.PI * a)); }
  };
  S.ask = (t, lt, s) => {
    room(g, 520, 900, 1.25);
    const k = back(clamp(lt / .5));
    D.stick(g, 'anass', A(t, { x: 540, y: 1700, s: 1.55, face: 1, eyes: 'wide', browUp: [12, 4], arms: [[-20, -10], [60 + 60 * k, 80]], tilt: 6 }));
    const kq = clamp((t - T('L6/درتيه') + .1) / .5);
    if (kq > 0) { D.label(g, 540, 560, TEXT.ask, '#fff', C.iris, 64, 1, back(kq)); }
    for (let i = 0; i < 3; i++) D.qmark(g, [230, 860, 800][i], [700, 640, 900][i] + Math.sin(t * 3 + i) * 15, .6 + .1 * i, clamp(lt * 2 - i * .3));
  };
  S.claude = (t, lt, s) => {
    room(g, 540, 960, 1.05);
    const ka = clamp((t - T('L7/application')) / 1.2);
    // thought bubble with a generic chat building an app
    const bx = 120, by = 330, bw = 840, bh = 560;
    g.save(); g.globalAlpha = clamp(lt * 3); rr(g, bx, by, bw, bh, 40); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
    for (const [x, y, r] of [[700, 950, 30], [760, 1010, 18]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); }
    // chat lines
    D.label(g, 640, 420, TEXT.appIdea, '#fff', C.iris, 34);
    for (let i = 0; i < 7; i++) { const w = 180 + rnd(i) * 420; const vis = clamp(lt * 4 - i * .5); g.fillStyle = ['#C792EA', '#82AAFF', '#C3E88D', '#F78C6C'][i % 4]; rr(g, 170 + (i % 3) * 30, 500 + i * 46, w * vis, 22, 11); g.fill(); }
    // progress bar "application"
    rr(g, 170, 830, 740, 28, 14); g.fillStyle = '#EEE9FF'; g.fill(); rr(g, 170, 830, 740 * clamp(lt / (s.t1 - s.t0) * 1.2), 28, 14); g.fillStyle = C.iris; g.fill();
    g.restore();
    const kl = clamp((t - T('L7/ياخد') + .2) / .4);
    if (kl > 0) { // a big clock spinning: it takes a long time
      g.save(); g.translate(270, 1150); g.scale(back(kl) * .9, back(kl) * .9); g.beginPath(); g.arc(0, 0, 130, 0, TAU); g.fillStyle = '#FFF4D6'; g.fill(); g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke();
      for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); g.fillStyle = C.ink; g.fillRect(-4, -118, 8, 22); g.restore(); }
      const a1 = (t - T('L7/ياخد')) * 9, a2 = a1 / 12; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a2) * 60, -Math.cos(a2) * 60); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a1) * 95, -Math.cos(a1) * 95); g.stroke(); g.restore(); }
    D.stick(g, 'anass', A(t, { x: 780, y: 1580, s: 1.1, face: -1, eyes: kl > 0 ? 'half' : 'n', sweat: kl > 0 ? ((t * .8) % 1) : 0, arms: kl > 0 ? [[-20, -10], [20, 10]] : [[-20, -10], [-30, -150]], tilt: -10 }));
  };
  S.site = (t, lt, s, im) => {
    room(g, 540, 960, 1.0);
    const k = back(clamp(lt / .5));
    g.save(); g.translate(540, 840); g.scale(.6 + .4 * k, .6 + .4 * k); g.translate(-540, -840); siteScreen(g, 70, 420, 940, im); g.restore();
    D.stick(g, 'anass', A(t, { x: 860, y: 1620, s: 1.0, face: -1, eyes: t > T('L7/سبقتك') + .3 ? 'happy' : 'n', arms: pointArms(-1, 1, Math.sin(t * 5) * 4), browUp: [10, 0] }));
    if (t > T('L7/website')) for (let i = 0; i < 6; i++) { const a = ((t - T('L7/website')) * 1.2 + i / 6) % 1; D.sparkle(g, 540 + Math.cos(i) * 480, 700 + Math.sin(i * 2) * 300, 26 * (1 - a), 1 - a); }
  };
  // generic chat window: photo + prompt pasted and sent, reply = the real sheet
  S.chat = (t, lt, s) => {
    g.fillStyle = '#F4F1FA'; g.fillRect(0, 0, 1080, 1920); room(g, 540, 960, 1.0);
    const x = 70, y = 300, w = 940, h = 900;
    g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 40; g.shadowOffsetY = 14; rr(g, x, y, w, h, 34); g.fillStyle = '#FFFFFF'; g.fill(); g.restore();
    rr(g, x, y, w, h, 34); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    g.save(); rr(g, x, y, w, h, 34); g.clip();
    g.fillStyle = '#F3F1F8'; g.fillRect(x, y, w, 80); g.fillStyle = '#2A2735'; g.font = `700 32px ${FONTS.ui}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('New chat', x + 40, y + 40);
    g.beginPath(); g.arc(x + w - 60, y + 40, 20, 0, TAU); g.fillStyle = '#DCD6EE'; g.fill();
    const tP = T('L8/التصويرة') - .25, tPr = T('L8/prompt') - .3, tSend = T('L8/prompt') + .55, tR = T('L8/وكيرسم') - .2, t24 = T('L8/24');
    // user bubble (photo + prompt) after send, else in the input box
    const sent = t > tSend, ks = out(clamp((t - tSend) / .45));
    const photo = (gg, px, py, pw, ph) => { rr(gg, px, py, pw, ph, 18); gg.fillStyle = '#CFE3F7'; gg.fill(); gg.save(); rr(gg, px, py, pw, ph, 18); gg.clip(); const gr = gg.createLinearGradient(px, py, px, py + ph); gr.addColorStop(0, '#E8F2FC'); gr.addColorStop(1, '#BFD6EE'); gg.fillStyle = gr; gg.fillRect(px, py, pw, ph);
      const im = PET.idle, sc = ph * .9 / im.height; gg.drawImage(im, px + pw / 2 - im.width * sc / 2, py + ph - im.height * sc, im.width * sc, im.height * sc); gg.restore(); gg.lineWidth = 4; gg.strokeStyle = C.ink; rr(gg, px, py, pw, ph, 18); gg.stroke(); };
    const promptLen = Math.floor(clamp((t - tPr) / .5) * TEXT.prompt.length);
    if (sent) {
      const by2 = lerp(y + h - 230, y + 110, ks);
      g.fillStyle = '#EDE9FB'; rr(g, x + 300, by2, w - 340, 260, 26); g.fill();
      photo(g, x + w - 40 - 170, by2 + 18, 150, 190);
      g.fillStyle = '#2A2735'; g.font = `500 22px ${FONTS.ui}`; g.textAlign = 'left'; wrap(g, TEXT.prompt, x + 330, by2 + 46, w - 600, 32, 5);
    }
    // the assistant reply: typing dots, then the sheet revealed top to bottom
    if (t > tR) { const ry = y + 400, rh = 440; const kd = t - tR;
      g.beginPath(); g.arc(x + 70, ry + 30, 26, 0, TAU); g.fillStyle = C.iris; g.fill(); D.sparkle(g, x + 70, ry + 30, 16, 1);
      if (kd < .7) { for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 130 + i * 30, ry + 30 + Math.sin(t * 10 + i) * 6, 9, 0, TAU); g.fillStyle = '#9A94B0'; g.fill(); } }
      else { const rv = out(clamp((kd - .7) / 1.1)), sw = w - 170, sh = sw * SHEET.height / SHEET.width;
        g.save(); rr(g, x + 120, ry, sw, sh, 18); g.fillStyle = '#F5F3FA'; g.fill(); g.clip(); g.drawImage(SHEET, 0, 0, SHEET.width, SHEET.height * rv, x + 120, ry, sw, sh * rv);
        g.fillStyle = 'rgba(141,74,247,.25)'; g.fillRect(x + 120, ry + sh * rv - 6, sw, 6); g.restore(); rr(g, x + 120, ry, sw, sh, 18); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
        const k24 = back(clamp((t - t24 + .1) / .5)); if (k24 > 0) D.label(g, x + 120 + sw - 110, ry + sh + 10, '24 pose', '#fff', C.iris, 40, 1, k24); } }
    // input box
    const iy = y + h - 120; rr(g, x + 30, iy, w - 60, 90, 45); g.fillStyle = '#F3F1F8'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#CFC9E0'; g.stroke();
    if (!sent) {
      const kp = back(clamp((t - tP) / .45)); if (kp > 0) { g.save(); g.translate(x + 170, iy - 190); g.scale(kp, kp); photo(g, -110, -140, 220, 280); g.restore(); }
      g.fillStyle = promptLen ? '#2A2735' : '#9A94B0'; g.font = `500 26px ${FONTS.ui}`; g.textAlign = 'left'; g.textBaseline = 'middle';
      const txt = promptLen ? TEXT.prompt.slice(0, promptLen) : 'Message…'; g.save(); g.beginPath(); g.rect(x + 70, iy, w - 220, 90); g.clip(); g.fillText(txt.length > 42 ? '…' + txt.slice(-42) : txt, x + 70, iy + 45); g.restore();
    }
    const sendK = clamp((t - tSend + .15) / .3); g.beginPath(); g.arc(x + w - 80, iy + 45, 32 * (1 - .15 * Math.sin(Math.PI * sendK)), 0, TAU); g.fillStyle = promptLen ? '#2A2735' : '#C9C3DA'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + w - 80, iy + 58); g.lineTo(x + w - 80, iy + 32); g.moveTo(x + w - 92, iy + 44); g.lineTo(x + w - 80, iy + 32); g.lineTo(x + w - 68, iy + 44); g.stroke();
    // cursor clicks send
    if (t > tPr && t < tSend + .6) { const k = ease(clamp((t - tPr) / .55)); const cx = lerp(x + 500, x + w - 84, k), cy = lerp(iy - 200, iy + 48, k); g.save(); g.translate(cx, cy); g.scale(1.6, 1.6); g.translate(-cx, -cy); cursor(g, cx, cy, sendK > 0 && sendK < 1 ? 1 : 0); g.restore(); ripple(g, x + w - 80, iy + 45, (t - tSend) / .5); }
    g.restore();
    presenter(g, t, 900, 1650, .8, { arms: pointArms(-1, .9, Math.sin(t * 5) * 4), eyes: t > t24 ? 'happy' : 'n' });
  };
  function wrap(gg, text, x, y, w, lh, max) { const ws = text.split(' '); let line = '', n = 0; for (const word of ws) { const tt = line ? line + ' ' + word : word; if (gg.measureText(tt).width > w && line) { gg.fillText(line, x, y + n * lh); n++; line = word; if (n >= max) return; } else line = tt; } if (line) gg.fillText(line, x, y + n * lh); }
  // site recording, cut on the words
  const recSegs = () => !marks ? [] : [
    [T('L9'), marks.upload], [T('L9/upload') - .4, marks.preview - .4], [T('L9/preview') - .2, marks.preview + 1.0], [T('L9/download') - .8, marks.click - .8]];
  const recTimeAt = t => { const sg = recSegs(); let r = null; for (const [a, m] of sg) if (t >= a) r = m + (t - a); return r; };
  const siteTimeAt = t => marks ? marks.home + (t - byId.site.t0) * .9 : 0;
  S.upload = (t, lt, s, im) => {
    g.fillStyle = '#EAD7BE'; g.fillRect(0, 0, 1080, 1920); room(g, 540, 960, 1.0);
    const sg = recSegs(); let a0 = s.t0; for (const [a] of sg) if (t >= a) a0 = a; const z = 1 + .07 * ease(clamp((t - a0) / 1.6));
    g.save(); g.translate(540, 700); g.scale(z, z); g.translate(-540, -700); siteScreen(g, 40, 380, 1000, im); g.restore();
    presenter(g, t, 880, 1660, .82, { arms: pointArms(-1, 1, Math.sin(t * 5) * 4), eyes: t > T('L9/download') ? 'happy' : 'n' });
  };
  S.install = (t, lt, s) => {
    const b = { zip: T('L10/zip') - s.t0, exe: T('L10/exe') - s.t0, voila: T('L10/voilà') - s.t0, pet: T('L10/pet') - s.t0 };
    const fk = clamp((lt - b.zip - .35) / .5);
    const draw = gg => {
      // cursor path: zip icon → (extract) → exe → away
      let cx, cy, down = 0;
      if (lt < b.zip + .35) { const k = ease(clamp(lt / Math.max(.3, b.zip))); cx = lerp(600, 95, k); cy = lerp(500, 110, k); down = lt > b.zip && lt < b.zip + .15 ? 1 : 0; ripple(gg, 95, 110, (lt - b.zip) / .5); }
      else if (lt < b.exe + .4) { const k = ease(clamp((lt - b.zip - .35) / Math.max(.3, b.exe - b.zip - .35))); cx = lerp(95, 300 + 230, k); cy = lerp(110, 90 + 120, k); const dd = lt - b.exe; down = (dd > 0 && dd < .08) || (dd > .14 && dd < .22) ? 1 : 0; ripple(gg, 530, 210, dd / .5); ripple(gg, 530, 210, (dd - .14) / .5); }
      else { cx = 530 + (lt - b.exe - .4) * 260; cy = 210 + (lt - b.exe - .4) * 120; }
      // the pet arrives
      if (lt > b.voila - .5) { const ll = lt - (b.voila - .5); const fall = Math.min(1, ll / .5), y = lerp(-80, TB, fall * fall);
        if (fall < 1) pet(gg, 'jump', 560, y); else if (ll < 1.0) { pet(gg, 'crouch', 560, TB, { squash: .5 * Math.exp(-(ll - .5) * 9) }); } else if (lt < b.pet) pet(gg, 'wave', 560, TB); else petWalk(gg, lt - b.pet, 560, 1);
        if (ll > .5) for (let i = 0; i < 10; i++) { const a = clamp((ll - .5) / 1.2), r = .35 + .65 * out(a); fx(gg, i % 2 ? 'confetti' : 'star', 560 + Math.cos(i * .63) * 300 * r, TB - 130 + Math.sin(i * .63) * 190 * r + 120 * a * a, .24, 1 - a, i); } }
      cursor(gg, cx, cy, down);
    };
    lapDesk(t, lt, s, { windows: false, icons: true, zipSel: lt > b.zip, folder: fk > 0 ? fk : 0, exeSel: lt > b.exe, draw }, [lt < b.voila ? 330 : 560, lt < b.voila ? 220 : 500, lt < b.voila ? 1.3 : 1.5, clamp(lt / .9)]);
    presenter(g, t, 880, 1640, .85, { arms: pointArms(-1, .9, Math.sin(t * 5) * 4), eyes: lt > b.voila ? 'happy' : 'n' });
  };
  S.outro = (t, lt, s) => {
    const dur = s.t1 - s.t0, back2 = clamp((lt - (dur - .45)) / .45);   // the last ~0.45 s go back to the first frame (loop)
    room(g, 540, 960, 1.0);
    // comment sheet
    const x = 90, y = 420, w = 900, h = 520, k = out(clamp(lt / .5));
    g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 200);
    rr(g, x, y, w, h, 36); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
    g.font = `800 40px ${FONTS.ar}`; g.fillStyle = '#2A2735'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Comments', x + w / 2, y + 60);
    for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x + 70, y + 150 + i * 100, 30, 0, TAU); g.fillStyle = ['#FFD23F', '#46C37B'][i]; g.fill(); g.fillStyle = '#E8E4F2'; rr(g, x + 120, y + 130 + i * 100, 300 + i * 120, 20, 10); g.fill(); rr(g, x + 120, y + 160 + i * 100, 200, 16, 8); g.fill(); }
    rr(g, x + 40, y + h - 120, w - 80, 84, 42); g.fillStyle = '#F3F1F8'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#CFC9E0'; g.stroke();
    const typed = Math.floor(clamp((t - T('L11/pet') + .2) / .4) * 3);
    g.font = `700 44px ${FONTS.ui}`; g.fillStyle = '#2A2735'; g.textAlign = 'left'; g.fillText(TEXT.comment.slice(0, typed) + (Math.floor(t * 3) % 2 ? '|' : ''), x + 90, y + h - 78);
    g.restore();
    // the pet next to Anass, waving
    pet(g, 'wave', 300, 1520, { s: 2.4 });
    D.stick(g, 'anass', A(t, { x: 820, y: 1560, s: 1.1, face: -1, eyes: 'happy', arms: [[-20, -10], [-150 + Math.sin(t * 6) * 6, -170]] }));
    if (back2 > 0) { g.save(); g.globalAlpha = back2; hookFrame(t, 0, true); g.restore(); }
  };

  // ======================================================= captions (word for word, 3–4 words at a time)
  const chunks = []; LINES.forEach((L, i) => { const ws = lineWords(i + 1); let cur = [];
    ws.forEach((w, k) => { cur.push(w); const brk = /[،…؟?.!]$/.test(w.w) || cur.length >= 4 || k === ws.length - 1; if (brk) { chunks.push(cur); cur = []; } }); });
  const capText = w => w.replace(/[،.…]+$/, '').replace('الـ', 'الـ');
  function captions(t) {
    const ch = chunks.find(c => t >= c[0].t - .05 && t < (chunks[chunks.indexOf(c) + 1]?.[0].t ?? c.at(-1).te + .3) - .02); if (!ch) return;
    D.caption(g, ch.map(w => ({ w: capText(w.w), on: clamp((t - w.t + .05) / .18) })), CAPTION.y, CAPTION.size, w => isKey(w));
  }

  // ======================================================= render
  const ORDER = SC;
  async function renderAt(t) {
    t = clamp(t, 0, END - 1e-3);
    const s = ORDER.find(x => t >= x.t0 && t < x.t1) || ORDER.at(-1), lt = t - s.t0;
    let im = null;
    if (s.id === 'upload') { const r = recTimeAt(t); if (r != null) im = await recFrame(r * REC_FPS - (marks.firstFrame ?? 0) * REC_FPS); }
    if (s.id === 'site') im = await recFrame(siteTimeAt(t) * REC_FPS);
    g.save(); g.clearRect(0, 0, 1080, 1920);
    // punch-in framing (cuts) on the stickman scenes
    let ci = 0; s.cuts.forEach((c, i) => { if (t >= c) ci = i; }); const [z, ox, oy] = SHOTS[ci % SHOTS.length];
    const sk = Math.max(0, 1 - (t - s.t0) / .14) * (s.id === 'hook' ? 0 : 1);   // tiny settle after each cut
    g.translate(540, 960); g.scale(z * (1 + .02 * sk), z * (1 + .02 * sk)); g.translate(-540 + ox, -960 + oy);
    S[s.id](t, lt, s, im);
    g.restore();
    D.grain(g, mk, .05);
    captions(t);
    return true;
  }
  return { duration: END, events, scenes: SC.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })), renderAt, sceneTime: id => byId[id] };
}
