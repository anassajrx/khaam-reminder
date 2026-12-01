// Storyboard — «ويفي القهوة فابور… شكون كيتجسس عليك؟»
import * as K from '../../engine/kit3d.js';
import * as SCR from '../../engine/screens.js';
import { drawUI } from '../../engine/ui.js';
import { build, addRings, laptopScreen, P } from './world.js';
const { THREE } = K; const look = K.look;
const W = 1080, H = 1920; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'ويفي القهوة فابور…\nشكون [كيتجسس] عليك؟';
const NETS = [
  { name: 'Cafe_Atlas', lock: true, bars: 2 },
  { name: 'Cafe_Atlas_FREE', bars: 3, hi: '#fff4d6' },
  { name: 'inwi-Home-3F', lock: true, bars: 1 },
];
const PH = V(P.phone[0], 4, P.phone[2]), LP = V(P.laptop[0], 9, P.laptop[2] - 3), RT = V(P.router[0], 10, P.router[2]);

function envelopesAlong(S, a, b, lift, n, from = 0.15, step = 0.17, o = {}) {
  const tube = K.arc(a, b, lift, 0xffffff, 0.16, 0.45); S.scene.add(tube);
  for (let i = 0; i < n; i++) { const e = K.envelope(0.75, o); e.position.copy(tube.userData.curve.getPoint(from + i * step)); e.rotation.set(0.3, i * 0.6, 0.2); S.scene.add(e); }
}
function topDown(S, cam) { S.phone.rotation.y = 0; S.ahmed.visible = false; look(cam, [P.phone[0], 36, P.phone[2] + 12], [P.phone[0], 3, P.phone[2] - 0.5], 0.06); }

export const SHOTS = [
  // 1 hook
  (st) => { const S = build(st, { mood: 'gold' }); addRings(S, { red: false }); SCR.wifiList(S.phone, NETS);
    const cam = K.cam(W, H, 42); look(cam, [-26, 24, 72], [-2, 6, -2]);
    return { S, cam, ui: { title: TITLE, cap: 'ويفي [فابور] ف القهوة', tags: [{ at: V(-11, 12.5, 12), text: 'أحمد', cls: 'gold', dy: -90 }] } }; },
  // 2 the list: two networks with the same name
  (st) => { const S = build(st, { mood: 'gold' }); SCR.wifiList(S.phone, NETS); const cam = K.cam(W, H, 34); topDown(S, cam);
    return { S, cam, ui: { title: TITLE, cap: 'جوج ويفيات [بنفس السمية]' } }; },
  // 3 one is fake
  (st) => { const S = build(st, { mood: 'gold' }); addRings(S); laptopScreen(S.laptop, 'idle'); SCR.wifiList(S.phone, NETS);
    const cam = K.cam(W, H, 42); look(cam, [-14, 40, 80], [2, 8, -6], -0.06);
    return { S, cam, ui: { title: TITLE, chip: { kind: 'red', label: 'المشكل', text: 'ويفي مزوّر' }, cap: 'واحد فيهم [ديال الهاكر]',
      tags: [{ at: V(0, 27, -26), text: 'Cafe_Atlas', cls: '', dy: 10, dx: -250 }, { at: V(5, 21, -4), text: 'Cafe_Atlas_FREE', cls: 'red', dy: 60, dx: 250 }] } }; },
  // 4 everything passes through him
  (st) => { const S = build(st, { mood: 'gold' }); addRings(S, { green: false }); SCR.wifiList(S.phone, NETS);
    envelopesAlong(S, PH, LP, 10, 3, 0.2, 0.28); envelopesAlong(S, LP, RT, 12, 2, 0.3, 0.35);
    const cam = K.cam(W, H, 42); look(cam, [-20, 42, 76], [2, 8, -4], -0.05);
    return { S, cam, ui: { title: TITLE, cap: 'وكلشي [كيدوز] من عندو', tags: [{ at: V(15, 13, -2), text: 'الهاكر ف الوسط', cls: 'red', dy: -80, dx: -90 }] } }; },
  // 5 the fake login page
  (st) => { const S = build(st, { mood: 'gold' }); SCR.fakeLogin(S.phone); const cam = K.cam(W, H, 34); topDown(S, cam);
    return { S, cam, ui: { title: TITLE, cap: 'وطلب منو [المودباس]' } }; },
  // 6 captured on the hacker's laptop
  (st) => { const S = build(st, { mood: 'gold' }); laptopScreen(S.laptop, 'capture'); S.laptop.rotation.y = 0;
    const e = K.envelope(1.3, { open: true }); e.position.set(P.laptop[0] - 12, 4, P.laptop[2] + 4); e.rotation.y = 0.4; S.scene.add(e);
    const cam = K.cam(W, H, 38); look(cam, [P.laptop[0] - 2, 17, P.laptop[2] + 36], [P.laptop[0], 6, P.laptop[2] - 3], 0.1);
    return { S, cam, ui: { title: TITLE, stat: { n: '1 s', s: 'باش وصل المودباس للهاكر', top: 1300 }, cap: 'ووصل [للهاكر]' } }; },
  // 7 fix 1: ask the staff for the exact name; fake network crossed out
  (st) => { const S = build(st, { mood: 'day' }); addRings(S); SCR.wifiList(S.phone, [NETS[0], { ...NETS[1], hi: '#fde2e2' }, NETS[2]]);
    const x1 = K.rbox(16, 1.4, 1.4, 0.5, K.mat(K.C.red)); const x2 = x1.clone(); x1.rotation.z = 0.8; x2.rotation.z = -0.8;
    const X = new THREE.Group(); X.add(x1, x2); X.position.set(5, 16, -4); X.lookAt(-14, 30, 80); S.scene.add(X);
    const cam = K.cam(W, H, 42); look(cam, [-14, 40, 80], [2, 8, -6], -0.06);
    return { S, cam, ui: { title: TITLE, chip: { kind: 'green', label: 'الحل', text: 'سوّل على السمية الصحيحة' }, cap: 'سوّل [السرباي] قبل ما تتصل',
      tags: [{ at: V(0, 27, -26), text: 'Cafe_Atlas ✓', cls: '', dy: 10, dx: -250 }] } }; },
  // 8 fix 2: banking on 4G + padlock
  (st) => { const S = build(st, { mood: 'day', shadowSize: 95 }); SCR.mobileData(S.phone);
    S.scene.add(K.arc(V(P.tower[0], 32, P.tower[2]), PH, 18, K.C.green, 0.45));
    const lk = K.padlock(1.3); lk.position.set(-14, 3, 2); lk.rotation.y = 0.9; lk.rotation.y = 0.5; S.scene.add(lk);
    const cam = K.cam(W, H, 44); look(cam, [46, 46, 62], [-22, 6, -26], -0.04);
    return { S, cam, ui: { title: TITLE, chip: { kind: 'green', label: 'الحل', text: 'البنكة ب 4G ديالك' }, cap: 'ولا ب [4G] ديالك' } }; },
  // 9 end card
  (st) => { const S = build(st, { mood: 'gold' }); addRings(S, { red: false }); const cam = K.cam(W, H, 42); look(cam, [-26, 24, 72], [-2, 6, -2]);
    return { S, cam, ui: { end: { cta: 'تبّعنا', sub: 'صيفطها لصاحبك اللي [كيتكونيكطا] ف كل قهوة' } } }; },
];

export async function shot(i, st, uiEl) {
  const { S, cam, ui } = SHOTS[i](st);
  st.renderer.render(S.scene, cam);
  drawUI(uiEl, ui, { camera: cam, W, H });
}
