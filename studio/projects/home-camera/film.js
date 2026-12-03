// «الكاميرا ديال دارك… live ف الأنترنيت؟» — animated film. renderAt(t) depends only on t.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as SCR from '../../engine/screens.js';
import * as SEC from '../../engine/components/security.js';
import { drawUI } from '../../engine/ui.js';
import * as TL from '../../engine/timeline.js';
import { build, lensCam, CAM_POS, DOOR_X, TILE } from './world.js';
const { THREE } = K; const { seg, ease, easeOut, backOut, lerp } = TL;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'الكاميرا ديال دارك…\n[live] ف الأنترنيت؟';

const lastKey = new WeakMap();
const memo = (fn) => (obj, o) => { const k = JSON.stringify(o); if (lastKey.get(obj) === k) return; lastKey.set(obj, k); fn(obj, o); };
const app = memo(SCR.camApp);

const PHONE_OTS = (a = 0) => ({ fov: 22, lift: 0.08, from: [[0.8 + a, 1.52, 0.66], [0.3, 1.19, 0.29]], to: [[0.76 + a, 1.49, 0.6], [0.3, 1.19, 0.29]] });
const clockStr = (t) => { const s = 7 + Math.floor(t); return `14:3${Math.floor(s / 60) % 10}:${String(s % 60).padStart(2, '0')}`; };

