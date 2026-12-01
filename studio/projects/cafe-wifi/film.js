// «ويفي القهوة فابور… شكون كيتجسس عليك؟» — the animated film. renderAt(t) is fully determined by t.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as SCR from '../../engine/screens.js';
import { drawUI } from '../../engine/ui.js';
import * as TL from '../../engine/timeline.js';
import { build, laptopScreen, P } from './world.js';
const { THREE } = K; const { seg, ease, easeOut, backOut, lerp } = TL;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// redraw a screen only when its content changes (saves time per frame)
const lastKey = new WeakMap();
const memo = (fn, name) => (obj, ...a) => { const k = name + JSON.stringify(a); if (lastKey.get(obj) === k) return; lastKey.set(obj, k); fn(obj, ...a); };
const SCRm = { wifiList: memo(SCR.wifiList, 'w'), fakeLogin: memo(SCR.fakeLogin, 'f'), mobileData: memo(SCR.mobileData, 'm') };
const lapScr = memo(laptopScreen, 'l');

const TITLE = 'ويفي القهوة فابور…\nشكون [كيتجسس] عليك؟';
const NETS = [{ name: 'Cafe_Atlas', lock: true, bars: 2 }, { name: 'Cafe_Atlas_FREE', bars: 3 }, { name: 'inwi-Home-3F', lock: true, bars: 1 }];
const ph = P.phone;
const OTS = (a, b) => ({ fov: 27, lift: 0.1, from: [[ph.x + a[0], a[1], ph.z + a[2]], [ph.x, ph.y + 0.01, ph.z]], to: [[ph.x + b[0], b[1], ph.z + b[2]], [ph.x, ph.y + 0.01, ph.z]] });
const WIDE = (a, b) => ({ fov: 44, lift: -0.03, from: [a, [0.05, 1.5, -2]], to: [b, [0.05, 1.5, -2]] });
const LAP = { fov: 34, lift: 0, from: [[P.laptop.x + 0.42, 1.52, P.hacker.z - 0.28], [P.laptop.x, P.laptop.y + 0.13, P.laptop.z + 0.12]], to: [[P.laptop.x + 0.34, 1.47, P.hacker.z - 0.2], [P.laptop.x, P.laptop.y + 0.13, P.laptop.z + 0.12]] };

function pulse(group, t, base = 0.95) {
  group.children.forEach((m, i) => { m.material.opacity = base * (0.35 + 0.65 * Math.max(0, Math.sin(t * 5 - i * 1.2))); });
}

