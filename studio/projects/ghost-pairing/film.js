// «الهاكر يقدر يستعمل WhatsApp ديالك… وانت ما حاس بوالو» — GhostPairing film. renderAt(t) depends only on t.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as SCR from '../../engine/screens.js';
import * as FX from '../../engine/components/fx.js';
import { drawUI } from '../../engine/ui.js';
import * as TL from '../../engine/timeline.js';
import { build, AH, PHONE, GHOST } from './world.js';
const { THREE } = K; const { seg, ease, easeOut, backOut, lerp } = TL;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'صاحبك طلب منك فلوس…\nوهو [ما عارف والو]';

const lastKey = new WeakMap();
const memo = (fn) => (obj, o) => { const k = JSON.stringify(o); if (lastKey.get(obj) === k) return; lastKey.set(obj, k); fn(obj, o); };
const S_ = { chat: memo(SCR.chat), vote: memo(SCR.voteSite), pair: memo(SCR.pairCode), linked: memo(SCR.linkedDevices), missed: memo(SCR.missedCalls), call: memo(SCR.callScreen), pin: memo((p) => SCR.pin(p)), app: memo(SCR.camApp) };
const MSG = [{ text: 'تقدر تسلفني 3500 درهم؟', fs: 34 }, { text: 'نعطيك n° ديال le compte bancaire', fs: 30 }];
const OTS = (a = 0) => ({ fov: 24, lift: 0.08, from: [[-0.76 + a, 1.52, 1.46], PHONE.toArray()], to: [[-0.8 + a, 1.49, 1.38], PHONE.toArray()] });
const TABLE = (z0, z1) => ({ fov: 30, lift: 0.06, from: [[-1.15, 1.18 + z0, 0.66], [-1.15, 0.45, 0.37]], to: [[-1.15, 1.18 + z1, 0.62], [-1.15, 0.45, 0.37]] });

