// Storyboard — «ويفي القهوة فابور… شكون كيتجسس عليك؟» (real street café)
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as SCR from '../../engine/screens.js';
import { drawUI } from '../../engine/ui.js';
import { build, rings, laptopScreen, P } from './world.js';
const { THREE } = K; const look = K.look;
const W = 1080, H = 1920; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'ويفي القهوة فابور…\nشكون [كيتجسس] عليك؟';
const NETS = [{ name: 'Cafe_Atlas', lock: true, bars: 2 }, { name: 'Cafe_Atlas_FREE', bars: 3, hi: '#fff4d6' }, { name: 'inwi-Home-3F', lock: true, bars: 1 }];
const cam = (fov) => R.cam(fov);
const OTS = (c) => look(c, [P.phone.x + 0.2, 1.42, P.phone.z - 0.3], [P.phone.x, P.phone.y + 0.01, P.phone.z], 0.1);

function envelopes(S, a, b, lift, n, from, step) {
  const tube = K.arc(a, b, lift, 0xffffff, 0.012, 0.55); S.scene.add(tube);
  for (let i = 0; i < n; i++) { const e = K.envelope(0.05); e.position.copy(tube.userData.curve.getPoint(from + i * step)); e.rotation.set(0.5, i * 0.7, 0.3); S.scene.add(e); }
}

export const SHOTS = [
  (st) => { const S = build(st); SCR.wifiList(S.phone, NETS); const c = cam(50); look(c, [1.6, 1.5, 9.2], [-0.2, 2.6, 1], -0.16);
    return { S, cam: c, ui: { title: TITLE, cap: 'ويفي [فابور] ف القهوة', tags: [{ at: V(-1.4, 1.65, 1.9), text: 'أحمد', cls: 'gold', dy: -90 }] } }; },
  (st) => { const S = build(st); SCR.wifiList(S.phone, NETS); const c = cam(27); OTS(c);
    return { S, cam: c, ui: { title: TITLE, cap: 'جوج ويفيات [بنفس السمية]' } }; },
  (st) => { const S = build(st); rings(S); SCR.wifiList(S.phone, NETS); const c = cam(44); look(c, [0.05, 1.8, 11.2], [0.05, 1.5, -2], -0.03);
    return { S, cam: c, ui: { title: TITLE, chip: { kind: 'red', label: 'المشكل', text: 'ويفي مزوّر' }, cap: 'واحد فيهم [ديال الهاكر]', capTop: 1500,
      tags: [{ at: P.router.clone().add(V(0, 0.4, 0.3)), text: 'Cafe_Atlas', dy: -80, dx: -150 }, { at: P.laptop.clone().add(V(0, 0.5, 0)), text: 'Cafe_Atlas_FREE', cls: 'red', dy: -150, dx: -40 }] } }; },
  (st) => { const S = build(st); rings(S, { green: false }); laptopScreen(S.laptop, 'idle');
    envelopes(S, P.phone.clone().add(V(0, 0.1, 0)), P.laptop.clone().add(V(0, 0.3, 0)), 0.7, 3, 0.2, 0.28);
    envelopes(S, P.laptop.clone().add(V(0, 0.3, 0)), P.router.clone(), 1.2, 3, 0.2, 0.25);
    const c = cam(44); look(c, [0.05, 1.8, 11.2], [0.05, 1.5, -2], -0.03);
    return { S, cam: c, ui: { title: TITLE, cap: 'وكلشي [كيدوز] من عندو', capTop: 1500, tags: [{ at: P.hacker.clone().add(V(0, 1.6, 0)), text: 'الهاكر ف الوسط', cls: 'red', dy: -150, dx: -60 }] } }; },
  (st) => { const S = build(st); SCR.fakeLogin(S.phone); const c = cam(27); OTS(c);
    return { S, cam: c, ui: { title: TITLE, cap: 'وطلب منو [المودباس]' } }; },
  (st) => { const S = build(st); laptopScreen(S.laptop, 'capture'); const c = cam(34); look(c, [P.laptop.x + 0.36, 1.48, P.hacker.z - 0.22], [P.laptop.x, P.laptop.y + 0.13, P.laptop.z + 0.12], 0.0);
    return { S, cam: c, ui: { title: TITLE, stat: { n: '1 s', s: 'باش وصل المودباس للهاكر', top: 340 }, cap: 'ووصل [للهاكر]', capTop: 1560 } }; },
  (st) => { const S = build(st); rings(S); SCR.wifiList(S.phone, [NETS[0], { ...NETS[1], hi: '#fde2e2' }, NETS[2]]);
    const w = R.standing({ vest: 0x1d1d1f, tray: true, hands: [V(-0.22, 0.95, 0.1), V(0.28, 1.05, 0.3)] }); w.position.set(-0.75, 0.15, 2.75); w.rotation.y = -2.2; S.scene.add(w);
    const x1 = K.rbox(0.6, 0.06, 0.06, 0.02, K.mat(K.C.red)); const x2 = x1.clone(); x1.rotation.z = 0.8; x2.rotation.z = -0.8;
    const X = new THREE.Group(); X.add(x1, x2); X.position.copy(S.red.position); X.lookAt(0.05, 1.8, 11.2); S.scene.add(X);
    const c = cam(44); look(c, [0.05, 1.8, 11.2], [0.05, 1.5, -2], -0.03);
    return { S, cam: c, ui: { title: TITLE, chip: { kind: 'green', label: 'الحل', text: 'سوّل على السمية الصحيحة' }, cap: 'سوّل [السرباي] قبل ما تتصل', capTop: 1500,
      tags: [{ at: P.router.clone().add(V(0, 0.4, 0.3)), text: 'Cafe_Atlas ✓', dy: -80, dx: -150 }] } }; },
  (st) => { const S = build(st, { shadow: 22 }); SCR.mobileData(S.phone);
    S.scene.add(K.arc(S.antenna.clone(), P.phone.clone().add(V(0, 0.1, 0)), 3, K.C.green, 0.06));
    rings(S, { green: false }); const c = cam(50); look(c, [0.3, 1.35, 5.6], [-1.5, 2.1, 1.8], -0.1);
    return { S, cam: c, ui: { title: TITLE, chip: { kind: 'green', label: 'الحل', text: 'البنكة ب 4G ديالك' }, cap: 'ولا ب [4G] ديالك' } }; },
  (st) => { const S = build(st); const c = cam(50); look(c, [1.6, 1.5, 9.2], [-0.2, 2.6, 1], -0.16);
    return { S, cam: c, ui: { end: { cta: 'تبّعنا', sub: 'صيفطها لصاحبك اللي [كيتكونيكطا] ف كل قهوة' } } }; },
];

export async function shot(i, st, uiEl) {
  const { S, cam: c, ui } = SHOTS[i](st);
  st.renderer.render(S.scene, c);
  drawUI(uiEl, ui, { camera: c, W, H });
}
