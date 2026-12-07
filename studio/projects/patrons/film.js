// «5 بلايص فين كيتجمعو الـ patrons» — renderAt(t) depends only on t. Beats pinned to words: A(word, fallbackFraction).
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import { drawUI } from '../../engine/ui.js';
import { makePost, LOOK } from '../../engine/post.js';
import * as TL from '../../engine/timeline.js';
import { build, BRAND, CY } from './world.js';
const { THREE } = K; const { seg, easeOut, lerp, clamp } = TL;
const TITLE = 'فين كيتجمعو\nالـ [patrons]؟';
const TITLE_END = 3.0;
const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const pop = (lt, at, d = 0.45) => (lt < at ? 0.001 : Math.max(0.001, back((lt - at) / d)));
const chip = (lt, at, kind, label, text) => (lt > at ? { kind, label, text, age: lt - at } : null);
const q = (x, n = 30) => Math.round(x * n) / n;
const put = (m, x, y, z, s = 1, ry = 0, rz = 0) => { m.visible = s > 0.002; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(0, ry, rz); return m; };
const PHOTO = (k, z0 = 15.4, z1 = 13.8, dx = 0.25) => ({ plate: k, cam: { fov: 40, from: [[dx, CY, z0], [0, CY, 0]], to: [[-dx, CY + 0.15, z1], [0, CY + 0.1, 0]] } });
const NETCAM = { fov: 44, from: [[1.2, CY + 0.6, 7.2], [0, CY, 0]], to: [[-0.8, CY + 0.2, 6.0], [0, CY, 0]] };
// number slam + website screenshot (scrolls), network dimmed behind
const place = (S, lt, d, i, key, scroll) => {
  S.net.visible = true; S.net.position.set(0, CY, -5); S.net.rotation.y = lt * 0.1; S.net.userData.set({ k: 1, goldOn: i + 1, dim: 0.75, hl: i, t: lt });
  put(S.P.nums[i], 0, CY + 1.75 + 0.25 * (1 - easeOut(seg(lt, 0, 0.5))), 0.4, 0.85 * pop(lt, 0.02, 0.5));
  put(S.P[key], 0, CY - 0.75, 0, 0.95 * pop(lt, 0.35, 0.55), -0.12 * (1 - seg(lt, 0.3, d)), 0); S.P[key].userData.draw({ y: Math.round(scroll * easeOut(seg(lt, 0.9, d))) });
};
const placeCam = { fov: 42, from: [[0.7, CY + 0.6, 6.4], [0, CY + 0.4, 0]], to: [[-0.3, CY + 0.4, 5.4], [0, CY + 0.4, 0]] };
const slamFx = (lt) => ({ flash: lt < 0.25 ? 0.2 * (1 - lt / 0.25) : 0, zoom: lt < 0.4 ? 0.05 * (1 - lt / 0.4) : 0 });

