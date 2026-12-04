// «الـ IA ولّات كتهكّر بوحدها» (ARTEX) — animated film. renderAt(t) depends only on t.
// Look: cinematic post (bloom, grade, grain), whip-blur cuts, glitch hits, count-up numbers, handheld drift.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as SCR from '../../engine/screens.js';
import * as CS from '../../engine/components/corpscreens.js';
import * as BK from '../../engine/components/bank.js';
import { drawUI } from '../../engine/ui.js';
import { makePost, LOOK } from '../../engine/post.js';
import * as TL from '../../engine/timeline.js';
import { build, BRAND, TPE, PHONE, ATM, GATE, ZERO, SPHONE } from './world.js';
const { THREE } = K; const { seg, ease, easeOut, backOut, lerp, clamp } = TL;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'الـ IA ولّات [كتهكّر]\n[بوحدها]';
const TITLE_END = 3.2;                 // hook title only at the start
const FAILLES = [5, 18, 27, 34, 46, 59, 63, 77, 82];
const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };   // smootherstep for camera

// ---------- helpers ----------
const fmt = (n, dec = 0) => n.toFixed(dec).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const count = (lt, at, to, dur = 0.9, dec = 0) => fmt(to * easeOut(seg(lt, at, at + dur)), dec);
const stat = (lt, at, n, s, top) => (lt > at ? { n, s, top, age: lt - at } : null);
const tag = (lt, at, p, text, cls = 'dark', dy = -120, dx = 0) => (lt > at ? [{ at: p, text, cls, dy, dx, age: lt - at }] : []);
let redrawKeys = {};
const once = (key, val, fn) => { if (redrawKeys[key] === val) return; redrawKeys[key] = val; fn(); };
const TW = (T, i) => T.userData.pos[i].clone().add(T.position);

// tower state from scratch every frame (deterministic)
function tower(T, { lit = true, red = [], bricks = {}, zero = false, all = null } = {}) {
  const u = T.userData;
  for (let i = 0; i < u.n; i++) u.setWin(i, all ? all(i) : (lit && (i * 7) % 5 === 0 ? BK.WIN.lit : BK.WIN.dark));
  red.forEach(i => u.setWin(i, BK.WIN.red));
  for (let i = 0; i < u.n; i++) u.brick(i, bricks[i] ?? 0);
  if (zero) u.setWin(ZERO, BK.WIN.zero);
}

