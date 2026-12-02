// Storyboard — «Je ne suis pas un robot… تقدر تسرق ليك كلشي»
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as WEB from '../../engine/components/webscreens.js';
import * as DEV from '../../engine/components/devices.js';
import * as FX from '../../engine/components/fx.js';
import { drawUI } from '../../engine/ui.js';
import { build, P, SCREEN, onScreen, screenCam } from './world.js';
const { THREE } = K; const look = K.look;
const W = 1080, H = 1920; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = '«Je ne suis pas un robot»…\nتقدر [تسرق] ليك كلشي';
const scr = (S, fn, ...a) => { fn(S.laptop.userData.ctx, ...a); S.laptop.userData.redraw(); };
const at = (c, from, to, fov = 40, lift = 0) => { c.fov = fov; look(c, from.toArray ? from.toArray() : from, to.toArray ? to.toArray() : to, lift); };

export const SHOTS = [
  (st) => { const S = build(st); scr(S, WEB.captchaBox, 'empty'); const c = R.cam(); const sc = screenCam(0.36); at(c, sc.pos, sc.at, 34, 0.03);
    return { S, cam: c, ui: { title: TITLE, cap: 'هاد [الخانة]…', capTop: 1500 } }; },
  (st) => { const S = build(st); scr(S, WEB.captchaBox, 'empty'); const c = R.cam(); at(c, [-1.5, 1.6, 1.3], [0.55, 1.0, -1.5], 50, -0.08);
    return { S, cam: c, ui: { title: TITLE, cap: 'كان كيقلب على [film] فابور', capTop: 1500, tags: [{ at: V(0.75, 1.45, -0.83), text: 'أحمد', cls: 'gold', dy: -90 }] } }; },
  (st) => { const S = build(st); scr(S, WEB.captchaBox, 'spin', 0.3); const c = R.cam(); at(c, [1.08, 1.33, -0.58], SCREEN.c, 34, 0.02);
    return { S, cam: c, ui: { title: TITLE, cap: 'وطلعات ليه [هاد الخانة]', capTop: 1500 } }; },
  (st) => { const S = build(st); scr(S, WEB.captchaSteps, 1); const c = R.cam(); const sc = screenCam(0.78); at(c, sc.pos, sc.at, 36, 0.02);
    return { S, cam: c, ui: { title: TITLE, chip: { kind: 'red', label: 'المشكل', text: 'طلبات حاجة غريبة' }, cap: 'Windows و [R]…', capTop: 1500 } }; },
  (st) => { const S = build(st); scr(S, WEB.captchaSteps, 2); DEV.press(S.kb, 'win', 1); DEV.press(S.kb, 'r', 1); const c = R.cam(); at(c, [0.95, 1.02, -1.03], [0.7, 0.77, -1.31], 38, 0.05);
    return { S, cam: c, ui: { title: TITLE, stat: { n: '1 / 3', s: 'Windows + R', top: 1250 }, cap: 'تلت [حركات]…', capTop: 1520 } }; },
  (st) => { const S = build(st); scr(S, WEB.runBox, 1, { reveal: true }); const c = R.cam(); const sc = screenCam(0.78); at(c, sc.pos, sc.at, 36, 0.02);
    return { S, cam: c, ui: { title: TITLE, cap: 'la commande [مخبّعة]', capTop: 1500, tags: [{ at: onScreen(330, 572), text: 'commande مخبّعة', cls: 'red', dy: 230, dx: 120 }] } }; },
  (st) => { const S = build(st); scr(S, WEB.runBox, 1, { pressOk: true });
    const curve = new THREE.QuadraticBezierCurve3(SCREEN.c.clone().add(V(0, 0.1, 0.05)), V(1.2, 2.3, -6), S.hacker.clone());
    const cards = [['key', 'Chrome', '#f2a900'], ['f', 'Facebook', '#3b5bdb'], ['camera', 'Instagram', '#c2255c'], ['chat', 'WhatsApp', '#2f9e44'], ['card', 'Banque', '#4e4796']].map(([g, l, col]) => { const m = FX.dataCard(g, l, col, 0.14); S.scene.add(m); return m; });
    cards.forEach((m, i) => { const u = 0.12 + i * 0.15; m.position.copy(curve.getPoint(u)).add(V((i - 2) * 0.35 * (1 + u * 6), Math.sin(i * 1.7) * 0.25 * (1 + u * 5), 0)); m.scale.setScalar(1 + u * 9); m.lookAt(V(0.2, 1.6, 0.5)); });
    S.scene.add(K.arc(SCREEN.c.clone().add(V(0, 0.1, 0.05)), S.hacker.clone(), 1.8, 0xff4d4d, 0.012, 0.6));
    const c = R.cam(); at(c, [0.15, 1.6, 0.5], [1.5, 1.9, -10], 52, 0.02);
    return { S, cam: c, ui: { title: TITLE, cap: 'كلشي [مشى] للهاكر', capTop: 1500, tags: [{ at: S.hacker.clone(), text: 'الهاكر', cls: 'red', dy: -120 }] } }; },
  (st) => { const S = build(st); scr(S, WEB.runBox, 1, {}); const av = FX.avBadge('check', 0.16); av.position.copy(SCREEN.c).add(V(0, 0.2, 0.05)); av.lookAt(V(1.6, 1.3, -0.6)); S.scene.add(av);
    const c = R.cam(); at(c, [1.55, 1.3, -0.53], [0.72, 0.98, -1.63], 42, 0.0);
    return { S, cam: c, ui: { title: TITLE, cap: 'والـ antivirus؟ [ما دار والو]', capTop: 1500, tags: [{ at: SCREEN.c.clone().add(V(0, 0.3, 0.05)), text: 'Antivirus: ✓ autorisé', cls: '', dy: -110 }] } }; },
  (st) => { const S = build(st); scr(S, WEB.terminals); const c = R.cam(); const sc = screenCam(0.78); at(c, sc.pos, sc.at, 36, 0.02);
    return { S, cam: c, ui: { title: TITLE, stat: { n: '2026', s: 'حتى Mac ولا مستهدف', top: 1250 }, cap: 'كاينة نسخة [Mac]', capTop: 1520 } }; },
  (st) => { const S = build(st); scr(S, WEB.closedTab); const c = R.cam(); at(c, [1.08, 1.33, -0.58], SCREEN.c, 34, 0.02);
    return { S, cam: c, ui: { title: TITLE, chip: { kind: 'green', label: 'القاعدة', text: 'حتى site ما كيطلب Ctrl + V' }, cap: 'سدّ الصفحة [ديريكت]', capTop: 1500 } }; },
  (st) => { const S = build(st); scr(S, WEB.captchaBox, 'empty'); const c = R.cam(); at(c, [-1.5, 1.6, 1.3], [0.55, 1.0, -1.5], 50, -0.08);
    return { S, cam: c, ui: { end: { cta: 'تبّعنا', comment: 'Cybersecurity', sub: 'كتب [Cybersecurity] ف le commentaire', age: 3 } } }; },
];

export async function shot(i, st, uiEl) {
  const { S, cam, ui } = SHOTS[i](st);
  st.renderer.render(S.scene, cam);
  drawUI(uiEl, ui, { camera: cam, W, H });
}
