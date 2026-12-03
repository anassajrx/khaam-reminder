// Storyboard — GhostPairing
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as SCR from '../../engine/screens.js';
import * as FX from '../../engine/components/fx.js';
import { drawUI } from '../../engine/ui.js';
import { build, AH, PHONE, GHOST } from './world.js';
const { THREE } = K; const look = K.look;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'صاحبك طلب منك فلوس…\nوهو [ما عارف والو]';
const OTS = (c) => { c.fov = 24; look(c, [-0.78, 1.5, 1.42], PHONE.toArray(), 0.08); };
const chatFriend = { name: 'Ahmed', status: 'en ligne', msgs: [{ text: 'تقدر تسلفني 3600 درهم؟', fs: 34 }, { text: 'نعطيك n° ديال le compte bancaire', fs: 30 }] };

export const SHOTS = [
  (st) => { const S = build(st); SCR.chat(S.H.friendPhone, chatFriend); const c = R.cam(); c.fov = 30; look(c, [-1.15, 1.18, 0.66], [-1.15, 0.45, 0.37], 0.06);
    return { S, scene: S.H.scene, cam: c, ui: { title: TITLE, cap: 'تقدر تسلفني [3600 درهم]؟', capTop: 1500 } }; },
  (st) => { const S = build(st); SCR.chat(S.H.phone, { name: 'WhatsApp', msgs: [{ text: 'Discussions' }] }); const c = R.cam(); c.fov = 48; look(c, [0.9, 1.55, 3.9], [-0.9, 1.0, 0.6], -0.06);
    return { S, scene: S.H.scene, cam: c, ui: { title: TITLE, stat: { n: 'GhostPairing', s: 'الجهاز الشبح', top: 1250 }, cap: 'هادشي وقع [لبزاف] ديال المغاربة', capTop: 1500, tags: [{ at: AH.clone().add(V(0, 1.42, 0)), text: 'أحمد', cls: 'gold', dy: -90 }] } }; },
  (st) => { const S = build(st); SCR.voteSite(S.H.phone, { code: 'K7Q2' }); const c = R.cam(); OTS(c);
    return { S, scene: S.H.scene, cam: c, ui: { title: TITLE, chip: { kind: 'red', label: 'الفخ', text: '«صوّت ليا ف مسابقة»' }, cap: 'كيطلب منك تكتب [le code]', capTop: 1500 } }; },
  (st) => { const S = build(st); SCR.pairCode(S.H.phone, { linked: true }); const c = R.cam(); OTS(c);
    return { S, scene: S.H.scene, cam: c, ui: { title: TITLE, stat: { n: '1 s', s: 'جهاز جديد تزاد ف WhatsApp ديالك', top: 340 }, cap: 'باش يتزاد [جهاز جديد]', capTop: 1500 } }; },
  (st) => { const S = build(st); SCR.chat(S.H.phone, { name: 'Yassine', msgs: [{ text: 'لاباس؟' }] }); S.H.ghostLight.intensity = 6;
    S.H.scene.add(K.arc(GHOST.clone(), PHONE.clone(), 0.5, 0xb39dff, 0.006, 0.9));
    const c = R.cam(); c.fov = 56; look(c, [2.0, 1.75, 3.4], [-0.3, 1.2, 0.1], -0.04);
    return { S, scene: S.H.scene, cam: c, ui: { title: TITLE, cap: 'le PC ديال الهاكر [مربوط] بالحساب ديالك', capTop: 1500, tags: [{ at: GHOST.clone().add(V(0, 0.28, 0)), text: 'جهاز شبح · PC ديال الهاكر', cls: 'red', dy: -120 }, { at: AH.clone().add(V(0, 1.42, 0)), text: 'ما حسّ بوالو', cls: 'gold', dy: -90, dx: -60 }] } }; },
  (st) => { const S = build(st); const c = R.cam(); c.fov = 50; look(c, [0, 3.9, 7.8], [0, 1.0, -0.8], -0.02);
    return { S, scene: S.N.scene, cam: c, ui: { title: TITLE, cap: 'كيكتب لصحابك [بسميتك]', capTop: 1500 } }; },
  (st) => { const S = build(st); SCR.missedCalls(S.H.phone); const c = R.cam(); OTS(c);
    return { S, scene: S.H.scene, cam: c, ui: { title: TITLE, chip: { kind: 'red', label: 'المشكل', text: 'كيمسح الميساجات' }, cap: 'حتى كيبداو صحابك [يعيطو] عليك', capTop: 1500 } }; },
  (st) => { const S = build(st); SCR.linkedDevices(S.H.phone, { menu: true }); const c = R.cam(); OTS(c);
    return { S, scene: S.H.scene, cam: c, ui: { title: TITLE, chip: { kind: 'green', label: 'الحل', text: 'Appareils connectés' }, cap: 'خرّجو [ديريكت]', capTop: 1500 } }; },
  (st) => { const S = build(st); SCR.pin(S.H.phone); const av = FX.avBadge('check', 0.12); av.position.copy(PHONE).add(V(0.05, 0.2, 0.1)); av.lookAt(V(-0.78, 1.5, 1.42)); S.H.scene.add(av); const c = R.cam(); OTS(c);
    return { S, scene: S.H.scene, cam: c, ui: { title: TITLE, chip: { kind: 'green', label: 'الحل', text: 'vérification en deux étapes' }, cap: 'ما تكتب حتى [code] ف شي site', capTop: 1500 } }; },
  (st) => { const S = build(st); SCR.callScreen(S.H.friendPhone, { name: 'Ahmed', status: 'Appel en cours…' }); const c = R.cam(); c.fov = 30; look(c, [-1.15, 1.18, 0.66], [-1.15, 0.45, 0.37], 0.06);
    return { S, scene: S.H.scene, cam: c, ui: { title: TITLE, chip: { kind: 'green', label: 'القاعدة', text: 'عيّط قبل ما تصيفط حتى درهم' }, cap: 'عيّط عليه ف [l\'appel] عادي', capTop: 1500 } }; },
  (st) => { const S = build(st); const c = R.cam(); c.fov = 50; look(c, [0, 3.9, 7.8], [0, 1.0, -0.8], -0.02);
    return { S, scene: S.N.scene, cam: c, ui: { end: { cta: 'تبّعنا', comment: 'Cybersecurity', sub: 'كتب [Cybersecurity] ف le commentaire', age: 3 } } }; },
];

export async function shot(i, st, uiEl) {
  const { scene, cam, ui } = SHOTS[i](st);
  st.renderer.render(scene, cam);
  drawUI(uiEl, ui, { camera: cam });
}
