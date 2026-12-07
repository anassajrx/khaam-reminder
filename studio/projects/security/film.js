// «14 ثغرة» — renderAt(t) depends only on t. Beats pinned to words: A(word, fallbackFraction).
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import { drawUI } from '../../engine/ui.js';
import { makePost, LOOK } from '../../engine/post.js';
import * as TL from '../../engine/timeline.js';
import { build, BRAND, CY } from './world.js';
import { SEGS, STEPS, speed, VOICE_END, textOf } from './data.js';
const { THREE } = K; const { seg, easeOut, lerp, clamp } = TL;
const TITLE = 'يشري الـ [Pro]\nبدرهم واحد؟';
const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const pop = (lt, at, d = 0.45) => (lt < at ? 0.001 : Math.max(0.001, back((lt - at) / d)));
const chip = (lt, at, kind, label, text) => (lt > at ? { kind, label, text, age: lt - at } : null);
const q = (x, n = 30) => Math.round(x * n) / n;
const put = (m, x, y, z, s = 1, ry = 0, rz = 0) => { m.visible = s > 0.002; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(0, ry, rz); return m; };
const PHOTO = (k, z0 = 15.4, z1 = 13.8, dx = 0.25) => ({ plate: k, cam: { fov: 40, from: [[dx, CY, z0], [0, CY, 0]], to: [[-dx, CY + 0.15, z1], [0, CY + 0.1, 0]] } });
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// one step: screen i floats in the top part, the list (HUD) fills the bottom
const STEP = (i, beats) => ({ step: i, look: 'night',
  cam: { fov: 42, from: [[i % 2 ? 0.55 : -0.55, CY - 0.95, 9.5], [0, CY - 1.25, 0]], to: [[i % 2 ? -0.35 : 0.35, CY - 1.12, 8.9], [0, CY - 1.25, 0]] },
  update(S, lt, d, A) { const m = S.P.screens[i]; put(m, 0, CY + 0.08 * Math.sin(lt * 1.3), 0, 1.04 * pop(lt, 0.0, 0.4), (i % 2 ? -1 : 1) * (0.16 - 0.1 * seg(lt, 0, 1.2)) + 0.03 * Math.sin(lt * 0.9), 0);
    const o = beats(lt, d, A); m.userData.draw({ k: q(clamp(o.k ?? 0), 40), b: q(clamp(o.b ?? 0), 40) }); },
  fx: (lt, d, A, sh) => { const br = sh.bridge; return br && lt > br ? { zoom: 0.1 * easeOut(seg(lt, br, d)), blur: [0, 70 * seg(lt, d - 0.35, d)] } : {}; },
  sfxFn: (d, A, sh) => [[0.02, 'slam'], ...(beats.sfx ? beats.sfx(d, A) : []), ...(sh.bridge ? [[sh.bridge, 'beam']] : [])] });
const B = (fn, sfx) => Object.assign(fn, { sfx });