const SHOTS = [
  { id: 'hook', set: 'H', dur: 3.7, text: 'الهاكر يقدر يستعمل WhatsApp ديالك… وانت ما حاس بوالو.', gold: ['WhatsApp', 'بوالو'],
    cam: { fov: 50, lift: -0.05, from: [[1.3, 1.7, 4.2], [-0.3, 1.25, -0.1]], to: [[0.6, 1.62, 3.6], [-0.3, 1.25, -0.1]] }, capTop: 1500, ghost: (lt) => easeOut(seg(lt, 0.3, 2.2)), sfx: [[0.3, 'beam']],
    update(S, lt) { S_.chat(S.H.phone, { name: 'Yassine', msgs: [{ text: 'لاباس؟' }] }); } },
  { id: 'msg', set: 'H', dur: 6.2, text: 'جاك ميساج من صاحبك ف WhatsApp: «تقدر تسلفني 3500 درهم؟»… وصاحبك ما صيفط والو.', gold: ['3500', 'والو'],
    cam: TABLE(0.08, -0.04), capTop: 1500, sfx: [[1.5, 'ding'], [2.6, 'ding']],
    update(S, lt) { S_.chat(S.H.friendPhone, { name: 'Ahmed', status: 'en ligne', msgs: MSG.slice(0, lt < 1.5 ? 0 : lt < 2.6 ? 1 : 2) }); } },
  { id: 'name', set: 'H', dur: 6.5, text: 'هادشي وقع لبزاف ديال المغاربة هاد الأيام… وهاد الحيلة سميتها GhostPairing… الجهاز الشبح.', gold: ['لبزاف', 'GhostPairing'],
    cam: { fov: 48, lift: -0.06, from: [[1.2, 1.6, 4.3], [-0.9, 1.0, 0.6]], to: [[0.8, 1.55, 3.8], [-0.9, 1.0, 0.6]] }, capTop: 1500, sfx: [[0.5, 'pop'], [3.6, 'pop']],
    update(S, lt) { S_.chat(S.H.phone, { name: 'WhatsApp', msgs: [{ text: 'Discussions' }] }); },
    ui: (lt) => ({ tags: lt > 0.5 ? [{ at: AH.clone().add(V(0, 1.42, 0)), text: 'أحمد', cls: 'gold', dy: -90, age: lt - 0.5 }] : [],
      stat: lt > 3.6 ? { n: 'GhostPairing', s: 'الجهاز الشبح', top: 1250, age: lt - 3.6 } : null }) },
  { id: 'bait', set: 'H', dur: 6.9, text: 'كيبدا بلينك: «صوّت ليا ف مسابقة» ولا «أكّد le compte ديالك». كتدخل، وكيطلب منك تكتب واحد le code.', gold: ['مسابقة', 'le code'],
    cam: OTS(), capTop: 1500, sfxFn: () => [[0.6, 'pop'], ...Array.from({ length: 8 }, (_, i) => [5.0 + i * 0.18, 'click'])],
    update(S, lt) { const code = 'K7Q29MXA'; S_.vote(S.H.phone, { code: code.slice(0, Math.floor(seg(lt, 5.0, 6.5) * 8.99)) }); },
    ui: (lt) => ({ chip: lt > 0.6 ? { kind: 'red', label: 'الفخ', text: '«صوّت ليا ف مسابقة»', age: lt - 0.6 } : null }) },
  { id: 'pair', set: 'H', dur: 5.2, text: 'ولكن داك le code ماشي ديال المسابقة… هو le code باش يتزاد جهاز جديد ف WhatsApp ديالك.', gold: ['ماشي', 'جهاز جديد'],
    cam: OTS(0.02), capTop: 1500, sfx: [[3.4, 'alert']],
    update(S, lt) { S_.pair(S.H.phone, { linked: lt > 3.4 }); },
    ui: (lt) => ({ stat: lt > 3.5 ? { n: '+1', s: 'جهاز جديد تزاد ف WhatsApp ديالك', top: 340, age: lt - 3.5 } : null }) },
  { id: 'ghost', set: 'H', dur: 7.1, text: 'ف ثانية، le PC ديال الهاكر ولا مربوط بالحساب ديالك… ونتا ما تسجلتي خارج والو، وما حسيتي بحتى حاجة.', gold: ['مربوط', 'بحتى حاجة'],
    cam: { fov: 56, lift: -0.04, from: [[1.1, 1.85, 4.3], [-0.2, 1.25, -0.2]], to: [[0.55, 1.75, 3.7], [-0.2, 1.25, -0.2]] }, capTop: 1500, ghost: () => 1, sfx: [[0.3, 'beam'], [1.6, 'pop']],
    setup(S, G) { const a = K.arc(GHOST.clone(), PHONE.clone(), 0.5, 0xb39dff, 0.006, 0.9); G.add(a); G.userData.line = a; },
    update(S, lt, t, G) { const g = G.userData.line.geometry; g.setDrawRange(0, Math.floor(g.index.count * easeOut(seg(lt, 0.3, 1.3)) / 6) * 6); S_.chat(S.H.phone, { name: 'Yassine', msgs: [{ text: 'لاباس؟' }] }); },
    ui: (lt) => ({ tags: [lt > 1.6 && { at: GHOST.clone().add(V(0, 0.28, 0)), text: 'جهاز شبح · PC ديال الهاكر', cls: 'red', dy: -120, dx: -80, age: lt - 1.6 }, lt > 4.2 && { at: AH.clone().add(V(0, 1.42, 0)), text: 'ما حسّ بوالو', cls: 'gold', dy: -90, dx: -60, age: lt - 4.2 }].filter(Boolean) }) },
  { id: 'spread', set: 'N', dur: 6.3, text: 'ومن تما، الهاكر كيكتب لصحابك وعائلتك بسميتك: «سلفني شي فلوس، صيفطهم ف هاد le compte».', gold: ['بسميتك', 'فلوس'],
    cam: { fov: 50, lift: -0.04, from: [[0, 4.4, 8.6], [0, 1.0, -1.2]], to: [[1.0, 5.0, 10.2], [0, 1.0, -1.2]] }, capTop: 1500, sfxFn: () => Array.from({ length: 8 }, (_, i) => [0.8 + i * 0.45, 'whoosh']).concat(Array.from({ length: 8 }, (_, i) => [1.3 + i * 0.45, 'ding'])),
    update(S, lt) { S.N.phones.forEach((p, i) => { const a = 0.8 + i * 0.45; const k = easeOut(seg(lt, a, a + 0.5)); const g = p.arc.geometry; g.setDrawRange(0, Math.floor(g.index.count * k / 6) * 6);
      const pk = backOut(seg(lt, a + 0.45, a + 0.75)); p.p.scale.setScalar(0.06 * Math.max(0.001, pk)); p.tag.visible = lt > a + 0.5; }); } },
  { id: 'erase', set: 'H', dur: 5.3, text: 'ومن بعد كيمسح الميساجات، باش ما تشوف والو… حتى كيبداو صحابك يعيطو عليك.', gold: ['كيمسح', 'يعيطو'],
    cam: OTS(-0.02), capTop: 1500, sfx: [[0.8, 'pop'], [1.4, 'pop'], [2.8, 'alert']],
    update(S, lt) { if (lt < 2.6) { const del = { text: '⊘ Ce message a été supprimé', color: '#8696a0', fs: 28 }; S_.chat(S.H.phone, { name: 'Yassine', msgs: [lt > 0.8 ? del : MSG[0], lt > 1.4 ? del : MSG[1]] }); }
      else S_.missed(S.H.phone, { n: Math.min(6, 1 + Math.floor((lt - 2.6) * 3)) }); },
    ui: (lt) => ({ chip: lt > 0.8 ? { kind: 'red', label: 'المشكل', text: 'كيمسح الميساجات', age: lt - 0.8 } : null }) },
  { id: 'fix1', set: 'H', dur: 6.4, text: 'باش تحمي راسك: دخل دابا لـ Paramètres، Appareils connectés… إلا لقيتي شي جهاز ما كتعرفوش، خرجو ديريكت.', gold: ['Appareils connectés', 'ديريكت'],
    cam: OTS(), capTop: 1500, sfx: [[0.3, 'pop'], [3.0, 'click'], [5.4, 'click'], [5.55, 'ding']],
    update(S, lt) { S_.linked(S.H.phone, { menu: lt > 3.0, removed: lt > 5.4 }); },
    ui: (lt) => ({ chip: lt > 0.3 ? { kind: 'green', label: 'الحل', text: 'Appareils connectés', age: lt - 0.3 } : null }) },
  { id: 'fix2', set: 'H', dur: 4.7, text: 'فعّل la vérification en deux étapes، وما تكتب حتى شي code ف شي site طلبو منك.', gold: ['deux étapes', 'code'],
    cam: OTS(0.02), capTop: 1500, sfx: [[0.3, 'pop'], [0.6, 'ding']],
    setup(S, G) { const av = FX.avBadge('check', 0.1); av.position.copy(PHONE).add(V(0.06, 0.17, 0.1)); av.lookAt(V(-0.78, 1.5, 1.42)); G.add(av); G.userData.av = av; },
    update(S, lt, t, G) { S_.pin(S.H.phone, {}); const av = G.userData.av; av.scale.setScalar(Math.max(0.001, backOut(seg(lt, 0.5, 1.0)))); av.position.y = PHONE.y + 0.17 + Math.sin(lt * 2) * 0.006; },
    ui: (lt) => ({ chip: lt > 0.3 ? { kind: 'green', label: 'الحل', text: 'vérification en deux étapes', age: lt - 0.3 } : null }) },
  { id: 'rule', set: 'H', dur: 5.2, text: 'وإلا شي واحد طلب منك فلوس ف WhatsApp… عيّط عليه ف l\'appel عادي قبل ما تصيفط حتى درهم.', gold: ['l\'appel', 'درهم'],
    cam: TABLE(0.04, -0.06), capTop: 1500, sfx: [[1.8, 'click']],
    update(S, lt) { if (lt < 1.8) S_.chat(S.H.friendPhone, { name: 'Ahmed', status: 'en ligne', msgs: MSG }); else S_.call(S.H.friendPhone, { name: 'Ahmed', status: 'Appel en cours…' }); },
    ui: (lt) => ({ chip: lt > 0.3 ? { kind: 'green', label: 'القاعدة', text: 'عيّط قبل ما تصيفط حتى درهم', age: lt - 0.3 } : null }) },
  { id: 'share', set: 'H', dur: 2.4, text: 'صيفط هاد الفيديو لشي واحد كيستعمل WhatsApp.', gold: ['صيفط'],
    cam: OTS(), capTop: 1500, sfxFn: () => [0.4, 0.7, 1.0, 1.3, 1.6].map(t => [t, 'pop']),
    update(S, lt) { S_.app(S.H.phone, { mode: 'share', sent: Math.floor(seg(lt, 0.3, 1.8) * 5.99) }); } },
  { id: 'cta', set: 'N', dur: 8.6, text: 'تبعنا باش تعرف كتر على la cybersécurité… وإلا بغيتي تتعلم كتر، كتب ف le commentaire: Cybersecurity.', gold: [],
    cam: { fov: 50, lift: -0.04, from: [[1.0, 5.0, 10.2], [0, 1.0, -1.2]], to: [[0, 5.4, 11], [0, 1.0, -1.2]] }, sfx: [[0.6, 'ding']],
    ui: (lt) => ({ end: { cta: 'تبّعنا', comment: 'Cybersecurity', sub: 'كتب [Cybersecurity] ف le commentaire', age: lt - 0.6 } }) },
];

