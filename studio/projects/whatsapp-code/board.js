// Storyboard frames for «الكود ديال الواتساب». Each shot = world state + camera + overlay spec.
import * as K from '../../engine/kit3d.js';
import * as SCR from '../../engine/screens.js';
import { drawUI } from '../../engine/ui.js';
import { build, look, A, B, TOWER } from './world.js';
const { THREE } = K;

const TITLE = 'سرقو ليه الواتساب\nب [6 أرقام]... كيفاش؟';
const W = 1080, H = 1920;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const friendMsg = { name: 'كريم صاحبي', msgs: [
  { text: 'السلام خويا، لاباس؟' },
  { text: 'غلطت وصيفطت ليك واحد الكود ف SMS، عافاك صيفطو ليا دابا ضروري 🙏'.replace(' 🙏', '') },
] };

function cubesRow(scene, digits, at, gap = 3.3, s = 2.6) {
  const cs = digits.split('').map((d, i) => { const c = K.digitCube(d, s); c.position.set(at.x + (i - 2.5) * gap, at.y, at.z); scene.add(c); return c; });
  return cs;
}

export const SHOTS = [
  // 1 — hook
  (st) => {
    const S = build(st, { mood: 'gold' }); SCR.chat(S.phA, friendMsg);
    const cam = K.cam(W, H, 40); look(cam, [-30, 15, 52], [0, 7, -4]);
    return { S, cam, ui: { title: TITLE, cap: 'جاه ميساج من [صاحبو]',
      tags: [{ at: V(-9, 12, 5), text: 'أحمد', cls: 'gold', dy: -120 }] } };
  },
  // 2 — the message (top-down on the screen)
  (st) => {
    const S = build(st, { mood: 'gold' }); SCR.chat(S.phA, friendMsg);
    S.phA.rotation.y = 0; S.ahmed.visible = false;
    const cam = K.cam(W, H, 34); look(cam, [2, 36, 12], [2, 3, -0.5], 0.06);
    return { S, cam, ui: { title: TITLE, cap: '[صيفطو] ليا عافاك' } };
  },
  // 3 — SMS arrives: six digit blocks land on the phone
  (st) => {
    const S = build(st, { mood: 'gold' }); SCR.lockSms(S.phA, { code: '482 913' });
    const cs = cubesRow(S.scene, '482913', V(2, 15, 2));
    cs.forEach((c, i) => { c.position.y += Math.sin(i * 1.7) * 1.6; c.rotation.set(0.25 * Math.sin(i), 0.4 * Math.cos(i * 2), 0.2); });
    const cam = K.cam(W, H, 40); look(cam, [-14, 22, 40], [2, 8, 0]);
    return { S, cam, ui: { title: TITLE, stat: { n: '6', s: 'أرقام ف SMS', top: 1290 }, cap: 'ستة د [الأرقام]' } };
  },
  // 4 — he sends them: arc of blocks flying to the hacker's pier
  (st) => {
    const S = build(st, { mood: 'gold', shadowSize: 110, focusX: 45, focusZ: -20 }); SCR.chat(S.phA, { ...friendMsg, msgs: [...friendMsg.msgs, { me: true, text: '482913' }] });
    SCR.verify(S.phB, { code: '482913' });
    const a = V(2, 4, 0), b = V(B.x + 4, 4, B.z + 2);
    const tube = K.arc(a, b, 30, 0xffffff, 0.18, 0.5); S.scene.add(tube);
    '482913'.split('').forEach((d, i) => { const c = K.digitCube(d, 3.4); c.position.copy(tube.userData.curve.getPoint(0.3 + i * 0.09)); c.rotation.set(i * 0.5, i * 0.8, 0.2); S.scene.add(c); });
    const cam = K.cam(W, H, 42); look(cam, [-8, 46, 92], [52, 6, -24]);
    return { S, cam, ui: { title: TITLE, cap: 'و[صيفطهم] ليه',
      tags: [{ at: V(B.x - 10, 12, B.z + 4), text: 'الهاكر', cls: 'red', dy: -120 }, { at: V(2, 5, 0), text: 'أحمد', cls: 'gold', dy: -120 }] } };
  },
  // 5 — the code is the key
  (st) => {
    const S = build(st, { mood: 'gold', focusX: B.x, focusZ: B.z }); SCR.verify(S.phB, { code: '482913' });
    const k = K.key(1.15); k.position.set(B.x - 6, 15, B.z + 4); k.rotation.set(0.2, -0.5, -0.12); S.scene.add(k);
    const cs = cubesRow(S.scene, '482913', V(B.x + 3, 10.5, B.z + 10), 2.4, 1.9);
    cs.forEach((c, i) => { c.position.y += i * 0.6; c.rotation.y = -0.5; });
    S.hacker.position.x += 4; S.hacker.position.z -= 6;
    const cam = K.cam(W, H, 40); look(cam, [B.x - 6, 22, B.z + 56], [B.x, 10, B.z + 2]);
    return { S, cam, ui: { title: TITLE, chip: { kind: 'red', label: 'المشكل', text: 'الكود هو المفتاح' }, cap: 'هو [المفتاح] ديال الحساب' } };
  },
  // 6 — account switches phones: A logged out, B in
  (st) => {
    const S = build(st, { mood: 'gold', shadowSize: 110, focusX: 45, focusZ: -20 }); SCR.loggedOut(S.phA);
    SCR.chat(S.phB, { name: 'أحمد', header: '#128c5e', msgs: [{ text: 'مرحبا بيك ف الحساب ديال أحمد' }] });
    S.tower.visible = false;
    const cam = K.cam(W, H, 44); look(cam, [-34, 52, 46], [52, 0, -24], 0.02);
    return { S, cam, ui: { title: TITLE, cap: 'و[تسرق] الحساب ف دقيقة', capTop: 1010,
      tags: [{ at: V(2, 4, 0), text: 'تسجّل الخروج', cls: 'dark', dy: 150 }, { at: V(B.x + 4, 4, B.z + 2), text: 'الحساب ديال أحمد', cls: 'red', dy: -110 }] } };
  },
  // 7 — the hacker messages the whole family asking for money
  (st) => {
    const S = build(st, { mood: 'gold', shadowSize: 120, focusX: B.x, focusZ: B.z }); SCR.chat(S.phB, { name: 'أحمد', msgs: [{ me: true, text: 'سلفني 2000 درهم، نردهم ليك غدا' }] });
    const n = 9;
    for (let i = 0; i < n; i++) {
      const ang = Math.PI * 0.55 + i / (n - 1) * Math.PI * 1.25, r = 52;
      const p = V(B.x + Math.cos(ang) * r, 0, B.z + Math.sin(ang) * r * 0.75);
      const isl = K.platform(10, 10, 1.6); isl.position.copy(p); S.scene.add(isl);
      const ph = K.phone({ w: 4, h: 8, t: 0.5, glow: 1 }); ph.position.set(p.x, 1.6, p.z); ph.rotation.y = -ang; S.scene.add(ph);
      SCR.chat(ph, { name: 'أحمد', msgs: [{ text: 'سلفني 2000 درهم', fs: 44 }] });
      S.scene.add(K.arc(V(B.x + 4, 4, B.z + 2), V(p.x, 2.4, p.z), 14, K.C.green, 0.22));
      if (i % 3 === 1) { const b = K.bubble('سلفني 2000 درهم', { h: 3 }); b.position.set(p.x, 9, p.z); S.scene.add(b); }
    }
    const cam = K.cam(W, H, 44); look(cam, [B.x - 10, 92, B.z + 92], [B.x, 0, B.z + 4]);
    return { S, cam, ui: { title: TITLE, stat: { n: '+40', s: 'واحد ف العائلة والصحاب', top: 1360 }, cap: 'وكيطلب [الفلوس] من الكل', capTop: 1180 } };
  },
  // 8 — the fix: never share the code + two-step PIN shield
  (st) => {
    const S = build(st, { mood: 'day' }); SCR.pin(S.phA);
    const sh = K.shield(9); sh.position.set(2, 9, 11); sh.rotation.set(-0.05, 0.05, 0); S.scene.add(sh);
    const pinC = document.createElement('canvas'); pinC.width = 512; pinC.height = 128; const g = pinC.getContext('2d');
    g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(46 + i * 84, 64, 26, 0, 7); g.fill(); }
    const pt = new THREE.CanvasTexture(pinC); pt.colorSpace = THREE.SRGBColorSpace;
    const pinP = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: pt, transparent: true })); pinP.position.set(2, 9.6, 11.8); pinP.scale.setScalar(0.75); S.scene.add(pinP);
    const k = K.key(0.8); k.position.set(13, 6, 22); k.rotation.set(0.3, 2.6, 0.9); S.scene.add(k);
    const cam = K.cam(W, H, 40); look(cam, [-18, 17, 58], [3, 7, 4]);
    return { S, cam, ui: { title: TITLE, chip: { kind: 'green', label: 'الحل', text: 'التحقق بخطوتين' }, cap: 'الكود ما يكفيش [بلا PIN]' } };
  },
  // 9 — end card
  (st) => {
    const S = build(st, { mood: 'gold' }); SCR.pin(S.phA);
    const cam = K.cam(W, H, 40); look(cam, [-24, 30, 64], [4, 1, -6]);
    return { S, cam, ui: { end: { cta: 'تبّعنا', sub: 'كل نهار [حيلة] جديدة ديال الهاكرز' } } };
  },
];

export async function shot(i, st, uiEl) {
  const { S, cam, ui } = SHOTS[i](st);
  st.renderer.render(S.scene, cam);
  drawUI(uiEl, ui, { camera: cam, W, H });
}
