// Storyboard — «الـAI يقدر يزوّر وجهك» (MIT PhotoGuard). Personal account branding.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as PH from '../../engine/components/photo.js';
import { drawUI } from '../../engine/ui.js';
import { makePost, LOOK } from '../../engine/post.js';
import { build, BRAND, SPHONE, PY, EYES, NOSE, SMILE, PIX } from './world.js';
const { THREE } = K; const look = K.look;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'الـAI يقدر [يزوّر]\nوجهك';
const CAP = 1500;
const front = (c, z = 7.2, fov = 40, y = PY) => { c.fov = fov; look(c, [0.6, y + 0.1, z], [0, y, 0], 0.0); };
const blocksOut = (V_, k) => { V_.photo.visible = k < 0.05; V_.blocks.visible = true; V_.blocks.userData.set((i, p) => { const h = Math.sin(i * 12.9898) * 43758.5453; const r = h - Math.floor(h); return { z: k * (0.2 + r * 1.6), rx: k * (r - 0.5) * 0.8 }; }); };

export const SHOTS = [
  // 1 hook: phone, profile, one selfie
  (st) => { const { L } = build(st); PH.socialProfile(L.phone, { sel: true }); const c = R.cam(); c.fov = 24; look(c, [-0.76, 1.52, 1.46], SPHONE.toArray(), 0.08);
    return { scene: L.scene, cam: c, look: 'room', ui: { title: TITLE, cap: 'تصويرة [وحدة] من الإنستا', capTop: CAP } }; },
  // 2 the faker makes a fake
  (st) => { const { D } = build(st); PH.aiEditor(D.laptop.userData.ctx, { typed: 1, out: 'fake' }); D.laptop.userData.redraw();
    const c = R.cam(); c.fov = 38; look(c, [0.42, 1.2, 0.02], [0, 0.93, -0.72], 0.0);
    return { scene: D.scene, cam: c, look: 'hack', ui: { chip: { kind: 'red', label: 'IA', text: 'تصويرة مزوّرة' }, cap: 'عمرك [ما درتيها]', capTop: CAP } }; },
  // 3 MIT shield
  (st) => { const { V: W } = build(st); W.dome.visible = true; W.dome.userData.set(1, 0.3); const c = R.cam(); front(c, 8.6, 42, 2.0);
    return { scene: W.scene, cam: c, look: 'night', ui: { chip: { kind: 'green', label: 'MIT', text: 'درع' }, cap: 'درع كيخسّر [التزوير]', capTop: CAP } }; },
  // 4 blur? it's ruined for you too (corkboard)
  (st) => { const { C } = build(st); C.selfie.userData.redraw((g, w, h) => { g.filter = 'blur(14px)'; g.drawImage(PH.portraitCanvas({}, 456, 608), 0, -40, 456, 608); g.filter = 'none'; }); const c = R.cam(); c.fov = 40; look(c, [0.7, 2.3, 5.4], [-0.1, 2.1, 0], 0);
    return { scene: C.scene, cam: c, look: 'room', ui: { chip: { kind: 'red', label: 'flou', text: 'تخسرات عليك' }, cap: 'حتى [نتا]', capTop: CAP } }; },
  // 5 your eye vs the AI
  (st) => { const { V: W } = build(st); W.photo2.visible = true; W.photo2.userData.draw({ noise: 1 }); W.photo.position.x = -1.8; W.photo2.position.x = 1.8; W.photo.scale.setScalar(0.85); W.photo2.scale.setScalar(0.85);
    W.eye.visible = true; W.eye.position.set(-1.8, 0.75, 2.4); W.ais[0].visible = true; W.ais[0].position.set(1.8, 0.75, 2.4);
    const c = R.cam(); c.fov = 50; look(c, [0, PY - 0.3, 12.5], [0, PY - 0.5, 0], 0);
    return { scene: W.scene, cam: c, look: 'night', ui: { cap: 'عينك [ما تشوفوش]', capTop: CAP, tags: [{ at: V(-1.8, 4.1, 0), text: 'عينك', cls: 'dark', dy: -60 }, { at: V(1.8, 4.1, 0), text: 'الـ IA', cls: 'gold', dy: -60 }] } }; },
  // 6 a pixel = 3 numbers (pixel blocks + RGB pillars)
  (st) => { const { V: W } = build(st); blocksOut(W, 0.25); W.rgb.visible = true; W.rgb.position.set(1.9, 0, 1.6);
    const c = R.cam(); c.fov = 44; look(c, [4.4, 2.0, 5.6], [0.9, 1.6, 0.6], 0);
    return { scene: W.scene, cam: c, look: 'night', ui: { cap: 'كل pixel = [3 أرقام]', capTop: CAP, tags: [{ at: V(1.9, 1.75, 1.6), text: 'pixel واحد', cls: 'gold', dy: -120 }] } }; },
  // 7 table of millions of numbers
  (st) => { const { V: W } = build(st); W.photo.visible = false; W.wall.visible = true; const c = R.cam(); c.fov = 36; look(c, [0.8, 2.6, 5.2], [0, 2.4, 0], 0);
    return { scene: W.scene, cam: c, look: 'night', ui: { stat: { n: '36 000 000', s: 'رقم ف سيلفي وحدة', top: 300 }, cap: 'جدول ديال [ملايين الأرقام]', capTop: CAP } }; },
  // 8 AI looks for patterns: marker circles on eyes / nose / smile
  (st) => { const { V: W } = build(st); W.marks.forEach(m => (m.visible = true)); const c = R.cam(); c.fov = 36; look(c, [0.5, 2.5, 5.8], [0.2, 2.4, 0], 0);
    return { scene: W.scene, cam: c, look: 'night', ui: { cap: 'العينين، النيف، [والضحكة]', capTop: CAP } }; },
  // 9 tiny changes: numbers +1/-1, the eye sees no difference
  (st) => { const { V: W } = build(st); W.photo.visible = false; W.wall.visible = true; W.wall.userData.draw({ bump: 1 }); const c = R.cam(); c.fov = 22; look(c, [0.3, 2.7, 4.6], [-0.2, 2.6, 0], 0);
    return { scene: W.scene, cam: c, look: 'night', ui: { chip: { kind: 'green', label: 'عينك', text: 'ما غاديش تفرّق' }, cap: 'بشوية [صغيرة بزاف]', capTop: CAP, tags: [{ at: V(-0.35, 2.75, 0.06), text: '±1', cls: 'gold', dy: -110 }] } }; },
  // 10 the patterns lead the AI the wrong way: marks slide off and get the wrong names
  (st) => { const { V: W } = build(st); W.photo.userData.draw({ noise: 0.35 }); const wrong = ['الضحكة', 'العينين', 'النيف'];
    W.marks.forEach((m, i) => { m.visible = true; m.userData.set(wrong[i], 1); m.position.add(V([0.5, -0.8, 0.6][i], [-1.0, 0.75, 1.2][i], 0)); m.rotation.z = [0.3, -0.4, 0.2][i]; });
    const c = R.cam(); c.fov = 36; look(c, [0.5, 2.5, 6.6], [0.2, 2.4, 0], 0);
    return { scene: W.scene, cam: c, look: 'hack', ui: { chip: { kind: 'red', label: 'IA', text: 'الطريق الغالط' }, cap: 'كتدّي الـ AI [للطريق الغالط]', capTop: CAP } }; },
  // 11 MIT's free code (generic open-source page)
  (st) => { const { D } = build(st); D.hacker.visible = false; PH.repoPage(D.laptop.userData.ctx, { hl: 3 }); D.laptop.userData.redraw();
    const c = R.cam(); c.fov = 38; look(c, [0.42, 1.2, 0.02], [0, 0.93, -0.72], 0.0);
    return { scene: D.scene, cam: c, look: 'room', ui: { chip: { kind: 'green', label: 'MIT', text: 'كود مجاني' }, cap: 'الكود [المجاني] ديال MIT', capTop: CAP } }; },
  // 11b hundreds of times: ring + counter, AI asks "which way?"
  (st) => { const { V: W } = build(st); W.photo.visible = false; W.wall.visible = true; W.wall.userData.draw({ bump: 2 }); W.ring.visible = true; W.ring.userData.set(131, 0.8);
    W.ais[0].visible = true; W.ais[0].position.set(2.9, 3.4, 0.8); W.ais[0].rotation.y = -0.5; W.beams[0].visible = true; W.beams[0].userData.set(V(2.5, 3.2, 0.9), V(0.6, 2.6, 0.1));
    const c = R.cam(); c.fov = 46; look(c, [0.8, 2.4, 8.4], [0.5, 2.1, 0], 0);
    return { scene: W.scene, cam: c, look: 'night', ui: { stat: { n: '131', s: 'مرة… كيعاودها مئات المرات', top: 300 }, cap: 'كيعاودها [مئات المرات]', capTop: CAP, tags: [{ at: V(2.9, 4.0, 0.8), text: 'فين ندفع؟', cls: 'gold', dy: -80 }] } }; },
  // 12 the AI understands nothing
  (st) => { const { V: W } = build(st); W.photo.userData.draw({ noise: 1 }); W.scans.forEach((f, i) => { f.visible = true; f.position.add(V([1.1, -0.9, 0.7][i], [-1.4, 0.9, -1.3][i], 0)); });
    W.ais[0].visible = true; W.ais[0].position.set(2.4, 0.6, 2.4); W.ais[0].rotation.y = -0.6;
    const c = R.cam(); c.fov = 40; look(c, [1.6, 2.2, 7.6], [0.6, 2.0, 0], 0);
    return { scene: W.scene, cam: c, look: 'hack', ui: { cap: 'ما يبقى يفهم [والو]', capTop: CAP, tags: [{ at: V(2.4, 1.1, 2.4), text: '؟؟؟', cls: 'red', dy: -100 }] } }; },
  // 13 the fake comes out scrambled: laptop + comparison card on the corkboard
  (st) => { const { C } = build(st); C.card.visible = true; C.selfie.visible = false; const c = R.cam(); c.fov = 40; look(c, [1.4, 2.2, 4.6], [0.8, 2.1, 0], 0);
    return { scene: C.scene, cam: c, look: 'room', ui: { chip: { kind: 'green', label: 'محمية', text: 'التعديل تهرّس' }, cap: 'كيخرج [مهرّس وغريب]', capTop: CAP } }; },
  // 14 limit: only the AI it was made for
  (st) => { const { V: W } = build(st); W.dome.visible = true; W.dome.userData.set(1, 0.6); W.photo.scale.setScalar(0.8);
    const [a, b] = W.ais; a.visible = b.visible = true; a.position.set(-2.6, 1.0, 5.5); b.position.set(2.6, 1.0, 5.5); a.lookAt(0, PY, 0); b.lookAt(0, PY, 0);
    W.beams[0].visible = true; W.beams[0].userData.set(a.position.clone(), V(-0.9, 1.9, 2.0)); W.beams[1].visible = true; W.beams[1].userData.set(b.position.clone(), V(0.2, PY, 0.05));
    const c = R.cam(); c.fov = 52; look(c, [0, 4.2, 11.5], [0, 1.8, 2], 0);
    return { scene: W.scene, cam: c, look: 'night', ui: { chip: { kind: 'red', label: 'المشكل', text: 'غير على IA وحدة' }, cap: 'غير على الـ AI [اللي تصاوب ليه]', capTop: CAP,
      tags: [{ at: V(-2.6, 1.7, 5.5), text: 'محمي ✓', cls: 'gold', dy: -80 }, { at: V(2.6, 1.7, 5.5), text: 'دازت ✕', cls: 'red', dy: -80 }] } }; },
  // 15 CTA
  (st) => { const { L } = build(st); const c = R.cam(); c.fov = 50; look(c, [0.9, 1.55, 3.9], [-0.9, 1.0, 0.6], -0.06);
    return { scene: L.scene, cam: c, look: 'room', ui: { end: { cta: 'تبّعني', comment: 'SHIELD', sub: 'كتب [SHIELD] فالكومنتير ونصيفطليك الشرح خطوة بخطوة', age: 3 } } }; },
];

let post = null;
export async function shot(i, st, uiEl) {
  const { scene, cam, ui, fx, look: lk } = SHOTS[i](st);
  post ||= makePost(st);
  post.render(scene, cam, { ...LOOK[lk || 'night'], threshold: 1.08, ...(fx || {}) }, i * 1.37);
  drawUI(uiEl, ui, { camera: cam, brand: BRAND });
}