export function init(stage, uiEl, timing) {
  const S = build(stage);
  const shots = TL.plan(SHOTS, timing);
  const cam = R.cam(45); cam.near = 0.02;
  const ghostMats = []; S.H.ghost.traverse(m => m.isMesh && ghostMats.push(...[].concat(m.material)));
  let curId = null, G = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start, d = sh.dur;
    if (sh.id !== curId) { if (G) G.parent?.remove(G); G = new THREE.Group(); (sh.set === 'N' ? S.N.scene : S.H.scene).add(G); curId = sh.id; sh.setup?.(S, G, d); }
    // ghost PC: fades in, floats
    const gk = sh.ghost ? sh.ghost(lt) : 0; S.H.ghost.visible = gk > 0.01; ghostMats.forEach(m => (m.opacity = 0.6 * gk));
    S.H.ghost.position.y = GHOST.y + Math.sin(t * 1.6) * 0.03; S.H.ghost.rotation.y = 0.5 + Math.sin(t * 0.7) * 0.08; S.H.ghostLight.intensity = 6 * gk;
    // network phones fully shown outside the spread shot
    if (sh.id !== 'spread') S.N.phones.forEach(p => { const g = p.arc.geometry; g.setDrawRange(0, Infinity); p.p.scale.setScalar(0.06); p.tag.visible = true; });
    sh.update?.(S, lt, t, G, d);
    TL.moveCam(cam, sh.cam, lt / d);
    stage.renderer.render(sh.set === 'N' ? S.N.scene : S.H.scene, cam);
    const extra = sh.ui?.(lt, d) || {};
    const spec = extra.end ? extra : { title: TITLE, titleAge: t, capTop: sh.capTop, ...TL.captionAt(sh, t), ...extra };
    drawUI(uiEl, spec, { camera: cam });
  }
  const events = [];
  shots.forEach((s, k) => { if (k) events.push({ t: s.start, type: 'whoosh' }); [...(s.sfx || []), ...(s.sfxFn ? s.sfxFn(s.dur) : [])].forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end })) };
}
