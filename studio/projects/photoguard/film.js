// «الـAI يقدر يزوّر وجهك» (MIT PhotoGuard) — animated film. renderAt(t) depends only on t.
// Beats are pinned to the voice: A(word) = time of that word inside the shot (from timing.json), with a fallback fraction.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as PH from '../../engine/components/photo.js';
import { drawUI } from '../../engine/ui.js';
import { makePost, LOOK } from '../../engine/post.js';
import * as TL from '../../engine/timeline.js';
import { build, BRAND, SPHONE, PY, EYES, NOSE, SMILE } from './world.js';
const { THREE } = K; const { seg, ease, easeOut, lerp, clamp } = TL;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'الـ AI يقدر [يزوّر]\nوجهك';
const TITLE_END = 3.0;
const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const stat = (lt, at, n, s, top) => (lt > at ? { n, s, top, age: lt - at } : null);
const chip = (lt, at, kind, label, text) => (lt > at ? { kind, label, text, age: lt - at } : null);
const tag = (lt, at, p, text, cls = 'dark', dy = -110, dx = 0) => (lt > at ? [{ at: p, text, cls, dy, dx, age: lt - at }] : []);
const hsh = (i) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
let RK = {}; const once = (k, v, fn) => { if (RK[k] === v) return; RK[k] = v; fn(); };
const LAP = { fov: 38, from: [[0.55, 1.3, 0.3], [0, 0.93, -0.72]], to: [[0.4, 1.18, 0.0], [0, 0.93, -0.72]] };
const markHome = [EYES, NOSE, SMILE];
const markWrong = [V(0.55, PY - 0.95, 0.1), V(-0.85, PY + 0.75, 0.1), V(0.65, PY + 1.25, 0.1)];

