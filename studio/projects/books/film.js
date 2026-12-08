// «7 كتب فـ Claude» — renderAt(t) depends only on t. Beats pinned to words: A(word, fallbackFraction); segment turns: G(j).
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import { drawUI } from '../../engine/ui.js';
import { makePost, LOOK } from '../../engine/post.js';
import * as TL from '../../engine/timeline.js';
import { build, BRAND, CY } from './world.js';
import { SEGS, SECTIONS, BOOKS, speed, textOf } from './data.js';
const { THREE } = K; const { seg, easeOut, lerp, clamp } = TL;
const TITLE = '7 كتب فـ [Claude]';
const LIGHT = { bloom: 0.06, threshold: 2.5, radius: 0.3, vig: 0.1, grain: 0.025, ca: 0.3, sat: 1.06, con: 1.0, lift: [0, 0, 0], gain: [1.12, 1.11, 1.09] };
const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const pop = (lt, at, d = 0.45) => (lt < at ? 0.001 : Math.max(0.001, back((lt - at) / d)));
const out = (lt, at, d = 0.3) => (lt < at ? 1 : Math.max(0.001, 1 - easeOut((lt - at) / d)));
const chip = (lt, at, kind, label, text) => (lt > at ? { kind, label, text, age: lt - at } : null);
const q = (x, n = 30) => Math.round(x * n) / n;
const put = (m, x, y, z, s = 1, ry = 0, rx = 0, rz = 0) => { m.visible = s > 0.002; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(rx, ry, rz); return m; };
const CAM = (z0 = 9, z1 = 8.2, dx = 0.4, y = CY) => ({ fov: 42, from: [[dx, y, z0], [0, y, 0]], to: [[-dx * 0.7, y, z1], [0, y, 0]] });
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// books on a colored shelf: ids = book indices, at = appear times
function onShelf(S, sec, ids, at, lt) {
  const sy = CY - 0.8, w = sec === 3 ? 2.2 : 3.2; put(S.shelves[sec], 0, sy, 0, pop(lt, 0, 0.4), 0.12 * Math.sin(lt * 0.6));
  ids.forEach((b, j) => { const x = ids.length === 1 ? 0 : (j ? 0.82 : -0.82), a = at[j], e = easeOut(seg(lt, a, a + 0.5)), m = S.books[b];
    put(m, x, sy + 0.08 + 0.75 + 0.6 * (1 - e), 0.05, lt > a ? Math.max(0.001, back(seg(lt, a, a + 0.45))) : 0, (1 - e) * 1.2 + 0.18 * Math.sin(lt * 0.8 + j) + (j ? -0.15 : 0.15));
    put(S.P.tags[b], x, sy - 0.36, 0.5, pop(lt, a + 0.35, 0.4) * 0.92); });
}
// 7 books orbiting the Claude window
// halo: books circle the window, always facing the camera
function orbit(S, lt, r = 1.45, sp = 0.35, y0 = CY) { S.books.forEach((m, i) => { const a = i / 7 * Math.PI * 2 + lt * sp; put(m, Math.sin(a) * r, y0 + Math.cos(a) * r * 1.3, 0.5 + 0.15 * Math.sin(a), 0.42, 0.25 * Math.sin(a + lt), 0, 0.12 * Math.sin(a * 2)); }); }

