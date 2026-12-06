// «/human» — kill the AI voice in your writing. renderAt(t) depends only on t. Beats pinned to words: A(word, fallbackFraction).
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import { drawUI } from '../../engine/ui.js';
import { makePost, LOOK } from '../../engine/post.js';
import * as TL from '../../engine/timeline.js';
import { build, BRAND, CY, token } from './world.js';
const { THREE } = K; const { seg, ease, easeOut, lerp, clamp } = TL;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'كتبتيه [بيديك]…\nوقالو ليك [AI]';
const TITLE_END = 3.0;
const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const pop = (lt, at, d = 0.45) => (lt < at ? 0.001 : Math.max(0.001, back((lt - at) / d)));
const chip = (lt, at, kind, label, text) => (lt > at ? { kind, label, text, age: lt - at } : null);
const tag = (lt, at, p, text, cls = 'dark', dy = -110, dx = 0) => (lt > at ? [{ at: p, text, cls, dy, dx, age: lt - at }] : []);
const q = (x, n = 30) => Math.round(x * n) / n;
const put = (m, x, y, z, s = 1, ry = 0, rz = 0) => { m.visible = s > 0.002; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(0, ry, rz); return m; };
const PHOTO = (k, z0 = 15.4, z1 = 13.8, dx = 0.25) => ({ plate: k, cam: { fov: 40, from: [[dx, CY, z0], [0, CY, 0]], to: [[-dx, CY + 0.15, z1], [0, CY + 0.1, 0]] } });
const USER1 = 'From now on, any text I give you: humanize it. Make it sound like a human wrote it, in my own style.';
const REPLY1 = 'Certainly! Here is a more human version: Furthermore, it is important to note that this chapter delves into the rich tapestry of factors — highlighting a pivotal shift in how students navigate learning.';
const USER2 = 'Read the Wikipedia page “Signs of AI writing”, make me a list, and never use those words again.';
const REPLY2 = 'Done. I made a list of the words and habits from that page, and I will avoid all of them.';
const ASK3 = 'make me a skill called “human” with all these rules';