const SHOTS = [
  { id: 'hook', set: 'L', look: 'room', dur: 3.5, text: 'شي واحد يقدر ياخد تصويرة وحدة من الإنستا ديالك،', gold: ['تصويرة وحدة', 'الإنستا'],
    cam: { fov: 30, from: [[-0.4, 1.75, 2.2], SPHONE.toArray()], to: [[-0.8, 1.5, 1.42], SPHONE.toArray()] }, camFov: k => lerp(30, 22, smooth(k)),
    update(S, lt, d, A) { const sel = lt > A('تصويرة', 0.4); once('prof', sel, () => PH.socialProfile(S.L.phone, { sel })); },
    sfxFn: (d, A) => [[A('تصويرة', 0.4), 'click']], fx: () => ({ threshold: 1.2 }) },
  { id: 'fake', set: 'D', look: 'hack', dur: 6, text: 'ويستعمل الـ AI باش يصاوب تصويرة مزورة فيها نتا كدير شي حاجة عمرك ما درتيها.', gold: ['مزورة', 'عمرك ما درتيها'],
    cam: { fov: 46, from: [[1.3, 1.6, 1.2], [0, 0.95, -0.7]], to: LAP.to }, camFov: k => lerp(46, 38, smooth(k)),
    update(S, lt, d, A) { const out = A('مزورة', 0.5), ty = Math.round(seg(lt, 0.3, out - 0.8) * 30) / 30, pr = Math.round(seg(lt, out - 0.8, out) * 20) / 20;
      once('ed', lt > out ? 'out' : ty + '/' + pr, () => { PH.aiEditor(S.D.laptop.userData.ctx, { typed: ty, prog: lt > out ? 1 : pr, out: lt > out ? 'fake' : (pr > 0 ? 'wait' : null) }); S.D.laptop.userData.redraw(); }); },
    fx: (lt, d, A) => { const o = A('مزورة', 0.5); return { glitch: lt > o ? 0.5 * (1 - seg(lt, o, o + 0.35)) : 0, flash: lt > o ? 0.2 * (1 - seg(lt, o, o + 0.25)) : 0, flashCol: 0xff2030 }; },
    sfxFn: (d, A) => [...Array.from({ length: 10 }, (_, i) => [0.4 + i * 0.12, 'click']), [A('مزورة', 0.5), 'alert']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('مزورة', 0.5), 'red', 'IA', 'تصويرة مزوّرة') }) },
  { id: 'shield', set: 'V', look: 'night', dur: 7, text: 'ولكن بفضل واحد البحث ديال MIT، تقدر تبني درع كيخسر التصويرة المزورة قبل ما تتصاوب أصلا. ها كيفاش خدام، وكيفاش تقدر تبنيه بيدك.', gold: ['MIT', 'درع', 'بيدك'],
    cam: { fov: 44, from: [[3.5, 2.4, 9.5], [0, 2.1, 0]], to: [[-1.2, 2.0, 8.2], [0, 2.1, 0]] },
    update(S, lt, d, A) { const a = A('درع', 0.3); S.V.dome.visible = true; S.V.dome.userData.set(easeOut(seg(lt, a - 0.2, a + 0.8)), 0.25 + 0.25 * Math.max(0, Math.sin(lt * 3))); },
    sfxFn: (d, A) => [[A('درع', 0.3) - 0.2, 'beam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('MIT', 0.15), 'green', 'MIT', 'درع') }) },
  { id: 'blur', set: 'C', look: 'room', dur: 7, text: 'إذن كيفاش توقف الـ AI باش ما يبدلش وجهك… بلا ما تخبيه؟ إلا درتي flou للتصويرة، راها تخسرات عليك حتى نتا.', gold: ['بلا ما تخبيه', 'flou', 'حتى نتا'],
    cam: { fov: 40, from: [[1.8, 2.6, 6.4], [-0.1, 2.1, 0]], to: [[0.6, 2.3, 4.6], [-0.15, 2.15, 0]] },
    update(S, lt, d, A) { const b = Math.round(14 * easeOut(seg(lt, A('flou', 0.55), A('flou', 0.55) + 0.8))); once('blur', b, () => S.C.selfie.userData.redraw((g) => { g.filter = `blur(${b}px)`; g.drawImage(PH.portraitCanvas({}, 456, 608), 0, -40, 456, 608); g.filter = 'none'; })); },
    sfxFn: (d, A) => [[A('flou', 0.55), 'whoosh'], [A('تخسرات', 0.8), 'alert']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('تخسرات', 0.8), 'red', 'flou', 'تخسرات عليك') }) },
  { id: 'eyes', set: 'V', look: 'night', dur: 4, text: 'خاصك تبديل العين ديالك ما تشوفوش… ولكن الـ AI يشوفو.', gold: ['ما تشوفوش', 'يشوفو'],
    cam: { fov: 50, from: [[0, PY - 0.2, 13.5], [0, PY - 0.5, 0]], to: [[0, PY - 0.3, 12.0], [0, PY - 0.5, 0]] },
    update(S, lt, d, A) { const W = S.V; W.photo.position.x = -1.8; W.photo.scale.setScalar(0.85); W.photo2.visible = true; W.photo2.position.x = 1.8; W.photo2.scale.setScalar(0.85);
      W.photo2.userData.draw({ noise: Math.round(seg(lt, A('الـ', 0.55), A('الـ', 0.55) + 0.8) * 10) / 10 });
      W.eye.visible = true; W.eye.position.set(-1.8, 0.75, 2.4); W.eye.rotation.y = Math.sin(lt * 1.5) * 0.15; W.ais[0].visible = true; W.ais[0].position.set(1.8, 0.75, 2.4); W.ais[0].rotation.y = Math.sin(lt * 1.2) * 0.15; },
    sfxFn: (d, A) => [[A('الـ', 0.55), 'beam']],
    ui: (lt, d, S, A) => ({ tags: [...tag(lt, 0.3, V(-1.8, 4.1, 0), 'عينك', 'dark', -60), ...tag(lt, A('الـ', 0.55), V(1.8, 4.1, 0), 'الـ AI', 'gold', -60)] }) },
  { id: 'pixel', set: 'V', look: 'night', dur: 9, text: 'وهادشي كيخدم حيت بالنسبة ليك، التصويرة هي وجه. ولكن بالنسبة للـ AI، كل pixel غير ثلاثة ديال الأرقام: شحال فيه من الحمر، من الخضر، ومن الزرق.', gold: ['وجه', 'ثلاثة ديال الأرقام', 'الحمر', 'الخضر', 'الزرق'],
    cam: { fov: 40, from: [[0.4, PY, 7.6], [0, PY, 0]], to: [[4.6, 2.0, 5.8], [0.9, 1.6, 0.6]] },
    update(S, lt, d, A) { const W = S.V, k = easeOut(seg(lt, A('ولكن', 0.35), A('ولكن', 0.35) + 1.4));
      W.photo.visible = k < 0.02; W.blocks.visible = k >= 0.02; if (W.blocks.visible) W.blocks.userData.set((i) => { const r = hsh(i); const kk = clamp(k * 1.6 - r * 0.6); return { z: kk * (0.2 + r * 1.6), rx: kk * (r - 0.5) * 0.8 }; });
      W.rgb.visible = lt > A('pixel', 0.5); W.rgb.position.set(1.9, 0, 1.6); const rr = [A('الحمر', 0.7), A('الخضر', 0.8), A('الزرق', 0.9)];
      W.rgb.userData.set(W.rgb.userData.vals, 1);
      W.rgb.userData.bars.forEach(({ m, l }, i) => { const g = easeOut(seg(lt, A('pixel', 0.5) + i * 0.15, A('pixel', 0.5) + 0.6 + i * 0.15)); const hl = lt > rr[i] && lt < rr[i] + 0.6 ? 1.35 : 1; m.scale.y = Math.max(0.001, m.scale.y * g); m.position.y = m.scale.y / 2; l.position.y = m.scale.y + 0.2; l.visible = g > 0.5; m.scale.x = m.scale.z = hl; }); },
    sfxFn: (d, A) => [[A('ولكن', 0.35), 'whoosh'], [A('pixel', 0.5), 'pop'], [A('الحمر', 0.7), 'ding'], [A('الخضر', 0.8), 'ding'], [A('الزرق', 0.9), 'ding']],
    ui: (lt, d, S, A) => ({ tags: tag(lt, A('pixel', 0.5), V(1.9, 2.0, 1.6), 'pixel واحد', 'gold', -110) }) },
  { id: 'table', set: 'V', look: 'night', dur: 4.5, text: 'يعني السيلفي ديالك ف الحقيقة جدول فيه ملايين ديال الأرقام.', gold: ['جدول', 'ملايين'],
    cam: { fov: 40, from: [[0.3, 2.4, 6.6], [0, 2.4, 0]], to: [[0.9, 2.6, 5.0], [0, 2.4, 0]] },
    update(S, lt, d, A) { const W = S.V; const w = lt > A('جدول', 0.45); W.photo.visible = !w; W.wall.visible = w; W.wall.userData.draw({ fill: 0.35 }); },
    fx: (lt, d, A) => ({ zoom: Math.abs(lt - A('جدول', 0.45)) < 0.12 ? 0.05 : 0 }),
    sfxFn: (d, A) => [[A('جدول', 0.45), 'slam'], [A('ملايين', 0.7), 'pop']],
    ui: (lt, d, S, A) => ({ stat: stat(lt, A('ملايين', 0.7), fmt(36e6 * easeOut(seg(lt, A('ملايين', 0.7), A('ملايين', 0.7) + 0.9))), 'رقم ف سيلفي وحدة', 300) }) },
  { id: 'patterns', set: 'V', look: 'night', dur: 9, text: 'وملي الـ AI كيبدل التصويرة ديالك، ما كيشوفش وجهك… كيقلب على patterns ف هاد الأرقام، تعلّم بلي هي العينين، النيف، والضحكة.', gold: ['patterns', 'العينين', 'النيف', 'والضحكة'],
    cam: { fov: 40, from: [[1.2, 2.6, 7.6], [0, 2.4, 0]], to: [[0.3, 2.45, 5.4], [0.05, 2.4, 0]] },
    update(S, lt, d, A) { const W = S.V; const at = [A('العينين', 0.7), A('النيف', 0.8), A('والضحكة', 0.9)];
      W.marks.forEach((m, i) => { m.visible = lt > at[i]; m.position.copy(markHome[i]).add(V(0, 0, 0.08)); m.rotation.z = 0; m.userData.set(['العينين', 'النيف', 'الضحكة'][i], Math.round(seg(lt, at[i], at[i] + 0.45) * 30) / 30); }); },
    sfxFn: (d, A) => [[A('العينين', 0.7), 'pop'], [A('النيف', 0.8), 'pop'], [A('والضحكة', 0.9), 'pop']] },
  { id: 'tiny', set: 'V', look: 'night', dur: 4.5, text: 'إذن إلا بدلتي كل رقم بشوية صغيرة بزاف، العين ديالك ما غاديش تفرق،', gold: ['صغيرة بزاف', 'ما غاديش تفرق'],
    cam: { fov: 22, from: [[0.6, 2.8, 5.2], [-0.2, 2.6, 0]], to: [[0.25, 2.7, 4.5], [-0.2, 2.6, 0]] },
    update(S, lt, d, A) { const W = S.V; W.photo.visible = false; W.wall.visible = true; W.wall.userData.draw({ bump: lt > A('بشوية', 0.4) ? (Math.floor(lt * 3) % 2 ? 1 : -1) : 0 }); },
    sfxFn: (d, A) => Array.from({ length: 6 }, (_, i) => [A('بشوية', 0.4) + i * 0.33, 'click']),
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('العين', 0.65), 'green', 'عينك', 'ما غاديش تفرّق'), tags: tag(lt, A('بشوية', 0.4), V(-0.35, 2.75, 0.06), '±1', 'gold', -110) }) },
  { id: 'wrong', set: 'V', look: 'hack', dur: 5.5, text: 'ولكن تقدر تختار هاد التبديلات بطريقة كتخلي الـ patterns يديو الـ AI للطريق الغالط.', gold: ['patterns', 'للطريق الغالط'],
    cam: { fov: 36, from: [[0.3, 2.5, 6.0], [0.1, 2.4, 0]], to: [[0.8, 2.5, 7.0], [0.2, 2.4, 0]] },
    update(S, lt, d, A) { const W = S.V, a = A('يديو', 0.5), k = ease(seg(lt, a, a + 1.2)); W.photo.userData.draw({ noise: Math.round(seg(lt, 0.2, a) * 0.35 * 10) / 10 });
      const wrong = ['الضحكة', 'العينين', 'النيف'], right = ['العينين', 'النيف', 'الضحكة'];
      W.marks.forEach((m, i) => { m.visible = true; m.position.lerpVectors(markHome[i], markWrong[i], k).add(V(0, 0, 0.08)); m.rotation.z = k * [0.3, -0.4, 0.2][i]; m.userData.set(k > 0.5 ? wrong[i] : right[i], 1); }); },
    fx: (lt, d, A) => ({ glitch: Math.abs(lt - A('يديو', 0.5) - 0.6) < 0.25 ? 0.35 : 0 }), sfxFn: (d, A) => [[A('يديو', 0.5), 'whoosh'], [A('الغالط', 0.85), 'alert']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('الغالط', 0.85), 'red', 'AI', 'الطريق الغالط') }) },
  { id: 'repo', set: 'V', look: 'night', dur: 3.5, text: 'وهادشي بالضبط اللي كيدير الكود المجاني ديال MIT،', gold: ['الكود المجاني', 'MIT'],
    cam: { fov: 42, from: [[0.7, PY - 0.1, 8.6], [0.1, PY - 0.05, 0]], to: [[0.2, PY, 7.3], [0.1, PY - 0.05, 0]] },
    update(S, lt) { const W = S.V; W.photo.visible = false; W.gh.visible = true; const k = easeOut(seg(lt, 0.9, 1.6)); W.gh.userData.side.position.set(lerp(2.6, 0.95, k), PY - 0.95, 0.6); W.gh.userData.side.visible = lt > 0.9; },
    sfxFn: () => [[0.2, 'pop'], [1.3, 'click'], [2.0, 'click']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('المجاني', 0.5), 'green', 'MIT', 'كود مجاني'), tags: [...tag(lt, 0.4, V(-1.04, PY + 1.04, 0.05), 'MadryLab / photoguard', 'gold', -80, 170), ...tag(lt, 1.7, V(0.66, PY - 1.24, 0.66), 'MIT license · ★ 1k', 'dark', -40, -230)] }) },
  { id: 'loop', set: 'V', look: 'night', dur: 4.5, text: 'غير هو كيعاودها مئات المرات، كيسول الـ AI فين يدفع كل رقم،', gold: ['مئات المرات', 'فين يدفع'],
    cam: { fov: 46, from: [[0.2, 2.4, 9.2], [0.4, 2.1, 0]], to: [[1.2, 2.4, 8.0], [0.6, 2.1, 0]] },
    update(S, lt, d) { const W = S.V; W.photo.visible = false; W.wall.visible = true; const n = Math.max(1, Math.round(200 * easeOut(seg(lt, 0.2, d - 0.3))));
      W.wall.userData.draw({ bump: n % 2 ? 1 : 2 }); W.ring.visible = true; W.ring.userData.set(n, lt * 4);
      W.ais[0].visible = true; W.ais[0].position.set(2.9, 3.4, 0.8); W.ais[0].rotation.y = -0.5 + Math.sin(lt * 2) * 0.1;
      W.beams[0].visible = true; const tg = V(-0.8 + (n * 37 % 17) / 10, 1.2 + (n * 13 % 23) / 10, 0.1); W.beams[0].userData.set(V(2.5, 3.2, 0.9), tg, 1); },
    sfxFn: (d) => Array.from({ length: 14 }, (_, i) => [0.3 + i * (d - 0.6) / 14, 'click']),
    ui: (lt, d, S, A) => ({ stat: { n: String(Math.max(1, Math.round(200 * easeOut(seg(lt, 0.2, d - 0.3))))), s: 'مرة… كيعاودها مئات المرات', top: 300 }, tags: tag(lt, A('كيسول', 0.5), V(2.9, 4.0, 0.8), 'فين ندفع؟', 'gold', -80) }) },
  { id: 'lost', set: 'V', look: 'hack', dur: 3.5, text: 'حتى لين ما يبقى يفهم والو ف التصويرة ديالك.', gold: ['والو'],
    cam: { fov: 40, from: [[1.6, 2.2, 7.6], [0.6, 2.0, 0]], to: [[2.2, 2.3, 6.6], [0.6, 2.1, 0]] },
    update(S, lt, d) { const W = S.V; W.photo.userData.draw({ noise: Math.round((0.35 + 0.65 * seg(lt, 0, d * 0.6)) * 10) / 10 });
      W.marks.forEach((m, i) => { m.visible = true; m.position.copy(markWrong[i]).add(V(Math.sin(lt * 1.3 + i) * 0.3, Math.cos(lt + i * 2) * 0.3, 0.08)); m.rotation.z = lt * (i - 1) * 0.4; m.userData.set('؟', 1); });
      W.ais[0].visible = true; W.ais[0].position.set(2.4, 0.6, 2.4); W.ais[0].rotation.y = -0.6 + Math.sin(lt * 7) * 0.15; },
    fx: (lt) => ({ glitch: 0.15 + 0.25 * (Math.sin(lt * 11) > 0.8 ? 1 : 0) }), sfxFn: () => [[0.3, 'alert']],
    ui: (lt) => ({ tags: tag(lt, 0.4, V(2.4, 1.1, 2.4), '؟؟؟', 'red', -100) }) },
  { id: 'broken', set: 'C', look: 'room', dur: 5.5, text: 'إذن ملي شي واحد يحاول يزوّر السيلفي ديالك، التعديل كيخرج مهرّس وغريب.', gold: ['يزوّر', 'مهرّس وغريب'],
    cam: { fov: 42, from: [[2.2, 2.4, 5.6], [0.9, 2.1, 0]], to: [[1.3, 2.2, 4.4], [0.9, 2.1, 0]] },
    update(S, lt, d, A) { const C = S.C; C.card.visible = true; C.selfie.visible = false; const k = Math.round(seg(lt, A('التعديل', 0.55), A('التعديل', 0.55) + 0.5) * 10) / 10, tt = Math.floor(lt * 6);
      once('card', k + '/' + (k > 0 ? tt : 0), () => { PH.compareCard(C.card.userData.tex.userData.ctx, { k, t: tt }); C.card.userData.tex.needsUpdate = true; }); },
    fx: (lt, d, A) => ({ glitch: Math.abs(lt - A('مهرّس', 0.75)) < 0.2 ? 0.4 : 0 }), sfxFn: (d, A) => [[A('التعديل', 0.55), 'whoosh'], [A('مهرّس', 0.75), 'slam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('مهرّس', 0.75), 'green', 'محمية', 'التعديل تهرّس') }) },
  { id: 'limit', set: 'V', look: 'night', dur: 4.2, text: 'المشكل هو أنه كيخدم غير على الـ AI اللي تصاوب ليه.', gold: ['المشكل', 'اللي تصاوب ليه'],
    cam: { fov: 52, from: [[0, 3.6, 13], [0, 1.8, 2]], to: [[0, 4.2, 11.5], [0, 1.8, 2]] },
    update(S, lt, d) { const W = S.V; W.dome.visible = true; W.dome.userData.set(1, lt > 0.9 && lt < 1.5 ? 0.9 : 0.4); W.photo.scale.setScalar(0.8);
      const [a, b] = W.ais; a.visible = b.visible = true; a.position.set(-2.6, 1.0, 5.5); b.position.set(2.6, 1.0, 5.5); a.lookAt(0, PY, 0); b.lookAt(0, PY, 0);
      W.beams[0].visible = true; W.beams[0].userData.set(a.position.clone(), V(-0.9, 1.9, 2.0), easeOut(seg(lt, 0.3, 0.9)));
      W.beams[1].visible = true; W.beams[1].userData.set(b.position.clone(), V(0.2, PY, 0.05), easeOut(seg(lt, d * 0.5, d * 0.5 + 0.7)));
      if (lt > d * 0.5 + 0.7) W.photo.userData.draw({ glitch: 0.6, t: Math.floor(lt * 8) }); },
    sfxFn: (d) => [[0.9, 'slam'], [d * 0.5, 'beam'], [d * 0.5 + 0.7, 'alert']],
    ui: (lt, d) => ({ chip: chip(lt, 0.2, 'red', 'المشكل', 'غير على AI وحدة'), tags: [...tag(lt, 0.9, V(-2.6, 1.7, 5.5), 'محمي ✓', 'gold', -80), ...tag(lt, d * 0.5 + 0.7, V(2.6, 1.7, 5.5), 'دازت ✕', 'red', -80)] }) },
  { id: 'cta', set: 'L', look: 'room', dur: 8, text: 'إلا بغيتي تبنيه بيدك، كتب SHIELD ف الكومنتير ونصيفط ليك الشرح خطوة بخطوة، وتبعني إلا بغيتي تبني حوايج حماقية بحال هادي.', gold: ['SHIELD'],
    cam: { fov: 50, from: [[0.9, 1.55, 3.9], [-0.9, 1.0, 0.6]], to: [[1.2, 1.7, 4.6], [-0.9, 1.0, 0.6]] },
    sfx: [[0.2, 'whoosh']], sfxFn: (d, A) => [[A('SHIELD', 0.25), 'ding']],
    ui: (lt, d, S, A) => lt < A('كتب', 0.25) - 0.1 ? { tags: tag(lt, 0.3, SPHONE.clone().add(V(0, 0.25, 0)), 'بنيه بيدك', 'gold', -90) } : ({ end: { cta: 'تبّعني', comment: 'SHIELD', sub: 'كتب [SHIELD] فالكومنتير ونصيفطليك الشرح خطوة بخطوة', age: lt - A('كتب', 0.25), commentAge: lt - A('SHIELD', 0.25) + 0.3 } }) },
];

export function init(stage, uiEl, timing) {
  const S = build(stage);
  const post = makePost(stage);
  const shots = TL.plan(SHOTS, timing);
  const words = timing?.words || [];
  shots.forEach(sh => { sh.A = (w, f) => { const hit = words.find(x => x.start >= sh.start - 0.05 && x.start < sh.end && (x.w || '').includes(w)); return hit ? Math.max(0, hit.start - sh.start) : f * sh.dur; }; });
  const cam = R.cam(45); cam.near = 0.02;
  const scenes = { L: S.L.scene, D: S.D.scene, V: S.V.scene, C: S.C.scene };
  const cuts = shots.slice(1).map(s => s.start);
  { const im = PH.IMG.github, gh = new THREE.Group();
    const card = (sx, sy, sw, sh, pw, pos, ry) => { const c = document.createElement('canvas'); c.width = sw; c.height = sh; if (im) c.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const g = new THREE.Group(), ph = pw * sh / sw;
      const fr = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.06, ph + 0.06, 0.04), new THREE.MeshStandardMaterial({ color: 0x30363d, emissive: 0x4fe3ff, emissiveIntensity: 0.35 })); fr.position.z = -0.03; g.add(fr);
      g.add(new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }))); g.position.copy(pos); g.rotation.y = ry; gh.add(g); return g; };
    gh.userData.main = card(0, 120, 1880, 1560, 2.8, V(0, PY + 0.3, 0), 0.04);
    gh.userData.side = card(1926, 512, 621, 1037, 1.1, V(1.05, PY - 0.9, 0.6), -0.22);
    gh.visible = false; S.V.scene.add(gh); S.V.gh = gh; }
  const resetV = () => { const W = S.V; W.gh.visible = false; W.photo.visible = true; W.photo.position.set(0, PY, 0); W.photo.scale.setScalar(1); W.photo.userData.draw({});
    [W.blocks, W.wall, W.rgb, W.dome, W.photo2, W.eye, W.ring, ...W.ais, ...W.beams, ...W.marks, ...W.scans].forEach(o => (o.visible = false)); W.wall.userData.draw({}); };
  const resetC = () => { S.C.card.visible = false; S.C.selfie.visible = true; S.C.selfie.userData.redraw((g) => g.drawImage(PH.portraitCanvas({}, 456, 608), 0, -40, 456, 608)); };
  let cur = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start, d = sh.dur, k = clamp(lt / d), A = sh.A;
    if (cur !== sh.id) { cur = sh.id; RK = {}; if (sh.set === 'V') resetV(); if (sh.set === 'C') resetC(); if (sh.set === 'D') S.D.hacker.visible = true; }
    sh.update?.(S, lt, d, A);
    TL.moveCam(cam, { ...sh.cam, lift: sh.cam.lift ?? 0.0, e: smooth }, k);
    if (sh.camFov) { cam.fov = sh.camFov(k); cam.updateProjectionMatrix(); }
    const kick = Math.exp(-lt * 9) * (i % 2 ? 1 : -1);
    cam.rotateY(Math.sin(t * 0.9) * 0.004 + Math.sin(t * 2.3) * 0.0015 + kick * 0.05);
    cam.rotateX(Math.sin(t * 1.3 + 1) * 0.003 + Math.sin(t * 3.1) * 0.001);
    cam.updateMatrixWorld();
    let fx = { ...LOOK[sh.look], threshold: 1.08, ...(sh.fx?.(lt, d, A) || {}) };
    for (let c = 0; c < cuts.length; c++) { const dt = t - cuts[c]; if (Math.abs(dt) < 0.16) { const s = 1 - Math.abs(dt) / 0.16, dir = c % 2 ? 1 : -1; fx.blur = [dir * 320 * s * s, 0]; fx.flash = Math.max(fx.flash || 0, 0.12 * s * s); } }
    const END = shots[shots.length - 1].end; if (t > END - 0.4) fx.fade = seg(t, END - 0.4, END);
    post.render(scenes[sh.set], cam, fx, t);
    const extra = sh.ui?.(lt, d, S, A) || {};
    const spec = extra.end ? extra : { ...(t < TITLE_END ? { title: TITLE, titleAge: t } : {}), capTop: 1500, ...TL.captionAt(sh, t), ...extra };
    drawUI(uiEl, spec, { camera: cam, brand: BRAND });
  }
  const events = [];
  shots.forEach((s, k) => { if (k) events.push({ t: s.start - 0.08, type: 'whoosh' }); [...(s.sfx || []), ...(s.sfxFn ? s.sfxFn(s.dur, s.A) : [])].forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end })) };
}