// ---------- shots ----------
// cam: { fov, from:[pos,target], to:[pos,target], e } ; set: scene key ; look: post look ; fx(lt,d): extra post fx
const SHOTS = [
  { id: 'hook', set: 'C', look: 'day', dur: 5.0, text: 'تخيّل نهار تفيق، تمشي تخلّص القهوة… la carte: refusée.', gold: ['refusée', 'القهوة'],
    cam: { fov: 38, from: [[1.0, 2.2, 5.6], [-1.5, 0.9, 2.3]], to: [[-1.95, 1.55, 3.15], TPE.toArray()], e: smooth },
    camFov: k => lerp(38, 30, smooth(k)),
    update(S, lt, d) { const r = lt > d * 0.62; once('tpe', r, () => { BK.tpeScreen(S.C.tpe.userData.ctx, r ? 'refused' : 'amount'); S.C.tpe.userData.redraw(); }); },
    fx: (lt, d) => ({ glitch: lt > d * 0.62 ? 0.5 * (1 - seg(lt, d * 0.62, d * 0.62 + 0.35)) : 0, flash: lt > d * 0.62 ? 0.25 * (1 - seg(lt, d * 0.62, d * 0.62 + 0.25)) : 0, flashCol: 0xff2030 }),
    sfxFn: d => [[d * 0.45, 'click'], [d * 0.62, 'alert']],
    ui: (lt, d) => ({ chip: lt > d * 0.62 ? { kind: 'red', label: 'la carte', text: 'refusée', age: lt - d * 0.62 } : null }) },
  { id: 'app', set: 'C', look: 'day', dur: 3.2, text: 'تحلّ l\'app ديال البنك… ما كتحلّش.', gold: ['ما كتحلّش'],
    fx0: 0, cam: { fov: 24, from: [[-0.85, 1.78, 1.8], PHONE.toArray()], to: [[-1.0, 1.72, 1.62], PHONE.toArray()], e: smooth },
    update(S, lt, d) { const err = lt > d * 0.68; const k = Math.round(lt * 30) / 30; once('app', err ? 'e' : k, () => SCR.bankApp(S.C.phone, err ? { state: 'error' } : { k: lt * 1.3 })); },
    fx: (lt, d) => ({ glitch: lt > d * 0.68 ? 0.35 * (1 - seg(lt, d * 0.68, d * 0.68 + 0.3)) : 0 }), sfxFn: d => [[0.3, 'click'], [d * 0.68, 'alert']] },
  { id: 'power', set: 'C', look: 'day', dur: 2.6, text: 'والضو كاين، والـ internet خدام.', gold: ['الضو', 'internet'],
    cam: { fov: 50, from: [[1.5, 2.0, 7.5], [1.5, 1.4, 0]], to: [[2.6, 2.6, 9.5], [2.5, 1.6, 0]], e: smooth },
    ui: (lt) => ({ chip: lt > 0.3 ? { kind: 'green', label: 'كلشي', text: 'خدام', age: lt - 0.3 } : null }) },
  { id: 'atm', set: 'C', look: 'day', dur: 7.0, text: 'هادشي ماشي film. فـ 2024، mise à jour غالطة ديال CrowdStrike طفّات 8 مليون ونص ديال البيسيات فـ العالم.', gold: ['ماشي film', '8 مليون ونص'],
    cam: { fov: 44, from: [[4.2, 1.7, 5.2], [6.5, 1.25, 0.2]], to: [[5.6, 1.45, 2.6], [6.5, 1.25, 0.2]], e: smooth },
    fx: (lt, d) => ({ zoom: lt > d * 0.55 && lt < d * 0.55 + 0.2 ? 0.05 : 0 }),
    sfxFn: d => [[0.6, 'alert'], [d * 0.55, 'slam']],
    ui: (lt, d) => ({ stat: stat(lt, d * 0.55, count(lt, d * 0.55, 8.5, 0.9, 1) + ' M', 'PC طفاو ف 2024', 330),
      tags: tag(lt, 1.0, ATM.clone().add(V(0, 1.35, 0.2)), 'ATM', 'red', -120) }) },
  { id: 'fbi', set: 'O', look: 'room', dur: 5.0, text: 'ودابا كاين حاجة جديدة. الـ FBI دار تحذير على outil سميتو ARTEX.', gold: ['FBI', 'ARTEX'],
    camFn: (S, k) => { const s = S.O.heroScreen(); return { fov: lerp(52, 32, smooth(k)), from: [[s.x + 3.5, 2.6, s.z + 5.5], s.toArray()], to: [[s.x + 0.5, 1.66, s.z + 1.55], s.toArray()], e: smooth }; },
    fx: (lt, d) => ({ glitch: lt > d * 0.72 ? 0.6 * (1 - seg(lt, d * 0.72, d * 0.72 + 0.4)) : 0.0, bloom: 0.9 }),
    sfxFn: d => [[0.4, 'beam'], [d * 0.45, 'alert'], [d * 0.72, 'slam']],
    ui: (lt, d, S) => ({ tags: tag(lt, d * 0.72, S.O.heroScreen().add(V(-0.1, 0.06, 0)), 'ARTEX', 'red', -170) }) },
  { id: 'remember', set: 'O', look: 'room', dur: 2.2, text: 'عقل عليه، غادي نرجعو ليه.', gold: ['عقل عليه'],
    camFn: (S) => { const s = S.O.heroScreen(); return { fov: 22, from: [[s.x + 0.35, 1.5, s.z + 1.25], s.clone().add(V(-0.08, 0.04, 0)).toArray()], to: [[s.x + 0.3, 1.48, s.z + 1.1], s.clone().add(V(-0.08, 0.04, 0)).toArray()] }; },
    fx: (lt) => ({ glitch: 0.12 + 0.25 * (Math.sin(lt * 9) > 0.85 ? 1 : 0) }) },
  // ---- the castle ----
  { id: 'castle', set: 'N', look: 'night', dur: 3.6, text: 'باش تفهم: كل système بحال قصر محصّن.', gold: ['قصر محصّن'],
    cam: { fov: 54, from: [[2, 1.6, 30], [0, 6, 0]], to: [[13, 3.5, 50], [0, 19, 0]], e: smooth },
    update(S, lt) { tower(S.N.bank, { all: i => (i * 7) % 5 === 0 && i / 96 < seg(lt, 0.2, 2.2) ? BK.WIN.lit : BK.WIN.dark }); },
    sfx: [[0.2, 'beam']], ui: (lt) => ({ tags: tag(lt, 1.6, V(0, 31, 5), 'système', 'dark', -90) }) },
  { id: 'gate', set: 'N', look: 'night', dur: 3.2, text: 'الدخول غير بالساروت: le mot de passe.', gold: ['بالساروت', 'le mot de passe'],
    camFn: (S) => { const r = S.N.fence.userData.reader.clone().add(GATE); return { fov: 40, from: [[r.x + 1.4, 1.7, r.z + 5.2], [r.x - 0.6, 1.3, r.z]], to: [[r.x + 0.9, 1.6, r.z + 3.8], [r.x - 0.5, 1.3, r.z]] }; },
    update(S, lt, d) { tower(S.N.bank, {}); const f = S.N.fence.userData, rd = f.reader.clone().add(GATE); const k = easeOut(seg(lt, 0.4, 1.2));
      S.N.badge.visible = true; S.N.badge.position.copy(rd).add(V(lerp(0.9, 0, k), lerp(-0.5, 0, k), 0.12 + (1 - k) * 0.4)); S.N.badge.rotation.set(0, 0, (1 - k) * 0.8);
      const ok = lt > 1.3; f.led.color.set(ok ? 0x34c759 : 0xff3b30).multiplyScalar(3); f.gate.position.x = 1.6 * ease(seg(lt, 1.5, 2.6)); },
    sfxFn: () => [[1.3, 'ding'], [1.5, 'whoosh']],
    ui: (lt, d, S) => ({ tags: tag(lt, 1.3, S.N.fence.userData.reader.clone().add(GATE), 'le mot de passe', 'gold', -150, -160) }) },
  { id: 'humans', set: 'N', look: 'night', dur: 3.0, text: 'ولكن اللي بناوه بشر، والبشر كيغلطو.', gold: ['كيغلطو'],
    cam: { fov: 46, from: [[-9, 3, 24], [0, 4, 5]], to: [[-5, 2.4, 19], [0, 3.5, 5]], e: smooth },
    update(S) { tower(S.N.bank, {}); S.N.badge.visible = false; S.N.fence.userData.gate.position.x = 1.6; },
    ui: () => ({}) },
  { id: 'failles', set: 'N', look: 'night', dur: 3.8, text: 'كل غلطة هي شرجم محلول: une faille.', gold: ['شرجم محلول', 'une faille'],
    cam: { fov: 50, from: [[11, 2.4, 46], [0, 17, 0]], to: [[8, 2.4, 40], [0, 18, 0]], e: smooth },
    update(S, lt, d) { const n = Math.floor(seg(lt, 0.4, d * 0.85) * FAILLES.length + 0.001); tower(S.N.bank, { red: FAILLES.slice(0, n) }); },
    sfxFn: d => FAILLES.map((_, i) => [0.4 + i * (d * 0.85 - 0.4) / FAILLES.length, 'pop']),
    fx: (lt, d) => { const st = (d * 0.85 - 0.4) / FAILLES.length, ph = ((lt - 0.4) % st) / st; return { flash: lt > 0.4 && lt < d * 0.85 ? 0.06 * (1 - ph) : 0, flashCol: 0xff2030 }; },
    ui: (lt, d, S) => ({ tags: tag(lt, d * 0.55, TW(S.N.bank, 34), 'une faille', 'red', -100) }) },
  { id: 'patch', set: 'N', look: 'night', dur: 5.6, text: 'الشركة كتسدّو بـ patch، هادي هي la mise à jour اللي ديما كتخلّيها لمن بعد.', gold: ['patch', 'la mise à jour', 'لمن بعد'],
    camFn: (S) => { const p = TW(S.N.bank, 5); return { fov: 44, from: [[p.x + 4.5, p.y + 1.2, p.z + 10], [p.x - 0.5, p.y + 0.6, p.z]], to: [[p.x + 2.8, p.y + 0.9, p.z + 7.5], [p.x - 0.6, p.y + 0.5, p.z]] }; },
    update(S, lt) { tower(S.N.bank, { red: FAILLES, bricks: { 5: easeOut(seg(lt, 0.6, 2.2)), 18: easeOut(seg(lt, 1.6, 3.2)) } }); S.N.workers.forEach((w, i) => (w.position.y = Math.abs(Math.sin(lt * 5 + i)) * 0.04)); },
    sfxFn: () => [[0.8, 'slam'], [1.8, 'slam'], [2.4, 'ding']],
    ui: (lt, d, S) => ({ chip: lt > 2.3 ? { kind: 'green', label: 'patch', text: 'la mise à jour', age: lt - 2.3 } : null, tags: tag(lt, 1.0, TW(S.N.bank, 5), 'patch', 'gold', -110) }) },
  { id: 'zeroday', set: 'N', look: 'night', dur: 4.6, text: 'والأخطر هي الـ zero-day: شرجم حتى مول القصر ما عارفش بيه.', gold: ['zero-day', 'ما عارفش'],
    camFn: (S, k) => { const p = TW(S.N.bank, ZERO); return { fov: lerp(40, 20, smooth(k)), from: [[p.x + 6, p.y + 2, 28], p.toArray()], to: [[p.x + 2.5, p.y + 0.6, 20], p.toArray()] }; },
    update(S) { const b = {}; FAILLES.forEach(i => (b[i] = 1)); tower(S.N.bank, { bricks: b, zero: true }); },
    fx: (lt, d) => ({ vig: 0.5 + 0.3 * seg(lt, 0, d), zoom: lt < 0.25 ? 0.06 * (1 - lt / 0.25) : 0 }),
    sfxFn: d => [[d * 0.3, 'beam']],
    ui: (lt, d, S) => ({ chip: lt > d * 0.3 ? { kind: 'red', label: 'الأخطر', text: 'zero-day', age: lt - d * 0.3 } : null, tags: tag(lt, d * 0.3, TW(S.N.bank, ZERO), 'zero-day', 'gold', -120) }) },
  { id: 'apple', set: 'N', look: 'night', dur: 4.2, text: 'Apple كتخلّص حتى 2 مليون دولار على faille بحال هادي.', gold: ['2 مليون دولار'],
    camFn: (S) => { const p = TW(S.N.bank, ZERO); return { fov: 20, from: [[p.x + 2.5, p.y + 0.6, 20], p.toArray()], to: [[p.x + 1.2, p.y + 0.2, 16], p.toArray()] }; },
    update(S) { const b = {}; FAILLES.forEach(i => (b[i] = 1)); tower(S.N.bank, { bricks: b, zero: true }); },
    sfxFn: () => [[0.5, 'ding'], [1.4, 'slam']],
    ui: (lt) => ({ stat: stat(lt, 0.5, '$' + count(lt, 0.5, 2000000, 1.1), 'على faille وحدة', 1120) }) },
  // ---- ARTEX changes the game ----
  { id: 'months', set: 'E', look: 'room', dur: 5.6, text: 'علاش ما كنتهكّروش كل نهار؟ حيت لقيان faille كان كياخد شهور ديال خبراء.', gold: ['شهور', 'خبراء'],
    cam: { fov: 46, from: [[1.6, 1.7, 1.4], [-0.4, 1.2, -0.8]], to: [[1.0, 1.5, 0.75], [-0.5, 1.3, -0.9]], e: smooth },
    update(S, lt, d) { const M = ['JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE']; const m = M[Math.min(M.length - 1, Math.floor(seg(lt, d * 0.4, d) * M.length))];
      once('cal', m, () => { CS.calendarPage(S.E.calendar.userData.ctx, m); S.E.calendar.needsUpdate = true; });
      const off = Math.floor(lt * 6); once('code', off, () => { CS.codeScreen(S.E.laptop.userData.ctx, { hl: 12, off }); S.E.laptop.userData.redraw(); S.E.mons.forEach((mn, i) => { CS.codeScreen(mn.userData.ctx, { off: i * 300 + off * 2 }); mn.userData.redraw(); }); }); },
    sfxFn: d => Array.from({ length: 8 }, (_, i) => [d * 0.4 + i * d * 0.07, 'click']),
    ui: (lt, d) => ({ stat: stat(lt, d * 0.55, 'شهور', 'ديال الخدمة ديال خبراء', 330) }) },
  { id: 'soc', set: 'SOC', look: 'room', dur: 4.6, text: 'ARTEX تصاوب للشركات، باش يقلبو على الشراجم ديالهم قبل الهاكرز.', gold: ['للشركات', 'الشراجم'],
    cam: { fov: 50, from: [[1.6, 1.8, 4.2], [0, 1.4, -2.5]], to: [[0.4, 1.65, 2.6], [0, 1.5, -2.5]], e: smooth },
    sfx: [[0.4, 'beam']], ui: (lt) => ({ chip: lt > 0.6 ? { kind: 'green', label: 'تصاوب', text: 'للشركات', age: lt - 0.6 } : null }) },
  { id: 'opensource', set: 'D', look: 'hack', dur: 3.6, text: 'ولكن تحطّ open source. أي واحد يقدر يستعملو:', gold: ['open source', 'أي واحد'],
    cam: { fov: 44, from: [[1.7, 1.7, 1.4], [-0.05, 1.05, -0.55]], to: [[1.15, 1.45, 0.8], [-0.05, 1.05, -0.55]], e: smooth },
    update(S, lt) { const n = Math.min(7, 1 + Math.floor(lt * 2.2)); once('ai', n, () => { CS.aiConsole(S.D.laptop.userData.ctx, { n }); S.D.laptop.userData.redraw(); S.D.mons.forEach(m => { CS.aiConsole(m.userData.ctx, { n: Math.max(1, n - 3) }); m.userData.redraw(); }); }); },
    fx: (lt) => ({ glitch: lt < 0.35 ? 0.8 * (1 - lt / 0.35) : 0 }),
    sfx: [[0.05, 'slam']], ui: (lt) => ({ chip: lt > 0.3 ? { kind: 'red', label: 'ولكن', text: 'open source', age: lt - 0.3 } : null }) },
  { id: 'swarm', set: 'N', look: 'night', dur: 4.0, text: 'كتعطيه الهدف، وهو يهكّر بوحدو.', gold: ['الهدف', 'بوحدو'],
    cam: { fov: 56, from: [[16, 3, 56], [0, 17, 0]], to: [[9, 2.2, 42], [0, 19, 0]], e: smooth },
    update(S, lt, d) { swarmAttack(S, lt, d); },
    fx: (lt, d) => ({ bloom: 0.95, glitch: lt > d * 0.75 ? 0.25 : 0 }), sfxFn: d => [[0.1, 'whoosh'], ...Array.from({ length: 10 }, (_, i) => [0.9 + i * 0.22, 'pop']), [d * 0.75, 'alert']],
    ui: (lt) => ({ tags: tag(lt, 0.8, V(-7, 24, 8), 'agents IA', 'dark', -90) }) },
  { id: 'korea', set: 'N', look: 'night', dur: 7.0, text: 'وفـ كوريا الجنوبية، بنوكة تهكّرو وحدة مورا وحدة، وتسرقات الداتا ديال 67 ألف واحد. والأداة؟ ARTEX.', gold: ['وحدة مورا وحدة', '67 ألف', 'ARTEX'],
    cam: { fov: 55, from: [[0, 140, 30], [0, 0, -10]], to: [[14, 110, 55], [0, 0, -10]], e: smooth },
    update(S, lt, d) { const T = [S.N.bank, ...S.N.others];
      T.forEach((t, i) => { const at = 0.5 + i * 0.5; const k = seg(lt, at, at + 1.0); const r = S.N.rings[i]; r.visible = k > 0 && k < 1; r.scale.setScalar(0.3 + k * 1.2); r.material.opacity = 0.9 * (1 - k);
        tower(t, { lit: true, all: j => (lt > at && j % 2 ? BK.WIN.red : ((j * 7 + i) % 5 === 0 ? BK.WIN.lit : BK.WIN.dark)) }); }); },
    fx: (lt, d) => ({ glitch: lt > d * 0.82 ? 0.55 * (1 - seg(lt, d * 0.82, d * 0.82 + 0.5)) : 0 }),
    sfxFn: d => [...Array.from({ length: 8 }, (_, i) => [0.5 + i * 0.5, 'alert']), [d * 0.55, 'slam'], [d * 0.82, 'slam']],
    ui: (lt, d) => ({ stat: stat(lt, d * 0.55, count(lt, d * 0.55, 67000, 1.0), 'واحد تسرقات الداتا ديالو', 1120), tags: lt > d * 0.82 ? [{ at: V(0, 45, 0), text: 'ARTEX', cls: 'red', dy: -60, age: lt - d * 0.82 }] : [] }) },
  { id: 'map', set: 'N', look: 'night', dur: 7.4, text: 'والخطير: حتى الـ patch ولّا خريطة. الـ IA كتشوف شنو تسدّ عند شركة، وكتمشي تقلب على نفس الشرجم عند الخرين.', gold: ['خريطة', 'نفس الشرجم'],
    cam: { fov: 58, from: [[0, 26, 62], [0, 8, -12]], to: [[-8, 34, 70], [0, 6, -14]], e: smooth },
    update(S, lt, d) { patchMap(S, lt, d); },
    fx: (lt, d) => ({ bloom: 0.9, gain: [1.08, 0.94, 0.94], flash: lt > d * 0.5 && lt < d * 0.5 + 0.2 ? 0.15 : 0, flashCol: 0xff2030 }),
    sfxFn: d => [[0.5, 'slam'], [d * 0.5, 'alert'], [d * 0.65, 'whoosh']],
    ui: (lt) => ({ chip: lt > 0.8 ? { kind: 'red', label: 'الخطير', text: 'الـ patch ولّا خريطة', age: lt - 0.8 } : null }) },
  // ---- what to do ----
  { id: 'tips', set: 'L', look: 'room', dur: 10.5, text: 'شنو تدير؟ واحد: خلّي فالدار cash يكفيك سيمانة. جوج: دير les mises à jour automatiques. تلاتة: 2FA على كلشي. ربعة: mot de passe مختلف لكل site.', gold: ['cash', 'automatiques', '2FA', 'مختلف'],
    cam: { fov: 40, from: [[0.9, 1.6, 3.6], [-1.0, 1.0, 0.6]], to: [[-0.55, 1.5, 1.6], SPHONE.toArray()], e: smooth },
    camFov: k => lerp(40, 24, smooth(seg(k, 0.25, 0.6))),
    update(S, lt, d) { const on = lt < d * 0.38 ? 0 : lt < d * 0.62 ? 1 : lt < d * 0.82 ? 2 : 3; once('set', on, () => SCR.securitySettings(S.L.phone, { on })); },
    sfxFn: d => [0.12, 0.38, 0.62, 0.82].map(f => [d * f, 'ding']),
    ui: (lt, d) => { const at = [0.12, 0.38, 0.62, 0.82].map(f => d * f); const T = ['cash لسيمانة', 'les mises à jour auto', '2FA على كلشي', 'mot de passe لكل site'];
      return { checks: T.map((text, i) => (lt > at[i] ? { n: i + 1, text, age: lt - at[i] } : null)).filter(Boolean) }; } },
  { id: 'cta', set: 'L', look: 'room', dur: 7.5, text: 'وجدت ليك checklist ديال 5 réglages خاصك تبدلهم فـ تيليفونك اليوم. كتب AMAN فالكومنتير، ونصيفطها ليك. وتبّعني باش تعرف شنو جاي.', gold: ['AMAN', 'checklist'],
    cam: { fov: 50, from: [[0.9, 1.55, 3.9], [-0.9, 1.0, 0.6]], to: [[1.2, 1.7, 4.6], [-0.9, 1.0, 0.6]] },
    sfx: [[0.2, 'whoosh'], [1.3, 'ding']],
    ui: (lt) => ({ end: { cta: 'تبّعني', comment: 'AMAN', sub: 'كتب [AMAN] فالكومنتير ونصيفطليك la checklist', age: lt } }) },
];

