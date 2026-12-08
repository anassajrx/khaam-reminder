// Text Match Cut reel. Times are ORIGINAL voice seconds (raw-voice.mp3); final voice is atempo 1.25, so o = t * K.
const K = 1.25, DUR = 20.1;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const smooth = x => x * x * (3 - 2 * x);
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const back = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const f = n => (+n).toFixed(2);
const YL = '#FFE600';
const N = { content: 122, viral: 157, maroc: 164, creator: 149, 'tmc-mix': 146 };

// ---------- captions ----------
const CAPS = [
  [0.00, 'هاد السيت ويب'], [0.90, '*vraiment *تحفة!'],
  [2.44, 'شفتي داك'], [2.88, "*l'effet"], [3.22, 'فين كتبقى'], [3.86, '*كلمة وحدة'], [4.46, 'واقفة فالوسط'], [5.43, 'والنص كيتبدل'], [6.36, 'من وراها'], [6.78, '*بسرعة؟'],
  [7.54, 'كنتي كتحساب'], [8.16, 'خاصك *Premiere'], [9.36, 'و *ساعات'], [9.70, 'ديال المونتاج؟'], [11.04, '*لا!'],
  [11.92, 'كتكتب *جملة'], [13.00, 'كتختار *كلمة'], [13.92, 'وكيصاوبها ليك'], [14.58, '*فثواني'],
  [15.43, '*مجاني'], [16.38, 'بلا *compte'], [17.02, 'بلا *watermark'], [18.08, 'و *4K معاك'],
  [19.10, 'سميتو؟'], [20.74, '*Text *Match *Cut!'], [21.94, 'صيفطو لصاحبك'], [22.72, 'اللي كيصاوب'], [23.10, '*المحتوى'],
];
const CAP_END = 23.8;
const CAPW = [];
function buildCaps() {
  for (let i = 0; i < CAPS.length; i++) {
    const [t0, txt] = CAPS[i], t1 = i + 1 < CAPS.length ? CAPS[i + 1][0] : CAP_END;
    const raw = txt.split(' ').map(w => ({ k: w.startsWith('*'), w: w.replace(/^\*/, '') }));
    const lat = w => /^[A-Za-z0-9'!?]+$/.test(w);
    const words = [];
    for (const w of raw) { const p = words[words.length - 1]; if (p && lat(p.w) && lat(w.w)) { p.w += ' ' + w.w; p.k = p.k || w.k; } else words.push({ ...w }); }
    const span = Math.min(t1 - t0, 0.2 + 0.09 * txt.length) * 0.85, tot = words.reduce((a, w) => a + w.w.length + 2, 0);
    let acc = 0; words.forEach(w => { w.t = t0 + span * acc / tot; acc += w.w.length + 2; });
    CAPW.push({ t0, t1: Math.min(t1, t0 + 2.2), words });
  }
}
function captions(o) {
  const c = CAPW.find(x => o >= x.t0 && o < x.t1); if (!c) return '';
  const age = o - c.t0;
  return `<div class="wcap" style="transform:translateX(-50%) scale(${f(0.8 + 0.2 * back(age / 0.18))})">` + c.words.map(w => {
    const lat = /[A-Za-z0-9]/.test(w.w);
    return o >= w.t - 0.01 ? `<span class="${w.k ? 'k' : ''}" dir="${lat ? 'ltr' : 'rtl'}">${w.w}</span>` : ''; }).join('') + '</div>';
}

// ---------- match-cut clip timeline: [o start, clip, speed, startFrame] ----------
const CUTS = [[0, 'content', 1, 1], [2.34, 'viral', 1.1, 12], [4.2, 'maroc', 1.3, 20], [5.5, 'creator', 1.6, 10]];
for (let o = 6.4, i = 0; o < 7.4; o += 0.16 - i * 0.012, i++) CUTS.push([o, ['content', 'viral', 'maroc', 'creator'][i % 4], 2, 30 + i * 9]);
const CLIP_END = 7.4;
const cutAt = o => { let c = null; for (const x of CUTS) if (o >= x[0]) c = x; return c; };
const frameOf = (name, local, speed, start) => ((start - 1 + Math.floor(local * 30 * speed)) % N[name]) + 1;
const src = (name, i) => `clips/${name}/f${String(i).padStart(3, '0')}.jpg`;

// ---------- builders ----------
const at = (x, y, inner, { o = 1, s = 1, rot = 0, st = '' } = {}) => o <= 0 ? '' :
  `<div style="position:absolute;left:${f(x)}px;top:${f(y)}px;transform:translate(-50%,-50%) scale(${f(s)}) rotate(${f(rot)}deg);opacity:${f(o)};${st}">${inner}</div>`;
const pop = (t, t0, d = 0.3) => { const k = seg(t, t0, t0 + d); return { o: clamp(k * 3), s: t < t0 ? 0 : 0.7 + 0.3 * back(k), k }; };

// editing timeline (generic NLE look, no logos)
function timeline(o) {
  const z = 1 + 0.35 * smooth(seg(o, 7.4, 11.0)), frz = o >= 11.04, ph = frz ? 0.62 : ((o - 7.4) * 0.38) % 1;
  const W = 1000, tracks = ['V4', 'V3', 'V2', 'V1', 'A1', 'A2', 'A3', 'A4'];
  const cols = ['#7c5cff', '#4f8cff', '#2ec5a8', '#ffb020', '#3fbf6f', '#3fbf6f', '#ef5da8', '#5bc0eb'];
  let rows = '';
  tracks.forEach((tn, r) => { let x = 0, k = 0, clips = '';
    while (x < 2200) { const w = 50 + ((r * 37 + k * 53) % 170); const gap = (r + k) % 4 === 0 ? 18 : 3;
      const kf = r < 4 && k % 2 ? `<i style="position:absolute;left:${w / 2}px;top:6px;width:10px;height:10px;background:#fff;transform:rotate(45deg)"></i>` : '';
      const wave = r >= 4 ? `<i style="position:absolute;left:4px;right:4px;top:50%;height:60%;transform:translateY(-50%);background:repeating-linear-gradient(90deg,rgba(255,255,255,.45) 0 2px,transparent 2px 5px);opacity:.6"></i>` : '';
      clips += `<div style="position:absolute;left:${x}px;top:5px;width:${w}px;height:58px;border-radius:6px;background:${cols[r]};opacity:.92">${kf}${wave}</div>`; x += w + gap; k++; }
    rows += `<div style="position:relative;height:68px;border-bottom:1px solid #2a2a2a"><div style="position:absolute;left:0;top:0;width:70px;height:68px;background:#1e1e1e;color:#aaa;font-size:24px;line-height:68px;text-align:center;z-index:2">${tn}</div>
      <div style="position:absolute;left:70px;top:0;transform:translateX(${f(-(o - 7.4) * 120 * (frz ? 0 : 1) - (frz ? 3.64 * 120 : 0))}px)">${clips}</div></div>`; });
  const hrs = frz ? '03:47:12:08' : `0${Math.floor(1 + (o - 7.4) * 0.8)}:${String(Math.floor((o * 97) % 60)).padStart(2, '0')}:${String(Math.floor((o * 613) % 60)).padStart(2, '0')}:${String(Math.floor((o * 3000) % 30)).padStart(2, '0')}`;
  const sh = o >= 11.04 && o < 11.4 ? Math.sin(o * 90) * 18 * (1 - seg(o, 11.04, 11.4)) : 0;
  return `<div style="position:absolute;inset:0;background:#141414;filter:${frz ? `grayscale(${f(seg(o, 11.04, 11.2))}) brightness(.55)` : 'none'};transform:translateX(${f(sh)}px)">
    <div style="position:absolute;left:40px;right:40px;top:170px;height:520px;border-radius:18px;background:#000;overflow:hidden">
      ${(() => { const c = cutAt(Math.min(o, 7.3) % 7.3) || CUTS[0]; return `<img src="${src(c[1], frameOf(c[1], o % 3, 1, c[3]))}" style="width:100%;height:100%;object-fit:cover;opacity:.85">`; })()}
      <div class="mono" style="position:absolute;left:20px;bottom:16px;color:#ffcc00;font-size:34px;font-family:'DejaVu Sans Mono',monospace;background:rgba(0,0,0,.6);padding:2px 12px;border-radius:8px">${hrs}</div></div>
    <div style="position:absolute;left:0;right:0;top:740px;transform:scale(${f(z)});transform-origin:50% 0">
      <div style="height:44px;background:#1b1b1b;border-bottom:1px solid #333;position:relative;overflow:hidden">${Array.from({ length: 30 }, (_, i) => `<i style="position:absolute;left:${70 + i * 40}px;top:24px;width:2px;height:20px;background:#555"></i>`).join('')}</div>
      <div style="position:relative;width:${W + 80}px">${rows}
      <div style="position:absolute;left:${f(70 + ph * 940)}px;top:-44px;bottom:0;width:4px;background:#ff3b3b;z-index:3"><i style="position:absolute;left:-12px;top:0;width:28px;height:22px;background:#ff3b3b;border-radius:4px"></i></div></div></div></div>`;
}

const phone = (inner, w) => { const sc = (w - 28) / 390, h = 844 * sc + 28;
  return `<div class="phone" style="position:relative;width:${w}px;height:${f(h)}px"><div class="isl"></div><div class="scr">${inner(sc)}</div></div>`; };

let clipEl, dyn, cap, fx, keep = [];
const setClip = async (s) => { if (clipEl.dataset.s !== s) { clipEl.dataset.s = s; clipEl.src = s; await clipEl.decode().catch(() => {}); } };

const EV0 = [[0.02, 'whoosh'], [2.34, 'whoosh'], [4.2, 'whoosh'], [5.5, 'whoosh'], [7.4, 'whoosh'], [11.04, 'slam'], [11.9, 'whoosh'], [12.1, 'click'], [12.35, 'click'], [12.6, 'click'], [13.05, 'pop'], [13.95, 'click'], [14.15, 'whoosh'],
  [15.3, 'whoosh'], [15.43, 'slam'], [16.38, 'slam'], [17.02, 'slam'], [18.08, 'slam'], [19.0, 'whoosh'], [20.6, 'whoosh'], [20.65, 'beam'], [21.95, 'ding']];
CUTS.filter(c => c[0] >= 6.4).forEach(c => EV0.push([c[0], 'click']));
const EV = EV0.sort((a, b) => a[0] - b[0]).map(([o, type]) => ({ t: +(o / K).toFixed(3), type }));

export const film = {
  duration: DUR, events: EV,
  async init() {
    clipEl = document.getElementById('clip'); dyn = document.getElementById('dyn'); cap = document.getElementById('cap'); fx = document.getElementById('fx');
    keep = await Promise.all(['ui/t0.jpg', 'ui/t1.jpg', 'ui/t2.jpg', 'ui/t3.jpg', 'ui/t4.jpg', 'ui/t5.jpg', 'ui/t6.jpg', 'ui/t7.jpg', 'ui/t8.jpg', 'ui/p.jpg'].map(s => { const im = new Image(); im.src = s; return im.decode().then(() => im, () => im); }));
    buildCaps();
  },
  async renderAt(t) {
    const o = t * K; let h = '', fxh = '';
    clipEl.style.display = 'none'; clipEl.style.filter = 'none'; clipEl.style.transform = 'none';
    if (o < CLIP_END) {
      // A + B: real match cuts, full screen, each cut faster
      const c = cutAt(o), local = o - c[0];
      await setClip(src(c[1], frameOf(c[1], local, c[2], c[3])));
      clipEl.style.display = 'block';
      clipEl.style.transform = `scale(${f(1 + 0.04 * local + 0.05 * (1 - easeOut(local / 0.18)))})`;
      if (c[0] > 0 && local < 0.07) fxh += `<div style="position:absolute;inset:0;background:#fff;opacity:${f(0.6 * (1 - local / 0.07))}"></div>`;
    } else if (o < 11.9) {
      h += timeline(o);
      if (o >= 11.04) { const p = pop(o, 11.04, 0.25);
        h += at(540, 480, `<svg width="420" height="420" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="#ff3b3b" stroke-width="2.6"/><path d="M5 5l14 14" stroke="#ff3b3b" stroke-width="2.6"/></svg>`, { o: p.o, s: lerp(1.8, 1, easeOut(p.k)) }); }
      const pc = pop(o, 8.5, 0.3);
      h += at(540, 120, `<div style="background:#2b1f4a;color:#c9b8ff;font-size:44px;font-weight:700;padding:10px 34px 18px;border-radius:20px;border:2px solid #5a46a0">Premiere · <span class="rtl">ساعات ديال المونتاج</span></div>`, { o: pc.o * (o < 11.04 ? 1 : 0.4), s: pc.s });
    } else if (o < 15.3) {
      // D: the tool on a phone (site name cropped out)
      const e = easeOut(seg(o, 11.9, 12.3)), toP = smooth(seg(o, 14.1, 14.4));
      const tIdx = o < 13.9 ? Math.min(7, Math.max(0, Math.floor((o - 11.95) / 0.12) + 1)) : 8;
      const hl = seg(o, 13.0, 13.3), tap = seg(o, 13.92, 14.3);
      const pw = 860;
      h += `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 35%,#fffdf2,#ece8dc)"></div>`;
      h += `<div style="position:absolute;left:540px;top:${f(250 + 200 * (1 - e) - 120 * toP)}px;transform:translateX(-50%) scale(${f((0.96 + 0.04 * e) * (1 + 0.06 * smooth(seg(o, 14.3, 15.3))))});transform-origin:50% 0">` + phone(sc => {
        let s = `<img src="ui/t${tIdx}.jpg" style="position:absolute;left:0;top:0;width:${f(390 * sc)}px;opacity:${f(1 - toP)}">`;
        if (hl > 0 && toP < 1) s += `<div style="position:absolute;left:${f(37 * sc)}px;top:${f(208 * sc)}px;width:${f(94 * hl * sc)}px;height:${f(32 * sc)}px;background:${YL};mix-blend-mode:multiply;border-radius:4px;opacity:${f(1 - toP)}"></div>`;
        if (tap > 0 && tap < 1) s += `<div style="position:absolute;left:${f(133 * sc)}px;top:${f(292 * sc)}px;width:${f(160 * sc * tap)}px;height:${f(160 * sc * tap)}px;border-radius:50%;background:rgba(255,230,0,.45);transform:translate(-50%,-50%);opacity:${f(1 - tap)}"></div>`;
        if (toP > 0) {
          s += `<img src="ui/p.jpg" style="position:absolute;left:0;top:${f(-64 * sc + 60 * (1 - toP))}px;width:${f(390 * sc)}px;opacity:${f(toP)}">`;
          const cr = { x: 57.86, y: 150.45 - 64, w: 274.27, h: 487.97 };
          const fr = frameOf('content', Math.max(0, o - 14.3), 1, 40);
          s += `<img src="${src('content', fr)}" style="position:absolute;left:${f(cr.x * sc)}px;top:${f((cr.y) * sc + 60 * (1 - toP))}px;width:${f(cr.w * sc)}px;height:${f(cr.h * sc)}px;object-fit:cover;border-radius:${f(8 * sc)}px;opacity:${f(toP)}">`;
        }
        return s; }, pw) + '</div>';
    } else if (o < 19.0) {
      // E: four badges over a blurred match cut
      await setClip(src('maroc', frameOf('maroc', o - 15.3, 1, 60)));
      clipEl.style.display = 'block'; clipEl.style.filter = 'blur(16px) brightness(.38)'; clipEl.style.transform = 'scale(1.1)';
      const B = [[15.43, 'FREE', YL, '#111', 150, 450, -4], [16.38, 'NO ACCOUNT', '#fff', '#111', 104, 680, 3], [17.02, 'NO WATERMARK', '#111', '#fff', 96, 890, -3], [18.08, '4K', YL, '#111', 230, 1180, 4]];
      let shake = 0;
      B.forEach(([t0, txt, bg, fg, fs, y, rot]) => { const p = seg(o, t0, t0 + 0.22); if (o < t0) return; shake = Math.max(shake, 1 - seg(o, t0, t0 + 0.25));
        h += `<div class="badge" style="top:${y}px;background:${bg};color:${fg};font-size:${fs}px;padding:${f(fs * 0.12)}px ${f(fs * 0.45)}px ${f(fs * 0.22)}px;transform:translate(-50%,-50%) scale(${f(lerp(2.2, 1, easeOut(p)))}) rotate(${rot}deg);opacity:${f(clamp(p * 4))};box-shadow:0 24px 60px rgba(0,0,0,.5)${bg === '#111' ? ',0 0 0 4px #fff' : ''}">${txt}</div>`; });
      h = `<div style="position:absolute;inset:0;transform:translate(${f(Math.sin(o * 80) * 14 * shake)}px,${f(Math.cos(o * 70) * 10 * shake)}px)">${h}</div>`;
    } else if (o < 20.6) {
      // F: "what's it called?" — a match cut with a mystery word
      const c = ['viral', 'maroc', 'creator', 'content'][Math.floor((o - 19.0) / 0.12) % 4];
      await setClip(src(c, frameOf(c, o - 19.0, 1.5, 50)));
      clipEl.style.display = 'block'; clipEl.style.filter = 'blur(10px) brightness(.5)';
      const p = pop(o, 19.05, 0.3);
      h += at(540, 960, `<div class="serif" style="background:${YL};color:#111;font-size:190px;font-weight:700;padding:0 60px 10px;line-height:1.15">???</div>`, { o: p.o, s: p.s });
    } else {
      // G: the reveal — TEXT MATCH CUT as a real match cut, then the URL
      const local = o - 20.6;
      await setClip(src('tmc-mix', frameOf('tmc-mix', local, local < 1.3 ? 1 : 0.6, 1)));
      clipEl.style.display = 'block'; clipEl.style.transform = `scale(${f(1.3 + 0.05 * smooth(seg(o, 20.6, 25)))})`;
      if (local < 0.08) fxh += `<div style="position:absolute;inset:0;background:#fff;opacity:${f(0.8 * (1 - local / 0.08))}"></div>`;
      const u = seg(o, 21.95, 22.5);
      if (u > 0) h += `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,transparent 30%,rgba(0,0,0,${f(0.45 * u)}) 100%)"></div>` +
        at(540, 1160, `<div style="background:#111;color:#fff;font-size:72px;font-weight:700;padding:14px 54px 26px;border-radius:60px;direction:ltr;box-shadow:0 24px 60px rgba(0,0,0,.45)">textmatchcut<span style="color:${YL}">.app</span></div>`, { o: u, s: 0.92 + 0.08 * easeOut(u), st: `filter:blur(${f(8 * (1 - u))}px)` });
    }
    dyn.innerHTML = h; fx.innerHTML = fxh; cap.innerHTML = captions(o);
    const imgs = [...dyn.querySelectorAll('img')];
    await Promise.all(imgs.map(i => i.decode().catch(() => {})));
    return true;
  },
};