const SHOTS = [
  { id: 'intro', sfx: [[1.2, 'pop']], dur: 3.6, text: 'أحمد گالس ف القهوة… وبغا يتكونيكطا ب الويفي.', gold: ['الويفي'],
    cam: { fov: 50, lift: -0.16, from: [[2.8, 1.75, 14], [-0.2, 2.6, 1]], to: [[1.6, 1.5, 9.2], [-0.2, 2.6, 1]] },
    update(S, lt) { SCRm.wifiList(S.phone, NETS); },
    ui: (lt) => ({ tags: lt > 1.2 ? [{ at: V(-1.4, 1.65, 1.9), text: 'أحمد', cls: 'gold', dy: -90, age: lt - 1.2 }] : [] }) },

  { id: 'list', sfx: [[0.5, 'pop'], [1.1, 'pop'], [1.7, 'pop']], dur: 4.6, text: 'حلّ التيليفون… لقى جوج ويفيات بنفس السمية: Cafe Atlas و Cafe Atlas FREE.', gold: ['السمية'],
    cam: OTS([0.26, 1.5, -0.38], [0.2, 1.42, -0.3]),
    update(S, lt) { const n = lt < 0.5 ? 0 : lt < 1.1 ? 1 : lt < 1.7 ? 2 : 3; const blink = lt > 2.6 && Math.floor(lt * 3) % 2 === 0;
      SCRm.wifiList(S.phone, NETS.slice(0, n).map((x, i) => i === 1 && blink ? { ...x, hi: '#fff1c2' } : x)); } },

  { id: 'pick', sfx: [[0.4, 'click'], [1.0, 'ding']], dur: 2.6, text: 'اختار الفابور، حيت ما فيه حتى مودباس.', gold: ['الفابور'],
    cam: OTS([0.2, 1.42, -0.3], [0.17, 1.39, -0.27]),
    update(S, lt) { const k = seg(lt, 0.4, 0.9); const nets = NETS.map((x, i) => i === 1 ? { ...x, hi: '#fff1c2', connected: lt > 1.0 } : x);
      SCRm.wifiList(S.phone, nets, lt > 0.4 && lt < 0.9 ? { tap: { row: 1, k } } : {}); } },

  { id: 'fake', sfx: [[0.5, 'pop'], [2.5, 'beam'], [2.8, 'pop'], [3.0, 'pop']], dur: 5.0, text: 'ولكن داك الويفي ماشي ديال القهوة… ديال الهاكر اللي گالس حداه، طالق ويفي من البيسي ديالو.', gold: ['الهاكر'],
    cam: WIDE([-0.6, 1.9, 12.4], [0.2, 1.8, 11.0]), capTop: 1500,
    update(S, lt, t) { S.green.visible = true; pulse(S.green, t); S.red.visible = lt > 2.5; S.red.scale.setScalar(0.06 * backOut(seg(lt, 2.5, 3.0))); pulse(S.red, t); lapScr(S.laptop, 'idle', lt > 2.5 ? 3 : 0); },
    ui: (lt) => ({ chip: lt > 2.8 ? { kind: 'red', label: 'المشكل', text: 'ويفي مزوّر', age: lt - 2.8 } : null,
      tags: [lt > 0.5 && { at: P.router.clone().add(V(0, 0.4, 0.3)), text: 'Cafe_Atlas', dy: -80, dx: -150, age: lt - 0.5 },
        lt > 3.0 && { at: P.laptop.clone().add(V(0, 0.5, 0)), text: 'Cafe_Atlas_FREE', cls: 'red', dy: -150, dx: -40, age: lt - 3.0 }].filter(Boolean) }) },

  { id: 'mitm', sfx: [[1.0, 'pop']], dur: 4.2, text: 'ودابا كلشي اللي كيخرج من التيليفون ديال أحمد، كيدوز من عند الهاكر الأول.', gold: ['كيدوز'],
    cam: WIDE([0.2, 1.8, 11.0], [0.6, 1.75, 10.2]), capTop: 1500,
    setup(S, G) {
      const a = K.arc(ph.clone().add(V(0, 0.1, 0)), P.laptop.clone().add(V(0, 0.3, 0)), 0.7, 0xffffff, 0.01, 0.5);
      const b = K.arc(P.laptop.clone().add(V(0, 0.3, 0)), P.router.clone(), 1.2, 0xffffff, 0.01, 0.5);
      G.add(a, b); G.userData.curves = [a.userData.curve, b.userData.curve];
      G.userData.env = [0, 1, 2, 3].map(() => { const e = K.envelope(0.05); G.add(e); return e; });
    },
    update(S, lt, t, G) { S.green.visible = true; pulse(S.green, t, 0.5); S.red.visible = true; S.red.scale.setScalar(0.06); pulse(S.red, t);
      const [c1, c2] = G.userData.curves;
      G.userData.env.forEach((e, i) => { const u = (lt * 0.6 + i * 0.5) % 2; e.position.copy(u < 1 ? c1.getPoint(u) : c2.getPoint(u - 1)); e.rotation.set(0.5, lt * 2 + i, 0.3); e.visible = lt > i * 0.35; });
      lapScr(S.laptop, 'idle', 3); },
    ui: (lt) => ({ tags: lt > 1.0 ? [{ at: P.hacker.clone().add(V(0, 1.6, 0)), text: 'الهاكر ف الوسط', cls: 'red', dy: -150, dx: -60, age: lt - 1.0 }] : [] }) },

  { id: 'login', sfx: [[0.5, 'pop']], dur: 3.8, text: 'ومن بعد، طلعات ليه صفحة: دخّل الحساب ديالك باش تتكونيكطا.', gold: ['الحساب'],
    cam: OTS([0.24, 1.47, -0.36], [0.2, 1.42, -0.3]),
    update(S, lt) { if (lt < 0.5) SCRm.wifiList(S.phone, NETS.map((x, i) => i === 1 ? { ...x, connected: true } : x)); else SCRm.fakeLogin(S.phone, { email: '', pass: '' }); } },

  { id: 'type', sfx: Array.from({ length: 20 }, (_, i) => [0.05 + i * 0.075, 'click']), dur: 2.3, text: 'أحمد كتب الإيميل والمودباس…', gold: ['والمودباس'],
    cam: OTS([0.2, 1.42, -0.3], [0.16, 1.37, -0.25]),
    update(S, lt, t, G, d) { const em = 'ahmed.b@gmail.com'; const ne = Math.floor(em.length * seg(lt, 0.05, 0.55 * d)); const np = Math.floor(10 * seg(lt, 0.6 * d, 0.95 * d));
      SCRm.fakeLogin(S.phone, { email: em.slice(0, ne) + (lt < 0.55 * d ? '|' : ''), pass: '•'.repeat(np) + (lt >= 0.55 * d && lt < 0.95 * d ? '|' : '') }); } },

  { id: 'captured', sfx: [[2.0, 'alert'], [2.1, 'pop']], dur: 2.6, text: 'وف ثانية، وصلو للهاكر.', gold: ['للهاكر'],
    cam: LAP, capTop: 1560,
    update(S, lt) { lapScr(S.laptop, 'capture', 2 + Math.floor(seg(lt, 0.3, 2.0) * 4.99)); },
    ui: (lt) => ({ stat: lt > 2.1 ? { n: '1 s', s: 'باش وصل المودباس للهاكر', top: 340, age: lt - 2.1 } : null, flash: lt > 2.0 && lt < 2.25 ? 0.25 * (1 - (lt - 2.0) / 0.25) : 0 }) },

  { id: 'fix1', sfx: [[0.3, 'pop'], [2.4, 'slam'], [3.0, 'pop']], dur: 6.0, text: 'الحل؟ سوّل السرباي على السمية الصحيحة ديال الويفي، وما تدخّل حتى مودباس ف صفحة ديال ويفي.', gold: ['السرباي', 'الصحيحة', 'مودباس'],
    cam: WIDE([0.6, 1.75, 10.2], [-0.3, 1.7, 9.6]), capTop: 1500,
    setup(S, G) {
      const w = R.standing({ vest: 0x1d1d1f, tray: true, hands: [V(-0.22, 0.95, 0.1), V(0.28, 1.05, 0.3)] }); G.add(w); G.userData.waiter = w;
      const x1 = K.rbox(0.6, 0.06, 0.06, 0.02, K.mat(K.C.red)); const x2 = x1.clone(); x1.rotation.z = 0.8; x2.rotation.z = -0.8;
      const X = new THREE.Group(); X.add(x1, x2); X.position.copy(S.red.position); X.lookAt(0, 1.75, 10); G.add(X); G.userData.X = X;
    },
    update(S, lt, t, G) { S.green.visible = true; pulse(S.green, t); S.red.visible = lt < 3.2; pulse(S.red, t, 0.95 * (1 - seg(lt, 2.6, 3.2)));
      const k = ease(seg(lt, 0, 2.4)); const w = G.userData.waiter;
      w.position.set(lerp(-3.8, -0.75, k), 0.15 + Math.abs(Math.sin(lt * 7)) * 0.02 * (k < 1 ? 1 : 0), lerp(4.8, 2.75, k)); w.rotation.y = lerp(-2.6, -2.2, k);
      const X = G.userData.X; X.visible = lt > 2.4; X.scale.setScalar(lerp(2.6, 1, easeOut(seg(lt, 2.4, 2.7))));
      SCRm.wifiList(S.phone, NETS); lapScr(S.laptop, 'idle', 3); },
    ui: (lt) => ({ chip: lt > 0.3 ? { kind: 'green', label: 'الحل', text: 'سوّل على السمية الصحيحة', age: lt - 0.3 } : null,
      tags: lt > 3.0 ? [{ at: P.router.clone().add(V(0, 0.4, 0.3)), text: 'Cafe_Atlas ✓', dy: -80, dx: -150, age: lt - 3.0 }] : [] }) },

  { id: 'fix2', sfx: [[0.2, 'beam'], [0.3, 'pop']], dur: 4.0, text: 'والبنكة؟ ديرها ب 4G ديالك، ماشي ب ويفي ديال القهوة.', gold: ['4G'],
    cam: { fov: 50, lift: -0.1, from: [[0.7, 1.45, 6.3], [-1.5, 2.1, 1.8]], to: [[0.3, 1.35, 5.6], [-1.5, 2.1, 1.8]] },
    setup(S, G) { const b = K.arc(S.antenna.clone(), ph.clone().add(V(0, 0.1, 0)), 3, K.C.green, 0.06); G.add(b); G.userData.beam = b; },
    update(S, lt, t, G) { const g = G.userData.beam.geometry; const n = g.index.count; g.setDrawRange(0, Math.floor(n * easeOut(seg(lt, 0.2, 1.2)) / 6) * 6);
      S.red.visible = true; S.red.scale.setScalar(0.06); pulse(S.red, t, 0.35); SCRm.mobileData(S.phone); },
    ui: (lt) => ({ chip: lt > 0.3 ? { kind: 'green', label: 'الحل', text: 'البنكة ب 4G ديالك', age: lt - 0.3 } : null }) },

  { id: 'outro', sfx: [[2.0, 'ding']], dur: 3.6, text: 'صيفطها لصاحبك اللي كيتكونيكطا ف كل قهوة.', gold: ['صيفطها'],
    cam: { fov: 50, lift: -0.16, from: [[1.6, 1.5, 9.2], [-0.2, 2.6, 1]], to: [[3.2, 2.6, 15], [-0.2, 3.2, 1]] },
    update(S, lt, t) { S.green.visible = true; pulse(S.green, t); SCRm.mobileData(S.phone); },
    ui: (lt) => (lt > 2.0 ? { end: { cta: 'تبّعنا', sub: 'صيفطها لصاحبك اللي [كيتكونيكطا] ف كل قهوة', age: lt - 2.0 } } : {}) },
];

