// «إيميل واحد… وقّف شركة كاملة» — company breach film. renderAt(t) depends only on t.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as FX from '../../engine/components/fx.js';
import * as CS from '../../engine/components/corpscreens.js';
import * as WS from '../../engine/components/webscreens.js';
import { drawUI } from '../../engine/ui.js';
import * as TL from '../../engine/timeline.js';
import { build, HERO, INFECT } from './world.js';
const { THREE } = K; const { seg, ease, easeOut, backOut, lerp } = TL;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = '[إيميل واحد]…\nوقّف شركة كاملة';

// hero screen: redraw only when its spec changes
let heroKey = null;
const hero = (S, fn, key) => { if (heroKey === key) return; heroKey = key; fn(S.F.heroTex.userData.ctx); S.F.heroTex.needsUpdate = true; };
let ransomSec = -1;
const ransomTick = (S, t) => { const s = Math.floor(t); if (s === ransomSec) return; ransomSec = s; CS.ransomScreen(S.F.ransomTex.userData.ctx, { t: s }); S.F.ransomTex.needsUpdate = true; };

// cameras (hero screen centre ≈ HS, filled in init)
let HS = V(-1.5, 1.147, 0.07);
const WIDE = (a, b) => ({ fov: 58, lift: 0.02, from: [[8.5 + a, 2.55, 6.4 + a], [-1.5, 0.9, -1.6]], to: [[8.5 + b, 2.55, 6.4 + b], [-1.5, 0.9, -1.6]] });
const OTS = (z0 = 1.75, z1 = 1.6) => ({ fov: 36, lift: 0.07, from: [[HS.x + 0.5, 1.68, HS.z + z0], HS.toArray()], to: [[HS.x + 0.42, 1.64, HS.z + z1], HS.toArray()] });
const CLOSE = (a = 0, tx = 0.12) => ({ fov: 26, lift: 0.06, from: [[HS.x + 0.3 + a, 1.45, HS.z + 1.35], [HS.x + tx, HS.y, HS.z]], to: [[HS.x + 0.26 + a, 1.43, HS.z + 1.22], [HS.x + tx, HS.y, HS.z]] });
const TOP = (r0, r1, h = 15) => ({ fov: 55, lift: 0, from: [[1.5 + r0, h, 9 - r0], [0.5, 0, -0.4]], to: [[1.5 + r1, h - 0.6, 9 - r1], [0.5, 0, -0.4]] });
const SRV = { fov: 52, lift: 0.03, from: [[-8.5, 1.6, 5.6], [-10.3, 1.2, -1.5]], to: [[-8.7, 1.6, 4.6], [-10.3, 1.2, -1.5]] };
const DEN = { fov: 44, lift: 0.05, from: [[1.5, 1.55, 1.15], [-0.05, 1.05, -0.55]], to: [[1.15, 1.45, 0.8], [-0.05, 1.05, -0.55]] };
const SOCC = (z0, z1) => ({ fov: 50, lift: 0.04, from: [[1.2, 1.7, z0], [0, 1.4, -2.5]], to: [[0.6, 1.65, z1], [0, 1.4, -2.5]] });
const stat = (lt, at, n, s, top = 1250) => (lt > at ? { n, s, top, age: lt - at } : null);