const SHOTS = [
  { id: 'hook', look: 'day', text: 'فالمغرب، صعيب تلقى خدمة ولا stage بلا معارف. وهادشي صحيح...', gold: ['بلا معارف'], ...PHOTO('door', 15.6, 13.0, 0.2),
    fx: (lt, d, A) => ({ sat: 0.8 }),
    sfxFn: (d, A) => [[0.15, 'whoosh'], [A('معارف', 0.6), 'slam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('معارف', 0.6), 'red', 'فالمغرب', 'بلا معارف؟') }) },
  { id: 'built', look: 'night', text: 'ولكن واش عمرك فكرت كيفاش تقدر تبني هاد المعارف؟ حيت المعارف ماشي كيتولدو بيهم... كتقدر تبنيهم.', gold: ['تبني هاد المعارف', 'كتقدر تبنيهم'], cam: NETCAM,
    update(S, lt, d, A) { const b = A('تبنيهم', 0.85); S.net.visible = true; S.net.position.set(0, CY, 0); S.net.rotation.y = 0.4 + lt * 0.12;
      S.net.userData.set({ k: lt < b ? 0.06 * seg(lt, 0.3, b) : lerp(0.06, 1, easeOut(seg(lt, b, d + 0.6))), t: lt }); },
    fx: (lt, d, A) => { const b = A('تبنيهم', 0.85); return { flash: Math.abs(lt - b) < 0.2 ? 0.15 * (1 - Math.abs(lt - b) / 0.2) : 0 }; },
    sfxFn: (d, A) => [[A('تبنيهم', 0.85), 'beam'], ...Array.from({ length: 6 }, (_, i) => [A('تبنيهم', 0.85) + 0.15 + i * 0.12, 'click'])],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('تبنيهم', 0.85), 'green', 'المعارف', 'كتقدر تبنيهم') }) },
  { id: 'five', look: 'night', text: 'ولكن فين بالضبط؟ ها 5 ديال البلايص فين كيتجمعو الـ patrons... الخامسة تقريبا حتى واحد ما كيعرفها.', gold: ['فين بالضبط', '5 ديال البلايص', 'الخامسة'], cam: NETCAM,
    update(S, lt, d, A) { const a = A('ديال', 0.35), b = A('patrons', 0.55), f = A('الخامسة', 0.65); S.net.visible = true; S.net.position.set(0, CY, 0); S.net.rotation.y = 0.4 + (lt + 3) * 0.12;
      const on = lt < a ? 0 : lt < f ? 1 + Math.min(3, Math.floor(4 * seg(lt, a, b))) : 5; S.net.userData.set({ k: 1, goldOn: on, dim: on ? 0.55 : 0, hl: lt > f ? 4 : -1, t: lt });
      S.net.updateMatrixWorld(); const { Q, gold } = S.net.userData;
      S.P.marks.forEach((m, i) => { const p = Q[gold[i]].clone(); S.net.localToWorld(p); const at = i < 4 ? a + i * (b - a) / 4 : f; put(m, p.x, p.y + 0.36, p.z + 0.1, pop(lt, at, 0.35)); m.userData.draw({ on: i === 4 }); }); },
    fx: (lt, d, A) => { const f = A('الخامسة', 0.65); return { glitch: lt > f && lt < f + 0.35 ? 0.5 : 0 }; },
    sfxFn: (d, A) => { const a = A('ديال', 0.35), b = A('patrons', 0.55); return [...[0, 1, 2, 3].map(i => [a + i * (b - a) / 4, 'pop']), [A('الخامسة', 0.65), 'alert']]; },
    ui: (lt, d, S, A) => ({ chip: lt > A('الخامسة', 0.65) ? chip(lt, A('الخامسة', 0.65), 'red', 'رقم 5', 'حتى واحد ما كيعرفها') : chip(lt, A('ديال', 0.35), 'green', 'الـ patrons', '5 ديال البلايص') }) },
  { id: 'cdd', look: 'night', text: 'الأولى: Club des Dirigeants. تما كيتجمعو المسيرين ديال الشركات الكبار...', gold: ['Club des Dirigeants', 'الشركات الكبار'], cam: placeCam,
    update(S, lt, d) { place(S, lt, d, 0, 'cdd', 420); }, fx: slamFx,
    sfxFn: () => [[0.02, 'slam'], [0.4, 'whoosh']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('المسيرين', 0.6), 'green', 'CDD', 'المسيرين ديال الشركات الكبار') }) },
  { id: 'dn', look: 'room', text: 'وتقدر تطلع عليهم من الباب الكبير، عبر الـ congrès ديالهم Digital Now.', gold: ['الباب الكبير', 'Digital Now'], ...PHOTO('congress', 15.4, 13.8, -0.25),
    update(S, lt, d, A) { const a = A('Digital', 0.6); put(S.P.dn, 0, CY + 1.55 - 0.5 * (1 - easeOut(seg(lt, a, a + 0.5))), 8.6, 0.72 * pop(lt, a, 0.5), 0.12, -0.02); S.P.dn.userData.draw({}); },
    sfxFn: (d, A) => [[A('الباب', 0.3), 'whoosh'], [A('Digital', 0.6), 'pop']],
    ui: (lt, d, S, A) => { const a = A('Digital', 0.6) + 0.3; return { chip: chip(lt, A('الباب', 0.3), 'green', 'CDD', 'الباب الكبير'),
      stat: lt > a ? { n: Math.round(5600 * easeOut(seg(lt, a, a + 1.0))).toLocaleString('fr-FR'), s: 'participant فـ Digital Now', top: 1060, age: lt - a } : null }; } },
  { id: 'ask', look: 'room', text: 'سير، سول وفتح نقاش... ماشي تطلب خدمة. ولكن إلا بغيتي تبني علاقات معاهم كل سيمانة...', gold: ['سول وفتح نقاش', 'ماشي تطلب خدمة', 'كل سيمانة'], ...PHOTO('question', 15.4, 13.4, 0.25),
    update(S, lt, d, A) { const y = A('سول', 0.3), n = A('تطلب', 0.45), x = A('خدمة', 0.55);
      put(S.P.yes, 0.2, CY - 0.35, 9.2, 0.78 * pop(lt, y, 0.4), 0, 0.02); S.P.yes.userData.draw({ on: lt > y + 0.2 });
      put(S.P.no, 0.2, CY - 0.95, 9.2, 0.78 * pop(lt, n, 0.4), 0, -0.02); S.P.no.userData.draw({ off: q(seg(lt, x, x + 0.35), 10) }); },
    fx: (lt, d, A) => { const w = A('ولكن', 0.7); return lt > w ? { zoom: 0.07 * seg(lt, w, d), blur: [0, 50 * seg(lt, d - 0.45, d)] } : {}; },
    sfxFn: (d, A) => [[A('سول', 0.3), 'ding'], [A('تطلب', 0.45), 'pop'], [A('خدمة', 0.55), 'alert'], [A('ولكن', 0.7), 'beam']] },
  { id: 'bni', look: 'night', text: 'الثانية: BNI.', gold: ['BNI'], cam: placeCam,
    update(S, lt, d) { place(S, lt, d, 1, 'bni', 300); }, fx: slamFx, sfxFn: () => [[0.02, 'slam'], [0.4, 'whoosh']] },
  { id: 'breakfast', look: 'day', text: 'كل سيمانة كينظمو petit-déjeuner، وتقدر تحضر كـ visiteur. وعلاش هادشي مهم؟', gold: ['petit-déjeuner', 'visiteur'], ...PHOTO('breakfast', 15.4, 13.6, 0.3),
    update(S, lt, d, A) { const v = A('visiteur', 0.55); put(S.P.badge, 0.6, CY - 0.6 + 0.4 * (1 - easeOut(seg(lt, v, v + 0.5))), 9.3, 0.5 * pop(lt, v, 0.45), -0.25, -0.12 + 0.04 * Math.sin(lt * 2)); S.P.badge.userData.draw({}); },
    fx: (lt, d, A) => { const w = A('وعلاش', 0.8); return { zoom: lt > w ? 0.05 * seg(lt, w, d) : 0 }; },
    sfxFn: (d, A) => [[A('petit', 0.2), 'pop'], [A('visiteur', 0.55), 'ding']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('petit', 0.2), 'green', 'BNI', 'كل سيمانة') }) },
  { id: 'reco', look: 'night', text: 'حيت الـ membres ديالهم كيتبادلو recommandations... يعني إلا عجبتيهم، يقدرو يوصيو بيك للناس الآخرين. ولكن إلا بغيتي تتعرف على مسيرين شباب بحالك...', gold: ['recommandations', 'يوصيو بيك'], cam: { fov: 44, from: [[0.9, CY + 0.4, 6.6], [0, CY, 0]], to: [[-0.6, CY + 0.1, 5.4], [0, CY, 0]] },
    update(S, lt, d, A) { const r = A('recommandations', 0.3), e = A('الآخرين', 0.6); S.net.visible = true; S.net.position.set(0, CY, 0); S.net.rotation.y = 1.2 + lt * 0.08;
      S.net.userData.set({ k: 1, dim: 0.5, run: lt < r ? -1 : q(easeOut(seg(lt, r, e + 0.3)), 60), t: lt }); },
    fx: (lt, d, A) => { const w = A('ولكن', 0.75); return lt > w ? { zoom: 0.06 * seg(lt, w, d), blur: [0, 50 * seg(lt, d - 0.45, d)] } : {}; },
    sfxFn: (d, A) => { const r = A('recommandations', 0.3), e = A('الآخرين', 0.6); return [[r, 'whoosh'], ...Array.from({ length: 6 }, (_, i) => [r + (i + 1) * (e + 0.3 - r) / 7, 'click']), [e + 0.3, 'ding'], [A('ولكن', 0.75), 'beam']]; },
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('عجبتيهم', 0.5), 'green', 'إلا عجبتيهم', 'يوصيو بيك') }) },
  { id: 'cjd', look: 'room', text: 'الثالثة: CJD، Centre des Jeunes Dirigeants. هناك تلقى مسيرين شباب... وباقي عاقلين على أول فرصة قلبو عليها.', gold: ['CJD', 'مسيرين شباب', 'أول فرصة'], ...PHOTO('forum', 15.4, 13.6, -0.25),
    update(S, lt, d) { put(S.P.nums[2], 0, CY + 1.25, 8.4, 0.55 * pop(lt, 0.05, 0.5)); S.P.nums[2].userData.draw({ bg: 1 }); },
    fx: slamFx, sfxFn: (d, A) => [[0.05, 'slam'], [A('شباب', 0.4), 'pop']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('شباب', 0.4), 'green', 'CJD', 'مسيرين شباب') }) },
  { id: 'repeat', look: 'night', text: 'حضر فالـ forums ديالهم مرة، جوج، تلاتة... حتى يولي وجهك مألوف. ولكن إلا بغيتي تقرب من الشركات اللي عندها مستقبل كبير...', gold: ['مرة، جوج، تلاتة', 'وجهك مألوف'], cam: { fov: 42, from: [[0.5, CY + 0.3, 6.6], [0, CY + 0.2, 0]], to: [[-0.4, CY + 0.1, 5.6], [0, CY + 0.1, 0]] },
    update(S, lt, d, A) { const ts = [A('مرة', 0.3), A('جوج', 0.38), A('تلاتة', 0.46)], y = A('مألوف', 0.6);
      S.net.visible = true; S.net.position.set(0, CY - 0.3, -2.5); S.net.rotation.y = 2 + lt * 0.08; S.net.userData.set({ k: 1, dim: 0.6, run: lt > y ? q(easeOut(seg(lt, y, y + 1.2)), 60) : -1, t: lt });
      S.P.times.forEach((m, i) => { const on = lt > ts[i]; put(m, (1 - i) * 1.0, CY + 1.3, 0.8, 0.62 * pop(lt, ts[i], 0.35)); m.userData.draw({ on }); }); },
    fx: (lt, d, A) => { const w = A('ولكن', 0.78); return lt > w ? { zoom: 0.06 * seg(lt, w, d), blur: [0, 50 * seg(lt, d - 0.45, d)] } : {}; },
    sfxFn: (d, A) => [[A('مرة', 0.3), 'pop'], [A('جوج', 0.38), 'pop'], [A('تلاتة', 0.46), 'pop'], [A('مألوف', 0.6), 'ding'], [A('ولكن', 0.78), 'beam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('مألوف', 0.6), 'green', 'نتا', 'وجهك مألوف') }) },
  { id: 'rem', look: 'night', text: 'الرابعة: Réseau Entreprendre Maroc.', gold: ['Réseau Entreprendre Maroc'], cam: placeCam,
    update(S, lt, d) { place(S, lt, d, 3, 'rem', 0); }, fx: slamFx, sfxFn: () => [[0.02, 'slam'], [0.4, 'whoosh']] },
  { id: 'mentor', look: 'room', text: 'كيختارو founders، وكيرافقهم patrons عندهم تجربة كبيرة. يعني كتلقى راسك وسط شبكة ديال ناس اللي كيبنيو مشاريعهم.', gold: ['founders', 'تجربة كبيرة', 'وسط شبكة'], ...PHOTO('mentor', 15.4, 13.6, 0.2),
    update(S, lt, d, A) { const f = A('founders', 0.25), p = A('patrons', 0.45);
      put(S.P.tagF, -1.55, CY + 2.75, 0.3, 1.25 * pop(lt, f, 0.4)); S.P.tagF.userData.draw({ on: true });
      put(S.P.tagP, 1.55, CY + 3.0, 0.3, 1.25 * pop(lt, p, 0.4)); S.P.tagP.userData.draw({ on: true }); },
    sfxFn: (d, A) => [[A('founders', 0.25), 'pop'], [A('patrons', 0.45), 'pop'], [A('شبكة', 0.75), 'ding']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('شبكة', 0.75), 'green', 'REM', 'وسط شبكة ديال founders') }) },
  { id: 'linkedin', look: 'night', text: 'قلب على الـ lauréats ديالهم فـ LinkedIn.', gold: ['lauréats', 'LinkedIn'], cam: { fov: 42, from: [[0.6, CY + 0.2, 6.2], [0, CY, 0]], to: [[-0.3, CY, 5.4], [0, CY, 0]] },
    update(S, lt, d) { put(S.P.li, 0, CY - 0.2, 0, 0.85 * pop(lt, 0.02, 0.5), 0.1 * Math.sin(lt * 0.7)); S.P.li.userData.draw({ typed: q(seg(lt, 0.2, d * 0.45), 24), n: Math.floor(6 * seg(lt, d * 0.45, d * 0.95)) }); },
    sfxFn: (d) => [[0.05, 'whoosh'], ...Array.from({ length: 8 }, (_, i) => [0.2 + i * (d * 0.45 - 0.2) / 8, 'click']), ...[0, 1, 2, 3, 4].map(i => [d * 0.45 + (i + 1) * d * 0.5 / 6, 'pop'])],
    ui: (lt, d, S, A) => ({ chip: chip(lt, 0.15, 'green', 'LinkedIn', 'Lauréats REM') }) },
  { id: 'door', look: 'night', text: 'ولكن الخامسة مختلفة... حيت كتفتح ليك الباب حتى للأسواق خارج المغرب.', gold: ['الخامسة مختلفة', 'خارج المغرب'], cam: { fov: 44, from: [[0.4, CY + 0.3, 6.0], [0, CY, 0]], to: [[0, CY, 1.7], [0, CY, 0]] },
    update(S, lt, d) { const { Q, gold } = S.net.userData; S.net.visible = true; S.net.rotation.set(0, 0, 0); S.net.position.set(-Q[gold[4]].x, CY - Q[gold[4]].y, -Q[gold[4]].z);
      S.net.userData.set({ k: 1, goldOn: 5, dim: 0.6, hl: 4, t: lt }); put(S.P.marks[4], 0.25, CY + 0.3, 0.1, 0.55); S.P.marks[4].userData.draw({ on: true }); },
    fx: (lt, d) => ({ flash: lt > d - 0.3 ? 0.5 * seg(lt, d - 0.3, d) : 0, flashCol: 0xf7b928 }),
    sfxFn: (d) => [[0.1, 'beam'], [d - 0.2, 'whoosh']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('للأسواق', 0.6), 'red', 'رقم 5', 'خارج المغرب') }) },
  { id: 'adc', look: 'room', text: 'الخامسة: Africa Development Club ديال Attijariwafa bank. هناك تلقى شركات مغربية خدامة فإفريقيا،', gold: ['Africa Development Club', 'خدامة فإفريقيا'],
    plate: 'africa', cam: { fov: 40, from: [[0.2, CY, 15.4], [0, CY, 0]], to: [[-0.15, CY + 1.9, 10.6], [0, CY + 2.2, 0]] },
    update(S, lt, d, A) { const s = A('شركات', 0.4); put(S.P.nums[4], 0, CY + 0.1 + 0.3 * (1 - easeOut(seg(lt, 0, 0.5))), 8.6, 0.7 * pop(lt, 0.05, 0.5) * (1 - easeOut(seg(lt, s - 0.3, s + 0.2))) + 0.001); S.P.nums[4].userData.draw({ bg: 1 }); },
    fx: (lt, d, A) => ({ ...slamFx(lt), bloom: 0.4 }),
    sfxFn: (d, A) => [[0.05, 'slam'], [A('شركات', 0.4), 'beam']],
    ui: (lt, d, S, A) => ({ chip: chip(lt, A('شركات', 0.4), 'green', 'Attijariwafa bank', 'شركات مغربية فإفريقيا') }) },
  { id: 'grow', look: 'night', text: 'وعلاقات كتقدر تفتح ليك فرص أكبر. إلا بغيتي توسع الشبكة ديالك وتكبر معاها، هادي بلاصة تستاهل تعرفها.', gold: ['فرص أكبر', 'توسع الشبكة ديالك', 'تستاهل تعرفها'], cam: { fov: 44, from: [[0.3, CY + 0.2, 4.2], [0, CY, 0]], to: [[-1.0, CY + 0.6, 7.4], [0, CY, 0]] },
    update(S, lt, d, A) { const w = A('توسع', 0.45); S.net.visible = true; S.net.position.set(0, CY, 0); S.net.rotation.y = 0.8 + lt * 0.1;
      S.net.userData.set({ k: lt < w ? 0.35 : lerp(0.35, 1, easeOut(seg(lt, w, A('هادي', 0.75)))), goldOn: 5, run: q(seg(lt, 0.2, w), 60), dim: 0.2, hl: 4, t: lt }); },
    fx: (lt, d, A) => { const h = A('هادي', 0.75); return { flash: Math.abs(lt - h) < 0.2 ? 0.12 * (1 - Math.abs(lt - h) / 0.2) : 0 }; },
    sfxFn: (d, A) => [[0.2, 'whoosh'], [A('توسع', 0.45), 'beam'], ...Array.from({ length: 6 }, (_, i) => [A('توسع', 0.45) + 0.2 + i * 0.25, 'click']), [A('هادي', 0.75), 'ding']],
    ui: (lt, d, S, A) => ({ chip: lt > A('هادي', 0.75) ? chip(lt, A('هادي', 0.75), 'green', 'رقم 5', 'تستاهل تعرفها') : chip(lt, A('فرص', 0.3), 'green', 'Africa Development Club', 'فرص أكبر') }) },
  { id: 'cta', look: 'room', text: 'ودابا خاصك غير الـ message المناسب باش تبدا تواصل. كتب "FOUNDER"... ونصيفطها ليك.', gold: ['الـ message المناسب', 'FOUNDER'],
    plate: 'phone', cam: { fov: 40, from: [[0.2, CY, 15.2], [0, CY, 0]], to: [[0.62, CY - 1.15, 9.8], [0.66, CY - 1.3, 0]] },
    update(S, lt, d) { put(S.P.dm, 0.68, CY - 1.38, 0.05, 1, 0, -0.17); S.P.dm.userData.draw({ typed: q(seg(lt, 0.4, d * 0.55), 30) }); },
    sfxFn: (d, A) => [...Array.from({ length: 12 }, (_, i) => [0.4 + i * (d * 0.55 - 0.4) / 12, 'click']), [A('كتب', 0.6), 'whoosh'], [A('FOUNDER', 0.7), 'ding']],
    ui: (lt, d, S, A) => (lt < A('كتب', 0.6) - 0.1 ? { chip: chip(lt, 0.2, 'green', 'الـ message', 'باش تبدا تواصل') } : { end: { cta: 'تبّعني', comment: 'FOUNDER', sub: 'كتب [FOUNDER] فالكومنتير ونصيفطليك الـ message', age: lt - A('كتب', 0.6) + 0.3, commentAge: lt - A('FOUNDER', 0.7) + 0.3 } }) },
];