const CFG = {
  hook: { look: 'night', cam: { fov: 42, from: [[0.15, CY + 0.15, 8.6], [0, CY + 0.15, 0]], to: [[-0.1, CY + 0.2, 7.9], [0, CY + 0.2, 0]] },
    // clean hook: one focal point. Covers land crisply on a deck (1/7 → 7/7), then the deck glides into the Claude window
    update(S, lt) {
      const land = i => -0.15 + i * 0.27, W = S.P.win, we = lt > 1.85 ? back(seg(lt, 1.85, 2.35)) : 0;
      let n = 0;
      S.books.forEach((m, i) => { const t0 = land(i) - 0.22; if (lt < t0) return;
        const e = easeOut(seg(lt, t0, land(i))), c0 = 2.05 + (6 - i) * 0.07, f = smooth(seg(lt, c0, c0 + 0.38));
        if (f >= 1) { n++; return; }
        const dx = 0.07 * Math.sin(i * 2.3), dy = 0.06 * Math.cos(i * 1.7), z = i * 0.32, rz = 0.06 * Math.sin(i * 1.9 + 1);
        put(m, lerp(dx, 0, f), lerp(CY + 0.05 + dy, CY + 0.25, f), lerp(z + 1.4 * (1 - e), 0.3, f), 1.15 * (1 + 0.12 * (1 - e)) * (1 - 0.9 * f), 0, 0, rz + 0.25 * (1 - e)); });
      put(W, 0, CY + 0.25 - 0.5 * (1 - Math.min(1, we)), -0.6, Math.max(0.001, 0.82 * we), 0);
      W.userData.draw({ mode: 'skills', n, hl: n ? n - 1 : -1 }); },
    fx: (lt) => { let z = 0; for (let i = 1; i < 7; i++) { const t0 = -0.15 + i * 0.27; if (lt >= t0) z += 0.025 * Math.exp(-(lt - t0) * 10); } return { zoom: z }; },
    sfxFn: () => [...Array.from({ length: 6 }, (_, i) => [-0.15 + (i + 1) * 0.27, 'pop']), [1.85, 'whoosh'], ...Array.from({ length: 7 }, (_, i) => [2.43 + (6 - i) * 0.07, 'click']), [2.95, 'ding']] },
  twist: { look: 'night', cam: { fov: 42, from: [[0.2, CY + 0.2, 7.8], [0, CY + 0.2, 0]], to: [[0, CY + 0.25, 6.8], [0, CY + 0.25, 0]] },
    update(S, lt) { put(S.P.win, 0, CY + 0.2, 0, 1, 0); S.P.win.userData.draw({ mode: 'skills', n: 7, hl: 6 }); },
    fx: (lt) => ({ zoom: 0.14 * Math.exp(-lt * 5), glitch: lt < 0.25 ? 0.5 : 0 }),
    sfxFn: () => [[0.02, 'slam']] },
  generic: { look: 'night', cam: CAM(7.9, 7.3, 0.3),
    update(S, lt, d, A) { put(S.P.win, 0, CY, 0, 1, 0.1 - 0.15 * seg(lt, 0, d)); S.P.win.userData.draw({ mode: 'generic', k: q(seg(lt, 0.1, 1.4)), x: q(seg(lt, A('عامة', 0.7), A('عامة', 0.7) + 0.35), 10) }); },
    fx: (lt, d, A) => { const a = A('عامة', 0.7); return { glitch: lt > a && lt < a + 0.25 ? 0.5 : 0 }; },
    sfxFn: (d, A) => [[0.15, 'pop'], [A('عامة', 0.7), 'alert']] },
  skills: { look: 'night', cam: CAM(7.9, 7.3, -0.3),
    update(S, lt, d, A, G) { const g1 = G(1);
      if (lt < g1) { put(S.P.win, 0, CY, 0, 1, -0.1 + 0.15 * seg(lt, 0, g1)); S.P.win.userData.draw({ mode: 'framework', k: q(seg(lt, 0.2, g1 - 0.4)) }); }
      else { S.P.win.visible = false; S.books.forEach((m, i) => { const a = g1 + 0.05 + i * 0.2, e = smooth(seg(lt, a, a + 0.5));
        // neat pile: books flat along a stack axis tilted toward the camera, each glides down and lands exactly on the one below
        const th = 0.62, u = -0.7 + i * 0.232 + 0.9 * (1 - e);
        put(m, 0, CY + 0.25 + u * Math.cos(th), u * Math.sin(th), lt > a ? 0.95 : 0, 0, -Math.PI / 2 + th, (i % 2 ? 1 : -1) * 0.05); }); } },
    sfxFn: (d, A, sh) => [[0.2, 'pop'], ...[0, 1, 2, 3, 4].map(i => [0.2 + i * (sh.G(1) - 0.6) / 5, 'click']), ...Array.from({ length: 7 }, (_, i) => [sh.G(1) + 0.05 + i * 0.2 + 0.48, 'click'])],
    ui: (lt, d, S, A, G) => ({ chip: chip(lt, G(1) + 1.2, 'red', 'ما بقاش خاصك تقرا', '7 × 300 صفحة') }) },
  four: { look: 'night', cam: CAM(10, 9.0, 0.3),
    update(S, lt, d, A, G) { const g1 = G(1), g2 = G(2), b0 = A('ربعة', 0.4);
      const n = [0, 1, 2, 3].filter(j => lt > b0 + j * 0.35).length;
      put(S.P.sections, 0, CY, -0.2, lt > b0 - 0.1 ? 1 : 0, 0.06 * Math.sin(lt * 0.6)); S.P.sections.userData.draw({ n, hl: lt > g2 ? 3 : -1 });
      S.books.forEach((m, i) => { const sec = BOOKS[i][3], bx = (sec % 2 ? 0.825 : -0.825), by = CY + (sec < 2 ? 0.825 : -0.825), ta = b0 + sec * 0.35;
        const x0 = (i - 3) * 0.55, f = smooth(seg(lt, Math.max(g1, ta - 0.6), ta)); if (lt > ta) { m.visible = false; return; }
        put(m, lerp(x0, bx, f), lerp(CY + 0.1 * Math.sin(lt * 2 + i), by, f), lerp(0.6, 0.2, f), 0.5 * pop(lt, i * 0.08, 0.35) * (1 - 0.9 * f), 0.3 * Math.sin(lt + i)); });
      S.lock.children.forEach(m => { if (m.userData.p0) { m.position.copy(m.userData.p0); m.rotation.z = 0; } });
      const lk = pop(lt, g2 + 0.1, 0.45); put(S.lock, 1.19, CY - 0.96 + 0.03 * Math.sin(lt * 4), 0.35, lt > g2 ? 0.13 * lk : 0, -0.3 + 0.1 * Math.sin(lt)); },
    sfxFn: (d, A, sh) => [[0.05, 'whoosh'], ...[0, 1, 2, 3].map(j => [A('ربعة', 0.4) + j * 0.35, 'pop']), [sh.G(2) + 0.1, 'slam']] },
  p1: { look: 'night', sec: 0, cam: CAM(8.8, 8.0, 0.3),
    update(S, lt, d, A) { put(S.P.compare, 0, CY, 0, 1, 0.08 * Math.sin(lt * 0.7)); S.P.compare.userData.draw({ k: q(seg(lt, 0.1, 1.0)), q: q(seg(lt, A('علاش', 0.4), A('علاش', 0.4) + 0.3), 10) }); },
    sfxFn: (d, A) => [[0.1, 'pop'], [0.4, 'pop'], [0.7, 'pop'], [A('علاش', 0.4), 'alert']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('المنافسين', 0.8), 'red', 'كلهم', 'بحال بحال') }) },
  p1b: { look: 'night', sec: 0, cam: CAM(7.8, 7.1, 0.3),
    update(S, lt, d, A, G) { if (lt < G(1)) onShelf(S, 0, [0, 1], [A('Obviously', 0.05), A('StoryBrand', 0.2)], lt);
      else { put(S.P.feed, 0, CY - 0.15, 0, 0.8 * pop(lt, G(1), 0.35), -0.12); S.P.feed.userData.draw({ k: q(seg(lt, G(1) + 0.2, d)) }); } },
    sfxFn: (d, A, sh) => [[A('Obviously', 0.05), 'whoosh'], [A('StoryBrand', 0.2), 'whoosh'], [sh.G(1) + 0.5, 'alert']],
    ui: (lt, d, S, A, G) => ({ chip: lt > G(1) + 0.6 ? chip(lt, G(1) + 0.6, 'red', 'خصهم', 'يشوفوك أصلا') : null }) },
  p2: { look: 'night', sec: 1, cam: CAM(7.8, 7.1, -0.3),
    update(S, lt, d, A, G) { if (lt < G(2)) onShelf(S, 1, [2, 3], [A('Contagious', 0.25), A('Made', 0.32)], lt);
      else { put(S.P.videos, 0, CY, 0, pop(lt, G(2), 0.35), 0.08 * Math.sin(lt)); S.P.videos.userData.draw({ k: q(seg(lt, G(2) + 0.1, d - 0.3)) }); } },
    sfxFn: (d, A, sh) => [[A('Contagious', 0.25), 'whoosh'], [A('Made', 0.32), 'whoosh'], [sh.G(2) + 0.3, 'ding'], [A('كيموت', 0.7), 'slam']] },
  p2b: { look: 'night', sec: 1, cam: CAM(8.6, 7.8, 0.3),
    update(S, lt, d, A) { put(S.P.noClients, 0, CY, 0, 1, 0.08 * Math.sin(lt)); S.P.noClients.userData.draw({ k: q(seg(lt, 0.05, 0.9)), x: q(seg(lt, A('clients', 0.5), A('clients', 0.5) + 0.3), 10) }); },
    fx: (lt, d, A) => { const a = A('clients', 0.5); return { glitch: lt > a && lt < a + 0.25 ? 0.5 : 0 }; },
    sfxFn: (d, A) => [[0.1, 'pop'], [0.35, 'pop'], [0.6, 'pop'], [A('clients', 0.5), 'alert']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('صداع', 0.85), 'red', 'غير', 'صداع') }) },
  p3: { look: 'night', sec: 2, cam: CAM(7.8, 7.1, 0.3),
    update(S, lt, d, A, G) { if (lt < G(1)) onShelf(S, 2, [4, 5], [A('Scorecard', 0.25), A('Predictable', 0.55)], lt);
      else { put(S.P.funnel, 0, CY, 0, pop(lt, G(1), 0.35), -0.08 * Math.sin(lt)); S.P.funnel.userData.draw({ k: q(seg(lt, G(1) + 0.1, d - 0.2)) }); } },
    sfxFn: (d, A, sh) => [[A('Scorecard', 0.25), 'whoosh'], [A('Predictable', 0.55), 'whoosh'], ...Array.from({ length: 8 }, (_, i) => [sh.G(1) + 0.8 + i * 0.22, 'click']), [sh.dur - 0.4, 'ding']] },
  lock: { look: 'night', cam: { fov: 42, from: [[0, CY, 9.6], [0, CY, 0]], to: [[0.45, CY - 0.35, 8.0], [0.45, CY - 0.45, 0]] },
    update(S, lt, d, A, G) { const br = G(1) - 0.25, sh = lt < br ? 0.06 * Math.sin(lt * 40) * seg(lt, br - 1.2, br) : 0;
      put(S.P.sections, 0, CY, -0.2, 1, 0); S.P.sections.userData.draw({ n: 4, hl: 3 });
      const L = S.lock; put(L, 1.19 + sh, CY - 0.96, 0.35, 0.13, -0.3 + sh * 3);
      const f = seg(lt, br, br + 0.9), body = L.children[0], hole = L.children[4];
      [1, 2, 3].forEach(c => { const m = L.children[c]; m.userData.p0 ||= m.position.clone(); m.position.copy(m.userData.p0); m.position.y += 9 * easeOut(f); m.position.x += 4 * f; m.rotation.z = -2.2 * f; });
      body.userData.p0 ||= body.position.clone(); hole.userData.p0 ||= hole.position.clone(); body.position.y = body.userData.p0.y - 6 * f * f; hole.position.y = hole.userData.p0.y - 6 * f * f; L.visible = f < 0.95; },
    fx: (lt, d, A, sh) => { const br = sh.G(1) - 0.25; return { flash: lt > br && lt < br + 0.12 ? 0.1 : 0, flashCol: 0xc084fc, zoom: lt > br ? 0.08 * Math.exp(-(lt - br) * 4) : 0 }; },
    sfxFn: (d, A, sh) => [[0.1, 'whoosh'], [sh.G(1) - 0.25, 'slam'], [sh.G(1) - 0.2, 'beam']],
    secFrom: (G) => G(1) - 0.1, sec: 3 },
  mistake: { look: 'night', sec: 3, cam: CAM(8.6, 7.8, -0.3),
    update(S, lt, d, A, G) { put(S.P.price, 0, CY, 0, 1, 0.06 * Math.sin(lt * 0.8)); S.P.price.userData.draw({ k: q(seg(lt, A('كيهبطو', 0.6) - 0.2, G(1) - 0.1), 20), x: q(seg(lt, A('الغلطة', 0.85), A('الغلطة', 0.85) + 0.35), 10) }); },
    fx: (lt, d, A) => { const a = A('الغلطة', 0.85); return { glitch: lt > a && lt < a + 0.25 ? 0.6 : 0, flash: lt > a && lt < a + 0.15 ? 0.2 : 0, flashCol: 0xff2030 }; },
    sfxFn: (d, A, sh) => [...[0, 1, 2].map(i => [A('كيهبطو', 0.6) - 0.2 + (i + 1) * (sh.G(1) - A('كيهبطو', 0.6) + 0.1) / 4, 'click']), [A('الغلطة', 0.85), 'slam']] },
  hormozi: { look: 'night', sec: 3, cam: CAM(7.8, 7.1, 0.3),
    update(S, lt, d, A, G) { if (lt < G(1)) onShelf(S, 3, [6], [A('$100M', 0.3) - 0.2], lt);
      else { put(S.P.valueEq, 0, CY, 0, pop(lt, G(1), 0.35), 0.06 * Math.sin(lt)); S.P.valueEq.userData.draw({ x: q(seg(lt, G(1) + 0.15, G(1) + 0.45), 10), v: q(seg(lt, A('فالقيمة', 0.6), d - 0.2)) }); } },
    sfxFn: (d, A, sh) => [[A('$100M', 0.3) - 0.2, 'whoosh'], [sh.G(1) + 0.15, 'alert'], [A('فالقيمة', 0.6), 'beam']] },
  proof: { look: 'night', cam: CAM(7.6, 7.1, 0.2),
    update(S, lt, d) { put(S.P.win, 0, CY, 0, pop(lt, 0, 0.35), 0.1 - 0.1 * seg(lt, 0, d)); S.P.win.userData.draw({ mode: 'offer', k: q(seg(lt, 0.15, 1.55)) }); },
    sfxFn: () => [[0.1, 'pop'], [0.6, 'click'], [1.0, 'click']] },
  back: { look: 'night', cam: CAM(8.2, 7.8, -0.2),
    update(S, lt, d, A) { const y = A('يعني', 0.35);
      if (lt < y) { put(S.P.win, 0, CY, 0, 1, 0); S.P.win.userData.draw({ mode: 'offer', k: 1 }); }
      else S.books.forEach((m, i) => { const a = y + i * 0.06, e = easeOut(seg(lt, a, a + 0.4)); put(m, (i - 3) * 0.44, CY, 0.2 * Math.cos(i), lt > a ? 0.42 * Math.max(0.001, back(seg(lt, a, a + 0.4))) : 0, 0.25 * Math.sin(lt + i)); }); },
    sfxFn: (d, A) => [[0.3, 'ding'], [A('يعني', 0.35), 'whoosh'], [A('المشكل', 0.85), 'slam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('المشكل', 0.85), 'green', 'الكتب', 'ماشي هي المشكل') }) },
  payoff: { look: 'night', cam: { fov: 42, from: [[0, CY + 1.2, 9.6], [0, CY, 0]], to: [[0.4, CY + 0.5, 8.4], [0, CY, 0]] },
    update(S, lt, d, A, G) { put(S.P.win, 0, CY, 0, 0.62 * pop(lt, 0, 0.4), 0); S.P.win.userData.draw({ mode: 'skills', n: 7, hl: Math.floor(lt * 3) % 7 });
      const f = easeOut(seg(lt, 0, 0.9)); orbit(S, lt, 1.45 + 1.5 * (1 - f)); },
    sfxFn: (d, A, sh) => [[0.05, 'whoosh'], [sh.G(1), 'beam']],
    ui: (lt, d, S, A, G) => ({ chip: chip(lt, G(1) + 0.2, 'green', 'ودابا', 'عندك شكون يطبق معاك') }) },
  cta: { look: 'night', cam: { fov: 42, from: [[0.4, CY + 0.5, 8.4], [0, CY, 0]], to: [[-0.4, CY + 0.2, 7.4], [0, CY, 0]] },
    update(S, lt) { put(S.P.win, 0, CY, 0, 0.62, 0); S.P.win.userData.draw({ mode: 'skills', n: 7, hl: Math.floor((lt + 4) * 3) % 7 }); orbit(S, lt + 4.2); },
    sfxFn: (d, A) => [[A('BOOK', 0.4), 'whoosh'], ...[0, 1, 2, 3].map(i => [A('BOOK', 0.4) + 0.55 + i * 0.083, 'click']), [A('BOOK', 0.4) + 1.0, 'ding']],
    ui: (lt, d, S, A) => (lt < A('BOOK', 0.4) - 0.15 ? { chip: chip(lt, 0.15, 'green', 'بغيتي', 'الـ 7 skills؟') } : { end: { cta: 'تبّعني', comment: 'BOOK', sub: 'كتب [BOOK] فالكومنتير ونصيفطهوم ليك', age: lt - A('BOOK', 0.4) + 0.4, commentAge: lt - A('BOOK', 0.4) + 0.2 } }) },
};
const SHOTS = Object.keys(SEGS).map(id => ({ id, text: textOf(id), gold: [], ...CFG[id] }));

// ---- key words: colored in captions
const KEY = {}; const kw = (col, ...ws) => ws.forEach(w => (KEY[w] = col));
kw('#ff9f6e', 'Claude', 'marketing', 'frameworks', 'skills', 'BOOK', 'الخبير');
kw(SECTIONS[0][1], 'Obviously', 'Awesome', 'StoryBrand', 'الأولى');
kw('#60a5fa', 'Contagious', 'Made', 'Stick', 'attention', 'الثانية', 'كيكسر');
kw('#4ade80', 'Scorecard', 'Marketing', 'Predictable', 'Revenue', 'الثالثة', 'المهتمين');
kw('#c084fc', 'Hormozi', '$100M', 'Offers', 'offer', 'الرابعة', 'فالقيمة');
kw('#ff5a63', 'عامة', 'الغلطة', 'الثمن', 'كيموت', 'clients', 'صداع', 'الحقيقي', 'ما', 'كيبيعش', 'المشكل');
delete KEY['ما'];
const clean = w => w.replace(/[،,.:؟?!…«»]/g, '');

// ---- HUD: section header + word-by-word captions in white pills
function hud(el, t, sh, lt, words) {
  let h = '';
  const sec = sh.sec != null && (!sh.secFrom || lt > sh.secFrom(sh.G)) ? sh.sec : null;
  if (sec != null) { const [nm, col] = SECTIONS[sec], a = sh.secFrom ? lt - sh.secFrom(sh.G) : (shotsPrevSec(sh) === sec ? 9 : lt);
    h += `<div class="sec" style="opacity:${clamp(a / 0.2)};transform:translateX(${(-60 * (1 - easeOut(clamp(a / 0.4)))).toFixed(1)}px)"><small style="background:${col}">0${sec + 1} / 04</small>
      <h2>${nm}</h2><p>${['علاش يشريو منك نتا؟', 'شكون كيشوفك؟', 'شكون مهتم بيك؟', 'علاش ما كيبيعش؟'][sec]}</p>
      <span class="dots">${[0, 1, 2, 3].map(j => `<i style="background:${j <= sec ? SECTIONS[j][1] : 'rgba(0,0,0,.12)'}"></i>`).join('')}</span></div>`; }
  if (sh.id === 'hook') { const n = [0, 1, 2, 3, 4, 5, 6].filter(i => lt >= -0.15 + i * 0.27).length, fade = 1 - seg(lt, 1.8, 2.1);
    h += `<div class="head" style="opacity:${1 - seg(lt, 4.4, 4.8)}">7 كتب فـ <em>Claude</em></div>`;
    if (fade > 0) h += `<div class="cnt7" style="opacity:${fade}"><b>${n}</b> / 7</div>`; }
  // caption chunk: ≤3 words, broken after punctuation
  const ws = words.filter(w => w.start >= sh.start - 0.05 && w.start < sh.end - 0.05);
  const chunks = []; let c = [];
  ws.forEach((w, i) => { c.push(w); if (c.length >= 3 || /[،.:؟…]$/.test(w.w) || i === ws.length - 1) { chunks.push(c); c = []; } });
  const cur = chunks.find(ch => t >= ch[0].start - 0.02 && t < (chunks[chunks.indexOf(ch) + 1]?.[0].start ?? sh.end));
  if (cur && !sh.hideCap?.(lt)) {
    const age = t - cur[0].start;
    const lat = w => /^[A-Za-z$0-9]/.test(w.w); const parts = [];
    cur.forEach(w => { const on = t >= w.start - 0.02; if (!on) return; const p = parts[parts.length - 1];
      if (p && lat(w) && p.lat) p.ws.push(w); else parts.push({ lat: lat(w), ws: [w] }); });
    h += `<div class="wcap" style="transform:translateX(-50%) scale(${(0.85 + 0.15 * back(age / 0.2)).toFixed(3)})">` + parts.map(p => {
      const now = p.ws.some(w => t < w.end + 0.02), col = p.ws.map(w => KEY[clean(w.w)]).find(Boolean), txt = p.ws.map(w => esc(w.w.replace(/[،.]$/, ''))).join(' ');
      return `<span class="${now ? 'now' : ''}" dir="${p.lat ? 'ltr' : 'rtl'}" style="${col ? `color:${col};` : ''}">${txt}</span>`; }).join(' ') + '</div>';
  }
  el.innerHTML = h;
}
let SHOTLIST = []; const shotsPrevSec = sh => { const i = SHOTLIST.indexOf(sh); return i > 0 ? SHOTLIST[i - 1].sec : null; };

export function init(stage, uiEl, timing, hudEl) {
  const S = build(stage);
  const post = makePost(stage);
  const shots = TL.plan(SHOTS.map(s => ({ dur: 5, ...s })), timing); SHOTLIST = shots;
  const words = timing?.words || [];
  shots.forEach(sh => { sh.A = (w, f) => { const hit = words.find(x => x.start >= sh.start - 0.05 && x.start < sh.end && (x.w || '').includes(w)); return hit ? Math.max(0, hit.start - sh.start) : f * sh.dur; };
    sh.G = j => { const sg = SEGS[sh.id][j]; return sg ? speed(sg[0]) - sh.start : sh.dur; }; });
  shots.forEach(sh => { if (sh.sec != null && sh.id !== 'lock') { const sc = sh.cam, mv = p => [p[0], p[1] + 0.32, p[2] + 1.3], mt = p => [p[0], p[1] + 0.32, p[2]];
    sh.cam = { ...sc, from: [mv(sc.from[0]), mt(sc.from[1])], to: [mv(sc.to[0]), mt(sc.to[1])] }; } });
  const inner = shots.flatMap(sh => SEGS[sh.id].slice(1).map(s => speed(s[0])));
  const cam = R.cam(42); cam.near = 0.05;
  const cuts = shots.slice(1).map(s => s.start);
  const all = [...Object.values(S.P).flat(), ...S.books, ...S.shelves, S.lock, ...S.tunnel];
  let cur = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start, d = sh.dur, k = clamp(lt / d), A = sh.A, G = sh.G;
    all.forEach(m => (m.visible = false)); if (cur !== sh.id) cur = sh.id;
    sh.update?.(S, lt, d, A, G);
    S.dust.rotation.y = t * 0.02; S.dust.position.y = Math.sin(t * 0.3) * 0.1;
    TL.moveCam(cam, { ...sh.cam, lift: 0, e: smooth }, k);
    cam.fov = sh.cam.fov || 42; cam.updateProjectionMatrix();
    const kick = Math.exp(-lt * 9) * (i % 2 ? 1 : -1);
    cam.rotateY(Math.sin(t * 0.9) * 0.004 + Math.sin(t * 2.3) * 0.0015 + kick * 0.05);
    cam.rotateX(Math.sin(t * 1.3 + 1) * 0.003 + Math.sin(t * 3.1) * 0.001);
    cam.rotateZ(Math.sin(t * 0.5) * 0.006);
    cam.updateMatrixWorld();
    const fx = { ...LIGHT, ...(sh.fx?.(lt, d, A, sh) || {}) };
    for (let c = 0; c < cuts.length; c++) { const dt = t - cuts[c]; if (Math.abs(dt) < 0.14) { const s = 1 - Math.abs(dt) / 0.14, dir = c % 2 ? 1 : -1; fx.blur = [dir * 320 * s * s, 0]; fx.flash = Math.max(fx.flash || 0, 0.12 * s * s); } }
    for (let c = 0; c < inner.length; c++) { const dt = t - inner[c]; if (Math.abs(dt) < 0.1) { const s = 1 - Math.abs(dt) / 0.1; fx.blur = [(c % 2 ? 1 : -1) * 200 * s * s, 0]; } }
    const END = shots[shots.length - 1].end; if (t > END - 0.4) fx.fade = seg(t, END - 0.4, END);
    post.render(S.scene, cam, fx, t);
    const extra = sh.ui?.(lt, d, S, A, G) || {};
    const spec = extra.end ? extra : { ...extra };
    drawUI(uiEl, spec, { camera: cam, brand: BRAND });
    if (hudEl) { if (extra.end) hudEl.innerHTML = ''; else hud(hudEl, t, sh, lt, words); }
  }
  const events = [];
  shots.forEach((s, k) => { if (k) events.push({ t: s.start - 0.08, type: 'whoosh' }); (s.sfxFn ? s.sfxFn(s.dur, s.A, s) : []).forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end })) };
}