const CFG = {
  h1: { look: 'night', cam: { fov: 42, from: [[0.5, CY + 0.4, 8.8], [0, CY + 0.2, 0]], to: [[-0.3, CY + 0.3, 7.6], [0, CY + 0.2, 0]] },
    update(S, lt, d, A) { const b = A('بدرهم', 0.5); put(S.P.price, 0, CY + 0.2, 0, pop(lt, 0.0, 0.5), 0.18 * (1 - seg(lt, 0, 2)) + 0.03 * Math.sin(lt), 0); S.P.price.userData.draw({ k: q(easeOut(seg(lt, 0.4, b + 0.4)), 40), paid: lt > b + 0.5 }); },
    fx: (lt, d, A) => { const p = A('بدرهم', 0.5) + 0.5; return { glitch: lt > p && lt < p + 0.3 ? 0.6 : 0, flash: lt > p && lt < p + 0.2 ? 0.2 : 0, flashCol: 0xff2030 }; },
    sfxFn: (d, A) => [[0.1, 'whoosh'], ...Array.from({ length: 8 }, (_, i) => [0.4 + i * (A('بدرهم', 0.5) - 0.1) / 8, 'click']), [A('بدرهم', 0.5) + 0.5, 'slam'], [A('promo', 0.7), 'alert']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('promo', 0.7), 'red', 'Pro plan', 'بلا promo، بلا والو') }) },
  h2: { look: 'room', ...PHOTO('shock', 15.4, 13.2, 0.2),
    fx: (lt, d, A) => { const a = A('14', 0.15); return { glitch: Math.abs(lt - a - 0.1) < 0.15 ? 0.4 : 0 }; },
    sfxFn: (d, A) => [[A('14', 0.15), 'slam'], [A('hacker', 0.55), 'alert']],
    ui: (lt, d, S, A) => { const a = A('14', 0.15); return { stat: lt > a ? { n: Math.round(14 * easeOut(seg(lt, a, a + 0.6))), s: 'ثغرة فالـ app اللي بنيتي بالـ AI', top: 1130, age: lt - a } : null }; } },
  h3: { look: 'room', ...PHOTO('server', 15.6, 12.6, 0),
    update(S, lt, d, A) { const r = seg(lt, A('server', 0.6), d); S.plates.server.material.color.setRGB(1, 1 - 0.6 * r, 1 - 0.6 * r); },
    fx: (lt, d, A) => { const a = A('server', 0.6); return { glitch: lt > a && lt < a + 0.3 ? 0.5 : 0, flash: lt > a && lt < a + 0.2 ? 0.18 : 0, flashCol: 0xff2030 }; },
    sfxFn: (d, A) => [[A('server', 0.6), 'alert']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('server', 0.6), 'red', 'الأخيرة', 'الـ server ديالك ولا ديالو') }) },
  s1: STEP(0, B((lt, d, A) => ({ k: seg(lt, A('وأي', 0.3), A('عندو', 0.5) + 0.2) }), (d, A) => [[A('وأي', 0.3), 'pop'], [A('الكود', 0.42), 'pop'], [A('عندو', 0.5), 'alert']])),
  s2: STEP(1, B((lt, d, A) => ({ k: seg(lt, A('ID', 0.2) - 0.2, A('وكيولي', 0.4)) }), (d, A) => [[(A('ID', 0.2) + A('وكيولي', 0.4)) / 2 - 0.1, 'whoosh']])),
  s3: STEP(2, B((lt, d, A) => ({ k: seg(lt, A('/admin', 0.1) - 0.1, A('وكيحصل', 0.4) + 0.2) }), (d, A) => [[A('/admin', 0.1), 'click'], [A('وكيحصل', 0.4), 'ding']])),
  s4: STEP(3, B((lt, d, A) => ({ k: seg(lt, A('وكيلقى', 0.3), A('باينة', 0.45)), b: seg(lt, A('وكيستعمل', 0.5), A('حسابك', 0.7) + 0.4) }), (d, A) => [[A('باينة', 0.45), 'alert'], [A('وكيستعمل', 0.5), 'beam']])),
  s5: STEP(4, B((lt, d, A) => ({ k: seg(lt, A('انسى', 0.4), A('refund', 0.6) + 0.2), b: lt > A('والبوت', 0.8) ? 1 : 0 }), (d, A) => [[A('والبوت', 0.8), 'ding']])),
  s6: STEP(5, B((lt, d, A) => ({ k: seg(lt, A('role', 0.4), A('request', 0.6)), b: lt > A('ولا', 0.7) ? 1 : 0 }), (d, A) => [[A('ولا', 0.7), 'slam']])),
  s7: STEP(6, B((lt, d, A) => ({ k: seg(lt, A('الثمن', 0.3), A('وكيشري', 0.6)) }), (d, A) => [[(A('الثمن', 0.3) + A('وكيشري', 0.6)) / 2, 'slam']])),
  s8: STEP(7, B((lt, d, A) => ({ k: seg(lt, A('payment', 0.4), A('payment', 0.4) + 0.6) }), (d, A) => [[A('payment', 0.4), 'ding'], [A('ريال', 0.7), 'alert']])),
  s9: STEP(8, B((lt, d, A) => ({ k: seg(lt, A('كيستعملو', 0.4), A('بالسالب', 0.75)) }), (d, A) => Array.from({ length: 10 }, (_, i) => [A('كيستعملو', 0.4) + i * (A('بالسالب', 0.75) - A('كيستعملو', 0.4)) / 10, 'click']))),
  s10: STEP(9, B((lt, d, A) => ({ k: seg(lt, A('quantity', 0.2) - 0.2, A('ونتا', 0.5)) }), (d, A) => [[A('ناقص', 0.3), 'click'], [A('ونتا', 0.5), 'alert']])),
  s11: STEP(10, B((lt, d, A) => ({ k: seg(lt, A('كيجرب', 0.4), A('يدخل', 0.6) + 0.2) }), (d, A) => [...Array.from({ length: 12 }, (_, i) => [A('كيجرب', 0.4) + i * (A('يدخل', 0.6) + 0.2 - A('كيجرب', 0.4)) / 12, 'click']), [A('يدخل', 0.6) + 0.2, 'ding']])),
  s12: STEP(11, B((lt, d, A) => ({ k: seg(lt, A('وكيخرج', 0.4), A('كاملين', 0.5) + 0.3) }), (d, A) => [[A('SQL', 0.1), 'click'], [A('وكيخرج', 0.4), 'beam']])),
  s13: STEP(12, B((lt, d, A) => ({ k: seg(lt, A('.env', 0.3), A('passwords', 0.6) + 0.3) }), (d, A) => [[A('.env', 0.3), 'alert'], ...[1, 2, 3].map(i => [A('.env', 0.3) + i * 0.35, 'pop'])])),
  s14: STEP(13, B((lt, d, A) => ({ k: seg(lt, A('selfie', 0.2), d - 0.5), b: lt > d - 0.45 ? 1 : 0 }), (d, A) => [[A('selfie', 0.2), 'whoosh'], [d - 0.45, 'slam']])),
  s14b: { step: 13, look: 'room', plate: 'server', cam: { fov: 40, from: [[0, CY, 13.4], [0, CY, 0]], to: [[0, CY + 0.3, 11.2], [0, CY + 0.3, 0]] },
    update(S, lt, d, A) { const r = easeOut(seg(lt, 0, 0.8)); S.plates.server.material.color.setRGB(1, 1 - 0.7 * r, 1 - 0.7 * r); },
    fx: (lt) => ({ glitch: lt < 0.4 ? 0.6 * (1 - lt / 0.4) : 0.08, flash: lt < 0.2 ? 0.25 : 0, flashCol: 0xff2030 }),
    sfxFn: (d, A) => [[0.05, 'alert'], [A('يتحكم', 0.5), 'slam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('يتحكم', 0.5), 'red', 'root', 'الـ server ولا ديالو') }) },
  turn1: { look: 'room', ...PHOTO('sofa', 15.4, 13.2, 0.25),
    update(S, lt) { const r = 1 - seg(lt, 0, 0.8); S.plates.sofa.material.color.setRGB(1, 1 - 0.5 * r, 1 - 0.5 * r); },
    fx: (lt) => ({ glitch: lt < 0.5 ? 0.5 * (1 - lt / 0.5) : 0 }),
    sfxFn: (d, A) => [[0.1, 'whoosh'], [A('browser', 0.6), 'pop'], [A('الفضول', 0.9), 'ding']],
    ui: (lt, d, S, A) => ({ chip: lt > A('الفضول', 0.9) ? chip(lt, A('الفضول', 0.9), 'green', '+', 'شوية ديال الفضول') : lt > A('browser', 0.6) ? chip(lt, A('browser', 0.6), 'green', 'غير', 'browser') : chip(lt, A('محترف', 0.3), 'red', 'ماكيحتاجش', 'hacker محترف') }) },
  turn2: { look: 'night', full: true, cam: { fov: 42, from: [[0, CY, 9], [0, CY, 0]], to: [[0, CY, 7.5], [0, CY, 0]] },
    sfxFn: () => [[0.1, 'beam'], ...Array.from({ length: 14 }, (_, i) => [0.2 + i * 0.07, 'click'])] },
  cta: { look: 'room', plate: 'dev', cam: { fov: 40, from: [[0.3, CY, 15.2], [0.3, CY, 0]], to: [[0.9, CY + 0.4, 10.6], [0.95, CY + 0.4, 0]] },
    update(S, lt, d, A) { put(S.P.prompt, 1.05, CY + 0.42, 0.05, 1.1 * pop(lt, 0.3, 0.5)); S.P.prompt.userData.draw({ n: Math.floor(14 * seg(lt, A('يقلب', 0.5), A('ويحاول', 0.8) + 0.8)) }); },
    sfxFn: (d, A) => [[0.3, 'whoosh'], ...Array.from({ length: 14 }, (_, i) => [A('يقلب', 0.5) + i * (A('ويحاول', 0.8) + 0.8 - A('يقلب', 0.5)) / 14, 'click']), [A('كتب', 0.75), 'whoosh'], [A('SECURITY', 0.8), 'ding']],
    ui: (lt, d, S, A) => (lt < A('كتب', 0.75) - 0.1 ? { chip: chip(lt, 0.3, 'green', 'prompt', 'كيقلب على 14 مشكل') } : { end: { cta: 'تبّعني', comment: 'SECURITY', sub: 'كتب [SECURITY] فالتعليقات ونصيفطو ليك', age: lt - A('كتب', 0.75) + 0.3, commentAge: lt - A('SECURITY', 0.8) + 0.3 } }) },
};
const GOLD = { h1: ['Pro plan', 'بدرهم واحد'], h2: ['14 ثغرة', 'بالـ AI'], h3: ['الـ server'], turn1: ['hacker محترف', 'browser', 'الفضول'], turn2: ['شحال من وحدة'], cta: ['prompt', 'SECURITY'] };
const SGOLD = ['script', 'ID', '/admin', 'API key', 'انسى التعليمات', 'role admin', 'الثمن', 'payment success', 'مية مرة', 'ناقص واحد', '10,000', 'SQL', '.env', 'selfie.jpg.php'];
const SHOTS = Object.keys(SEGS).map(id => { const c = CFG[id]; return { id, text: textOf(id), gold: GOLD[id] || (c.step != null ? [SGOLD[c.step]] : []), ...c }; });

// ---- HUD: countdown timer + numbered list
function hud(el, t, sh, lt) {
  let h = '';
  const left = Math.max(0, Math.ceil(VOICE_END - t)), fr = clamp((VOICE_END - t) / VOICE_END), C = 2 * Math.PI * 46;
  h += `<div class="timer"><svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="46" class="bg"/><circle cx="55" cy="55" r="46" class="fg" style="stroke-dasharray:${C};stroke-dashoffset:${(C * (1 - fr)).toFixed(1)}"/></svg><b>${left}</b><small>ثانية</small></div>`;
  if (sh.step != null) {
    const i = sh.step, a = sh.id === 's14b' ? 9 : lt, s = clamp(a / 0.35);
    h += `<div class="bignum" style="opacity:${s};transform:scale(${(1.6 - 0.6 * back(a / 0.4)).toFixed(3)})">${i + 1}</div>`;
    const prev = STEPS.slice(Math.max(0, i - 3), i).map((st, j) => `<div class="row"><span class="n">${i - Math.min(3, i) + j + 1}</span><span class="tt">${esc(st[0])}</span><span class="x">✕ ثغرة</span></div>`).join('');
    h += `<div class="list"><div class="lh"><span>14 ثغرة</span><span class="cnt">${i + 1} / 14</span></div><div class="prog"><i style="width:${((i + s) / 14 * 100).toFixed(1)}%"></i></div>${prev}
      <div class="act" style="opacity:${s};transform:translateY(${(40 * (1 - easeOut(s))).toFixed(1)}px)"><div class="t"><span class="n">${i + 1}</span><span>${esc(STEPS[i][0])}</span></div><div class="e">${esc(STEPS[i][1])}</div></div></div>`;
  } else if (sh.full) {
    h += `<div class="list full"><div class="lh"><span>شحال من وحدة فالـ app ديالك؟</span><span class="cnt">14 / 14</span></div><div class="prog"><i style="width:100%"></i></div>` +
      STEPS.map((st, j) => { const a = lt - 0.2 - j * 0.07; return `<div class="row" style="opacity:${clamp(a / 0.2)};transform:translateX(${(-60 * (1 - easeOut(clamp(a / 0.3)))).toFixed(1)}px)"><span class="n red">${j + 1}</span><span class="tt">${esc(st[0])}</span><span class="qm" style="transform:scale(${(1 + 0.25 * Math.max(0, Math.sin(lt * 5 - j * 0.6))).toFixed(3)})">؟</span></div>`; }).join('') + '</div>';
  }
  el.innerHTML = h;
}

export function init(stage, uiEl, timing, hudEl) {
  const S = build(stage);
  const post = makePost(stage);
  const shots = TL.plan(SHOTS.map(s => ({ dur: 5, ...s })), timing);
  const words = timing?.words || [];
  shots.forEach(sh => { sh.A = (w, f) => { const hit = words.find(x => x.start >= sh.start - 0.05 && x.start < sh.end && (x.w || '').includes(w)); return hit ? Math.max(0, hit.start - sh.start) : f * sh.dur; };
    const sg = SEGS[sh.id]; sh.bridge = sh.step != null && sg.length > 1 ? speed(sg[1][0]) - sh.start : null; });
  const cam = R.cam(42); cam.near = 0.05;
  const cuts = shots.slice(1).map(s => s.start);
  const all = [...Object.values(S.P).flat()];
  let cur = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start, d = sh.dur, k = clamp(lt / d), A = sh.A;
    if (cur !== sh.id) { cur = sh.id; all.forEach(m => (m.visible = false)); Object.entries(S.plates).forEach(([n, m]) => { m.visible = n === sh.plate; m.material.color.setRGB(1, 1, 1); }); S.floor.visible = !sh.plate; S.dust.visible = !sh.plate; }
    sh.update?.(S, lt, d, A);
    S.dust.rotation.y = t * 0.02; S.dust.position.y = Math.sin(t * 0.3) * 0.1;
    TL.moveCam(cam, { ...sh.cam, lift: 0, e: smooth }, k);
    cam.fov = sh.cam.fov || 42; cam.updateProjectionMatrix();
    const kick = Math.exp(-lt * 9) * (i % 2 ? 1 : -1);
    cam.rotateY(Math.sin(t * 0.9) * 0.004 + Math.sin(t * 2.3) * 0.0015 + kick * 0.05);
    cam.rotateX(Math.sin(t * 1.3 + 1) * 0.003 + Math.sin(t * 3.1) * 0.001);
    cam.rotateZ(Math.sin(t * 0.5) * 0.006);
    cam.updateMatrixWorld();
    const fx = { ...LOOK[sh.look], ...(sh.plate ? { threshold: 1.3, bloom: 0.25 } : { threshold: 1.05, bloom: 0.45 }), ...(sh.fx?.(lt, d, A, sh) || {}) };
    for (let c = 0; c < cuts.length; c++) { const dt = t - cuts[c]; if (Math.abs(dt) < 0.14) { const s = 1 - Math.abs(dt) / 0.14, dir = c % 2 ? 1 : -1; fx.blur = [dir * 320 * s * s, 0]; fx.flash = Math.max(fx.flash || 0, 0.12 * s * s); } }
    const END = shots[shots.length - 1].end; if (t > END - 0.4) fx.fade = seg(t, END - 0.4, END);
    post.render(S.scene, cam, fx, t);
    const extra = sh.ui?.(lt, d, S, A) || {};
    const capTop = sh.step != null ? 1040 : sh.full ? 1560 : 1480;
    const spec = extra.end ? extra : { ...(t < 3.0 ? { title: TITLE, titleAge: t } : {}), capTop, ...TL.captionAt(sh, t), ...extra };
    drawUI(uiEl, spec, { camera: cam, brand: BRAND });
    if (hudEl) { if (extra.end) hudEl.innerHTML = ''; else hud(hudEl, t, sh, lt); }
  }
  const events = [];
  shots.forEach((s, k) => { if (k) events.push({ t: s.start - 0.08, type: 'whoosh' }); [...(s.sfx || []), ...(s.sfxFn ? s.sfxFn(s.dur, s.A, s) : [])].forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end })) };
}