export function init(stage, uiEl, timing) {
  const S = build(stage);
  const post = makePost(stage);
  const shots = TL.plan(SHOTS.map(s => ({ dur: 5, ...s })), timing);
  shots.forEach(sh => { if (sh.plate) return; for (const key of ['from', 'to']) { const [p, tg] = sh.cam[key]; sh.cam = { ...sh.cam, [key]: [p.map((x, j) => tg[j] + (x - tg[j]) * (sh.id === 'door' && key === 'to' ? 1 : 1.5)), tg] }; } });
  const words = timing?.words || [];
  shots.forEach(sh => { sh.A = (w, f) => { const hit = words.find(x => x.start >= sh.start - 0.05 && x.start < sh.end && (x.w || '').includes(w)); return hit ? Math.max(0, hit.start - sh.start) : f * sh.dur; }; });
  const cam = R.cam(42); cam.near = 0.05;
  const cuts = shots.slice(1).map(s => s.start);
  const all = [...Object.values(S.P).flat()];
  let cur = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start, d = sh.dur, k = clamp(lt / d), A = sh.A;
    if (cur !== sh.id) { cur = sh.id; all.forEach(m => (m.visible = false)); S.net.visible = false; S.net.rotation.set(0, 0, 0); Object.entries(S.plates).forEach(([n, m]) => (m.visible = n === sh.plate)); S.floor.visible = !sh.plate; S.dust.visible = !sh.plate; }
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