export function init(stage, uiEl, timing) {
  const S = build(stage);
  // persistent Wi-Fi waves (router = green, hacker laptop = red)
  S.green = K.wifiRings(K.C.green, 3, 2.2, 2.4); S.green.scale.setScalar(0.07); S.green.position.copy(P.router).add(V(0, 0.35, 0.3)); S.green.lookAt(ph.clone().setY(S.green.position.y)); S.scene.add(S.green);
  S.red = K.wifiRings(K.C.red, 4, 2.4, 2.6); S.red.position.copy(P.laptop).add(V(0, 0.45, 0.05)); S.red.lookAt(ph.clone().setY(S.red.position.y)); S.red.scale.setScalar(0.06); S.scene.add(S.red);
  const shots = TL.plan(SHOTS, timing);
  const cam = R.cam(45);
  let curId = null, G = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start;
    if (sh.id !== curId) {
      if (G) S.scene.remove(G);
      G = new THREE.Group(); S.scene.add(G); curId = sh.id;
      S.green.visible = false; S.red.visible = false;
      sh.setup?.(S, G);
    }
    S.green.visible = false; S.red.visible = false;
    sh.update?.(S, lt, t, G, sh.dur);
    TL.moveCam(cam, sh.cam, lt / sh.dur);
    stage.renderer.render(S.scene, cam);
    const extra = sh.ui?.(lt) || {};
    const spec = extra.end ? extra : { title: TITLE, titleAge: t, capTop: sh.capTop, ...TL.captionAt(sh, t), ...extra };
    drawUI(uiEl, spec, { camera: cam });
  }
  const events = [];
  shots.forEach((s, i) => { if (i) events.push({ t: s.start, type: 'whoosh' }); (s.sfx || []).forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end, text: s.text })) };
}