const SHOTS = [
  { id: 'hook', set: 'F', text: 'تخيل معايا شركة فيها مئات الموظفين، معلومات آلاف الزبناء، وملايين الدراهم…', gold: ['مئات', 'آلاف', 'ملايين'],
    cam: WIDE(0.6, -0.4), sfx: [[0.4, 'beam']], state: () => ({}),
    ui: (lt, d) => ({ stat: lt > d * 0.62 ? stat(lt, d * 0.62, 'ملايين', 'ديال الدراهم') : lt > d * 0.36 ? stat(lt, d * 0.36, 'آلاف', 'ديال الزبناء') : stat(lt, 0.9, '+300', 'موظف') }), sfxFn: d => [[0.9, 'pop'], [d * 0.36, 'pop'], [d * 0.62, 'pop']] },
  { id: 'stakes', set: 'F', text: 'فدقايق قليلة، Hacker واحد يقدر يحول هاد الشركة لكارثة!', gold: ['Hacker', 'لكارثة'],
    cam: { fov: 50, lift: 0.03, from: [[-2.6, 1.7, 5.0], [-9.6, 1.1, -0.5]], to: [[-3.4, 1.7, 3.9], [-9.6, 1.1, -0.5]] }, state: () => ({}), sfx: [[0.5, 'pop']],
    ui: (lt) => ({ stat: stat(lt, 0.5, '1', 'Hacker واحد', 330), tags: lt > 1.4 ? [{ at: V(-10.15, 1.9, -1.2), text: 'les serveurs', cls: 'dark', dy: -120, dx: -40, age: lt - 1.4 }] : [] }) },
  { id: 'how', set: 'F', text: 'ولكن كيفاش كيوقع هادشي؟ تابع معايا!', gold: ['كيفاش'],
    cam: null, state: () => ({}), sfx: [[0.2, 'whoosh']],
    camFn: (k) => ({ fov: lerp(58, 36, ease(k)), lift: lerp(0.02, 0.07, ease(k)), from: [[lerp(8.5, HS.x + 0.5, ease(k)), lerp(2.55, 1.68, ease(k)), lerp(6.4, HS.z + 1.75, ease(k))], [lerp(-1.5, HS.x, ease(k)), lerp(0.9, HS.y, ease(k)), lerp(-1.6, HS.z, ease(k))]] }) },
  { id: 'mail', set: 'F', text: 'كلشي كيبدا بإيميل عادي كيوصل لموظف فالشركة…', gold: ['بإيميل'],
    cam: OTS(), sfx: [[1.0, 'whoosh'], [1.7, 'ding']], state: () => ({}),
    setup(S, G) { const e = K.envelope(0.03); G.add(e); G.userData.e = e; },
    update(S, lt, d, G) { const k = seg(lt, 0.6, 1.7); hero(S, g => CS.mailInbox(g, { newMail: easeOut(seg(lt, 1.6, 2.1)) }), 'mail' + Math.round(easeOut(seg(lt, 1.6, 2.1)) * 20));
      const e = G.userData.e; e.visible = k > 0 && k < 1; e.position.set(lerp(HS.x + 0.9, HS.x, ease(k)), lerp(HS.y + 0.6, HS.y, ease(k)), lerp(HS.z + 0.8, HS.z + 0.03, ease(k))); e.rotation.set(1.3, 0.3 + k * 2, 0); e.scale.setScalar(0.03 * (1 - 0.6 * k)); },
    ui: (lt) => ({ tags: lt > 2.0 ? [{ at: HS.clone().add(V(0, 0.12, 0)), text: 'Service IT', cls: 'gold', dy: -150, age: lt - 2.0 }] : [] }) },
  { id: 'phish', set: 'F', text: 'الإيميل كيبان رسمي، ولكن فالحقيقة راه un email de Phishing.', gold: ['رسمي', 'Phishing'],
    cam: CLOSE(), state: () => ({}), sfxFn: d => [[d * 0.5, 'alert']],
    update(S, lt, d) { const r = lt > d * 0.5; hero(S, g => CS.mailInbox(g, { open: true, revealFrom: r }), 'open' + r); },
    ui: (lt, d) => ({ chip: lt > d * 0.5 ? { kind: 'red', label: 'الفخ', text: 'Phishing', age: lt - d * 0.5 } : null }) },
  { id: 'click', set: 'F', text: 'الموظف كيضغط على الرابط، وكيدخل معلومات الدخول ديالو فموقع مزيف…', gold: ['كيضغط', 'مزيف'],
    cam: { fov: 30, lift: 0.04, from: [[HS.x + 0.05, 1.66, HS.z + 1.15], [HS.x, HS.y, HS.z]], to: [[HS.x + 0.04, 1.6, HS.z + 1.0], [HS.x, HS.y, HS.z]] }, state: () => ({}), sfxFn: d => [[0.9, 'click'], ...Array.from({ length: 14 }, (_, i) => [d * 0.35 + i * 0.16, 'click'])],
    update(S, lt, d) { if (lt < 1.2) { const c = seg(lt, 0.3, 0.9); hero(S, g => { CS.mailInbox(g, { open: true, hover: c }); WS.cursor(g, lerp(820, 690, ease(c)), lerp(560, 410, ease(c)), seg(lt, 0.9, 1.2)); }, 'cl' + Math.round(lt * 30)); }
      else { const ty = seg(lt, d * 0.35, d * 0.85), w = lt > d * 0.7; hero(S, g => CS.fakePortal(g, { typed: ty, warn: w }), 'fp' + Math.round(ty * 40) + w); } },
    ui: (lt, d) => ({ tags: lt > d * 0.7 ? [{ at: HS.clone().add(V(0.08, 0.17, 0)), text: 'site مزوّر', cls: 'red', dy: -150, age: lt - d * 0.7 }] : [] }) },
  { id: 'login', set: 'D', text: 'وهنا Hacker يقدر يحصل على le login و le mot de passe، ويحل أول باب للشركة!', gold: ['le login', 'le mot de passe', 'أول باب'],
    cam: DEN, sfx: [[0.3, 'beam'], [1.2, 'ding']],
    setup(S, G) { const c = FX.dataCard('key', 'LOGIN', '#e0383e', 0.16); G.add(c); G.userData.c = c; CS.lockedFiles(S.D.mons[0].userData.ctx, { k: 0 }); S.D.mons[0].userData.redraw(); CS.attackerConsole(S.D.mons[1].userData.ctx, { n: 8 }); S.D.mons[1].userData.redraw(); },
    update(S, lt, d, G) { const n = Math.min(4, 1 + Math.floor(seg(lt, 0.5, 2.5) * 4)); if (G.userData.n !== n) { G.userData.n = n; CS.attackerConsole(S.D.laptop.userData.ctx, { n }); S.D.laptop.userData.redraw(); }
      const k = easeOut(seg(lt, 0.3, 1.3)), c = G.userData.c; c.position.set(lerp(1.0, 0.42, k), lerp(1.9, 1.38, k) + Math.sin(lt * 2) * 0.01, lerp(0.4, -0.35, k)); c.lookAt(DEN.to[0][0], DEN.to[0][1], DEN.to[0][2]); c.scale.setScalar(Math.max(0.001, k)); } },
  { id: 'enter', set: 'F', text: 'من بعد، Hacker كيستعمل هاد المعلومات باش يحاول يدخل لأنظمة الشركة.', gold: ['يدخل'],
    cam: TOP(-1, 0.5), sfx: [[1.0, 'alert']], state: (lt) => ({ top: true, infected: lt > 1.0 ? 1 : 0, alarm: lt > 1.0 ? 0.15 : 0 }),
    ui: (lt) => ({ tags: lt > 1.0 ? [{ at: V(-1.5, 1.2, 0.07), text: 'PC 1', cls: 'red', dy: -120, age: lt - 1.0 }] : [] }) },
  { id: 'recon', set: 'F', text: 'كيبدا يجمع المعلومات على الريزو، كيقلب على les failles، وكيحاول يحصل على des droits d’admin.', gold: ['الريزو', 'les failles', 'd’admin'],
    cam: TOP(0.5, 1.6), sfxFn: d => [[0.3, 'beam'], [d * 0.35, 'pop'], [d * 0.7, 'alert']], state: (lt) => ({ top: true, infected: 1, alarm: 0.2, rings: (lt * 0.45) % 1 }),
    ui: (lt, d) => ({ chip: lt > d * 0.35 ? { kind: 'red', label: 'كيقلب على', text: 'les failles', age: lt - d * 0.35 } : null, stat: stat(lt, d * 0.7, 'ADMIN', 'des droits d’admin', 330) }) },
  { id: 'imagine', set: 'F', text: 'دابا تخيل معايا…', gold: [],
    cam: TOP(1.6, 2.2, 14.4), state: () => ({ top: true, infected: 1, alarm: 0.35 }), sfx: [[0.1, 'slam']] },
  { id: 'onepc', set: 'F', text: 'Hacker ما بقاش غير ف PC واحد!', gold: ['PC'],
    cam: { fov: 55, lift: 0, from: [[4, 11, 10], [-2.5, 0, -0.8]], to: [[4.4, 11.2, 10.6], [-2.5, 0, -0.8]] }, state: (lt) => ({ top: true, infected: 1 + Math.floor(seg(lt, 0.4, 1.6) * 2), arcs: seg(lt, 0.3, 1.6) / 3, alarm: 0.3 }), sfx: [[0.4, 'whoosh'], [1.0, 'alert']] },
  { id: 'lateral', set: 'F', text: 'كيحاول ينتاقل من جهاز لجهاز، حتى يوصل ل les serveurs، les bases de données، و les fichiers السرية ديال الشركة.', gold: ['لجهاز', 'les serveurs', 'les bases de données', 'les fichiers'],
    cam: { fov: 55, lift: 0, from: [[4.4, 11.2, 10.6], [-2.5, 0, -0.8]], to: [[1.0, 9, 9.5], [-5, 0, -0.8]] },
    sfxFn: d => Array.from({ length: 5 }, (_, i) => [0.3 + i * d * 0.1, 'whoosh']).concat([[d * 0.55, 'alert']]),
    state: (lt, d) => ({ top: true, infected: Math.min(6, 2 + Math.floor(seg(lt, 0, d * 0.5) * 4.99)), arcs: 1 / 3 + (2 / 3) * seg(lt, 0, d * 0.55), alarm: 0.3, racks: lt > d * 0.55 ? 'alert' : 'ok' }),
    ui: (lt, d) => ({ tags: [lt > d * 0.55 && { at: V(-10.1, 2.1, -0.6), text: 'les serveurs', cls: 'red', dy: -120, age: lt - d * 0.55 }, lt > d * 0.7 && { at: V(-10.1, 1.9, -3.6), text: 'les bases de données', cls: 'red', dy: -100, dx: 120, age: lt - d * 0.7 }, lt > d * 0.85 && { at: V(-10.1, 1.9, 2.6), text: 'les fichiers', cls: 'red', dy: -100, dx: -60, age: lt - d * 0.85 }].filter(Boolean) }) },
  { id: 'disaster', set: 'F', text: 'وهنا كتبدا الكارثة!', gold: ['الكارثة'],
    cam: { fov: 52, lift: 0.03, from: [[-8.4, 1.7, 6.0], [-10.3, 1.2, -1.5]], to: [[-8.5, 1.6, 5.6], [-10.3, 1.2, -1.5]] }, sfx: [[0.15, 'slam']], state: (lt) => ({ infected: 6, racks: lt > 0.15 ? 'mixed' : 'alert', alarm: lt > 0.15 ? 0.5 : 0.3 }),
    ui: (lt) => ({ flash: lt > 0.15 && lt < 0.45 ? 0.5 * (1 - seg(lt, 0.15, 0.45)) : 0 }) },
  { id: 'steal', set: 'F', text: 'كيتسرقو معلومات الزبناء، وكيتشفرو les fichiers ب Ransomware، والموظفين ما بقاوش قادرين يوصلو لبياناتهم.', gold: ['كيتسرقو', 'Ransomware', 'ما بقاوش'],
    cam: null, camFn: (k) => { const e = ease(seg(k, 0.38, 0.62)); return { fov: lerp(52, 48, e), lift: 0.03, from: [[lerp(-8.5, -8.9, e), 1.6, lerp(5.6, 5.0, e)], [lerp(-10.3, 0, e), lerp(1.2, 1.0, e), lerp(-1.5, -1.2, e)]] }; },
    sfxFn: d => [[0.3, 'whoosh'], [0.7, 'whoosh'], [1.1, 'whoosh'], [d * 0.45, 'slam'], [d * 0.5, 'alert']],
    state: (lt, d) => ({ infected: 6, racks: 'mixed', ransom: lt > d * 0.45, alarm: lt > d * 0.45 ? 0.7 : 0.5 }),
    setup(S, G) { G.userData.cards = ['card', 'key', 'chat', 'card', 'key', 'chat'].map((gl, i) => { const c = FX.dataCard(gl, ['CLIENTS', 'LOGIN', 'EMAILS', 'CARTES', 'ADMIN', 'CONTRATS'][i], '#e0383e', 0.3); G.add(c); return c; }); },
    update(S, lt, d, G) { const curve = new THREE.CatmullRomCurve3([V(-10.1, 1.3, -1.0), V(-9.4, 1.7, 1.5), V(-8.2, 2.3, 4.5), V(-7.5, 3.4, 8)]);
      FX.flock(G.userData.cards, curve, seg(lt, 0.2, d * 0.55), 0.14); G.userData.cards.forEach(c => c.lookAt(-8.5, 1.6, 5.6)); },
    ui: (lt, d) => ({ chip: lt > d * 0.45 ? { kind: 'red', label: 'Ransomware', text: 'les fichiers تشفرو', age: lt - d * 0.45 } : { kind: 'red', label: 'تسرقات', text: 'معلومات الزبناء', age: lt - 0.3 } }) },
  { id: 'stop', set: 'F', text: 'الشركة كتوقف الخدمة، الزبناء كيتضررو، والخسائر المالية كتبدا تكبر!', gold: ['كتوقف', 'الخسائر'],
    cam: WIDE(0.3, -0.5), state: () => ({ ransom: true, alarm: 0.9 + 0.1 * 0, racks: 'locked', infected: 6 }), sfxFn: d => [[0.3, 'alert'], [d * 0.6, 'pop']],
    ui: (lt, d) => ({ stat: lt > d * 0.6 ? stat(lt, d * 0.6, 'خسائر', 'كتكبر كل دقيقة') : stat(lt, 0.3, '0', 'خدمة خدّامة') }) },
  { id: 'oneemail', set: 'F', text: 'تخيل شركة كاملة توقفات بسبب إيميل واحد!', gold: ['إيميل واحد'],
    cam: WIDE(-0.5, -1.0), state: () => ({ ransom: true, alarm: 1, racks: 'locked' }), sfx: [[0.6, 'beam']],
    setup(S, G) { const e = K.envelope(0.1, { seal: 0xe0383e }); G.add(e); G.userData.e = e; },
    update(S, lt, d, G) { const e = G.userData.e, k = backOut(seg(lt, 0.6, 1.3)); e.scale.setScalar(0.1 * Math.max(0.001, k)); e.position.set(6.25, 2.05 + Math.sin(lt * 1.8) * 0.03, 4.55); e.lookAt(7.6, 2.4, 5.6); e.rotateX(Math.PI / 2); } },
  { id: 'list', set: 'F', text: 'بيانات مسروقة، les fichiers مشفرين، الخدمات موقفة، وثقة الزبناء ضاعت…', gold: ['مسروقة', 'مشفرين', 'موقفة', 'ضاعت'],
    cam: OTS(1.9, 1.5), state: () => ({ ransom: false, heroTex: null, alarm: 0.9, racks: 'locked' }), sfxFn: d => [0, 0.25, 0.5, 0.75].map(f => [0.2 + f * d, 'pop']),
    update(S, lt, d) { S.F.stations.forEach((s, i) => i !== HERO && s.userData.mon.userData.setTex(S.F.ransomTex)); const k = seg(lt, 0.2, d * 0.5); hero(S, g => CS.lockedFiles(g, { k }), 'lf' + Math.round(k * 12)); },
    ui: (lt, d) => { const L = [['red', 'بيانات', 'مسروقة'], ['red', 'les fichiers', 'مشفرين'], ['red', 'الخدمات', 'موقفة'], ['red', 'ثقة الزبناء', 'ضاعت']]; const i = Math.min(3, Math.floor(seg(lt, 0.2, 0.2 + d) * 4)); return { chip: { kind: L[i][0], label: L[i][1], text: L[i][2], age: lt - 0.2 - i * d / 4 } }; } },
  { id: 'flaw', set: 'F', text: 'والمشكل كامل بدا من ثغرة واحدة!', gold: ['ثغرة واحدة'],
    cam: CLOSE(), state: () => ({ alarm: 0.2 }), sfx: [[0.6, 'alert']],
    update(S) { hero(S, g => CS.mailInbox(g, { open: true, revealFrom: true }), 'open-flaw'); },
    ui: (lt) => ({ chip: lt > 0.6 ? { kind: 'red', label: 'البداية', text: 'إيميل Phishing واحد', age: lt - 0.6 } : null }) },
  { id: 'recap', set: 'F', text: 'دابا عرفنا كيفاش كتتم الهجمات الإلكترونية، وكيفاش يقدر Hacker يخترق شركة ويدمر الأنظمة ديالها.', gold: ['الهجمات', 'يخترق'],
    cam: { fov: 55, lift: 0, from: [[1.0, 9, 9.5], [-3.5, 0, -0.8]], to: [[4.4, 11.2, 10.6], [-2.5, 0, -0.8]] }, state: () => ({ top: true, infected: 6, arcs: 1, alarm: 0.5, racks: 'mixed' }), sfx: [[0.3, 'whoosh']] },
  { id: 'question', set: 'F', text: 'ولكن السؤال الأهم:', gold: ['الأهم'],
    cam: { fov: 55, lift: 0, from: [[4.4, 11.2, 10.6], [-2.5, 0, -0.8]], to: [[5, 13.5, 12], [-2.5, 0, -0.8]] }, state: () => ({ top: true, infected: 6, arcs: 1, alarm: 0.6, racks: 'mixed' }), sfx: [[0.1, 'pop']] },
  { id: 'soc', set: 'SOC', text: 'كيفاش يقدر فريق Cybersecurity يكتاشف هاد الهجمات ويوقفها قبل ما توقع الكارثة؟', gold: ['فريق Cybersecurity', 'يوقفها'],
    cam: SOCC(4.6, 3.6), sfx: [[0.2, 'beam'], [1.2, 'ding']],
    ui: (lt) => ({ chip: lt > 1.2 ? { kind: 'green', label: 'الحل', text: 'فريق Cybersecurity', age: lt - 1.2 } : null }) },
  { id: 'next', set: 'SOC', text: 'هادشي غادي نكتاشفوه فالفيديو الجاي!', gold: ['الفيديو الجاي'],
    cam: SOCC(3.6, 2.9), sfx: [[0.3, 'pop']],
    ui: (lt) => ({ stat: stat(lt, 0.3, 'Part 2', 'الفيديو الجاي', 330) }) },
  { id: 'cta', set: 'SOC', text: 'تبعنا باش تعرف كتر على la cybersécurité… وإلا بغيتي تتعلم كتر، كتب ف le commentaire: Cybersecurity.', gold: [],
    cam: SOCC(2.9, 2.6), sfx: [[0.6, 'ding']],
    ui: (lt) => ({ end: { cta: 'تبّعنا', comment: 'Cybersecurity', sub: 'كتب [Cybersecurity] ف le commentaire', age: lt - 0.6 } }) },
];