// swarm: agents spiral in from the sky and hit windows; a window turns red when its agent lands
function swarmAttack(S, lt, d) {
  const B = S.N.bank, u = B.userData, sw = S.N.swarm.userData, hit = new Set();
  for (let i = 0; i < sw.n; i++) {
    const w = (i * 37) % u.n, T = TW(B, w).add(V(0, 0, 0.4));
    const a0 = 0.15 + ((i * 0.618) % 1) * 1.6, k = seg(lt, a0, a0 + 1.1), e = easeOut(k);
    const ang = i * 2.399, R0 = 30 + (i % 13) * 2;
    const S0 = V(Math.cos(ang) * R0, 20 + Math.sin(i) * 18, 40 + Math.sin(ang) * R0 * 0.6);
    const p = S0.clone().lerp(T, e); p.x += Math.sin(k * 6 + i) * (1 - e) * 3; p.y += Math.cos(k * 5 + i) * (1 - e) * 2;
    if (k >= 1) { p.copy(T).add(V(Math.sin(lt * 3 + i) * 0.4, Math.cos(lt * 2.6 + i) * 0.3, 0.2)); hit.add(w); }
    sw.setAt(i, p, k > 0 ? 1 : 0.0001);
  }
  sw.commit();
  tower(B, { all: j => (hit.has(j) ? BK.WIN.red : ((j * 7) % 5 === 0 ? BK.WIN.lit : BK.WIN.dark)) });
}
// patch → map: the bank bricks the zero-day window, agents fly to the same window on three other towers
function patchMap(S, lt, d) {
  const N = S.N, sw = N.swarm.userData; tower(N.bank, { bricks: { [ZERO]: easeOut(seg(lt, 0.3, 1.3)) } });
  const tg = N.others.slice(0, 3);
  tg.forEach((t, j) => tower(t, { all: i => (i === ZERO % t.userData.n && lt > d * 0.5 + j * 0.35 + 0.9 ? BK.WIN.red : ((i * 7 + j) % 5 === 0 ? BK.WIN.lit : BK.WIN.dark)) }));
  const src = TW(N.bank, ZERO).add(V(0, 0, 1));
  for (let i = 0; i < sw.n; i++) {
    if (i >= 240) { sw.setAt(i, V(0, -50, 0), 0.0001); continue; }
    const j = i % 3, t = tg[j], T = TW(t, ZERO % t.userData.n).add(V(0, 0, 0.6));
    const a0 = d * 0.5 + j * 0.35 + (i % 40) * 0.012, k = seg(lt, a0, a0 + 0.9), e = ease(k);
    const p = src.clone().lerp(T, e); p.y += Math.sin(k * Math.PI) * 8 + Math.sin(i * 1.7) * 0.8 * (1 - k); p.x += Math.cos(i * 2.3) * 0.8 * (1 - k);
    if (k >= 1) p.copy(T).add(V(Math.sin(lt * 3 + i) * 0.5, Math.cos(lt * 2 + i) * 0.4, 0));
    sw.setAt(i, p, k > 0 ? 1 : 0.0001);
  }
  sw.commit();
}