const SHOTS = [
  { id: 'hook', set: 'P', look: 'room', text: 'الأستاذ ديالك غادي يقول ليك هاد الـ chapter كتبو ChatGPT…', gold: ['chapter', 'ChatGPT'], ...PHOTO('prof', 15.6, 13.4),
    update(S, lt, d, A) { const a = A('ChatGPT', 0.7), y = lerp(CY - 7, CY - 1.3, easeOut(seg(lt, 0.15, 0.85))); put(S.P.paper, 0.15, y + 0.7, 9, 0.95, 0, -0.06 + 0.04 * (1 - seg(lt, 0.15, 0.85)));
      S.P.paper.userData.draw({ hl: 0, stamp: q(seg(lt, a, a + 0.22)) }); },
    fx: (lt, d, A) => { const a = A('ChatGPT', 0.7) + 0.22; return { glitch: lt > a ? 0.55 * (1 - seg(lt, a, a + 0.35)) : 0, flash: lt > a ? 0.25 * (1 - seg(lt, a, a + 0.3)) : 0, flashCol: 0xff2030, zoom: lt > a ? 0.04 * (1 - seg(lt, a, a + 0.4)) : 0 }; },
    sfxFn: (d, A) => [[0.2, 'whoosh'], [A('ChatGPT', 0.7) + 0.2, 'slam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('ChatGPT', 0.7) + 0.25, 'red', 'AI detector', 'كتبو ChatGPT') }) },
  { id: 'hands', set: 'P', look: 'room', text: 'حتى لو كتبتيه بيديك. وغادي نقول ليك علاش.', gold: ['بيديك', 'علاش'],
    plate: 'student', cam: { fov: 40, from: [[0.2, CY, 15], [0, CY, 0]], to: [[-0.9, CY - 0.7, 10.2], [-1.3, CY - 1.0, 0]] },
    update(S, lt, d) { put(S.P.paper, -0.55, CY - 0.45, 8.0, 0.34 * pop(lt, 0.3), -0.2, 0.02); S.P.paper.userData.draw({ mode: 'human', typed: q(seg(lt, 0.3, d * 0.85), 20), title: 'Chapter 2 — my draft', t: q(lt, 5) }); },
    fx: (lt, d, A) => ({ zoom: Math.abs(lt - A('علاش', 0.85)) < 0.15 ? 0.05 : 0 }),
    sfxFn: (d) => Array.from({ length: 12 }, (_, i) => [0.4 + i * (d * 0.8 - 0.4) / 12, 'click']),
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('بيديك', 0.3), 'green', 'نتا', 'كتبتيه بيديك') }) },
  { id: 'detector', set: 'V', look: 'night', text: 'حيت الـ AI detectors ماشي دقاق…', gold: ['ماشي دقاق'],
    cam: { fov: 42, from: [[0.9, CY + 0.2, 6.4], [0, CY, 0]], to: [[-0.4, CY + 0.1, 4.9], [0, CY, 0]] },
    update(S, lt) { put(S.P.gauge, 0, CY, 0, pop(lt, 0.05), Math.sin(lt * 0.8) * 0.12); S.P.gauge.userData.draw({ v: q(clamp(0.5 + 0.44 * Math.sin(lt * 4.6) * Math.cos(lt * 1.4)), 50) }); },
    sfxFn: () => [[0.1, 'pop'], [0.8, 'click'], [1.2, 'click'], [1.6, 'click']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('ماشي', 0.6), 'red', 'AI detectors', 'ماشي دقاق') }) },
  { id: 'stanford', set: 'V', look: 'night', text: 'ودراسة ديال Stanford بينات أنهم كيظلمو بزاف اللي كيكتبو بالإنجليزية وماشي لغتهم الأم. يعني بحالك وبحالي.', gold: ['Stanford', 'ماشي لغتهم الأم', 'بحالك وبحالي'],
    cam: { fov: 44, from: [[0.9, CY + 0.6, 7.6], [0, CY + 0.4, 0]], to: [[-0.2, CY + 0.3, 6.4], [0, CY + 0.2, 0]] },
    update(S, lt, d, A) { const b = A('بحالك', 0.82); put(S.P.arxiv, 0, CY + 1.25 + (lt > b ? 0.35 * easeOut(seg(lt, b, b + 0.5)) : 0), 0, 1.25 * pop(lt, 0.05, 0.5), -0.08);
      S.P.arxiv.userData.draw({ hl: [20, 170, 1500, 110], hk: q(seg(lt, A('Stanford', 0.1), A('Stanford', 0.1) + 0.5)) });
      put(S.P.avatars, 0, CY - 1.25, 1.0, pop(lt, b, 0.5)); S.P.avatars.userData.draw({ k: q(seg(lt, b + 0.4, b + 1.3)) }); },
    sfxFn: (d, A) => [[0.1, 'whoosh'], [A('بينات', 0.25), 'pop'], [A('بحالك', 0.82), 'pop'], [A('بحالك', 0.82) + 0.7, 'alert']],
    ui: (lt, d, S, A) => { const a = A('بينات', 0.25), b = A('بحالك', 0.82); return { chip: chip(lt, A('Stanford', 0.1), 'green', 'Stanford', 'دراسة 2023'),
      stat: lt > a && lt < b ? { n: Math.round(61 * easeOut(seg(lt, a, a + 1.0))) + '%', s: 'من المقالات ديال اللي ماشي لغتهم الأم<br>تصنّفو «AI» غلط', top: 1080, age: lt - a } : null }; } },
  { id: 'real', set: 'P', look: 'room', text: 'ولكن المشكل الحقيقي ماشي فالـ detector… المشكل أن حتى نتا ولّيتي كتكتب بحال الـ AI بلا ما تحس.', gold: ['المشكل الحقيقي', 'كتكتب بحال الـ AI'],
    ...PHOTO('student', 15.2, 14.2, -0.3),
    update(S, lt, d, A) { const a = A('ولّيتي', 0.45); put(S.P.paper, 0, CY - 0.5 + 0.08 * Math.sin(lt), 9.6, 0.8 * pop(lt, 0.2, 0.5), 0.1 * Math.sin(lt * 0.6), 0.03); S.P.paper.userData.draw({ hl: Math.floor(13 * seg(lt, a, d - 0.4)) }); },
    fx: (lt) => ({ sat: 0.85 }), sfxFn: (d, A) => [[0.2, 'whoosh'], ...Array.from({ length: 6 }, (_, i) => [A('ولّيتي', 0.45) + i * (d - 0.4 - A('ولّيتي', 0.45)) / 6, 'pop'])],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('بلا', 0.85), 'red', 'نتا', 'بلا ما تحس') }) },
  { id: 'steps', set: 'V', look: 'night', text: 'وكاينة طريقة باش ترجّع الصوت ديالك فـ 4 خطوات… والخطوة 3 هي اللي تقريبا حتى واحد ما كيديرها.', gold: ['4 خطوات', 'والخطوة 3'],
    cam: { fov: 44, from: [[1.0, CY + 0.2, 8.0], [0, CY, 0]], to: [[-0.5, CY, 6.6], [0, CY, 0]] },
    update(S, lt, d, A) { const h = A('والخطوة', 0.55); S.P.steps.forEach((c, i) => { const on = i === 2 && lt > h; put(c, on ? -0.4 : -0.3, CY + 1.65 - i * 1.1, on ? 0.6 * easeOut(seg(lt, h, h + 0.4)) : 0, pop(lt, Math.min(0.3, A('خطوات', 0.35) - 0.4) + i * 0.25) * (on ? 1 + 0.1 * easeOut(seg(lt, h, h + 0.4)) : 1), 0.12);
      c.userData.draw({ on, dim: lt > h && i !== 2 ? 0.5 : 0 }); }); },
    sfxFn: (d, A) => [...[0, 1, 2, 3].map(i => [Math.min(0.3, A('خطوات', 0.35) - 0.4) + i * 0.25, 'pop']), [A('والخطوة', 0.55), 'ding']] },
  { id: 'step1', set: 'P', look: 'room', text: 'الخطوة 1: حل Claude وقول ليه: من دابا، أي نص نعطيك، humanize it، خليه يبان بحال إنسان كتبو، بالأسلوب ديالي.', gold: ['الخطوة 1', 'humanize it'],
    plate: 'desk', cam: { fov: 40, from: [[0, CY, 15.2], [0, CY, 0]], to: [[-0.1, CY + 1.0, 9.2], [-0.12, CY + 1.4, 0]] },
    update(S, lt, d, A) { const a = A('Claude', 0.2); put(S.P.chat, -0.12, CY + 1.2 - 0.8 * (1 - easeOut(seg(lt, a, a + 0.6))), 4.2, 0.62 * pop(lt, a, 0.5));
      S.P.chat.userData.draw({ user: USER1, typed: q(seg(lt, A('دابا', 0.35), d - 0.3), 24), t: q(lt, 5) }); },
    sfxFn: (d, A) => [[A('Claude', 0.2), 'whoosh'], ...Array.from({ length: 14 }, (_, i) => [A('دابا', 0.35) + i * (d - 0.3 - A('دابا', 0.35)) / 14, 'click'])],
    ui: (lt, d, S, A) => ({ chip: chip(lt, 0.15, 'green', 'Claude', 'الخطوة 1') }) },
  { id: 'notenough', set: 'V', look: 'night', text: 'ولكن هادشي بوحدو ما كافيش… حيت Claude ما عارفش شنو اللي كيفضح الـ AI.', gold: ['ما كافيش', 'كيفضح'],
    cam: { fov: 42, from: [[0.6, CY + 0.2, 6.0], [0, CY, 0]], to: [[-0.3, CY - 0.1, 5.0], [0, CY - 0.1, 0]] },
    update(S, lt, d, A) { put(S.P.chat, 0, CY, 0, 1, Math.sin(lt * 0.7) * 0.08); S.P.chat.userData.draw({ user: USER1, reply: REPLY1, rk: q(seg(lt, 0.1, A('حيت', 0.5)), 24), rhl: lt > A('كيفضح', 0.8) }); },
    fx: (lt, d, A) => ({ glitch: Math.abs(lt - A('كيفضح', 0.8) - 0.1) < 0.15 ? 0.3 : 0 }), sfxFn: (d, A) => [[A('كافيش', 0.35), 'alert'], [A('كيفضح', 0.8), 'pop']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('كافيش', 0.35), 'red', 'Claude', 'ما كافيش') }) },
  { id: 'wiki', set: 'V', look: 'night', text: 'الخطوة 2: Wikipedia عندها صفحة كاملة سميتها Signs of AI writing.', gold: ['الخطوة 2', 'Signs of AI writing'],
    cam: { fov: 42, from: [[1.2, CY + 0.6, 7.0], [0, CY + 0.4, 0]], to: [[0.1, CY + 0.9, 4.6], [0, CY + 0.9, 0]] },
    update(S, lt, d, A) { put(S.P.wiki, 0, CY + 0.2, 0, pop(lt, 0.05, 0.55), -0.1 * (1 - seg(lt, 0, d))); S.P.wiki.userData.draw({ hl: [520, 170, 740, 90], hk: q(seg(lt, A('Signs', 0.6), A('Signs', 0.6) + 0.5)) }); },
    sfxFn: (d, A) => [[0.1, 'whoosh'], [A('Signs', 0.6), 'ding']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, 0.15, 'green', 'Wikipedia', 'الخطوة 2') }) },
  { id: 'words', set: 'V', look: 'night', text: 'فيها الكلمات والعادات اللي كتفضح أي نص: delve، tapestry، "it’s important to note"، والـ em dash فكل بلاصة.', gold: ['delve', 'tapestry', 'em dash'],
    cam: { fov: 44, from: [[0.3, CY + 0.2, 6.8], [0, CY, 0]], to: [[-0.4, CY, 5.8], [0, CY, 0]] },
    update(S, lt, d, A) { const ts = [A('delve', 0.35), A('tapestry', 0.48), A('important', 0.62), A('dash', 0.8)];
      put(S.P.delve, 0, CY + 0.2, -0.6, 1, 0); S.P.delve.userData.draw({ hl: [260, 920, 1640, 430], hk: q(seg(lt, 0.2, 0.8)), dim: q(0.55 * seg(lt, ts[0] - 0.3, ts[0])) });
      const to = [V(-0.85, CY + 1.35, 1.6), V(0.8, CY + 0.6, 1.9), V(-0.1, CY - 0.45, 2.1), V(0.75, CY - 1.4, 1.7)];
      S.P.tokens.forEach((m, i) => { const k = easeOut(seg(lt, ts[i], ts[i] + 0.55)); const p = V(0, CY + 0.4, -0.5).lerp(to[i], k); put(m, p.x, p.y + 0.05 * Math.sin(lt * 2 + i), p.z, lt > ts[i] ? lerp(0.4, 1, k) : 0, (1 - k) * 0.8 + 0.12 * Math.sin(lt + i)); m.userData.draw({}); }); },
    sfxFn: (d, A) => [A('delve', 0.35), A('tapestry', 0.48), A('important', 0.62), A('dash', 0.8)].map(t => [t, 'pop']) },
  { id: 'list', set: 'V', look: 'night', text: 'قول لـ Claude يقراها، يدير ليك لائحة، وما يعاودش يستعملهم أبدا. ودابا جات الخطوة اللي كتبدل كلشي…', gold: ['لائحة', 'أبدا', 'كتبدل كلشي'],
    cam: { fov: 42, from: [[0.7, CY, 6.6], [0, CY, 0]], to: [[-0.3, CY + 0.1, 5.5], [0, CY, 0]] },
    update(S, lt, d, A) { const e = A('ودابا', 0.68); put(S.P.block, 0, CY, 0, pop(lt, A('لائحة', 0.25) - 0.3), 0.1 * Math.sin(lt * 0.6));
      S.P.block.userData.draw({ n: Math.min(7, Math.floor(seg(lt, A('لائحة', 0.25) - 0.3, A('لائحة', 0.25) + 0.6) * 8)), k: q(7 * seg(lt, A('يعاودش', 0.4), A('أبدا', 0.6) + 0.3), 20) }); },
    fx: (lt, d, A) => { const e = A('ودابا', 0.68); return lt > e ? { zoom: 0.08 * seg(lt, e, d), blur: [0, 60 * seg(lt, d - 0.5, d)] } : {}; },
    sfxFn: (d, A) => [[A('لائحة', 0.25), 'pop'], ...Array.from({ length: 7 }, (_, i) => [A('يعاودش', 0.4) + i * (A('أبدا', 0.6) + 0.3 - A('يعاودش', 0.4)) / 7, 'click']), [A('ودابا', 0.68), 'beam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('يعاودش', 0.4), 'red', 'Claude', 'ما يعاودش يستعملهم') }) },
  { id: 'slash', set: 'V', look: 'night', text: 'الخطوة 3: فنفس الـ conversation، كتب "/" وختار skill-creator، وقول ليه: صايب ليا skill سميتو human بهاد القواعد كاملين.', gold: ['الخطوة 3', 'skill-creator', 'human'],
    cam: { fov: 42, from: [[0.5, CY - 0.2, 5.8], [0, CY - 0.4, 0]], to: [[-0.2, CY - 0.6, 4.4], [0, CY - 0.75, 0]] },
    update(S, lt, d, A) { const k = A('كتب', 0.28), sc = A('skill-creator', 0.45), w = A('وقول', 0.55); put(S.P.chat, 0, CY, 0, 1, Math.sin(lt * 0.5) * 0.06);
      const menu = lt > k + 0.3 && lt < w; const sel = lt < sc ? Math.min(1, Math.floor(seg(lt, k + 0.5, sc) * 2)) : 2;
      const input = lt < k ? null : lt < w ? '/' + (lt > sc ? 'skill-creator' : '') : '/skill-creator ' + ASK3.slice(0, Math.round(ASK3.length * seg(lt, w, d - 0.3)));
      S.P.chat.userData.draw({ user: USER2, reply: REPLY2, input, menu, sel, t: q(lt, 5) }); },
    sfxFn: (d, A) => [[A('كتب', 0.28), 'click'], [A('كتب', 0.28) + 0.3, 'pop'], [A('skill-creator', 0.45), 'ding'], ...Array.from({ length: 10 }, (_, i) => [A('وقول', 0.55) + i * (d - 0.3 - A('وقول', 0.55)) / 10, 'click'])],
    ui: (lt, d, S, A) => ({ chip: chip(lt, 0.15, 'green', '★', 'الخطوة 3') }) },
  { id: 'skill', set: 'V', look: 'night', text: 'هكا Claude كيحفظ الأسلوب ديالك… وما بقيتيش محتاج تشرح كل مرة.', gold: ['كيحفظ الأسلوب ديالك'],
    cam: { fov: 42, from: [[1.3, CY + 0.3, 6.0], [0, CY, 0]], to: [[-0.7, CY + 0.1, 5.2], [0, CY, 0]] },
    update(S, lt, d) { put(S.P.skill, 0, CY, 0, pop(lt, 0.05, 0.5), 0.08 * Math.sin(lt * 0.7)); S.P.skill.userData.draw({ n: q(13 * seg(lt, 0.2, d * 0.75), 8) }); },
    sfxFn: (d) => Array.from({ length: 13 }, (_, i) => [0.2 + i * (d * 0.75 - 0.2) / 13, 'click']).concat([[d * 0.78, 'ding']]),
    ui: (lt, d, S, A) => ({ chip: chip(lt, d * 0.78, 'green', 'skill', 'human محفوظ') }) },
  { id: 'install', set: 'V', look: 'night', text: 'الخطوة 4: دير install للـ skill، ومن بعد، قبل ما تخدم على abstract ولا chapter ولا cover letter، كتب /human.', gold: ['الخطوة 4', '/human'],
    cam: { fov: 44, from: [[0.4, CY + 0.3, 7.6], [0, CY + 0.2, 0]], to: [[-0.3, CY + 0.1, 6.4], [0, CY, 0]] },
    update(S, lt, d, A) { const i0 = A('install', 0.15), h = A('human', 0.9); put(S.P.install, 0, CY + 1.9, 0, pop(lt, i0 - 0.2)); S.P.install.userData.draw({ p: q(seg(lt, i0, i0 + 1.4), 20) });
      const ts = [A('abstract', 0.5), A('chapter', 0.62), A('cover', 0.74)];
      S.P.docs.forEach((m, i) => { put(m, (i - 1) * 1.3, CY - 0.55 + (i === 1 ? 0.1 : 0), 0.2, pop(lt, ts[i], 0.4), 0, (i - 1) * -0.1); m.userData.draw({ glow: lt > h + 0.3 + i * 0.12 }); });
      put(S.P.slash, 0, CY + 0.75, 0.6, pop(lt, h - 0.1, 0.4)); S.P.slash.userData.draw({}); },
    sfxFn: (d, A) => [[A('install', 0.15), 'whoosh'], [A('install', 0.15) + 1.4, 'ding'], [A('abstract', 0.5), 'pop'], [A('chapter', 0.62), 'pop'], [A('cover', 0.74), 'pop'], [A('human', 0.9), 'slam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, 0.15, 'green', '/human', 'الخطوة 4') }) },
  { id: 'result', set: 'P', look: 'room', text: 'والنتيجة؟ النص كيولي كيبان بحالك نتا… ماشي بحال روبو حافظ Wikipedia.', gold: ['بحالك نتا', 'روبو'],
    ...PHOTO('relief', 15.4, 13.6, 0.3),
    update(S, lt, d, A) { const sw = A('كيولي', 0.3); put(S.P.paper, -0.1, CY - 1.15, 8.6, 0.68 * pop(lt, 0.1, 0.5), 0.15, 0.03); S.P.paper.userData.draw({ mode: lt > sw ? 'human' : 'ai', hl: 13, title: 'Chapter 2 — Literature Review' });
      put(S.P.gauge, 0.75, CY + 1.75, 8.0, 0.36 * pop(lt, 0.3), -0.25); S.P.gauge.userData.draw({ v: q(lerp(0.94, 0.07, easeOut(seg(lt, sw, sw + 1.0))), 50) }); },
    fx: (lt, d, A) => { const sw = A('كيولي', 0.3); return { glitch: Math.abs(lt - sw) < 0.18 ? 0.45 : 0, flash: Math.abs(lt - sw) < 0.12 ? 0.15 : 0 }; },
    sfxFn: (d, A) => [[A('كيولي', 0.3), 'whoosh'], [A('كيولي', 0.3) + 0.9, 'ding']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('كيولي', 0.3) + 0.5, 'green', 'النتيجة', 'كيبان بحالك نتا') }) },
  { id: 'warn', set: 'P', look: 'day', text: 'ولكن رد البال: هادشي ماشي باش تقولب الجامعة. خدم بيه على الـ draft اللي كتبتي نتا، واحترم الـ AI policy ديال الجامعة ديالك.', gold: ['رد البال', 'الـ draft', 'AI policy'],
    ...PHOTO('campus', 15.6, 13.2, 0.2),
    ui: (lt, d, S, A) => { const t = [A('هادشي', 0.15), A('خدم', 0.45), A('واحترم', 0.7)];
      return { chip: chip(lt, A('البال', 0.08), 'red', '⚠', 'رد البال'), checks: [['✕', 'ماشي باش [تقولب] الجامعة', false], ['✓', 'خدم على الـ draft [ديالك نتا]', true], ['✓', 'احترم الـ [AI policy]', true]].map(([n, text, done], i) => (lt > t[i] ? { n, text, done, age: lt - t[i] } : null)).filter(Boolean) }; },
    sfxFn: (d, A) => [[A('البال', 0.08), 'alert'], [A('هادشي', 0.15), 'pop'], [A('خدم', 0.45), 'pop'], [A('واحترم', 0.7), 'pop']] },
  { id: 'goal', set: 'P', look: 'room', text: 'الهدف هو الصوت ديالك يبان… ماشي تخبي شي حاجة.', gold: ['الصوت ديالك'],
    plate: 'student', cam: { fov: 40, from: [[0.3, CY + 0.5, 14.2], [0.3, CY + 0.6, 0]], to: [[0.55, CY + 1.3, 8.6], [0.55, CY + 1.4, 0]] },
    sfx: [[0.1, 'whoosh']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, 0.2, 'green', 'الهدف', 'الصوت ديالك يبان') }) },
  { id: 'cta', set: 'P', look: 'room', text: 'إلا بغيتي الـ prompt كامل ديال الـ skill، كتب HUMAN فالكومنتير ونصيفطو ليك. أنا أنس.', gold: ['HUMAN'],
    ...PHOTO('desk', 15.2, 13.6, 0.2),
    sfxFn: (d, A) => [[A('كتب', 0.35), 'whoosh'], [A('HUMAN', 0.45), 'ding']],
    ui: (lt, d, S, A) => (lt < A('كتب', 0.35) - 0.1 ? { chip: chip(lt, 0.2, 'green', 'skill', 'الـ prompt كامل') } : { end: { cta: 'تبّعني', comment: 'HUMAN', sub: 'كتب [HUMAN] فالكومنتير ونصيفطليك الـ prompt كامل', age: lt - A('كتب', 0.35) + 0.3, commentAge: lt - A('HUMAN', 0.45) + 0.3 } }) },
];

export function init(stage, uiEl, timing) {
  const S = build(stage); S.P.slash = token('/human', 1.4); S.scene.add(S.P.slash);
  const post = makePost(stage);
  const shots = TL.plan(SHOTS.map(s => ({ dur: 5, ...s })), timing);
  shots.forEach(sh => { if (sh.plate) return; for (const key of ['from', 'to']) { const [p, tg] = sh.cam[key]; sh.cam = { ...sh.cam, [key]: [p.map((x, j) => tg[j] + (x - tg[j]) * 1.5), tg] }; } });
  const words = timing?.words || [];
  shots.forEach(sh => { sh.A = (w, f) => { const hit = words.find(x => x.start >= sh.start - 0.05 && x.start < sh.end && (x.w || '').includes(w)); return hit ? Math.max(0, hit.start - sh.start) : f * sh.dur; }; });
  const cam = R.cam(42); cam.near = 0.05;
  const cuts = shots.slice(1).map(s => s.start);
  const all = [...Object.values(S.P).flat()];
  let cur = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start, d = sh.dur, k = clamp(lt / d), A = sh.A;
    if (cur !== sh.id) { cur = sh.id; all.forEach(m => (m.visible = false)); Object.entries(S.plates).forEach(([n, m]) => (m.visible = n === sh.plate)); S.floor.visible = !sh.plate; }
    sh.update?.(S, lt, d, A);
    S.dust.rotation.y = t * 0.02; S.dust.position.y = Math.sin(t * 0.3) * 0.1;
    TL.moveCam(cam, { ...sh.cam, lift: 0, e: smooth }, k);
    cam.fov = sh.cam.fov || 42; cam.updateProjectionMatrix();
    const kick = Math.exp(-lt * 9) * (i % 2 ? 1 : -1);
    cam.rotateY(Math.sin(t * 0.9) * 0.004 + Math.sin(t * 2.3) * 0.0015 + kick * 0.05);
    cam.rotateX(Math.sin(t * 1.3 + 1) * 0.003 + Math.sin(t * 3.1) * 0.001);
    cam.rotateZ(Math.sin(t * 0.5) * 0.006);
    cam.updateMatrixWorld();
    const fx = { ...LOOK[sh.look], ...(sh.plate ? { threshold: 1.3, bloom: 0.25 } : { threshold: 1.05, bloom: 0.5 }), ...(sh.fx?.(lt, d, A) || {}) };
    for (let c = 0; c < cuts.length; c++) { const dt = t - cuts[c]; if (Math.abs(dt) < 0.16) { const s = 1 - Math.abs(dt) / 0.16, dir = c % 2 ? 1 : -1; fx.blur = [dir * 320 * s * s, 0]; fx.flash = Math.max(fx.flash || 0, 0.12 * s * s); } }
    const END = shots[shots.length - 1].end; if (t > END - 0.4) fx.fade = seg(t, END - 0.4, END);
    post.render(S.scene, cam, fx, t);
    const extra = sh.ui?.(lt, d, S, A) || {};
    const spec = extra.end ? extra : { ...(t < TITLE_END ? { title: TITLE, titleAge: t } : {}), capTop: 1500, ...TL.captionAt(sh, t), ...extra };
    drawUI(uiEl, spec, { camera: cam, brand: BRAND });
  }
  const events = [];
  shots.forEach((s, k) => { if (k) events.push({ t: s.start - 0.08, type: 'whoosh' }); [...(s.sfx || []), ...(s.sfxFn ? s.sfxFn(s.dur, s.A) : [])].forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end })) };
}