export function init(stage, uiEl, timing) {
  const S = build(stage);
  HS = S.F.heroScreen();
  CS.socWall(S.SOC.wallTex.userData.ctx); S.SOC.wallTex.needsUpdate = true; CS.socDesk(S.SOC.deskTex.userData.ctx); S.SOC.deskTex.needsUpdate = true;
  SHOTS.forEach(s => (s.dur = s.dur ?? 4));
  const shots = TL.plan(SHOTS, timing);
  const cam = R.cam(45); cam.near = 0.02;
  const scenes = { F: S.F.scene, D: S.D.scene, SOC: S.SOC.scene };
  let curId = null, G = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start, d = sh.dur;
    if (sh.id !== curId) { if (G) G.parent?.remove(G); G = new THREE.Group(); scenes[sh.set].add(G); curId = sh.id; sh.setup?.(S, G, d); }
    if (sh.set === 'F') { const st = sh.state ? sh.state(lt, d) : {}; S.F.state(st); if (!sh.update) hero(S, g => CS.mailInbox(g, {}), 'idle'); if (st.ransom || sh.id === 'list') ransomTick(S, t); }
    sh.update?.(S, lt, d, G);
    TL.moveCam(cam, sh.camFn ? sh.camFn(lt / d) : sh.cam, sh.camFn ? 1 : lt / d);
    stage.renderer.render(scenes[sh.set], cam);
    const extra = sh.ui?.(lt, d) || {};
    const spec = extra.end ? extra : { title: TITLE, titleAge: t, capTop: 1500, ...TL.captionAt(sh, t), ...extra };
    drawUI(uiEl, spec, { camera: cam });
  }
  const events = [];
  shots.forEach((s, k) => { if (k) events.push({ t: s.start, type: 'whoosh' }); [...(s.sfx || []), ...(s.sfxFn ? s.sfxFn(s.dur) : [])].forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end })) };
}