// ---------- film ----------
export function init(stage, uiEl, timing) {
  const S = build(stage);
  const post = makePost(stage);
  const shots = TL.plan(SHOTS, timing);
  const cam = R.cam(45); cam.near = 0.02;
  const scenes = { C: S.C.scene, O: S.O.scene, N: S.N.scene, E: S.E.scene, D: S.D.scene, SOC: S.SOC.scene, L: S.L.scene };
  const cuts = shots.slice(1).map(s => s.start);
  // reset the night city's per-shot props
  const resetN = () => { S.N.rings.forEach(r => (r.visible = false)); const sw = S.N.swarm.userData; for (let i = 0; i < sw.n; i++) sw.setAt(i, V(0, -50, 0), 0.0001); sw.commit();
    S.N.badge.visible = false; S.N.fence.userData.gate.position.x = 0; S.N.fence.userData.led.color.set(0xff3b30).multiplyScalar(3); [S.N.bank, ...S.N.others].forEach(t => tower(t, {})); };
  let cur = null;

  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start, d = sh.dur, k = clamp(lt / d);
    if (cur !== sh.id) { cur = sh.id; redrawKeys = {}; if (sh.set === 'N') resetN(); }
    sh.update?.(S, lt, d);
    // camera: keyed move + handheld drift + landing kick after a cut
    const keys = sh.camFn ? sh.camFn(S, k) : sh.cam;
    TL.moveCam(cam, { ...keys, lift: keys.lift ?? 0.02, e: keys.e || smooth }, k);
    if (sh.camFov) { cam.fov = sh.camFov(k); cam.updateProjectionMatrix(); }
    const kick = Math.exp(-lt * 9) * (i % 2 ? 1 : -1);
    cam.rotateY(Math.sin(t * 0.9) * 0.004 + Math.sin(t * 2.3) * 0.0015 + kick * 0.05);
    cam.rotateX(Math.sin(t * 1.3 + 1) * 0.003 + Math.sin(t * 3.1) * 0.001);
    cam.updateMatrixWorld();
    // cut transitions: directional whip blur on both sides of every cut
    let fx = { ...LOOK[sh.look], ...(sh.fx?.(lt, d) || {}) };
    for (let c = 0; c < cuts.length; c++) { const dt = t - cuts[c]; if (Math.abs(dt) < 0.16) { const s = 1 - Math.abs(dt) / 0.16, dir = c % 2 ? 1 : -1;
      fx.blur = [dir * 320 * s * s, 0]; fx.flash = Math.max(fx.flash || 0, 0.12 * s * s); } }
    if (t > shots[shots.length - 1].end - 0.4) fx.fade = seg(t, shots[shots.length - 1].end - 0.4, shots[shots.length - 1].end);
    post.render(scenes[sh.set], cam, fx, t);
    const extra = sh.ui?.(lt, d, S) || {};
    const spec = extra.end ? extra : { ...(t < TITLE_END ? { title: TITLE, titleAge: t } : {}), capTop: 1500, ...TL.captionAt(sh, t), ...extra };
    drawUI(uiEl, spec, { camera: cam, brand: BRAND });
  }
  const events = [];
  shots.forEach((s, k) => { if (k) events.push({ t: s.start - 0.08, type: 'whoosh' }); [...(s.sfx || []), ...(s.sfxFn ? s.sfxFn(s.dur) : [])].forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end })) };
}
