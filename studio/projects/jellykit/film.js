// Jellykit reel. All timings below are in ORIGINAL voice seconds (raw-voice.mp3); the final voice is atempo 1.07.
const K = 1.07, VOICE_END = 58.331, DUR = 59.2;
const f = v => (+v).toFixed(2);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = x => (x = clamp(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = x => { x = clamp(x); const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const S0 = 1080 / 390, FOCUS_Y = 880;

// ---------- captions: [orig start, words]  (*word = yellow key word)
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

// ---------- shots. cam: [t, cx, cy, z] in page px; boxes: [t, rect|key, tEnd?]; seq: [[t, file]]
const R = (x, y, w, h) => ({ x, y, w, h });
const SHOTS = [
  { t: 0, src: 'tweet', cam: [[0, 195, 118, .84], [2.3, 195, 118, .9], [2.6, 250, 150, 1.75], [3.2, 250, 150, 1.8], [3.55, 300, 178, 1.95], [4.6, 300, 178, 2.0], [5.1, 195, 118, .95], [6.4, 195, 118, 1.0], [6.75, 80, 92, 2.7], [9.95, 80, 92, 3.1]],
    boxes: [[1.0, 'lk', 2.45], [1.6, 'tx', 2.45], [2.55, 'views', 4.8], [3.45, 'bm', 4.8], [6.8, 'lk']] },
  { t: 10.0, src: 'home', cam: [[10.0, 195, 330, 1.0], [11.4, 195, 300, 1.12], [11.85, 130, 440, 1.5], [13.5, 135, 445, 1.6], [13.95, 180, 486, 1.9], [15.3, 180, 486, 2.0], [16.35, 195, 420, 1.3]],
    boxes: [[10.75, 'hero', 11.6], [12.2, 'n548', 13.7], [13.8, 'nosign']] },
  { t: 16.4, src: 'latexpdf', blur: [[16.4, 26], [18.1, 26], [18.5, 44]], cam: [[16.4, 195, 470, 1.0], [18.1, 195, 470, 1.15], [19.25, 195, 470, .72]], fx: 'tease' },
  { t: 19.3, src: 'dev', cam: [[19.3, 195, 300, 1.05], [19.55, 150, 330, 1.35], [20.05, 118, 370, 1.7]], boxes: [[19.5, 't134']] },
  { t: 20.1, src: 'regex', seq: [[20.1, 'regex00'], [20.3, 'regex03'], [20.5, 'regex06'], [20.7, 'regex09'], [20.9, 'regex12'], [21.05, 'regex15'], [21.15, 'regex17']],
    cam: [[20.1, 195, 160, 1.5], [21.45, 195, 175, 1.62]], boxes: [[21.2, 'd1']], clicks: true },
  { t: 21.5, src: 'json', seq: [[21.5, 'json0'], [21.9, 'json1']], cam: [[21.5, 150, 230, 1.3], [21.95, 150, 230, 1.3], [22.55, 195, 180, 1.6]], boxes: [[21.6, 'title', 22.05]] },
  { t: 22.6, src: 'diff', cy: 480, cam: [[22.6, 165, 280, 1.15], [23.35, 165, 280, 1.2], [23.75, 300, 560, 1.6], [24.1, 300, 560, 1.65], [24.45, 195, 610, 1.0], [25.3, 195, 610, 1.08]], boxes: [[23.85, R(316, 518, 66, 24), 24.4], [24.5, R(12, 548, 366, 124)]] },
  { t: 25.36, src: 'sql', cam: [[25.36, 140, 200, 1.4], [26.35, 140, 200, 1.45], [26.8, 170, 530, 1.6], [27.25, 170, 530, 1.7]], boxes: [[26.9, R(60, 474, 212, 100)]] },
  { t: 27.3, src: 'mock', cam: [[27.3, 150, 200, 1.3], [27.9, 150, 200, 1.35], [28.35, 195, 520, 1.02], [29.65, 195, 520, 1.1]], boxes: [[28.6, R(14, 448, 362, 82)]] },
  { t: 29.69, src: 'subnet2', cam: [[29.69, 160, 330, 1.2], [30.85, 160, 330, 1.3], [31.25, 190, 450, 1.75], [31.85, 190, 450, 1.85]], boxes: [[30.9, R(22, 250, 346, 32), 31.25], [31.3, R(196, 466, 40, 30)]] },
  { t: 31.9, src: 'base', seq: [[31.9, 'base2'], [32.15, 'base20'], [32.4, 'base202'], [32.65, 'base2026']], clicks: true,
    cam: [[31.9, 195, 260, 1.35], [33.8, 195, 260, 1.4], [34.1, 220, 340, 1.9], [35.45, 220, 340, 2.05]], boxes: [[34.05, 'binv'], [34.55, 'hexv']] },
  { t: 35.5, src: 'latex', seq: [[35.5, 'latex0'], [38.81, 'latexT8'], [39.1, 'latexT14'], [39.4, 'latexT22']], clicks: true,
    blur: [[35.5, 26], [37.45, 26], [37.6, 0]], cam: [[35.5, 195, 420, .92], [37.45, 195, 420, 1.0], [37.75, 195, 330, 1.25], [38.7, 195, 330, 1.3], [39.0, 110, 465, 1.7], [40.45, 110, 465, 1.8]],
    boxes: [[39.42, R(12, 458, 196, 27)]], fx: 'flash37' },
  { t: 40.5, src: 'latexpdf', cy: 480, cam: [[40.5, 195, 470, 1.0], [41.15, 195, 470, 1.02], [41.75, 195, 470, 1.04], [42.3, 195, 380, 1.5]], boxes: [[41.2, R(14, 248, 362, 436), 41.8]] },
  { t: 42.38, src: 'home', cam: [[42.38, 195, 320, 1.2], [43.1, 195, 320, 1.25], [43.45, 215, 318, 2.0], [43.95, 215, 318, 2.1]], boxes: [[43.25, 'browser']] },
  { t: 44.0, src: 'latexpdf', cy: 350, cam: [[44.0, 195, 160, 1.4], [44.8, 195, 100, 1.12], [45.65, 195, 100, 1.15], [46.1, 120, 108, 1.7], [47.0, 120, 108, 1.8]], boxes: [[45.0, R(38, 62, 300, 60), 45.75], [46.15, R(40, 100, 156, 20)]] },
  { t: 47.05, src: 'dev', cam: [[47.05, 195, 470, 1.0], [51.55, 195, 2300, 1.0]], linear: true },
  { t: 51.59, src: 'home', cam: [[51.59, 195, 200, 1.2], [52.3, 195, 130, 1.5], [52.7, 245, 118, 2.4], [62.35, 245, 118, 2.7]], boxes: [[51.75, 'local', 52.45], [52.55, 'official']], dim: [[53.9, 0], [54.5, .86]] },
];
// stable framing: every screen sits still at full width, with only a slow, gentle push-in
const CY = { home: 330, dev: 380, json: 350 };
SHOTS.forEach((s, i) => {
  const tEnd = i + 1 < SHOTS.length ? SHOTS[i + 1].t : 62.35;
  if (s.src === 'tweet') s.cam = [[0, 195, 118, .95], [tEnd, 195, 118, 1.12]];
  else if (!s.linear) { const cy = s.cy || CY[s.src] || 400; s.cam = [[s.t, 195, cy, 1.0], [tEnd, 195, cy, 1.05]]; s.linear = true; }
});
const BIG = [[52.5, 'jellykit.site']];

let world, fx, cap, dim, imgs = {}, man, tw, twR = {}, CAPW = [], EV = [];

function buildCaps() {
  for (let i = 0; i < CAPS.length; i++) {
    const [t0, txt] = CAPS[i], t1 = i + 1 < CAPS.length ? CAPS[i + 1][0] : CAP_END;
    const raw = txt.split(' ').map(w => ({ k: w.startsWith('*'), w: w.replace(/^\*/, '') }));
    const lat = w => /^[A-Za-z0-9.?éè]+$/.test(w);
    const words = [];
    for (const w of raw) { const p = words[words.length - 1]; if (p && lat(p.w) && lat(w.w)) { p.w += ' ' + w.w; p.k = p.k || w.k; } else words.push({ ...w }); }
    const span = Math.min(t1 - t0, 0.25 + 0.12 * txt.length) * 0.85;
    const tot = words.reduce((a, w) => a + w.w.length + 2, 0);
    let acc = 0;
    words.forEach(w => { w.t = t0 + span * acc / tot; acc += w.w.length + 2; });
    CAPW.push({ t0, t1, words });
  }
}

function tweetHTML() {
  const ic = {
    rep: '<svg viewBox="0 0 24 24"><path d="M4 11.5a7.5 7.5 0 0 1 7.5-7.5h1a7.5 7.5 0 0 1 0 15H9l-4 3v-4.2A7.4 7.4 0 0 1 4 11.5z"/></svg>',
    rt: '<svg viewBox="0 0 24 24"><path d="M7 5 4 8l3 3M4 8h11a3 3 0 0 1 3 3v2M17 19l3-3-3-3M20 16H9a3 3 0 0 1-3-3v-2"/></svg>',
    lk: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    bm: '<svg viewBox="0 0 24 24"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    sh: '<svg viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5"/></svg>',
  };
  return `<div class="card" id="twcard"><div class="hd"><div class="av"></div><div><div class="nm">abhinav (e/acc)
    <svg class="ck" viewBox="0 0 24 24"><path fill="#1d9bf0" d="M12 1.8l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 22.2l-2.6-1.9-3.2.1-1-3L2.6 15.5l1-3-1-3 2.6-1.9 1-3 3.2.1z"/><path d="M8 12.2l2.7 2.6L16.2 9" stroke="#fff" stroke-width="2.2" fill="none"/></svg><i class="af"></i></div>
    <div class="hn">@AbhinavXJ</div></div><div class="dots">···</div></div>
    <div class="tx"><span id="tw-tx">college students thank me later</span></div>
    <span class="lk" id="tw-lk">jellykit.site</span>
    <div class="meta">5:29 AM · Nov 30, 2026 · <span id="tw-views"><b>65.8M</b> Views</span></div>
    <div class="row"><span>${ic.rep}2.3K</span><span>${ic.rt}28K</span><span>${ic.lk}247K</span><span id="tw-bm">${ic.bm}1M</span><span>${ic.sh}</span></div></div>`;
}

function rectOf(shot, key, file) {
  if (typeof key === 'object') return key;
  if (shot.src === 'tweet') return twR[key];
  const m = man[file]; const r = m && m.rects[key];
  if (key === 'hero') return R(14, 181, 94, 31);
  return r;
}

const shotAt = o => { let s = SHOTS[0]; for (const x of SHOTS) if (o >= x.t) s = x; return s; };
function seqFile(s, o) { if (!s.seq) return s.src; let fl = s.seq[0][1]; for (const [t, n] of s.seq) if (o >= t) fl = n; return fl; }
function interp(keys, o, lin) {
  if (o <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (o <= b[0]) { const p = lin ? clamp((o - a[0]) / (b[0] - a[0])) : ease((o - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * p); }
  }
  return keys[keys.length - 1].slice(1);
}

export const film = {
  duration: DUR,
  events: EV,
  async init() {
    world = document.getElementById('world'); fx = document.getElementById('fx'); cap = document.getElementById('cap'); dim = document.getElementById('dim');
    man = await (await fetch('cap/manifest.json')).json();
    const files = new Set();
    for (const s of SHOTS) { if (s.src === 'tweet') continue; if (s.seq) s.seq.forEach(([, n]) => files.add(n)); else files.add(s.src); }
    await Promise.all([...files].map(async n => {
      const im = new Image(); im.className = 'scr'; im.src = 'cap/' + man[n].file; world.appendChild(im); await im.decode(); imgs[n] = im;
    }));
    tw = document.createElement('div'); tw.id = 'tw'; tw.innerHTML = tweetHTML(); world.appendChild(tw); tw.style.display = 'block';
    const av = new Image(); av.src = 'cap/avatar.png'; await av.decode();
    const base = tw.getBoundingClientRect();
    for (const k of ['tx', 'lk', 'views', 'bm']) { const r = document.getElementById('tw-' + k).getBoundingClientRect(); twR[k] = R(r.left - base.left, r.top - base.top, r.width, r.height); }
    tw.style.display = 'none';
    buildCaps();
    // sound cues (real seconds)
    const ev = (o, type) => EV.push({ t: +(o / K).toFixed(3), type });
    SHOTS.forEach((s, i) => { if (i) ev(s.t - 0.05, 'whoosh'); (s.boxes || []).forEach(b => ev(b[0], 'pop')); if (s.clicks && s.seq) s.seq.slice(1).forEach(([t]) => ev(t, 'click')); });
    ev(0.05, 'whoosh'); ev(18.2, 'slam'); ev(37.55, 'beam'); ev(52.5, 'ding'); ev(55.5, 'pop'); ev(60.0, 'pop');
    EV.sort((a, b) => a.t - b.t);
  },
  renderAt(t) {
    const o = t * K, s = shotAt(o), dt = o - s.t;
    for (const n in imgs) imgs[n].style.display = 'none';
    tw.style.display = 'none';
    const XF = 0.4; // crossfade length (orig s)
    const place = (sh, oo, op, zi) => {
      const idx = SHOTS.indexOf(sh), tEnd = idx + 1 < SHOTS.length ? SHOTS[idx + 1].t : 99;
      // smoothed camera: gaussian average of the keyframed path, so moves start early and land softly
      let cx = 0, cy = 0, z = 0, wsum = 0;
      for (let k = -6; k <= 6; k++) {
        const ts = clamp(oo + k * 0.09, sh.t, tEnd), w = Math.exp(-k * k / 18);
        const [a1, b1, c1] = interp(sh.cam, ts, sh.linear); cx += a1 * w; cy += b1 * w; z += c1 * w; wsum += w;
      }
      cx /= wsum; cy /= wsum; z /= wsum;
      if (sh.src !== 'tweet' && z > 1) z = 1 + (z - 1) * 0.8;
      const d = oo - sh.t, ent = 1 - ease(d / (sh.t > 0 ? 0.6 : 0.8));
      z *= 1 + 0.03 * ent;
      if (sh.src !== 'tweet' && z >= 1) { const m = 540 / (S0 * z); cx = clamp(cx, m, 390 - m); }
      const Sc = S0 * z, X = 540 - cx * Sc, Y = FOCUS_Y - cy * Sc;
      let blur = sh.t === 0 ? 4 * ent : 0; if (sh.blur) blur += interp(sh.blur, oo)[0];
      const file = seqFile(sh, oo);
      const el = sh.src === 'tweet' ? tw : imgs[file];
      el.style.display = 'block'; el.style.zIndex = zi;
      el.style.transform = `translate(${f(X)}px,${f(Y)}px) scale(${(Sc / (sh.src === 'tweet' ? 1 : 4)).toFixed(4)})`;
      el.style.filter = blur > .2 ? `blur(${f(blur)}px)` : 'none';
      el.style.opacity = f(op);
      return { X, Y, Sc, file };
    };
    const { X, Y, Sc, file } = place(s, o, s.t === 0 ? clamp(dt / 0.5) : 1, 1);
    const si = SHOTS.indexOf(s);
    if (si > 0 && dt < XF) place(SHOTS[si - 1], o, 1 - ease(dt / XF), 2);
    // boxes
    let h = '';
    for (const [b0, key, b1] of (s.boxes || [])) {
      if (o < b0 || (b1 && o >= b1)) continue;
      const r = rectOf(s, key, file); if (!r) continue;
      const p = (o - b0) / 0.26, sc = 1.15 - 0.15 * back(p), pad = 7;
      const x = X + r.x * Sc - pad, y = Y + r.y * Sc - pad, w = r.w * Sc + 2 * pad, hh = r.h * Sc + 2 * pad;
      const op = clamp(p * 2.5) * (b1 ? clamp((b1 - o) / 0.12) : 1);
      h += `<div class="box" style="left:${f(x)}px;top:${f(y)}px;width:${f(w)}px;height:${f(hh)}px;opacity:${f(op)};transform:scale(${f(sc)})"></div>`;
    }
    // teaser fx
    if (s.fx === 'tease') {
      const p1 = clamp((o - 17.3) / 0.3), p2 = clamp((o - 18.2) / 0.3);
      if (p1 > 0) h += `<svg viewBox="0 0 24 24" style="position:absolute;left:${f(540 - 110)}px;top:${f(600)}px;width:220px;height:220px;opacity:${f(p1 * (1 - p2))};transform:scale(${f(0.6 + 0.4 * back(p1))})"><path d="M6 3h12v18l-6-4.2L6 21z" fill="#FFD60A" stroke="#000" stroke-width=".6"/></svg>`;
      if (p2 > 0) h += `<div class="big" style="top:520px;font-size:360px;line-height:1;opacity:${f(p2)};transform:scale(${f(0.5 + 0.5 * back(p2))})">?</div>`;
    }
    if (s.fx === 'flash37') { const p = (o - 37.55) / 0.35; if (p > 0 && p < 1) h += `<div style="position:absolute;inset:0;background:#fff;opacity:${f(0.55 * (1 - p))}"></div>`; }
    for (const [b0, txt] of BIG) if (o >= b0) {
      const p = (o - b0) / 0.35;
      h += `<div class="big" style="top:430px;font-size:136px;opacity:${f(clamp(p * 2))};transform:scale(${f(0.6 + 0.4 * back(p))})">${txt}</div>`;
    }
    fx.innerHTML = h;
    dim.style.opacity = s.dim ? f(interp(s.dim, o)[0]) : 0;
    // captions
    let c = '';
    const cw = CAPW.find(x => o >= x.t0 && o < x.t1);
    if (cw) {
      c = '<div class="cw">' + cw.words.map(w => {
        const p = (o - w.t) / 0.16;
        if (p < 0) return `<span style="visibility:hidden" class="${w.k ? 'k' : ''}">${w.w}</span>`;
        const sc = 1.35 - 0.35 * back(p);
        return `<span class="${w.k ? 'k' : ''} ${/[A-Za-z0-9]/.test(w.w) ? 'l' : ''}" style="opacity:${f(clamp(p * 3))};transform:scale(${f(sc)})">${w.w}</span>`;
      }).join('') + '</div>';
    }
    cap.innerHTML = c;
  },
};
