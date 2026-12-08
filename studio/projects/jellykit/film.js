// Jellykit reel — premium card style (same family as the MedGemma / Books reels).
// Scene times are in ORIGINAL voice seconds (raw-voice.mp3); the final voice is atempo 1.07, so o = t * K.
const K = 1.07, DUR = 59.2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const smooth = x => x * x * (3 - 2 * x);
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const back = x => { x = clamp(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const f = n => (+n).toFixed(2);
const Y = '#F2B705', YL = '#FFC928', INK = '#15130e', MUT = '#6f6a5f', GRN = '#16a34a', RED = '#e5484d';
const CAPS = [
  [0.00, 'هاد التويت'], [0.50, 'اللي فيها'], [1.00, 'غير *لينك'], [1.60, '*و5 كلمات'], [2.40, 'كثر من'], [3.20, '*مليون واحد'], [4.00, 'داروا ليه *save'],
  [4.80, 'ولكن'], [5.30, 'إلا كتقرا'], [5.80, '*informatique'], [6.50, 'هاد اللينك'], [7.20, 'غادي يوفر عليك'], [8.00, '*ساعات ضايعة'], [9.00, 'كل سيمانة'],
  [10.00, 'سميتو'], [10.70, '*Jellykit'], [11.60, 'فيه كثر من'], [12.20, '*500 أداة'], [13.20, '*فابور'], [13.70, 'بلا *compte'], [14.60, 'وبلا ما تحتاج'], [15.30, 'تنزل *والو'],
  [16.40, 'والحاجة اللي'], [16.85, 'غادي تخليك'], [17.30, 'ديرلو حتى *save'], [18.20, 'مخليها *للخر'],
  [19.30, 'كتكودي؟'], [20.10, '*Regex *Tester'], [21.50, '*JSON *Formatter'], [22.60, 'و *Diff *Checker'], [23.40, 'تلقى بيهم'], [23.80, '*الغالط'], [24.30, 'فالكود ديالك'],
  [25.36, '*Base *de *données?'], [25.90, '*SQL *Formatter'], [27.30, 'و *Mock *Data'], [28.00, 'باش تعمر'], [28.60, '*tables ديالك'],
  [29.69, '*Réseau ولا *archi?'], [30.88, '*Subnet *Calculator'], [31.90, 'و *Number *Base'], [32.70, '*Converter'], [33.20, 'باش تحول بين'], [34.00, '*binary و *hex'], [35.10, 'فثانية'],
  [36.11, 'والحاجة'], [36.60, 'اللي خبيت ليك'], [37.55, '*LaTeX *Editor'], [38.81, 'كتكتب فيه'], [39.40, '*rapport ديال *PFE'], [40.50, 'وكيخرج ليك'], [41.20, '*PDF نقي'],
  [42.38, 'وكلشي كيتخدم'], [43.20, 'فالـ *browser ديالك'], [44.00, 'والملفات ديالك'], [45.00, 'ما كيطلعوش'], [45.70, 'لحتى *serveur'],
  [47.05, 'ماشي غادي'], [47.50, 'يعوض ليك'], [47.90, '*VS *Code'], [48.50, 'ولكن غادي'], [49.30, 'يربح ليك الوقت'], [50.10, 'اللي كتضيعو'], [50.70, 'فالتقلاب'],
  [51.59, 'الموقع الرسمي'], [52.40, 'هو'], [52.50, '*jellykit.site'],
  [54.35, 'كتب ليا'], [54.70, 'فالكومونتات'], [55.20, 'كلمة'], [55.50, '*informatique'], [56.50, 'وغادي نصيفط ليك'], [57.20, 'كيفاش تستعمل'], [57.90, 'هاد الأدوات'],
  [58.60, 'وتستافد منهم'], [59.40, 'كطالب'], [60.00, '*informatique'], [60.80, 'مباشرة'], [61.40, 'فالـ *DM ديالك'],
];
const CAP_END = 62.35;

// ---------- icons ----------
const ic = (d, s = 64, c = INK, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  bm: '<path d="M6 3h12v18l-6-4.2L6 21z"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  userx: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M17 8l4 4M21 8l-4 4"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 19h16"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  bug: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 8V5M9 5l1.5 1.5M15 5l-1.5 1.5M3 13h4M17 13h4M4 19l3-2M20 19l-3-2M4 8l3 2M20 8l-3 2"/>',
  server: '<rect x="3" y="3" width="18" height="5" rx="1.5"/><rect x="3" y="10" width="18" height="5" rx="1.5"/><rect x="3" y="17" width="18" height="4" rx="1.5"/><path d="M7 5.5h.01M7 12.5h.01"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.7A8 8 0 1 1 21 12z"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  net: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/>',
  doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
  dm: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
};

// ---------- builders ----------
let man;
const pop = (t, t0, d = 0.4) => { const k = seg(t, t0, t0 + d); return { o: clamp(k * 3), s: t < t0 ? 0 : 0.7 + 0.3 * back(k), k }; };
const at = (x, y, inner, { o = 1, s = 1, rot = 0, st = '' } = {}) => o <= 0 ? '' :
  `<div style="position:absolute;left:${f(x)}px;top:${f(y)}px;transform:translate(-50%,-50%) scale(${f(s)}) rotate(${f(rot)}deg);opacity:${f(o)};${st}">${inner}</div>`;
// a crop of a real capture: r = region in page px, w = display width
const crop = (file, r, w, extra = '') => { const sc = w / r.w; return `<div style="position:relative;width:${w}px;height:${f(r.h * sc)}px;overflow:hidden">
  <img src="cap/${man[file].file}" style="position:absolute;left:${f(-r.x * sc)}px;top:${f(-r.y * sc)}px;width:${f(390 * sc)}px">${extra}</div>`; };
// yellow outline drawn in page px inside a crop
const mark = (r, reg, w, k) => { if (k <= 0) return ''; const sc = w / reg.w, p = 8;
  return `<div style="position:absolute;left:${f((r.x - reg.x) * sc - p)}px;top:${f((r.y - reg.y) * sc - p)}px;width:${f(r.w * sc + 2 * p)}px;height:${f(r.h * sc + 2 * p)}px;border:6px solid ${YL};border-radius:16px;box-shadow:0 0 24px rgba(255,201,40,.6);opacity:${f(clamp(k * 3))};transform:scale(${f(1.15 - 0.15 * back(k))})"></div>`; };
const win = (title, glyph, body, w, { loc = true } = {}) => `<div class="win" style="position:relative;width:${w}px">
  <div class="hd"><span class="ico">${glyph}</span>${title}${loc ? '<span class="loc">● Local</span>' : ''}</div>${body}</div>`;
const glyph = (txt, c = '#c4b5fd') => `<span class="mono" style="color:${c};font-size:24px;font-weight:700">${txt}</span>`;
const phone = (file, w, scroll = 0, extra = '') => { const sw = w - 28, sc = sw / 390, h = 844 * sc + 28;
  return `<div class="phone" style="position:relative;width:${w}px;height:${f(h)}px"><div class="isl"></div><div class="scr">
   <img src="cap/${man[file].file}" style="position:absolute;left:0;top:${f(-scroll * sc)}px;width:${f(sw)}px">${extra}</div></div>`; };
const chip = (html, bg, fg, fs = 40, st = '') => `<div style="display:inline-flex;align-items:center;gap:16px;white-space:nowrap;background:${bg};color:${fg};font-size:${fs}px;font-weight:700;padding:14px 34px 22px;border-radius:60px;box-shadow:0 20px 50px rgba(40,30,10,.16);${st}">${html}</div>`;
const sec = (n, title, sub, t, t0) => { const k = easeOut(seg(t, t0, t0 + 0.5));
  return `<div class="sec" style="opacity:${f(k)};transform:translateY(${f(30 * (1 - k))}px)"><span class="n">${n}</span><span class="dots">${[1, 2, 3].map(j => `<i style="background:${j <= +n[1] ? Y : 'rgba(0,0,0,.13)'}"></i>`).join('')}</span>
    <h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>`; };
const num = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

// ---------- scenes ----------
const SC = [];
const scene = (a, b, fn) => SC.push({ a, b, fn });

// 1 · the tweet
const tweet = (t) => {
  const ic2 = {
    rep: '<svg viewBox="0 0 24 24"><path d="M4 11.5a7.5 7.5 0 0 1 7.5-7.5h1a7.5 7.5 0 0 1 0 15H9l-4 3v-4.2A7.4 7.4 0 0 1 4 11.5z"/></svg>',
    rt: '<svg viewBox="0 0 24 24"><path d="M7 5 4 8l3 3M4 8h11a3 3 0 0 1 3 3v2M17 19l3-3-3-3M20 16H9a3 3 0 0 1-3-3v-2"/></svg>',
    lk: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    bm: '<svg viewBox="0 0 24 24"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    sh: '<svg viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5"/></svg>',
  };
  const lk = seg(t, 1.0, 1.35), words = 'college students thank me later'.split(' ');
  const wd = words.map((w, i) => { const k = seg(t, 1.62 + i * 0.13, 1.8 + i * 0.13);
    return `<i>${w}${k > 0 ? `<b style="position:absolute;left:50%;top:-15px;transform:translateX(-50%) scale(${f(0.5 + 0.5 * back(k))});opacity:${f(k)};background:${YL};color:#000;font-size:9px;font-weight:800;border-radius:6px;padding:0 4px;line-height:13px">${i + 1}</b><b style="position:absolute;left:0;right:0;bottom:-2px;height:2px;background:${YL};opacity:${f(k)}"></b>` : ''}</i>`; }).join(' ');
  const vk = seg(t, 2.45, 2.7), bk = seg(t, 3.25, 3.5);
  const ring = k => k > 0 ? `box-shadow:0 0 0 ${f(1.6 * k)}px ${YL};color:#fff;background:rgba(255,201,40,${f(.14 * k)})` : '';
  return `<div class="tw"><div class="card2"><div class="hd2"><div class="av"></div><div><div class="nm">abhinav (e/acc)
    <svg class="ck" viewBox="0 0 24 24"><path fill="#1d9bf0" d="M12 1.8l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 22.2l-2.6-1.9-3.2.1-1-3L2.6 15.5l1-3-1-3 2.6-1.9 1-3 3.2.1z"/><path d="M8 12.2l2.7 2.6L16.2 9" stroke="#fff" stroke-width="2.2" fill="none"/></svg><i class="af"></i></div>
    <div class="hn">@AbhinavXJ</div></div><div class="dots2">···</div></div>
    <div class="tx">${wd}</div>
    <span class="lk" style="background:linear-gradient(90deg,rgba(29,155,240,.22) ${f(lk * 100)}%,transparent ${f(lk * 100)}%);border-radius:4px;padding:0 3px;margin-left:-3px">jellykit.site</span>
    <div class="meta">5:29 AM · Nov 30, 2026 · <span style="border-radius:6px;padding:1px 4px;${ring(vk)}"><b>65.8M</b> Views</span></div>
    <div class="row"><span>${ic2.rep}2.3K</span><span>${ic2.rt}28K</span><span>${ic2.lk}247K</span><span style="${ring(bk)}">${ic2.bm}1M</span><span>${ic2.sh}</span></div></div></div>`;
};
scene(0, 10.0, t => {
  let h = '';
  const up = smooth(seg(t, 4.75, 5.35)), ent = easeOut(seg(t, 0, 0.6));
  const s = lerp(2.4, 1.85, up) * (0.94 + 0.06 * ent), y = lerp(330, 210, up) + 60 * (1 - ent);
  h += `<div style="position:absolute;left:${f(540 - 195 * s)}px;top:${f(y)}px;transform:scale(${f(s)});transform-origin:0 0;opacity:${f(ent)};filter:drop-shadow(0 40px 60px rgba(20,15,0,.3))">${tweet(t)}</div>`;
  // stat tiles
  const out = smooth(seg(t, 4.7, 5.1));
  const v = pop(t, 2.4), b = pop(t, 3.2);
  const vn = 65.8 * easeOut(seg(t, 2.45, 3.2)), bn = 1.0 * easeOut(seg(t, 3.25, 4.0));
  h += at(290, 1180, `<div class="card" style="position:relative;width:440px;height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center">
     ${ic(I.eye, 64, MUT, 2)}<div class="ltr" style="font-size:110px;font-weight:700;letter-spacing:-3px;line-height:1.05">${num(vn, 1)}M</div><div style="font-size:36px;color:${MUT}">views</div></div>`, { o: v.o * (1 - out), s: v.s, rot: -3 });
  h += at(790, 1180, `<div class="card" style="position:relative;width:440px;height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:${YL};box-shadow:0 34px 80px rgba(242,183,5,.45)">
     ${ic(I.bm, 64, INK, 2.2)}<div class="ltr" style="font-size:120px;font-weight:700;letter-spacing:-3px;line-height:1.05">${bn >= 0.995 ? '1M' : num(bn * 1000, 0) + 'K'}</div><div style="font-size:36px;font-weight:700">saves</div></div>`, { o: b.o * (1 - out), s: b.s * (1 + 0.04 * Math.sin(seg(t, 3.5, 4.5) * Math.PI)), rot: 3 });
  // informatique
  const inf = pop(t, 5.8);
  h += at(540, 780, chip(`${ic(I.code, 50, YL, 2.6)}informatique`, INK, '#fff', 54), { o: inf.o * (1 - seg(t, 9.6, 9.95)), s: inf.s });
  // the link becomes a URL bar
  const u = pop(t, 6.5, 0.5);
  h += at(540, 980, `<div class="card" style="position:relative;width:860px;height:130px;border-radius:65px;display:flex;align-items:center;gap:24px;padding:0 40px;box-sizing:border-box;box-shadow:0 30px 70px rgba(40,30,10,.18),0 0 0 4px ${YL}">
     ${ic(I.lock, 46, GRN, 2.4)}<span class="ltr" style="font-size:62px;font-weight:700">jellykit<span style="color:${MUT}">.site</span></span><span style="margin-left:auto">${ic(I.globe, 46, MUT, 2)}</span></div>`, { o: u.o * (1 - seg(t, 9.6, 9.95)), s: u.s });
  // a week of lost hours
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const wk = pop(t, 7.2);
  let row = '';
  days.forEach((d, i) => { const k = seg(t, 8.0 + i * 0.19, 8.25 + i * 0.19);
    row += `<div style="width:110px;height:150px;border-radius:26px;background:${k > 0 ? INK : '#fff'};box-shadow:0 14px 34px rgba(40,30,10,.12),0 0 0 2px #ebe6da;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;transform:scale(${f(0.9 + 0.1 * back(k))})">
      <span style="font-size:36px;font-weight:700;color:${k > 0 ? '#fff' : MUT}">${d}</span><span style="opacity:${f(0.25 + 0.75 * k)}">${ic(I.clock, 44, k > 0 ? YL : '#c9c2b2', 2.4)}</span></div>`; });
  h += at(540, 1330, `<div class="ltr" style="display:flex;gap:16px">${row}</div>`, { o: wk.o * (1 - seg(t, 9.6, 9.95)), s: wk.s });
  return h;
});

// 2 · the site: phone + floating proof cards
scene(10.0, 16.4, t => {
  let h = '';
  const e = easeOut(seg(t, 10.0, 10.6));
  const scroll = 120 * smooth(seg(t, 11.0, 16.2));
  h += at(540, 905 + 160 * (1 - e), phone('home', 600, scroll), { o: e, s: 0.95 + 0.05 * e });
  const glow = seg(t, 10.7, 11.0) * (1 - seg(t, 11.5, 11.9));
  if (glow > 0) h += at(540, 905, `<div style="width:610px;height:1276px;border-radius:84px;box-shadow:0 0 0 8px ${YL},0 0 60px rgba(255,201,40,.7)"></div>`, { o: glow });
  const a = pop(t, 12.2), n = Math.round(548 * easeOut(seg(t, 12.25, 13.1)));
  h += at(215, 640, `<div class="card" style="position:relative;width:360px;height:280px;display:flex;flex-direction:column;align-items:center;justify-content:center">
     <div class="ltr" style="font-size:132px;font-weight:700;letter-spacing:-4px;line-height:1">${n}</div><div style="font-size:38px;color:${MUT};margin-top:8px">free tools</div></div>`, { o: a.o, s: a.s, rot: -5 });
  const fr = pop(t, 13.2);
  h += at(880, 520, chip('FREE · فابور', Y, INK, 50), { o: fr.o, s: fr.s, rot: 6 });
  const ns = pop(t, 13.75);
  h += at(830, 1000, chip(`${ic(I.userx, 46, RED, 2.2)}No sign-up`, '#fff', INK, 46), { o: ns.o, s: ns.s, rot: 3 });
  const ni = pop(t, 15.3);
  h += at(250, 1260, chip(`${ic(I.dl, 46, RED, 2.2)}No install`, '#fff', INK, 46), { o: ni.o, s: ni.s, rot: -3 });
  return h;
});

// mystery card (teaser + reveal)
const mystery = (t, x, y, s, o, open = 0) => {
  const sh = Math.sin(t * 38) * 5 * Math.max(0, 1 - Math.abs(t - 18.3) * 2.5) + Math.sin(t * 38) * 4 * Math.max(0, 1 - Math.abs(t - 37.3) * 2.5);
  const reg = { x: 14, y: 248, w: 362, h: 436 };
  return at(x, y, `<div class="card" style="position:relative;width:640px;height:820px;overflow:hidden">
    <div style="position:absolute;left:40px;top:40px;filter:blur(${f(18 * (1 - open))}px);opacity:.9">${crop('latexpdf', reg, 560)}</div>
    <div style="position:absolute;inset:0;background:rgba(246,244,238,${f(0.55 * (1 - open))})"></div>
    <div style="position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) translateY(${f(-open * 80)}px);opacity:${f(1 - open)}">${ic(I.lock, 170, INK, 1.8)}</div>
    <div style="position:absolute;left:50%;top:70%;transform:translate(-50%,-50%);font-size:150px;font-weight:700;color:${Y};opacity:${f(1 - open)}">?</div></div>`, { o, s, rot: sh * 0.4 });
};
scene(16.4, 19.3, t => {
  const p = pop(t, 16.45, 0.5);
  let h = mystery(t, 540, 900, p.s, p.o);
  const b = pop(t, 17.3);
  h += at(820, 560, `<div style="width:150px;height:150px;border-radius:40px;background:${YL};display:flex;align-items:center;justify-content:center;box-shadow:0 24px 50px rgba(242,183,5,.5)">${ic(I.bm, 84, INK, 2.2)}</div>`, { o: b.o, s: b.s, rot: 8 });
  const l = pop(t, 18.2);
  h += at(540, 1400, chip(`${ic(I.clock, 46, YL, 2.4)}<span class="rtl">فالأخير</span>`, INK, '#fff', 48), { o: l.o, s: l.s });
  return h;
});

// 3 · CODE
const deck = (t, cards) => { // cards: [t0, html] — newest in front, older ones step back
  let h = '';
  cards.forEach(([t0, html, y = 1010], i) => {
    if (t < t0 - 0.02) return;
    const e = easeOut(seg(t, t0, t0 + 0.5));
    const nx = cards.filter(c => c[0] > t0 && t >= c[0]).length, back1 = nx ? smooth(seg(t, cards[i + 1][0], cards[i + 1][0] + 0.5)) : 0;
    const depth = Math.max(0, nx - 1) + back1;
    if (depth > 1.9) return;
    h += at(540, y + 220 * (1 - e) - 70 * depth, html, { o: e * (1 - 0.45 * clamp(depth)) * (depth > 1 ? 2 - depth : 1), s: (0.94 + 0.06 * e) * (1 - 0.08 * depth), st: `filter:brightness(${f(1 - 0.15 * clamp(depth))})` });
  });
  return h;
};
const seqAt = (t, seq) => { let n = seq[0][1]; for (const [t0, x] of seq) if (t >= t0) n = x; return n; };
scene(19.3, 25.36, t => {
  let h = sec('01', 'Code', 'كتكودي؟', t, 19.3);
  const d = pop(t, 19.55), n = Math.round(134 * easeOut(seg(t, 19.6, 20.3)));
  h += at(740, 330, chip(`${glyph('{ }', INK)}Developer · <span class="ltr">${n} tools</span>`, YL, INK, 36), { o: d.o, s: d.s, rot: 3 });
  const rg = { x: 0, y: 30, w: 390, h: 270 }, W = 940;
  const rf = seqAt(t, [[20.1, 'regex00'], [20.3, 'regex03'], [20.5, 'regex06'], [20.7, 'regex09'], [20.9, 'regex12'], [21.05, 'regex15'], [21.15, 'regex17']]);
  const regex = win('Regex Tester', glyph('.*'), crop(rf, rg, W, mark(man.regex17.rects.d1, rg, W, seg(t, 21.2, 21.45))), W);
  const jg = { x: 0, y: 35, w: 390, h: 235 };
  const json = win('JSON Formatter', glyph('{ }'), crop(t < 21.9 ? 'json0' : 'json1', jg, W), W);
  const dg = { x: 0, y: 505, w: 390, h: 250 };
  const diff = win('Diff Checker', glyph('±', '#86efac'), crop('diff', dg, W, mark({ x: 316, y: 518, w: 66, h: 24 }, dg, W, seg(t, 23.85, 24.1)) + mark({ x: 12, y: 548, w: 366, h: 124 }, dg, W, seg(t, 24.35, 24.6))), W);
  h += deck(t, [[20.1, regex], [21.5, json], [22.6, diff]]);
  const bug = pop(t, 23.8);
  h += at(830, 640, chip(`${ic(I.bug, 48, '#fff', 2)}<span class="rtl">الغالط</span>`, RED, '#fff', 48), { o: bug.o, s: bug.s, rot: 5 });
  return h;
});

// 4 · DATABASE
scene(25.36, 29.69, t => {
  let h = sec('02', 'Base de données', '', t, 25.36);
  const W = 940;
  const outS = smooth(seg(t, 27.2, 27.6));
  const i1 = pop(t, 25.85), i2 = pop(t, 26.35);
  const inR = { x: 0, y: 100, w: 390, h: 50 }, outR = { x: 0, y: 458, w: 390, h: 250 };
  h += at(540, 560 - 200 * outS, win('SQL Formatter', ic(I.db, 30, '#c4b5fd', 2), crop('sql', inR, W), W, { loc: false }), { o: i1.o * (1 - outS), s: i1.s });
  h += at(540, 720 - 200 * outS, `<div style="width:90px;height:90px;border-radius:50%;background:${YL};display:flex;align-items:center;justify-content:center">${ic('<path d="M12 4v16M6 14l6 6 6-6"/>', 50, INK, 2.6)}</div>`, { o: i2.o * (1 - outS), s: i2.s });
  h += at(540, 1110 - 200 * outS, win('Formatted', ic(I.check, 30, '#86efac', 3), crop('sql', outR, W), W), { o: i2.o * (1 - outS), s: i2.s });
  const m = pop(t, 27.3, 0.5), mr = { x: 0, y: 445, w: 390, h: 320 };
  const rev = seg(t, 27.9, 29.0), sc = W / 390;
  const mask = `<div style="position:absolute;left:0;right:0;bottom:0;height:${f((1 - rev) * (mr.h - 40) * sc)}px;background:#151515"></div>`;
  h += at(540, 1000 + 120 * (1 - m.k), win('Mock Data Generator', ic(I.db, 30, '#c4b5fd', 2), crop('mock', mr, W, mask), W), { o: m.o, s: m.s });
  const tb = pop(t, 28.6);
  h += at(820, 560, chip(`<span class="ltr">tables</span> ✓`, YL, INK, 46), { o: tb.o, s: tb.s, rot: 4 });
  return h;
});

// 5 · NETWORK & ARCHI
scene(29.69, 35.5, t => {
  let h = sec('03', 'Réseau & Archi', '', t, 29.69);
  const W = 940;
  const outS = smooth(seg(t, 31.75, 32.1));
  const ip = '192.168.1.10/24', typed = ip.slice(0, Math.floor(seg(t, 29.9, 30.7) * ip.length + 0.999));
  const s1 = pop(t, 29.8);
  h += at(540, 520, chip(`${ic(I.net, 46, YL, 2)}<span class="mono ltr">${typed}<span style="opacity:${t % 0.8 < 0.4 ? 1 : 0}">|</span></span>`, INK, '#fff', 50), { o: s1.o * (1 - outS), s: s1.s });
  const sr = { x: 0, y: 238, w: 390, h: 260 };
  const sub = win('Subnet / CIDR Calculator', ic(I.net, 30, '#c4b5fd', 2), crop('subnet2', sr, W, mark({ x: 22, y: 250, w: 346, h: 32 }, sr, W, seg(t, 30.9, 31.15)) + mark({ x: 22, y: 462, w: 346, h: 32 }, sr, W, seg(t, 31.3, 31.55))), W);
  h += at(540, 1060 + 100 * (1 - easeOut(seg(t, 30.0, 30.5))), sub, { o: seg(t, 30.0, 30.3) * (1 - outS), s: 1 - 0.05 * outS });
  // number base
  const b = pop(t, 31.9, 0.5), v = seqAt(t, [[31.9, '2'], [32.15, '20'], [32.4, '202'], [32.65, '2026']]);
  h += at(540, 520, `<div class="card" style="position:relative;width:520px;height:170px;display:flex;align-items:center;justify-content:center;gap:24px">
     <span style="font-size:34px;color:${MUT}">Decimal</span><span class="mono ltr" style="font-size:92px;font-weight:700">${v}</span></div>`, { o: b.o, s: b.s });
  const br = { x: 0, y: 285, w: 390, h: 185 };
  const bw = win('Number Base Converter', glyph('01', '#86efac'), crop('base' + v, br, W, mark(man.base2026.rects.binv, br, W, seg(t, 34.0, 34.25)) + mark(man.base2026.rects.hexv, br, W, seg(t, 34.5, 34.75))), W);
  h += at(540, 880, bw, { o: b.o, s: b.s });
  const c1 = pop(t, 34.0), c2 = pop(t, 34.5);
  h += at(540, 1230, chip(`<span style="color:${MUT};font-size:34px">binary</span><span class="mono ltr">11111101010</span>`, '#fff', INK, 56), { o: c1.o, s: c1.s, rot: -2 });
  h += at(540, 1400, chip(`<span style="color:#5c4a00;font-size:34px">hex</span><span class="mono ltr">7ea</span>`, YL, INK, 56), { o: c2.o, s: c2.s, rot: 2 });
  return h;
});

// 6 · the bonus: LaTeX Editor
scene(35.5, 42.38, t => {
  let h = '';
  const open = smooth(seg(t, 37.5, 37.9)), m = pop(t, 35.55, 0.5);
  if (open < 1) h += mystery(t, 540, 900, m.s * (1 + 0.1 * open), m.o * (1 - open), open);
  const tk = easeOut(seg(t, 37.55, 38.1));
  h += `<div class="sec" style="opacity:${f(tk)};transform:translateY(${f(30 * (1 - tk))}px)"><span class="n">BONUS</span><h2>LaTeX Editor</h2></div>`;
  const ph = easeOut(seg(t, 37.7, 38.3)), pdf = smooth(seg(t, 40.45, 40.8));
  const lf = seqAt(t, [[35.5, 'latex0'], [38.81, 'latexT8'], [39.1, 'latexT14'], [39.4, 'latexT22']]);
  const sw = 492, sc = sw / 390;
  const scr2 = `<img src="cap/${man.latexpdf.file}" style="position:absolute;left:0;top:0;width:${sw}px;opacity:${f(pdf)}">`;
  h += at(lerp(540, 380, pdf), 1000 + 200 * (1 - ph), phone(lf, 520, 0, scr2), { o: ph, s: lerp(1, 0.9, pdf) });
  const z = pop(t, 39.4);
  const tr = { x: 0, y: 452, w: 260, h: 40 };
  h += at(560, 1090, `<div class="card" style="position:relative;padding:18px;background:#1b1b1b;box-shadow:0 30px 70px rgba(20,15,0,.4),0 0 0 5px ${YL}">${crop('latexT22', tr, 820)}</div>`, { o: z.o * (1 - pdf), s: z.s });
  const pp = pop(t, 41.15, 0.5), reg = { x: 14, y: 248, w: 362, h: 436 };
  h += at(720, 960, `<div class="card" style="position:relative;padding:16px">${crop('latexpdf', reg, 560)}</div>`, { o: pp.o, s: pp.s, rot: 4 });
  const ok = pop(t, 41.5);
  h += at(760, 1440, chip(`${ic(I.check, 44, '#fff', 3)}PDF · 0 errors`, GRN, '#fff', 44), { o: ok.o, s: ok.s, rot: -3 });
  return h;
});

// 7 · privacy: everything stays in the browser
scene(42.38, 47.05, t => {
  let h = '';
  const c = pop(t, 42.4, 0.5);
  const tile = (icon, lbl, bg, fg, badge = '') => `<div style="position:relative;width:330px;height:360px;border-radius:34px;background:${bg};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px">
    ${ic(icon, 140, fg, 1.6)}<div class="ltr" style="font-size:40px;font-weight:700;color:${fg}">${lbl}</div>${badge}</div>`;
  const lb = pop(t, 43.2);
  const loc = `<div style="position:absolute;top:24px;right:24px;transform:scale(${f(lb.s)});opacity:${f(lb.o)};background:#123d23;color:#4ade80;font-size:28px;font-weight:700;padding:4px 18px 8px;border-radius:20px">● Local</div>`;
  const blk = pop(t, 45.0);
  const strike = seg(t, 45.7, 46.1);
  let inner = `<div class="ltr" style="position:absolute;left:50px;top:70px">${tile(I.laptop, 'browser', INK, '#fff', loc)}</div>
    <div class="ltr" style="position:absolute;right:50px;top:70px;opacity:${f(1 - 0.45 * strike)}">${tile(I.server, 'serveur', '#f1eee6', '#a39e90')}</div>
    <div style="position:absolute;left:380px;right:380px;top:250px;border-top:6px dashed #d8d2c3"></div>
    <div style="position:absolute;left:50%;top:250px;transform:translate(-50%,-50%) scale(${f(blk.s)});opacity:${f(blk.o)};width:110px;height:110px;border-radius:50%;background:${RED};display:flex;align-items:center;justify-content:center;box-shadow:0 16px 40px rgba(229,72,77,.45)">${ic(I.x, 64, '#fff', 3.2)}</div>
    <div style="position:absolute;right:120px;top:240px;width:${f(220 * strike)}px;height:8px;background:${RED};border-radius:4px;transform:rotate(-35deg);transform-origin:0 50%"></div>`;
  // files try to leave and bounce back
  for (let i = 0; i < 3; i++) {
    const t0 = 44.0 + i * 0.3, go = seg(t, t0, t0 + 0.7), ret = seg(t, 45.0 + i * 0.1, 45.6 + i * 0.1);
    const dx = 330 * easeOut(go) * (1 - easeOut(ret)) * (go > 0 ? 1 : 0);
    if (t >= 43.9) inner += `<div style="position:absolute;left:${f(300 + dx)}px;top:${f(170 + i * 70)}px;opacity:${f(seg(t, 43.9, 44.1))}">${ic(I.file, 62, YL, 2.4)}</div>`;
  }
  h += at(540, 830, `<div class="card" style="position:relative;width:940px;height:500px">${inner}</div>`, { o: c.o, s: c.s });
  const nl = pop(t, 45.75);
  h += at(540, 1260, chip(`${ic(I.lock, 46, GRN, 2.4)}Nothing leaves this device`, '#fff', INK, 46), { o: nl.o, s: nl.s });
  return h;
});

// 8 · not a VS Code replacement — a time saver
const TOOLS = ['Regex Tester', 'JSON Formatter', 'Diff Checker', 'SQL Formatter', 'Mock Data Generator', 'Subnet / CIDR Calculator', 'Number Base Converter', 'LaTeX Editor',
  'JWT Decoder', 'UUID Generator', 'Base64', 'Hash Generator', 'YAML Formatter', 'Timestamp Converter', 'CSV Studio', 'Markdown Editor', 'Merge PDF', 'Image Compressor',
  'Password Generator', 'Unit Converter', 'Word Counter', 'QR Generator', 'Color Picker', 'URL Encoder'];
scene(47.05, 51.59, t => {
  let h = '';
  const a = pop(t, 47.1), vs = pop(t, 47.9), out = smooth(seg(t, 48.45, 48.85));
  h += at(300, 760 - 200 * out, `<div class="card" style="position:relative;width:380px;height:380px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
     <div style="width:150px;height:150px;border-radius:36px;background:#1f6feb;display:flex;align-items:center;justify-content:center">${ic(I.code, 96, '#fff', 2.4)}</div><div class="ltr" style="font-size:52px;font-weight:700">VS Code</div></div>`, { o: vs.o * (1 - out), s: vs.s, rot: -4 });
  h += at(780, 760 - 200 * out, `<div class="card" style="position:relative;width:380px;height:380px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:${INK}">
     <div class="ltr" style="font-size:96px;font-weight:700;color:${YL};line-height:1">548</div><div class="ltr" style="font-size:44px;font-weight:700;color:#fff">quick tools</div></div>`, { o: a.o * (1 - out), s: a.s, rot: 4 });
  const ne = pop(t, 47.95);
  h += at(540, 760 - 200 * out, `<div style="width:120px;height:120px;border-radius:50%;background:${YL};display:flex;align-items:center;justify-content:center;font-size:84px;font-weight:700;padding-bottom:12px;box-sizing:border-box">≠</div>`, { o: ne.o * (1 - out), s: ne.s });
  // a calm wall of real tool names
  const wall = seg(t, 48.5, 48.9);
  if (wall > 0) {
    let rows = '';
    for (let r = 0; r < 6; r++) {
      const list = TOOLS.slice((r * 4) % TOOLS.length).concat(TOOLS).slice(0, 9);
      const dx = (r % 2 ? -1 : 1) * (t - 48.5) * 60 - 300;
      rows += `<div class="ltr" style="display:flex;gap:18px;white-space:nowrap;transform:translateX(${f(dx)}px);margin-bottom:22px">${list.map((n, j) => `<span style="display:inline-block;background:${(r + j) % 5 === 0 ? YL : '#fff'};color:${INK};font-size:38px;font-weight:700;padding:12px 30px 18px;border-radius:40px;box-shadow:0 10px 26px rgba(40,30,10,.1),0 0 0 2px #ebe6da">${n}</span>`).join('')}</div>`;
    }
    h += `<div style="position:absolute;left:0;right:0;top:420px;opacity:${f(wall)};-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)">${rows}</div>`;
    const ck = pop(t, 49.3, 0.5);
    h += at(540, 1290, chip(`${ic(I.clock, 52, YL, 2.4)}<span class="rtl">الوقت ديالك</span>`, INK, '#fff', 52), { o: ck.o, s: ck.s });
  }
  return h;
});

// 9 · the official link
scene(51.59, 54.35, t => {
  let h = '';
  const u = pop(t, 51.62, 0.5), url = 'jellykit.site', typed = url.slice(0, Math.floor(seg(t, 51.8, 52.45) * url.length + 0.999));
  h += at(540, 800, `<div class="card" style="position:relative;width:900px;height:150px;border-radius:75px;display:flex;align-items:center;gap:26px;padding:0 46px;box-sizing:border-box;box-shadow:0 34px 80px rgba(40,30,10,.18),0 0 0 ${f(5 * seg(t, 52.45, 52.7))}px ${YL}">
     ${ic(I.lock, 54, GRN, 2.4)}<span class="ltr" style="font-size:76px;font-weight:700">${typed}<span style="opacity:${t % 0.8 < 0.4 && typed.length < url.length ? 1 : 0}">|</span></span></div>`, { o: u.o, s: u.s * (1 + 0.05 * back(seg(t, 52.45, 52.75)) - 0.05 * seg(t, 52.45, 52.75)) });
  const of = pop(t, 52.55);
  h += at(540, 1010, chip(`${ic(I.check, 44, '#fff', 3)}<span class="ltr">Official · by @AbhinavXJ</span>`, GRN, '#fff', 42), { o: of.o, s: of.s });
  return h;
});

// 10 · CTA
scene(54.35, 99, t => {
  let h = '';
  const c = pop(t, 54.4, 0.5), word = 'informatique', typed = word.slice(0, Math.floor(seg(t, 55.5, 56.4) * word.length + 0.999) * (t >= 55.5 ? 1 : 0));
  h += at(540, 760, `<div class="card" style="position:relative;width:920px;height:500px">
    <div class="ltr" style="display:flex;align-items:center;gap:22px;padding:40px 44px 18px"><div style="width:84px;height:84px;border-radius:50%;background:${INK};color:${YL};font-size:44px;font-weight:700;display:flex;align-items:center;justify-content:center">A</div>
      <div style="font-size:40px;font-weight:700">anass.savvy</div><div style="margin-left:auto;font-size:30px;color:${MUT}">Comments</div></div>
    <div class="rtl" style="padding:0 44px;font-size:38px;color:#4b463c">كتب الكلمة ونصيفط ليك كيفاش تستعمل هاد الأدوات</div>
    <div class="ltr" style="position:absolute;left:44px;right:44px;bottom:44px;display:flex;align-items:center;gap:18px;border:3px solid ${typed ? Y : '#e2dccd'};border-radius:50px;padding:16px 28px">
      ${ic(I.chat, 44, Y, 2)}<span style="font-size:50px;font-weight:700">${typed}<span style="opacity:${t % 0.8 < 0.4 ? 1 : 0};color:${Y}">|</span></span>
      <span style="margin-left:auto;background:${typed.length === word.length ? INK : '#e2dccd'};color:#fff;font-size:30px;font-weight:700;padding:8px 26px 12px;border-radius:30px">Post</span></div></div>`, { o: c.o, s: c.s });
  const big = pop(t, 56.5, 0.5);
  h += at(540, 1200, chip(`${ic(I.chat, 90, INK, 2)}<span class="ltr">informatique</span>`, YL, INK, 96, 'padding:20px 60px 32px;box-shadow:0 30px 70px rgba(242,183,5,.45)'), { o: big.o, s: big.s });
  const dm = pop(t, 61.4);
  h += at(540, 1400, chip(`${ic(I.dm, 44, YL, 2.2)}<span class="ltr">DM</span>`, INK, '#fff', 46), { o: dm.o, s: dm.s, rot: -3 });
  return h;
});

// ---------- captions (black pill, word by word, key words yellow) ----------
const CAPW = [];
function buildCaps() {
  for (let i = 0; i < CAPS.length; i++) {
    const [t0, txt] = CAPS[i], t1 = i + 1 < CAPS.length ? CAPS[i + 1][0] : CAP_END;
    const raw = txt.split(' ').map(w => ({ k: w.startsWith('*'), w: w.replace(/^\*/, '') }));
    const lat = w => /^[A-Za-z0-9.?éè]+$/.test(w);
    const words = [];
    for (const w of raw) { const p = words[words.length - 1]; if (p && lat(p.w) && lat(w.w)) { p.w += ' ' + w.w; p.k = p.k || w.k; } else words.push({ ...w }); }
    const span = Math.min(t1 - t0, 0.25 + 0.12 * txt.length) * 0.85, tot = words.reduce((a, w) => a + w.w.length + 2, 0);
    let acc = 0; words.forEach(w => { w.t = t0 + span * acc / tot; acc += w.w.length + 2; });
    CAPW.push({ t0, t1: Math.min(t1, t0 + 3), words });
  }
}
function captions(o) {
  const c = CAPW.find(x => o >= x.t0 && o < x.t1); if (!c) return '';
  const age = o - c.t0;
  return `<div class="wcap" style="transform:translateX(-50%) scale(${f(0.88 + 0.12 * back(age / 0.2))})">` + c.words.map(w => {
    const vis = o >= w.t - 0.01, lat = /[A-Za-z0-9]/.test(w.w);
    return `<span class="${w.k ? 'k' : ''}" dir="${lat ? 'ltr' : 'rtl'}" style="${vis ? '' : 'display:none'}">${w.w}</span>`; }).join('') + '</div>';
}

// ---------- sound ----------
const EV0 = [[0.05, 'whoosh'], [1.0, 'click'], [1.62, 'pop'], [2.4, 'pop'], [3.2, 'ding'], [5.8, 'pop'], [6.5, 'whoosh'], [8.0, 'click'], [10.0, 'whoosh'], [10.7, 'pop'], [12.2, 'pop'], [13.2, 'pop'], [13.75, 'pop'], [15.3, 'pop'],
  [16.45, 'whoosh'], [17.3, 'pop'], [18.2, 'slam'], [19.3, 'whoosh'], [19.55, 'pop'], [20.1, 'whoosh'], [20.5, 'click'], [20.9, 'click'], [21.2, 'pop'], [21.5, 'whoosh'], [22.6, 'whoosh'], [23.8, 'alert'],
  [25.36, 'whoosh'], [26.35, 'pop'], [27.3, 'whoosh'], [28.6, 'pop'], [29.69, 'whoosh'], [30.0, 'click'], [30.9, 'pop'], [31.3, 'pop'], [31.9, 'whoosh'], [32.15, 'click'], [32.4, 'click'], [32.65, 'click'], [34.0, 'pop'], [34.5, 'pop'],
  [35.55, 'whoosh'], [37.55, 'beam'], [39.4, 'pop'], [40.45, 'whoosh'], [41.15, 'pop'], [41.5, 'ding'], [42.4, 'whoosh'], [43.2, 'pop'], [44.0, 'whoosh'], [45.0, 'slam'], [45.75, 'pop'],
  [47.1, 'whoosh'], [47.9, 'pop'], [48.5, 'whoosh'], [49.3, 'pop'], [51.62, 'whoosh'], [51.9, 'click'], [52.2, 'click'], [52.55, 'ding'], [54.4, 'whoosh'], [55.7, 'click'], [56.0, 'click'], [56.5, 'pop'], [61.4, 'pop']];
const EV = EV0.map(([o, type]) => ({ t: +(o / K).toFixed(3), type }));

let dyn, cap, keep = [];
export const film = {
  duration: DUR, events: EV,
  async init(d, c) {
    dyn = d; cap = c;
    man = await (await fetch('cap/manifest.json')).json();
    keep = await Promise.all([...Object.keys(man).map(k => 'cap/' + man[k].file), 'cap/avatar.png'].map(src => { const im = new Image(); im.src = src; return im.decode().then(() => im, () => im); }));
    buildCaps();
  },
  renderAt(t) {
    const o = t * K; let h = '';
    for (const s of SC) { if (o < s.a - 0.001 || o >= s.b + 0.25) continue;
      const k = Math.min(s.a === 0 ? 1 : smooth(seg(o, s.a, s.a + 0.3)), 1 - smooth(seg(o, s.b - 0.05, s.b + 0.25)));
      if (k <= 0) continue;
      h += `<div style="position:absolute;inset:0;opacity:${f(k)};transform:translateY(${f((1 - k) * (o < s.a + 0.3 ? 40 : -40))}px)">${s.fn(o)}</div>`; }
    dyn.innerHTML = h; cap.innerHTML = captions(o);
  },
};