const SHOTS = [
  { id: 'wall', set: 'W', dur: 4.8, text: 'كاين واحد le site فيه آلاف ديال الكاميرات live من جميع البلايص ف العالم…', gold: ['آلاف', 'live'],
    cam: { fov: 50, lift: 0, from: [[0, 3.0, 15], [0, 4.3, -6]], to: [[0, 3.6, 9.5], [0, 4.3, -6]] }, capTop: 1500, sfx: [[0.2, 'beam']], home: 'kids' },
  { id: 'zoom', set: 'W', dur: 4.1, text: 'وحتى الكاميرا ديال دارك تقدر تكون وحدة منهم.', gold: ['دارك'],
    cam: 'tile', capTop: 1500, sfx: [[1.8, 'pop']], home: 'kids',
    ui: (lt) => ({ tags: lt > 1.8 ? [{ at: 'tile', text: 'دارك؟', cls: 'red', dy: -330, age: lt - 1.8 }] : [] }) },
  { id: 'buy', set: 'H', dur: 3.7, text: 'أحمد شرا واحد la caméra Wi-Fi رخيصة باش يراقب الدار.', gold: ['رخيصة'],
    cam: { fov: 48, lift: -0.06, from: [[1.0, 1.5, 4.8], [-0.4, 1.15, -1]], to: [[0.6, 1.45, 4.1], [-0.4, 1.15, -1]] }, capTop: 1500, sfx: [[0.6, 'pop'], [1.5, 'pop']], home: 'buy',
    ui: (lt) => ({ tags: [lt > 0.6 && { at: V(0.25, 1.85, 0.9), text: 'أحمد', cls: 'gold', dy: -80, age: lt - 0.6 }, lt > 1.5 && { at: V(0.25, 1.1, 1.25), text: 'caméra Wi-Fi · 199 DH', dy: 150, dx: -60, age: lt - 1.5 }].filter(Boolean) }) },
  { id: 'install', set: 'H', dur: 4.4, text: 'ركبها، شعلها… وخلاها كيما هي، وما بدّل فيها والو.', gold: ['والو'],
    cam: { fov: 38, lift: 0.02, from: [[-1.55, 1.95, 3.1], CAM_POS.toArray()], to: [[-1.95, 2.08, 2.6], CAM_POS.toArray()] }, capTop: 1500, sfx: [[1.1, 'ding'], [2.6, 'pop']], home: 'install',
    ui: (lt) => ({ tags: lt > 2.6 ? [{ at: CAM_POS.clone().add(V(0, 0.12, 0)), text: 'Paramètres d\'usine', cls: 'red', dy: -150, dx: 80, age: lt - 2.6 }] : [] }) },
  { id: 'admin', set: 'H', dur: 9.0, text: 'والمشكل هنا: بزاف ديال الكاميرات كيجيو ب mot de passe ديال المعمل، بحال admin و admin… وكاينين كاميرات بلا mot de passe أصلا.', gold: ['admin', 'أصلا'],
    cam: PHONE_OTS(), capTop: 1500, sfx: [[4.3, 'alert'], [7.3, 'slam']], home: 'phone',
    update(S, lt) { app(S.H.phone, { mode: 'login', bad: lt > 4.3, stamp: lt > 7.3 ? 'SANS MOT DE PASSE' : lt > 4.5 ? 'PAR DÉFAUT' : '', pass: lt > 7.3 ? '' : 'admin' }); },
    ui: (lt) => ({ stat: lt > 4.4 ? { n: 'admin / admin', s: 'mot de passe ديال المعمل', top: 340, age: lt - 4.4 } : null }) },
  { id: 'robots', set: 'D', dur: 7.5, text: 'وف الأنترنيت، كاينين des robots خدامين نهار وليل، كيدقو على ملايين الأبواب، وكيجربو هاد les mots de passe الساهلين.', gold: ['robots', 'ملايين'],
    cam: { fov: 58, lift: 0, from: [[0, 2.6, 6], [0, 2.4, -30]], to: [[0.2, 2.0, -3], [0, 2.2, -34]] }, capTop: 1500, sfxFn: (d) => Array.from({ length: 12 }, (_, i) => [0.6 + i * 0.55, 'click']),
    ui: (lt) => ({ stat: lt > 1.2 ? { n: '24/7', s: 'des robots كيجربو les mots de passe', top: 340, age: lt - 1.2 } : null }) },
  { id: 'open', set: 'D', dur: 5.8, text: 'وكل كاميرا نجحو يدخلو ليها، كتزاد ف هاد les sites، وأي واحد يقدر يتفرج فيها.', gold: ['كتزاد', 'يتفرج'],
    cam: 'open', capTop: 1500, sfx: [[1.2, 'ding'], [1.4, 'beam'], [3.0, 'whoosh'], [3.3, 'alert']], home: 'kids',
    ui: (lt) => ({ tags: lt > 3.4 ? [{ at: 'tile', text: '+1 · الكاميرا ديال أحمد', cls: 'red', dy: -330, age: lt - 3.4 }] : [] }) },
  { id: 'danger', set: 'POV', dur: 5.9, text: 'يعني شكون داخل لدارك، فوقاش كتكون خاوية، وحتى الدراري ديالك… كلشي كيتشاف.', gold: ['خاوية', 'الدراري', 'كيتشاف'],
    cam: 'pov', capTop: 1440, sfx: [[0.2, 'click'], [2.0, 'pop'], [3.9, 'pop']], home: 'danger',
    ui: (lt, d, S, t) => ({ cctv: { label: 'CAM 087 · Salon', time: clockStr(t) },
      tags: [lt > 2.0 && lt < 3.9 && { at: V(-2.93, 1.95, -1.6), text: 'الدار خاوية', cls: 'red', dy: -120, dx: 120, age: lt - 2.0 }, lt > 3.9 && { at: V(-1.2, 1.0, -0.45), text: 'الدراري ديالك', cls: 'red', dy: -150, age: lt - 3.9 }].filter(Boolean) }) },
  { id: 'fix1', set: 'H', dur: 4.7, text: 'باش تحمي راسك: بدّل le mot de passe ديال la caméra، دير la mise à jour،', gold: ['بدّل', 'mise à jour'],
    cam: PHONE_OTS(0.02), capTop: 1500, sfxFn: (d) => [[0.2, 'pop'], ...Array.from({ length: 14 }, (_, i) => [0.4 + i * 0.12, 'click']), [2.3, 'ding'], [4.3, 'ding']], home: 'phone',
    update(S, lt) { app(S.H.phone, { mode: 'settings', pw: Math.round(seg(lt, 0.4, 2.1) * 14) / 14, upd: Math.round(seg(lt, 2.5, 4.2) * 50) / 50, remote: true }); },
    ui: (lt) => ({ chip: lt > 0.2 ? { kind: 'green', label: 'الحل', text: 'mot de passe جديد + mise à jour', age: lt - 0.2 } : null }) },
  { id: 'fix2', set: 'H', dur: 4.2, text: 'وإلا ما كتحتاجش تشوفها من برا الدار، طفي هاد l\'option من l\'application.', gold: ['طفي', 'l\'option'],
    cam: PHONE_OTS(-0.02), capTop: 1500, sfx: [[1.6, 'click'], [1.75, 'pop']], home: 'phone',
    update(S, lt) { const k = 1 - easeOut(seg(lt, 1.6, 1.9)); app(S.H.phone, { mode: 'settings', pw: 1, upd: 1, remote: k > 0.5, toggleK: Math.round(k * 10) / 10 }); },
    ui: (lt) => ({ chip: lt > 0.2 ? { kind: 'green', label: 'الحل', text: 'طفي l\'accès à distance', age: lt - 0.2 } : null }) },
  { id: 'bedroom', set: 'B', dur: 2.4, text: 'وما تركبش la caméra ديال الداخل ف بيت النعاس.', gold: ['بيت النعاس'],
    cam: { fov: 55, lift: -0.06, from: [[0.9, 1.5, 3.9], [-1.1, 0.75, 0.3]], to: [[0.7, 1.45, 3.5], [-1.1, 0.75, 0.3]] }, capTop: 1500, sfx: [[0.6, 'slam']],
    ui: (lt) => ({ chip: lt > 0.6 ? { kind: 'red', label: 'ممنوع', text: 'caméra ف بيت النعاس', age: lt - 0.6 } : null }) },
  { id: 'share', set: 'H', dur: 2.6, text: 'صيفط هاد الفيديو لشي واحد عندو كاميرا ف الدار.', gold: ['صيفط'],
    cam: PHONE_OTS(), capTop: 1500, sfxFn: () => [0.6, 0.9, 1.2, 1.5, 1.8].map(t => [t, 'pop']), home: 'phone',
    update(S, lt) { app(S.H.phone, { mode: 'share', sent: Math.floor(seg(lt, 0.4, 2.0) * 5.99) }); } },
  { id: 'cta', set: 'W', dur: 9.4, text: 'تبعنا باش تعرف كتر على la cybersécurité… وإلا بغيتي تتعلم كتر، كتب ف le commentaire: Cybersecurity.', gold: [],
    cam: { fov: 50, lift: 0, from: [[0, 3.6, 9.5], [0, 4.3, -6]], to: [[0, 3.2, 13], [0, 4.3, -6]] }, sfx: [[1.0, 'ding']], home: 'kids',
    ui: (lt) => ({ end: { cta: 'تبّعنا', comment: 'Cybersecurity', sub: 'كتب [Cybersecurity] ف le commentaire', age: lt - 1.0 } }) },
];

