import { WORDS, KEY, VOICE_END, G, G2, R, INK } from './script.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const smooth = x => x * x * (3 - 2 * x);
const easeOut = x => 1 - Math.pow(1 - x, 3);
const back = x => { x = clamp(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const f = n => (+n).toFixed(3);

// ---------- icons (24×24 stroke) ----------
const ic = (d, s = 64, c = G, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  steth: '<path d="M5 3v6a5 5 0 0 0 10 0V3"/><path d="M10 14v2a5 5 0 0 0 10 0v-3"/><circle cx="20" cy="11" r="2"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c3 2.2 9 2.2 12 0v-4.5"/><path d="M22 9v6"/>',
  hosp: '<rect x="3" y="6" width="18" height="15" rx="2"/><path d="M12 9v6M9 12h6"/><path d="M8 6V3h8v3"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8M8 17h5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  server: '<rect x="3" y="3" width="18" height="5" rx="1.5"/><rect x="3" y="10" width="18" height="5" rx="1.5"/><rect x="3" y="17" width="18" height="4" rx="1.5"/><path d="M7 5.5h.01M7 12.5h.01"/>',
  pin: '<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5h.01"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><path d="M12 19.5h.01"/>',
  plane: '<path d="M21 15.5v-2l-8-5V4a1.5 1.5 0 0 0-3 0v4.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.7A8 8 0 1 1 21 12z"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
  msg: '<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21l3-4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 6 5"/>',
};

// ---------- official screenshots (persistent <img> so frames never flash) ----------
const SHOTS = {
  headline: { src: 'img/s-headline.png', url: 'research.google/blog', fx: 0.27, fy: 0.3 },
  m10: { src: 'img/s-10m.png', url: 'research.google/blog', fx: 0.44, fy: 0.42 },
  server: { src: 'img/s-server.png', url: 'research.google/blog', fx: 0.4, fy: 0.42 },
  pubmed: { src: 'img/s-pubmed.png', url: 'blog.google', fx: 0.45, fy: 0.42 },
  tz: { src: 'img/s-tanzania.png', url: 'blog.google', fx: 0.62, fy: 0.42 },
  india: { src: 'img/s-india.png', url: 'blog.google', fx: 0.8, fy: 0.42 },
  gb: { src: 'img/s-gb.png', url: 'research.google/blog', fx: 0.8, fy: 0.42 },
  hf: { src: 'img/s-hf.png', url: 'huggingface.co/google/medgemma-2-e4b-it', fx: 0.3, fy: 0.15 },
  hf26: { src: 'img/s-hf26.png', url: 'huggingface.co/google/medgemma-2-26b-a4b-it', fx: 0.3, fy: 0.15 },
};
const IW = 2000, IH = 1280;
let used = new Set();
function brow(k, { x = 540, y = 900, w = 900, h = 560, o = 1, z = 1, rot = 0, s = 1 }) {
  const S = SHOTS[k]; used.add(k);
  const vh = h - 58, base = w / IW, sc = base * z, iw = IW * sc, ih = IH * sc;
  let tx = w / 2 - S.fx * iw, ty = vh / 2 - S.fy * ih; tx = clamp(tx, w - iw, 0); ty = clamp(ty, vh - ih, 0);
  Object.assign(S.el.style, { display: 'block', left: f(x - w / 2) + 'px', top: f(y - h / 2) + 'px', width: w + 'px', height: h + 'px', opacity: f(o), transform: `rotate(${f(rot)}deg) scale(${f(s)})` });
  S.vp.style.height = vh + 'px';
  S.img.style.transform = `translate(${f(tx)}px,${f(ty)}px) scale(${f(sc)})`;
}

// ---------- small builders ----------
const pop = (t, t0, d = 0.38) => { const k = seg(t, t0, t0 + d); return { o: clamp(k * 3), s: t < t0 ? 0 : 0.6 + 0.4 * back(k) }; };
const box = (x, y, w, h, inner, st = '') => `<div class="card" style="left:${f(x - w / 2)}px;top:${f(y - h / 2)}px;width:${w}px;height:${h}px;${st}">${inner}</div>`;
const T = (x, y, txt, st = '') => `<div class="abs" style="left:${f(x)}px;top:${f(y)}px;transform:translate(-50%,-50%);white-space:nowrap;${st}">${txt}</div>`;
const tag = (txt, bg, fg, fs = 30) => `<span style="display:inline-block;background:${bg};color:${fg};font-size:${fs}px;font-weight:700;padding:6px 20px 10px;border-radius:30px;margin:7px;white-space:nowrap">${txt}</span>`;
// photo card: rounded image with a slow Ken Burns push
const photo = (src, x, y, w, h, { o = 1, s = 1, rot = 0, z = 1, fx = 50, fy = 50, r = 34, st = '' } = {}) => o <= 0 ? '' :
  `<div style="position:absolute;left:${f(x - w / 2)}px;top:${f(y - h / 2)}px;width:${w}px;height:${h}px;border-radius:${r}px;overflow:hidden;opacity:${f(o)};transform:rotate(${f(rot)}deg) scale(${f(s)});box-shadow:0 34px 80px rgba(15,40,30,.25),0 0 0 4px #fff;${st}">
   <img src="img/${src}.jpg" style="width:100%;height:100%;object-fit:cover;object-position:${fx}% ${fy}%;transform:scale(${f(z)});transform-origin:${fx}% ${fy}%"></div>`;
const label = (txt, o = 1) => `<div class="lab" style="opacity:${f(o)}">${txt}</div>`;

// ---------- scenes (absolute times on voice-final.mp3) ----------
const SC = [];
const scene = (a, b, fn) => SC.push({ a, b, fn });
const fadeIO = (t, a, b, i = 0.25, o = 0.25) => Math.min(seg(t, a, a + i), 1 - seg(t, b - o, b));

// 1 · HOOK — roles, then the official announcement
scene(0, 6.45, t => {
  let h = '';
  const roles = [[0.0, 'طبيب', I.steth, 'p-doctor', 3], [1.0, 'طالب فالطب', I.cap, 'p-student', -3], [1.86, 'خدّام فالصحة', I.hosp, 'p-worker', 2]];
  const out = smooth(seg(t, 2.45, 2.85));
  roles.forEach(([t0, txt, icon, img, rot], i) => {
    const k = t0 === 0 ? 1 : easeOut(seg(t, t0 - 0.08, t0 + 0.3)); if (t < t0 - 0.08) return;
    const nx = roles[i + 1], behind = nx ? smooth(seg(t, nx[0] - 0.08, nx[0] + 0.3)) + (roles[i + 2] ? smooth(seg(t, roles[i + 2][0] - 0.08, roles[i + 2][0] + 0.3)) : 0) : 0;
    const x = 540 + (1 - k) * 700 - behind * 40 * (i % 2 ? -1 : 1), y = 820 - behind * 50 - out * 80, s = (1 - behind * 0.07) * (t0 === 0 ? 0.94 + 0.06 * back(seg(t, 0, 0.4)) : 1);
    const o = (1 - out) * (1 - 0.25 * behind), z = 1.04 + 0.08 * seg(t, t0, t0 + 3);
    h += photo(img, x, y, 760, 950, { o, s, rot: rot * (1 - k * 0.5) + behind * rot, z, fy: 30 });
    if (behind < 0.5) h += `<div class="pill rtl" style="left:${f(x)}px;top:${f(y + 470)}px;transform:translate(-50%,-50%) scale(${f(0.7 + 0.3 * back(seg(t, t0 + 0.05, t0 + 0.4)))});opacity:${f(o * (1 - behind * 2))};
      display:flex;align-items:center;gap:22px;background:${G};color:#fff;font-size:88px;padding:18px 60px 34px;box-shadow:0 24px 60px rgba(14,122,95,.4)">${ic(icon, 84, '#fff', 2)}${txt}</div>`; });
  // announcement card
  const k = seg(t, 2.6, 3.0);
  if (k > 0) {
    brow('headline', { y: 880 + 80 * (1 - easeOut(k)), w: 960, h: 760, o: k, z: 1.5 + 0.5 * smooth(seg(t, 3.0, 6.0)), s: 0.92 + 0.08 * easeOut(k) });
    const b2 = pop(t, 3.4);
    h += `<div class="pill ltr" style="left:80px;top:400px;transform:scale(${f(b2.s)});transform-origin:0 50%;opacity:${f(b2.o)};background:${R};color:#fff;font-size:40px;padding:8px 30px 14px">NEW · Dec 2026</div>`;
    const b3 = pop(t, 4.64);
    h += `<div class="pill rtl" style="left:540px;top:1360px;transform:translate(-50%,-50%) scale(${f(b3.s)});opacity:${f(b3.o)};background:#fff;color:${INK};font-size:60px;padding:16px 46px 28px;box-shadow:0 20px 50px rgba(15,40,30,.15)">${ic(I.alert, 54, R, 2.2)} قبل الناس كاملين</div>`;
  }
  return h;
});

// 2 · NOT ChatGPT
scene(6.45, 12.0, t => {
  let h = label('GENERALIST vs SPECIALIST');
  const L = pop(t, 6.6), Rr = pop(t, 7.0), dimL = 1 - 0.45 * smooth(seg(t, 10.0, 10.4));
  const gen = ['code', 'recettes', 'voyage', 'maths', 'sport', 'musique', 'marketing', 'histoire', 'طب ؟'];
  const med = ['radiologie', 'dermato', 'pathologie', 'ophtalmo', 'dossier patient', 'scores cliniques'];
  const gk = seg(t, 8.04, 9.4), mk = seg(t, 10.0, 11.2);
  const tagsL = gen.map((g, i) => `<span style="opacity:${f(clamp(gk * gen.length - i))}">${tag(g, '#eef0f1', '#6b7280', 27)}</span>`).join('');
  const tagsR = med.map((g, i) => `<span style="opacity:${f(clamp(mk * med.length - i))}">${tag(g, '#e4f3ee', G2, 29)}</span>`).join('');
  h += `<div style="position:absolute;left:285px;top:880px;transform:translate(-50%,-50%) scale(${f(L.s)});opacity:${f(L.o * dimL)}">${box(0, 0, 470, 820, `
     <div class="ltr" style="padding:44px 30px 0;text-align:center"><div style="font-size:58px;font-weight:700;color:#6b7280">ChatGPT</div>
     <div class="rtl" style="font-size:36px;color:#6b7280;margin:8px 0 24px">شوية من كلشي</div><div style="line-height:1.05">${tagsL}</div></div>`)}</div>`;
  h += `<div style="position:absolute;left:795px;top:880px;transform:translate(-50%,-50%) scale(${f(Rr.s * (1 + 0.05 * smooth(seg(t, 10, 10.4))))});opacity:${f(Rr.o)}">${box(0, 0, 470, 820, `
     <div class="ltr" style="padding:44px 30px 0;text-align:center"><div style="font-size:58px;font-weight:700;color:${G}">MedGemma</div>
     <div class="rtl" style="font-size:36px;color:${G2};margin:8px 0 24px">غير الطب</div>
     <div style="margin:0 auto 18px;width:120px;height:120px;border-radius:30px;background:${G};display:flex;align-items:center;justify-content:center;opacity:${f(clamp(mk * 4))}">
       <svg width="70" height="70" viewBox="0 0 24 24"><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z" fill="#fff"/></svg></div><div style="line-height:1.05">${tagsR}</div></div>`, `box-shadow:0 30px 70px rgba(14,122,95,.25),0 0 0 4px ${G}`)}</div>`;
  const ne = pop(t, 7.3);
  h += T(540, 880, `<div style="width:110px;height:110px;border-radius:50%;background:${R};color:#fff;font-size:72px;font-weight:700;display:flex;align-items:center;justify-content:center;line-height:1;padding-bottom:10px;box-sizing:border-box">≠</div>`, `transform:translate(-50%,-50%) scale(${f(ne.s)});opacity:${f(ne.o)}`);
  return h;
});

// 3 · what it does — three abilities
scene(12.0, 16.15, t => {
  let h = label('CE QU\'IL FAIT');
  const xray = `<div style="width:150px;height:150px;border-radius:26px;background:#0f1a17;display:flex;align-items:center;justify-content:center">
    <svg width="112" height="112" viewBox="0 0 24 24" fill="none" stroke="#cfe9e1" stroke-width="1.1" stroke-linecap="round"><path d="M12 3v18"/>
    ${[6, 9, 12, 15].map(y => `<path d="M12 ${y}c-3 0-6 .5-7 2.5M12 ${y}c3 0 6 .5 7 2.5"/>`).join('')}<path d="M8 3.5c-2 .5-3 1.5-3.5 3M16 3.5c2 .5 3 1.5 3.5 3"/></svg></div>`;
  const tile = (bg, svg) => `<div style="width:150px;height:150px;border-radius:26px;background:${bg};display:flex;align-items:center;justify-content:center">${svg}</div>`;
  const rows = [
    [12.0, xray, 'Radiographie', 'كيقرا الراديو', ''],
    [13.1, tile('#e4f3ee', ic(I.file, 96, G, 1.6)), 'Dossier patient', 'كيفهم الملف', 'FHIR'],
    [14.46, tile('#e4f3ee', ic(I.code, 96, G, 1.8)), 'Scores cliniques', 'كيحسب بالكود', 'qSOFA = 2'],
  ];
  const sw = smooth(seg(t, 13.0, 13.35));
  h += photo('p-xray', 540, 540, 940, 560, { o: smooth(seg(t, 12.0, 12.3)) * (1 - sw), s: 0.96 + 0.04 * easeOut(seg(t, 12, 12.4)), z: 1.05 + 0.08 * seg(t, 12, 13.3), fx: 70 });
  h += photo('p-records', 540, 540, 940, 560, { o: sw, z: 1.04 + 0.08 * seg(t, 13.1, 16), fx: 60, fy: 40 });
  rows.forEach(([t0, icon, en, ar, chip], i) => {
    const p = pop(t, t0 - 0.05), y = 960 + i * 205, act = t < (rows[i + 1]?.[0] ?? 99) - 0.05;
    if (!p.o) return;
    const typed = chip.slice(0, Math.floor(seg(t, t0 + 0.3, t0 + 0.9) * chip.length));
    h += `<div style="position:absolute;left:540px;top:${y}px;transform:translate(-50%,-50%) scale(${f(p.s * (act ? 1.03 : 0.97))});opacity:${f(p.o * (act ? 1 : 0.6))}">
      ${box(0, 0, 900, 185, `<div class="ltr" style="display:flex;align-items:center;gap:36px;height:100%;padding:0 36px"><div style="transform:scale(.8);margin:-15px">${icon}</div>
      <div><div style="font-size:50px;font-weight:700;white-space:nowrap">${en}</div><div class="rtl" style="font-size:40px;color:${G2};text-align:left">${ar}</div></div>
      ${chip ? `<div class="mono" style="margin-left:auto;background:${INK};color:#9ff0d4;font-size:28px;padding:10px 18px;border-radius:14px;min-width:60px;white-space:nowrap">${esc(typed)}<span style="opacity:${t % 0.8 < 0.4 ? 1 : 0}">▌</span></div>` : ''}</div>`,
      act ? `box-shadow:0 30px 70px rgba(14,122,95,.22),0 0 0 4px ${G}` : '')}</div>`; });
  return h;
});

// 4 · grounding — never invents, searches, cites
scene(16.15, 27.65, t => {
  let h = '';
  const hk = pop(t, 16.2);
  h += `<div class="pill rtl" style="left:540px;top:300px;transform:translate(-50%,-50%) scale(${f(hk.s)});opacity:${f(hk.o)};background:${G};color:#fff;font-size:52px;padding:14px 44px 26px">${ic(I.steth, 52, '#fff', 2)} اللي غادي تعجبك كطبيب</div>`;
  const ck = pop(t, 16.45);
  let inner = '';
  // question
  inner += `<div class="rtl" style="position:absolute;right:40px;top:40px;max-width:760px;background:#eef2f1;border-radius:30px 30px 8px 30px;padding:18px 32px 26px;font-size:40px">شنو البروتوكول ديال السبيطار فهاد الحالة؟</div>`;
  // missing info
  const m = pop(t, 18.02);
  inner += `<div class="ltr" style="position:absolute;left:40px;top:200px;display:flex;align-items:center;gap:18px;opacity:${f(m.o)};transform:scale(${f(m.s)});transform-origin:0 50%">
    <div style="width:64px;height:64px;border-radius:18px;background:${G};display:flex;align-items:center;justify-content:center">${ic(I.chat, 40, '#fff', 2)}</div>
    <div class="rtl" style="background:#fff1f1;color:${R};border:3px solid #f6c9c9;border-radius:24px;padding:10px 26px 16px;font-size:38px;font-weight:700">${ic(I.alert, 36, R, 2.4)} المعلومة ناقصة</div></div>`;
  // invented answer gets crossed out
  const inv = seg(t, 19.24, 19.5), strike = seg(t, 19.7, 20.1), invOut = seg(t, 20.9, 21.3);
  if (inv > 0 && invOut < 1) inner += `<div class="rtl" style="position:absolute;left:40px;right:40px;top:310px;opacity:${f(inv * (1 - invOut))};height:${f(110 * (1 - invOut))}px;overflow:hidden">
    <div style="position:relative;display:inline-block;background:#f6f6f6;color:#9aa3a0;border-radius:24px;padding:14px 30px 22px;font-size:38px">جواب مخترع باش يعمّر الفراغ…
    <div style="position:absolute;left:10px;right:${f(10 + (1 - strike) * 100)}%;top:50%;height:6px;background:${R};border-radius:3px"></div></div>
    <div style="display:inline-block;vertical-align:middle;margin-right:16px;transform:scale(${f(back(strike))})">${ic(I.x, 64, R, 3)}</div></div>`;
  // search
  const sy = 310 + 110 * (1 - seg(t, 20.9, 21.3)) - 0;
  const sk = pop(t, 20.44);
  const q = 'PubMed + protocoles', typed = q.slice(0, Math.floor(seg(t, 21.86, 22.6) * q.length));
  if (sk.o) inner += `<div class="ltr" style="position:absolute;left:40px;right:40px;top:${f(sy + (inv > 0 && invOut < 1 ? 0 : 0))}px;opacity:${f(sk.o * smooth(seg(t, 20.9, 21.2)))};display:flex;align-items:center;gap:16px;background:#f1f5f4;border:3px solid #d6e5e0;border-radius:24px;padding:14px 24px">
    ${ic(I.search, 44, G, 2.4)}<span class="mono" style="font-size:34px;color:${INK}">${esc(typed)}<span style="opacity:${t % 0.7 < 0.35 ? 1 : 0}">▌</span></span></div>`;
  const res = [[22.3, 'PubMed', 'article · guideline review'], [22.75, 'PubMed', 'clinical study'], [23.64, 'Protocole', 'Hôpital · PDF · p.4']];
  res.forEach(([t0, src, sub], i) => { const r = pop(t, t0); if (!r.o) return; const hi = i === 0 || i === 2;
    const glow = hi ? smooth(seg(t, 25.3, 25.7)) : 0;
    inner += `<div class="ltr" style="position:absolute;left:40px;right:40px;top:${f(sy + 110 + i * 92)}px;opacity:${f(r.o * (1 - 0.5 * (!hi ? seg(t, 25.3, 25.7) : 0)))};transform:translateX(${f(-40 * (1 - easeOut(seg(t, t0, t0 + 0.3))))}px);
      display:flex;align-items:center;gap:18px;padding:10px 20px;border-radius:18px;background:${glow ? `rgba(183,240,212,${f(glow)})` : 'transparent'}">
      <span style="background:${src === 'PubMed' ? '#e4f3ee' : '#fff4e5'};color:${src === 'PubMed' ? G2 : '#b45309'};font-size:28px;font-weight:700;padding:4px 16px 8px;border-radius:12px">${src}</span>
      <span style="font-size:32px;color:#4b5a55">${sub}</span><span style="margin-left:auto">${glow > 0.5 ? ic(I.check, 40, G, 3) : ''}</span></div>`; });
  // answer with citations
  const ak = pop(t, 25.3);
  if (ak.o) inner += `<div class="rtl" style="position:absolute;left:40px;right:120px;top:${f(sy + 410)}px;opacity:${f(ak.o)};transform:scale(${f(ak.s)});transform-origin:100% 0;background:#e9f6f1;border-radius:30px 30px 30px 8px;padding:20px 30px 26px;font-size:38px;line-height:1.5">
     جواب مبني على المصادر <span class="ltr" style="display:inline-block;background:${G};color:#fff;font-size:28px;font-weight:700;padding:2px 14px 6px;border-radius:10px">[1] PubMed</span> <span class="ltr" style="display:inline-block;background:#b45309;color:#fff;font-size:28px;font-weight:700;padding:2px 14px 6px;border-radius:10px">[2] Protocole p.4</span></div>`;
  const ek = pop(t, 26.7);
  if (ek.o) inner += `<div class="rtl" style="position:absolute;left:40px;bottom:30px;opacity:${f(ek.o)};transform:scale(${f(ek.s)});transform-origin:0 50%;display:flex;align-items:center;gap:14px;font-size:40px;font-weight:700;color:${G}">${ic(I.eye, 50, G, 2.2)} تأكد بعينيك</div>`;
  h += `<div style="position:absolute;left:540px;top:930px;transform:translate(-50%,-50%) scale(${f(ck.s)});opacity:${f(ck.o)}">${box(0, 0, 960, 1000, inner)}</div>`;
  return h;
});

// 5 · two versions — 26B on the hospital server
const lockCard = (t, x, y, w, hgt, s, o, blurK = 1, broke = 0) => {
  const sh = broke ? 0 : Math.sin(t * 40) * 6 * Math.max(0, 1 - Math.abs(t - 52.25) * 3);
  return `<div style="position:absolute;left:${f(x)}px;top:${f(y)}px;transform:translate(-50%,-50%) scale(${f(s)}) rotate(${f(sh * 0.3)}deg);opacity:${f(o)}">${box(0, 0, w, hgt, `
    <div style="position:absolute;inset:0;border-radius:34px;overflow:hidden"><div class="ltr" style="position:absolute;inset:0;filter:blur(${f(14 * blurK)}px);padding:50px;text-align:center">
      <div style="font-size:96px;font-weight:700;color:${G}">E4B</div><div style="font-size:44px;color:${G2}">4–5 GB · offline</div></div>
      <div style="position:absolute;inset:0;background:rgba(240,245,243,${f(0.55 * blurK)})"></div></div>
    <div style="position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) translateY(${f(-broke * 60)}px);opacity:${f(1 - broke)}">${ic(I.lock, 150, INK, 1.8)}</div>
    <div style="position:absolute;left:50%;top:76%;transform:translate(-50%,-50%);font-size:110px;font-weight:700;color:${R};opacity:${f(blurK)}">?</div>`)}</div>`; };

scene(27.65, 32.8, t => {
  let h = label('2 VERSIONS');
  const A = pop(t, 27.68), Bk = pop(t, 27.95), grow = smooth(seg(t, 28.9, 29.4));
  // card A: 26B
  const ax = lerp(290, 540, grow), ay = lerp(820, 660, grow), aw = lerp(440, 900, grow), ah = lerp(560, 600, grow);
  let inner = `<div class="ltr" style="padding:44px;text-align:${grow > 0.5 ? 'left' : 'center'}"><div style="font-size:${f(lerp(84, 90, grow))}px;font-weight:700;color:${G}">26B <span style="font-size:.5em;color:${G2}">MoE</span></div>
    <div class="rtl" style="font-size:40px;color:${G2};text-align:${grow > 0.5 ? 'left' : 'center'}">سيرفور ديال السبيطار</div></div>`;
  if (grow > 0) {
    // hospital boundary with data staying inside
    const dk = seg(t, 31.1, 31.5), ph = t * 1.6;
    let dots = '';
    for (let i = 0; i < 9; i++) { const a = ph + i * 0.7; dots += `<div style="position:absolute;left:${f(600 + Math.cos(a) * 150)}px;top:${f(380 + Math.sin(a) * 90)}px;width:22px;height:22px;border-radius:50%;background:${G};opacity:${f(dk * (0.5 + 0.5 * Math.sin(a * 2)))}"></div>`; }
    const esc2 = seg(t, 31.6, 32.3);
    inner += `<div style="position:absolute;left:400px;top:250px;width:430px;height:270px;border:4px dashed ${G};border-radius:30px;opacity:${f(grow)}"></div>
      <div style="position:absolute;left:570px;top:340px;opacity:${f(grow)}">${ic(I.server, 90, G, 1.6)}</div>${dots}
      <div style="position:absolute;left:${f(830 + 40 * esc2)}px;top:350px;opacity:${f(dk)}">${ic(I.x, 70, R, 3.2)}</div>
      <div class="rtl" style="position:absolute;left:50px;top:320px;width:330px;font-size:38px;font-weight:700;color:${INK};opacity:${f(dk)};line-height:1.35">الداتا ديال المرضى<br><span style="color:${R}">ما كتخرجش لبرّا</span></div>
      <div style="position:absolute;left:150px;top:330px;opacity:${f(grow * (1 - dk))}">${ic(I.hosp, 70, G, 1.6)}</div>`;
  }
  h += `<div style="position:absolute;left:${f(ax)}px;top:${f(ay)}px;transform:translate(-50%,-50%) scale(${f(A.s)});opacity:${f(A.o)}">${box(0, 0, aw, ah, inner, `box-shadow:0 30px 70px rgba(14,122,95,.22),0 0 0 4px ${G}`)}</div>`;
  // card B: locked
  h += lockCard(t, lerp(790, 900, grow), lerp(820, 1080, grow), 440, 560, Bk.s * lerp(1, 0.42, grow), Bk.o * lerp(1, 0.0, smooth(seg(t, 29.0, 29.3))));
  // proof
  const pk = seg(t, 30.9, 31.3);
  h += photo('p-server', 540, 1230, 900, 440, { o: seg(t, 29.2, 29.6) * (1 - pk), z: 1.05 + 0.1 * seg(t, 29.2, 31.3), fx: 65 });
  if (pk > 0) brow('server', { y: 1230, w: 900, h: 440, o: pk, z: 1.25 + 0.2 * seg(t, 30.9, 32.8), s: 0.94 + 0.06 * easeOut(pk) });
  return h;
});

// 6 · proof — 10M downloads
scene(32.8, 38.4, t => {
  let h = '';
  const sk = seg(t, 33.2, 33.6);
  brow('m10', { y: 1110, w: 940, h: 560, o: sk, z: 1.2 + 0.4 * smooth(seg(t, 33.6, 36)), s: 0.94 + 0.06 * easeOut(sk) });
  const ck = pop(t, 35.0), n = Math.round(10000000 * easeOut(seg(t, 35.4, 37.6)));
  h += `<div style="position:absolute;left:540px;top:560px;transform:translate(-50%,-50%) scale(${f(ck.s)});opacity:${f(ck.o)};text-align:center">
    <div class="ltr" style="font-size:150px;font-weight:700;color:${G};letter-spacing:-4px;line-height:1">+${n.toLocaleString('en-US')}</div>
    <div class="ltr" style="font-size:46px;font-weight:700;color:${INK};margin-top:10px">downloads <span style="color:#6b7a75;font-weight:400">· MedGemma 1</span></div></div>`;
  const tk = pop(t, 34.0);
  h += `<div class="pill rtl" style="left:540px;top:330px;transform:translate(-50%,-50%) scale(${f(tk.s)});opacity:${f(tk.o * (1 - seg(t, 34.9, 35.1)))};background:#fff;color:${INK};font-size:54px;padding:12px 40px 24px;box-shadow:0 20px 50px rgba(15,40,30,.15)">ماشي غير <span style="color:${R}">تجربة</span></div>`;
  return h;
});

// 7 · in the field — Tanzania & India
const flagTZ = `<div style="width:120px;height:80px;border-radius:12px;overflow:hidden;background:linear-gradient(146deg,#1eb53a 0 38%,#fcd116 38% 42%,#000 42% 58%,#fcd116 58% 62%,#00a3dd 62%)"></div>`;
const flagIN = `<div style="width:120px;height:80px;border-radius:12px;overflow:hidden;background:linear-gradient(#ff9933 0 33.3%,#fff 33.3% 66.6%,#138808 66.6%);position:relative;box-shadow:inset 0 0 0 2px #eee"><div style="position:absolute;left:47px;top:27px;width:26px;height:26px;border-radius:50%;border:3px solid #000080;box-sizing:border-box"></div></div>`;
scene(38.4, 48.75, t => {
  let h = label('SUR LE TERRAIN');
  // Tanzania
  const A = pop(t, 38.44);
  let a = `<div class="ltr" style="display:flex;align-items:center;gap:22px;padding:40px 30px 0">${flagTZ}<div><div style="font-size:54px;font-weight:700">Tanzania</div><div style="font-size:28px;color:#6b7a75">Jacaranda Health · PROMPTS</div></div></div>`;
  const m1 = pop(t, 40.6), m2 = pop(t, 42.0), ap = seg(t, 43.4, 43.8);
  a += `<div class="rtl" style="position:absolute;left:30px;top:210px;opacity:${f(m1.o)};transform:scale(${f(m1.s)});transform-origin:0 0;display:flex;align-items:center;gap:14px">
      <div style="background:#eef2f1;border-radius:26px 26px 26px 6px;padding:14px 28px 20px;font-size:36px">${ic(I.msg, 36, '#4b5a55', 2)} SMS · ماما حاملة</div></div>
    <div class="rtl" style="position:absolute;right:30px;top:340px;opacity:${f(m2.o)};transform:scale(${f(m2.s)});transform-origin:100% 0;background:${G};color:#fff;border-radius:26px 26px 6px 26px;padding:14px 28px 20px;font-size:36px">نصيحة بلغتها
      <span style="display:inline-block;background:#fff;color:${G};font-size:28px;font-weight:700;padding:2px 14px 6px;border-radius:12px;margin-right:10px;opacity:${f(ap)}">${ic(I.check, 26, G, 3.4)} nurse-approved</span></div>`;
  h += `<div style="position:absolute;left:540px;top:590px;transform:translate(-50%,-50%) scale(${f(A.s * (1 - 0.04 * seg(t, 44.9, 45.3)))});opacity:${f(A.o * (1 - 0.4 * seg(t, 44.9, 45.3)))}">${box(0, 0, 940, 560, photo('p-tanzania', 165, 280, 330, 560, { r: 0, z: 1.05 + 0.1 * seg(t, 38.44, 38.44+5), fx: 50, st: 'box-shadow:none' }) + `<div style="position:absolute;left:330px;right:0;top:0;bottom:0">${a}</div><div style="position:absolute;left:24px;top:24px;background:#fff;border-radius:50%;width:76px;height:76px;display:flex;align-items:center;justify-content:center">${ic(I.pin, 50, R, 2.2)}</div>`, 'overflow:hidden')}</div>`;
  // India
  const B = pop(t, 44.92);
  let b = `<div class="ltr" style="display:flex;align-items:center;gap:22px;padding:40px 30px 0">${flagIN}<div><div style="font-size:54px;font-weight:700">India</div><div style="font-size:28px;color:#6b7a75">AIIMS New Delhi · triage</div></div></div>`;
  const lanes = [['#dc2626', 'urgent'], ['#f59e0b', 'soon'], ['#16a34a', 'routine']];
  lanes.forEach(([c, n], i) => { b += `<div class="ltr" style="position:absolute;left:260px;top:${200 + i * 92}px;width:320px;height:60px;border-radius:30px;background:${c}1a;border:3px solid ${c}55;font-size:26px;font-weight:700;color:${c};padding-left:22px;line-height:52px;box-sizing:border-box;opacity:${f(seg(t, 45.6, 46))}">${n}</div>`; });
  for (let i = 0; i < 9; i++) { const t0 = 46.0 + i * 0.25, k = easeOut(seg(t, t0, t0 + 0.6)), lane = [0, 2, 1, 2, 0, 1, 2, 2, 1][i], slot = [0, 0, 0, 1, 1, 1, 2, 3, 2][i];
    const x = lerp(40 + (i % 3) * 60, 420 + slot * 38, k), y = lerp(225 + Math.floor(i / 3) * 80, 213 + lane * 92, k);
    b += `<div style="position:absolute;left:${f(x)}px;top:${f(y)}px;width:34px;height:34px;border-radius:50%;background:${k > 0.95 ? lanes[lane][0] : '#94a3a0'};opacity:${f(seg(t, 45.4 + i * 0.05, 45.8))}"></div>`; }
    h += `<div style="position:absolute;left:540px;top:1175px;transform:translate(-50%,-50%) scale(${f(B.s)});opacity:${f(B.o)}">${box(0, 0, 940, 560, photo('p-india', 165, 280, 330, 560, { r: 0, z: 1.05 + 0.1 * seg(t, 44.92, 44.92+5), fx: 62, st: 'box-shadow:none' }) + `<div style="position:absolute;left:330px;right:0;top:0;bottom:0">${b}</div><div style="position:absolute;left:24px;top:24px;background:#fff;border-radius:50%;width:76px;height:76px;display:flex;align-items:center;justify-content:center">${ic(I.pin, 50, R, 2.2)}</div>`, 'overflow:hidden')}</div>`;
  h += `<div class="ltr abs" style="left:540px;top:1468px;transform:translateX(-50%);font-size:26px;color:#6b7a75;opacity:${f(seg(t, 39, 39.4))}">source: blog.google · Dec 2026</div>`;
  return h;
});

// 8 · the pause + reveal of version 2
scene(48.75, 57.0, t => {
  let h = '';
  const broke = smooth(seg(t, 52.99, 53.35)), reveal = smooth(seg(t, 53.0, 53.6));
  const phoneK = smooth(seg(t, 54.21, 54.7));
  // locked card alone in the silence, slow push-in
  const s = 0.85 + 0.2 * smooth(seg(t, 48.9, 52.9)) + 0.04 * back(seg(t, 52.99, 53.3)) - 0.0;
  const cy = lerp(880, 520, phoneK), cs = lerp(s, 0.72, phoneK);
  if (reveal < 1) h += lockCard(t, 540, cy, 640, 780, cs, smooth(seg(t, 48.8, 49.3)), 1 - reveal, broke);
  if (reveal > 0) h += `<div style="position:absolute;left:540px;top:${f(cy)}px;transform:translate(-50%,-50%) scale(${f(cs)});opacity:${f(reveal)}">${box(0, 0, 640, lerp(780, 560, phoneK), `
     <div class="ltr" style="padding:60px 40px;text-align:center"><div style="font-size:150px;font-weight:700;color:${G};line-height:1">E4B</div>
     <div style="margin-top:30px">${tag('4–5 GB', INK, '#9ff0d4', 48)}</div>
     <div style="opacity:${f(seg(t, 55.45, 55.7))};display:inline-block">${tag('offline', '#fff1f1', R, 44)}</div><div style="opacity:${f(seg(t, 56.33, 56.55))};display:inline-block">${tag('free', '#e4f3ee', G2, 44)}</div></div>`,
     `box-shadow:0 40px 90px rgba(14,122,95,.3),0 0 0 5px ${G}`)}</div>`;
  // lock pieces fly off
  if (broke > 0 && broke < 1) h += `<div style="position:absolute;left:${f(540 + broke * 200)}px;top:${f(cy - 120 - broke * 260)}px;opacity:${f(1 - broke)};transform:rotate(${f(broke * 80)}deg)">${ic(I.lock, 120, INK, 1.8)}</div>`;
  // HF page flash
  const hk = seg(t, 53.4, 53.7) * (1 - seg(t, 54.1, 54.35));
  if (hk > 0) brow('hf', { y: 1250, w: 900, h: 440, o: hk, z: 1.4 });
  // phone, airplane mode
  if (phoneK > 0) {
    const air = seg(t, 55.45, 55.7);
    const ph = `<div style="position:absolute;inset:16px;border-radius:56px;background:#f6f9f8;overflow:hidden">
      <div class="ltr" style="display:flex;align-items:center;gap:14px;padding:22px 34px;font-size:26px;font-weight:700;color:${INK}">9:41<span style="margin-left:auto;display:flex;gap:12px;align-items:center">
        <span style="opacity:${f(air)};transform:scale(${f(0.6 + 0.4 * back(air))});display:inline-block">${ic(I.plane, 38, R, 0)}</span>
        <span style="position:relative;display:inline-block">${ic(I.wifi, 38, air ? '#b9c4c0' : INK, 2.2)}${air ? `<span style="position:absolute;left:-2px;top:16px;width:44px;height:4px;background:${R};transform:rotate(-40deg)"></span>` : ''}</span></span></div>
      <div class="ltr" style="text-align:center;font-size:32px;font-weight:700;color:${G};margin-top:10px">MedGemma 2 · E4B</div>
      <div class="rtl" style="margin:26px 26px 0 70px;background:#eef2f1;border-radius:24px;padding:14px 22px 20px;font-size:28px">حلّل ليا هاد الصورة</div>
      <div style="margin:18px 26px 0 auto;width:160px;height:130px;border-radius:16px;background:#0f1a17;display:flex;align-items:center;justify-content:center"><svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="#cfe9e1" stroke-width="1.1" stroke-linecap="round"><path d="M12 3v18"/><path d="M12 6c-3 0-6 .5-7 2.5M12 6c3 0 6 .5 7 2.5M12 9c-3 0-6 .5-7 2.5M12 9c3 0 6 .5 7 2.5M12 12c-3 0-6 .5-7 2.5M12 12c3 0 6 .5 7 2.5"/></svg></div>
      <div class="rtl" style="margin:18px 70px 0 26px;background:#e4f3ee;border-radius:24px;padding:14px 22px 20px;font-size:28px;opacity:${f(seg(t, 55.0, 55.4))}">✓ كنخدم بلا انترنت</div></div>`;
    h += photo('p-phone', 540, lerp(1900, 1150, phoneK), 470, 740, { z: 1.05 + 0.12 * seg(t, 54.2, 57), fy: 45, rot: -2 * (1 - phoneK) });
    const ok = pop(t, 55.45);
    h += `<div class="pill ltr" style="left:850px;top:930px;transform:translate(-50%,-50%) scale(${f(ok.s)});opacity:${f(ok.o)};background:#fff1f1;color:${R};font-size:40px;padding:10px 28px 16px;border:3px solid #f6c9c9">${ic(I.plane, 34, R, 0)} offline</div>`;
    const fr = pop(t, 56.33);
    h += `<div class="pill ltr" style="left:220px;top:1400px;transform:translate(-50%,-50%) scale(${f(fr.s)}) rotate(-6deg);opacity:${f(fr.o)};background:${G};color:#fff;font-size:52px;padding:12px 38px 20px">FREE · فابور</div>`;
  }
  return h;
});

// 9 · name + positioning
scene(57.0, 60.9, t => {
  let h = '';
  const n = pop(t, 57.0, 0.5);
  h += `<div style="position:absolute;left:540px;top:${f(560 - 110 * smooth(seg(t, 58.0, 58.5)))}px;transform:translate(-50%,-50%) scale(${f(n.s * (1 - 0.25 * smooth(seg(t, 58.0, 58.5))))});opacity:${f(n.o)};text-align:center">
    <div style="margin:0 auto 30px;width:150px;height:150px;border-radius:40px;background:${G};display:flex;align-items:center;justify-content:center;box-shadow:0 30px 60px rgba(14,122,95,.35)">
      <svg width="90" height="90" viewBox="0 0 24 24"><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z" fill="#fff"/></svg></div>
    <div class="ltr" style="font-size:128px;font-weight:700;letter-spacing:-4px;line-height:1;white-space:nowrap"><span style="color:${G}">Med</span>Gemma <span style="color:${R}">2</span></div>
    <div class="ltr" style="margin-top:24px">${tag('26B MoE', '#e4f3ee', G2, 38)}${tag('E4B', '#e4f3ee', G2, 38)}</div></div>`;
  const a = pop(t, 58.13), b = pop(t, 59.85), st = seg(t, 59.4, 59.8), pk = smooth(seg(t, 58.1, 58.5));
  h += photo('p-together', 540, 960 + 40 * (1 - pk), 940, 500, { o: pk, z: 1.04 + 0.08 * seg(t, 58.1, 61), fx: 45 });
  h += `<div class="rtl" style="position:absolute;left:540px;top:1265px;transform:translate(-50%,-50%) scale(${f(a.s)});opacity:${f(a.o * (1 - 0.5 * st))};white-space:nowrap;font-size:58px;font-weight:700;color:#6b7a75;background:#fff;padding:6px 36px 16px;border-radius:30px">
     ماشي باش يعوّضك<div style="position:absolute;left:0;top:55%;height:7px;background:${R};border-radius:4px;width:${f(st * 100)}%"></div></div>`;
  h += `<div class="pill rtl" style="left:540px;top:1265px;transform:translate(-50%,-50%) scale(${f(b.s)});opacity:${f(b.o)};background:${G};color:#fff;font-size:70px;padding:16px 54px 30px">${ic(I.check, 64, '#fff', 3)} باش يعاونك</div>`;
  h += `<div class="ltr abs" style="left:540px;top:1395px;transform:translateX(-50%);white-space:nowrap;font-size:26px;color:#6b7a75;opacity:${f(seg(t, 57.5, 58))}">Outils pour développeurs · validation clinique obligatoire avant usage</div>`;
  return h;
});

// 10 · CTA
scene(60.9, 99, t => {
  let h = '';
  const c = pop(t, 60.95, 0.45);
  const word = 'MED', typed = word.slice(0, Math.floor(seg(t, 63.3, 63.9) * 3.999));
  const big = pop(t, 63.9, 0.5);
  h += `<div style="position:absolute;left:540px;top:760px;transform:translate(-50%,-50%) scale(${f(c.s)});opacity:${f(c.o)}">${box(0, 0, 900, 520, `
    <div class="ltr" style="display:flex;align-items:center;gap:22px;padding:40px 44px 20px"><div style="width:84px;height:84px;border-radius:50%;background:${G};color:#fff;font-size:44px;font-weight:700;display:flex;align-items:center;justify-content:center">A</div>
      <div style="font-size:40px;font-weight:700">anass.savvy</div><div style="margin-left:auto;font-size:30px;color:#6b7a75">Comments</div></div>
    <div class="rtl" style="padding:0 44px;font-size:38px;color:#4b5a55">بغيتي الرابط ديال الجوج نسخ + كيفاش تخدّمهم؟</div>
    <div class="ltr" style="position:absolute;left:44px;right:44px;bottom:44px;display:flex;align-items:center;gap:18px;border:3px solid ${typed ? G : '#d6e5e0'};border-radius:50px;padding:16px 28px">
      ${ic(I.chat, 44, G, 2)}<span style="font-size:52px;font-weight:700;letter-spacing:4px">${typed}<span style="opacity:${t % 0.8 < 0.4 ? 1 : 0};color:${G}">|</span></span>
      <span style="margin-left:auto;background:${typed.length === 3 ? G : '#d6e5e0'};color:#fff;font-size:30px;font-weight:700;padding:8px 26px 12px;border-radius:30px">Post</span></div>`)}</div>`;
  if (big.o) h += `<div class="ltr" style="position:absolute;left:540px;top:1260px;transform:translate(-50%,-50%) scale(${f(big.s)});opacity:${f(big.o)};text-align:center">
    <div style="display:inline-flex;align-items:center;gap:26px;background:${INK};color:#fff;border-radius:80px;padding:20px 64px 30px;font-size:110px;font-weight:700;letter-spacing:6px;box-shadow:0 30px 70px rgba(15,40,30,.3)">${ic(I.chat, 100, '#9ff0d4', 2)}MED</div></div>`;
  return h;
});

// ---------- sound cues ----------
const EV = [[0.02, 'pop'], [1.0, 'pop'], [1.86, 'pop'], [2.6, 'whoosh'], [3.4, 'click'], [4.64, 'pop'], [6.6, 'whoosh'], [7.3, 'pop'], [8.1, 'click'], [10.0, 'ding'],
  [12.0, 'pop'], [13.1, 'pop'], [14.46, 'pop'], [16.2, 'whoosh'], [18.02, 'alert'], [19.75, 'click'], [20.44, 'pop'], [22.3, 'click'], [22.75, 'click'], [23.64, 'click'], [25.3, 'ding'],
  [27.68, 'whoosh'], [28.9, 'pop'], [31.1, 'click'], [33.2, 'whoosh'], [35.0, 'pop'], [37.6, 'ding'], [38.44, 'whoosh'], [42.0, 'pop'], [44.92, 'whoosh'], [46.0, 'click'],
  [49.3, 'beam'], [52.99, 'slam'], [53.1, 'ding'], [54.21, 'whoosh'], [55.45, 'click'], [56.33, 'pop'], [57.0, 'whoosh'], [59.85, 'ding'], [60.95, 'whoosh'],
  [63.35, 'click'], [63.55, 'click'], [63.75, 'click'], [63.9, 'pop']].map(([t, type]) => ({ t, type }));

// ---------- captions ----------
const clean = w => w.replace(/[،.:؟…!?,]/g, '').replace(/\.+$/, '');
function captions(t) {
  const chunks = []; let c = [];
  WORDS.forEach((w, i) => { c.push(w); const nx = WORDS[i + 1]; if (c.length >= 3 || /[،.:؟…]$/.test(w.w) || !nx || nx.start - w.end > 0.25) { chunks.push(c); c = []; } });
  const i = chunks.findIndex((ch, k) => t >= ch[0].start - 0.02 && t < Math.min(chunks[k + 1]?.[0].start ?? 1e9, ch[ch.length - 1].end + 0.35));
  if (i < 0) return '';
  const cur = chunks[i], age = t - cur[0].start;
  const lat = w => /^[A-Za-z0-9]/.test(w.w); const parts = [];
  cur.forEach(w => { if (t < w.start - 0.02) return; const p = parts[parts.length - 1]; if (p && lat(w) && p.lat) p.ws.push(w); else parts.push({ lat: lat(w), ws: [w] }); });
  return `<div class="wcap" style="transform:translateX(-50%) scale(${f(0.86 + 0.14 * back(age / 0.2))})">` + parts.map(p => {
    const now = p.ws.some(w => t < w.end + 0.02), col = p.ws.map(w => KEY[clean(w.w)]).find(Boolean), txt = p.ws.map(w => esc(w.w.replace(/[،.…]+$/, ''))).join(' ');
    return `<span class="${now ? 'now' : ''}" dir="${p.lat ? 'ltr' : 'rtl'}" style="${col ? `color:${col === G ? '#5ee0b0' : col === R ? '#ff6b6b' : '#b8c0bd'};` : ''}">${txt}</span>`; }).join(' ') + '</div>';
}

export const film = {
  duration: VOICE_END + 2.0, events: EV,
  async init(world, dyn, cap) {
    this.keep = await Promise.all(['p-doctor','p-student','p-worker','p-xray','p-records','p-server','p-tanzania','p-india','p-phone','p-together'].map(n => { const im = new Image(); im.src = `img/${n}.jpg`; return im.decode().then(() => im, () => im); }));
    this.dyn = dyn; this.cap = cap;
    await Promise.all(Object.entries(SHOTS).map(([k, S]) => new Promise(res => {
      const el = document.createElement('div'); el.className = 'brow'; el.style.display = 'none';
      el.innerHTML = `<div class="bar"><i></i><i></i><i></i><span>🔒 ${S.url}</span></div><div class="vp"><img></div>`;
      world.appendChild(el); S.el = el; S.vp = el.querySelector('.vp'); S.img = el.querySelector('img');
      S.img.onload = () => S.img.decode().then(res, res); S.img.onerror = res; S.img.src = S.src; S.img.style.width = IW + 'px'; S.img.style.height = IH + 'px'; })));
  },
  renderAt(t) {
    used = new Set(); let h = '';
    for (const s of SC) { if (t < s.a - 0.001 || t >= s.b) continue; const o = fadeIO(t, s.a, s.b, s.a === 0 ? 0.001 : 0.22, 0.22);
      h += `<div style="position:absolute;inset:0;opacity:${f(o)};transform:translateY(${f((1 - o) * 30)}px)">${s.fn(t)}</div>`;
      // screenshots follow the scene fade
      for (const k of used) SHOTS[k].el.style.opacity = f(+SHOTS[k].el.style.opacity * o); }
    for (const [k, S] of Object.entries(SHOTS)) if (!used.has(k)) S.el.style.display = 'none';
    this.dyn.innerHTML = h; this.cap.innerHTML = captions(t);
  },
};