export function init(stage, uiEl, timing) {
  const S = build(stage);
  const shots = TL.plan(SHOTS, timing);
  const cam = R.cam(45); cam.near = 0.03; cam.far = 200;
  const povFull = new THREE.PerspectiveCamera(88, 1080 / 1920, 0.03, 60);
  const { H, W, D, B } = S;
  const tilePos = () => W.T.mesh.getWorldPosition(new THREE.Vector3());
  // door-field lights get per-instance colours
  const lights = D.df.userData.lights; const BLUE = new THREE.Color(0x3a7bd5), RED = new THREE.Color(0xff3b30), GREEN = new THREE.Color(0x2bd46a);
  for (let i = 0; i < lights.count; i++) lights.setColorAt(i, BLUE);

  function homeState(mode, t, lt, sh) {
    for (const a of [H.ahmedBox, H.ahmedInstall, H.ahmedPhone, H.ahmedWalk]) a.visible = false;
    const kids = mode === 'kids' || mode === 'buy' || (mode === 'danger' && lt > 3.9);
    H.kid1.visible = H.kid2.visible = H.ball.visible = kids;
    H.ball.position.set(-1.2 + Math.sin(t * 2.2) * 0.38, 0.09 + Math.abs(Math.sin(t * 4.4)) * 0.22, -0.45);
    H.kid1.rotation.z = Math.sin(t * 4.4) * 0.03; H.kid2.rotation.z = -Math.sin(t * 4.4) * 0.03;
    H.door.rotation.y = 0; H.clock.userData.set(14, 30);
    const led = H.wifiCam.userData.led; led.color.setHex(0x2bd46a);
    if (mode === 'buy') { const a = H.ahmedBox; a.visible = true; a.rotation.y = 0; a.position.set(0.25, 0, lerp(1.6, 1.0, ease(seg(lt, 0, 1.6)))); a.position.y = Math.abs(Math.sin(lt * 7)) * 0.02 * (lt < 1.6 ? 1 : 0); }
    if (mode === 'install') { const a = H.ahmedInstall; a.visible = true; a.position.set(-2.32, 0, 1.85); a.rotation.y = -Math.PI / 2;
      led.color.setHex(lt < 1.0 ? 0x111111 : lt < 2.0 ? (Math.floor(lt * 6) % 2 ? 0x2b7bff : 0x111111) : 0x2bd46a); }
    if (mode === 'phone') { const a = H.ahmedPhone; a.visible = true; a.position.set(0.3, 0, 0.6); a.rotation.y = Math.PI; }
    if (mode === 'danger') { // door opens, Ahmed walks in; then empty; then kids
      if (lt < 2.0) { H.door.rotation.y = -1.6 * ease(seg(lt, 0.1, 0.8)); const a = H.ahmedWalk; a.visible = lt > 0.45; const k = ease(seg(lt, 0.45, 2.0));
        a.position.set(lerp(DOOR_X, 1.2, k), Math.abs(Math.sin(lt * 7)) * 0.025, lerp(-2.6, -0.6, k)); a.rotation.y = Math.atan2(1.2 - DOOR_X, 2.0) ; }
      else H.door.rotation.y = 0;
    }
  }
  function renderLive(t) { lensCam(S.pov); stage.renderer.setRenderTarget(S.rt); stage.renderer.render(H.scene, S.pov); stage.renderer.setRenderTarget(null); }
  function tileOverlay(lt, red) { const g = W.octx; g.clearRect(0, 0, 640, 360); SEC.drawFeedOverlay(g, 'CAM 087', clockStr(lt), true); W.otex.needsUpdate = true; W.border.visible = red; if (red) W.border.material.color.setHex(Math.floor(lt * 4) % 2 ? 0xff3b30 : 0xff7b70); }

  let curId = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start, d = sh.dur;
    if (sh.id !== curId) { curId = sh.id; }
    homeState(sh.home || 'none', t, lt, sh);
    sh.update?.(S, lt, t);
    let scene = H.scene, c = cam;
    // ----- per-set logic
    if (sh.set === 'W' || (sh.id === 'open' && lt > 3.0)) {
      scene = W.scene; renderLive(t);
      const wave = sh.id === 'wall' ? lt : 99; const center = V(0, 4.3, -6);
      W.tiles.forEach((T, k) => { const p = T.mesh.getWorldPosition(new THREE.Vector3()); T.mesh.visible = wave > p.distanceTo(center) * 0.28; });
      const red = sh.id === 'zoom' ? lt > 1.6 : sh.id === 'open' ? true : sh.id === 'cta';
      tileOverlay(t, red);
      if (sh.id === 'open') W.T.mesh.visible = lt > 3.25;
    }
    if (sh.set === 'D' && !(sh.id === 'open' && lt > 3.0)) {
      scene = D.scene; const N = lights.count;
      for (let k = 0; k < N; k++) lights.setColorAt(k, BLUE);
      D.drones.forEach((dr, j) => { const tt = t * 1.4 + j * 0.37; const NN = 6 * 14; const a = (j * 11 + Math.floor(tt) * 7) % NN, b = (j * 11 + (Math.floor(tt) + 1) * 7) % NN; const f = ease(tt % 1);
        const U = D.df.userData; const pa = U.pos[a].clone().add(V(-U.side[a] * 0.7, 1.2, 0)), pb = U.pos[b].clone().add(V(-U.side[b] * 0.7, 1.2, 0)); dr.position.lerpVectors(pa, pb, f); dr.position.y += Math.sin(tt * 3) * 0.1; dr.rotation.y = U.side[b] * Math.PI / 2 * f + U.side[a] * Math.PI / 2 * (1 - f);
        dr.userData.ring.rotation.z = t * 20; if (f > 0.85) lights.setColorAt(b, RED); dr.visible = sh.id === 'robots' || j > 0; });
      lights.instanceColor.needsUpdate = true;
      if (sh.id === 'open') { const p = D.specialPos; const dr = D.drones[0]; dr.visible = true; dr.position.copy(p).add(V(-0.75, 1.25, 0.2)); dr.rotation.y = Math.PI / 2; dr.userData.ring.rotation.z = t * 20;
        D.special.userData.leaf.rotation.y = -1.7 * ease(seg(lt, 1.3, 2.4)); D.spill.intensity = 30 * seg(lt, 1.3, 2.2);
        dr.userData.eye.material.color.setHex(lt > 1.2 ? 0x2bd46a : 0x4fc3ff); }
      else { D.special.userData.leaf.rotation.y = 0; D.spill.intensity = 0; D.drones[0].userData.eye.material.color.setHex(0x4fc3ff); }
    }
    if (sh.set === 'B') { scene = B.scene; const wc = B.wifiCam; wc.userData.pivot.rotation.y = Math.PI * 0.9 * ease(seg(lt, 0.7, 1.5)); wc.userData.led.color.setHex(lt > 0.7 ? 0x111111 : 0x2bd46a); }
    // ----- camera
    if (sh.cam === 'tile' || (sh.cam === 'open' && lt > 3.0)) {
      const tp = tilePos(); const k = sh.cam === 'tile' ? ease(seg(lt, 0, d * 0.9)) : 1;
      const from = V(0, 3.6, 9.5), to = tp.clone().add(V(0, 0, 3.0));
      cam.fov = 50; cam.position.lerpVectors(from, to, k); cam.lookAt(V(0, 4.3, -6).lerp(tp, k));
      if (sh.cam === 'open') { cam.position.copy(tp).add(V(0, 0, 3.0 + (lt - 3) * 0.25)); cam.lookAt(tp); }
      cam.setViewOffset(1080, 1920, 0, 0, 1080, 1920); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    } else if (sh.cam === 'open') {
      const p = D.specialPos; TL.moveCam(cam, { fov: 50, lift: 0, from: [[-0.6, 1.7, p.z + 3.6], [p.x, 1.1, p.z]], to: [[0.6, 1.3, p.z + 0.9], [p.x + 1, 1.1, p.z - 0.4]] }, seg(lt, 0, 3.0));
    } else if (sh.cam === 'pov') {
      c = povFull; povFull.position.copy(CAM_POS).add(V(0.06, 0.05, -0.04)); povFull.lookAt(V(0.4, 0.75, -1.0)); povFull.updateMatrixWorld();
    } else TL.moveCam(cam, sh.cam, lt / d);
    stage.renderer.render(scene, c);
    // ----- overlay
    const extra = sh.ui?.(lt, d, S, t) || {};
    if (extra.tags) extra.tags.forEach(tg => { if (tg.at === 'tile') tg.at = tilePos().add(V(0, 0.45, 0)); });
    const spec = extra.end ? extra : { title: TITLE, titleAge: t, capTop: sh.capTop, ...TL.captionAt(sh, t), ...extra };
    drawUI(uiEl, spec, { camera: c });
  }
  const events = [];
  shots.forEach((s, k) => { if (k) events.push({ t: s.start, type: 'whoosh' }); [...(s.sfx || []), ...(s.sfxFn ? s.sfxFn(s.dur) : [])].forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end })) };
}
