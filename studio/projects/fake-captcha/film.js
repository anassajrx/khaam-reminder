// «Je ne suis pas un robot» — animated film (ClickFix fake CAPTCHA). renderAt(t) depends only on t.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as WEB from '../../engine/components/webscreens.js';
import * as DEV from '../../engine/components/devices.js';
import * as FX from '../../engine/components/fx.js';
import { drawUI } from '../../engine/ui.js';
import * as TL from '../../engine/timeline.js';
import { build, P, SCREEN, onScreen, screenCam } from './world.js';
const { THREE } = K; const { seg, ease, easeOut, backOut, lerp } = TL;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const A = v => v.toArray();

const TITLE = '«Je ne suis pas un robot»…\nتقدر [تسرق] ليك كلشي';
// draw the laptop screen only when its content changes
let lastKey = '';
function screen(S, key, draw) { if (key === lastKey) return; lastKey = key; const g = S.laptop.userData.ctx; draw(g); S.laptop.userData.redraw(); }

const SC = (d, d2, lift = 0.02, fov = 36) => { const a = screenCam(d), b = screenCam(d2); return { fov, lift, from: [A(a.pos), A(a.at)], to: [A(b.pos), A(b.at)] }; };
const OTS = { fov: 34, lift: 0.02, from: [[1.12, 1.36, -0.52], A(SCREEN.c)], to: [[1.06, 1.32, -0.6], A(SCREEN.c)] };
const WIDE = (a, b) => ({ fov: 50, lift: -0.08, from: [a, [0.55, 1.0, -1.5]], to: [b, [0.55, 1.0, -1.5]] });
const BOX = [262 + 30 + 22, 290 + 38 + 22]; // checkbox centre in canvas px

const SHOTS = [
  { id: 'hook', dur: 6, text: 'هاد الخانة اللي كتقولك «Je ne suis pas un robot»… تقدر تسرق ليك كلشي ف تلت تواني.', gold: ['الخانة', 'كلشي'],
    cam: SC(0.42, 0.3, 0.03, 34), capTop: 1500,
    update(S, lt) { screen(S, 'hook', g => WEB.captchaBox(g, 'empty')); } },
  { id: 'everyone', dur: 3.2, text: 'وكلشي كيكليكي عليها بلا ما يفكر.', gold: ['كيكليكي'],
    cam: SC(0.3, 0.36, 0.03, 34), capTop: 1500, sfx: [[1.4, 'click']],
    update(S, lt, t, G, d) { const k = seg(lt, 0.1, 1.3); const x = lerp(760, BOX[0] + 6, ease(k)), y = lerp(560, BOX[1] + 6, ease(k)); const ck = seg(lt, 1.4, 1.8);
      const state = lt < 1.4 ? 'empty' : lt < 2.4 ? 'spin' : 'check';
      screen(S, `ev${Math.round(x)}${Math.round(y)}${state}${Math.round(lt * 8)}`, g => { WEB.captchaBox(g, state, lt * 3); WEB.cursor(g, x, y, ck); }); } },
  { id: 'ahmed', dur: 6.5, text: 'أحمد كان كيقلب على film فابور. دخل لواحد le site، وطلعات ليه هاد الخانة.', gold: ['film', 'فابور'],
    cam: WIDE([-1.7, 1.7, 1.6], [-1.3, 1.55, 1.1]), capTop: 1500,
    update(S, lt, t, G, d) { const pop = lt > d * 0.65; screen(S, pop ? 'ah-box' : 'ah-site', g => pop ? WEB.captchaBox(g, 'empty') : WEB.streamSite(g)); },
    ui: (lt) => ({ tags: lt > 0.6 ? [{ at: V(0.75, 1.45, -0.83), text: 'أحمد', cls: 'gold', dy: -90, age: lt - 0.6 }] : [] }) },
  { id: 'strange', dur: 3.5, text: 'ولكن هاد المرة، طلبات منو حاجة غريبة:', gold: ['غريبة'],
    cam: OTS, capTop: 1500, sfx: [[0.9, 'pop']],
    update(S, lt) { screen(S, lt < 0.8 ? 'st-box' : 'st-steps', g => lt < 0.8 ? WEB.captchaBox(g, 'spin', 1) : WEB.captchaSteps(g, 0)); },
    ui: (lt) => ({ chip: lt > 0.9 ? { kind: 'red', label: 'المشكل', text: 'طلبات حاجة غريبة', age: lt - 0.9 } : null }) },
  { id: 'steps', dur: 9, text: '«باش نتأكدو، ضغط على Windows و R… من بعد Ctrl و V… ومن بعد Entrée.»', gold: ['Windows', 'R', 'Ctrl', 'V', 'Entrée'],
    cam: { fov: 38, lift: 0.05, from: [[0.98, 1.05, -1.0], [0.7, 0.77, -1.31]], to: [[0.9, 0.98, -1.06], [0.7, 0.77, -1.31]] }, capTop: 1520,
    setup(S, G, d) { G.userData.beats = [0.28, 0.6, 0.85].map(f => f * d); },
    update(S, lt, t, G) { const [b1, b2, b3] = G.userData.beats; DEV.resetKeys(S.kb);
      const pk = (a) => Math.max(0, 1 - Math.abs(lt - a) / 0.35);
      const hold = (a, b) => (lt > a && lt < b ? 1 : 0);
      DEV.press(S.kb, 'win', Math.max(pk(b1 - 0.4), hold(b1 - 0.4, b1 + 0.6))); DEV.press(S.kb, 'r', pk(b1));
      DEV.press(S.kb, 'ctrl', Math.max(pk(b2 - 0.4), hold(b2 - 0.4, b2 + 0.6))); DEV.press(S.kb, 'v', pk(b2)); DEV.press(S.kb, 'enter', pk(b3));
      const n = lt < b1 ? 0 : lt < b2 ? 1 : lt < b3 ? 2 : 3; screen(S, 'stp' + n, g => WEB.captchaSteps(g, Math.max(1, n))); },
    ui: (lt, d, G) => { const [b1, b2, b3] = G.userData.beats; const n = lt < b1 - 0.4 ? 0 : lt < b2 - 0.4 ? 1 : lt < b3 ? 2 : 3;
      const lab = ['', 'Windows + R', 'Ctrl + V', 'Entrée'][n]; return n ? { stat: { n: `${n} / 3`, s: lab, top: 1250 } } : {}; },
    sfxFn: (d) => [[0.28 * d - 0.4, 'click'], [0.28 * d, 'click'], [0.28 * d + 0.05, 'pop'], [0.6 * d - 0.4, 'click'], [0.6 * d, 'click'], [0.6 * d + 0.05, 'pop'], [0.85 * d, 'click'], [0.85 * d + 0.05, 'pop']] },
  { id: 'three', dur: 4.5, text: 'تلت حركات… وأحمد دارهم ف تلت تواني.', gold: ['تلت', 'تواني'],
    cam: OTS, capTop: 1500, sfx: [[0.6, 'click'], [1.4, 'click'], [2.2, 'click']],
    update(S, lt) { const s = lt < 0.6 ? 'steps' : lt < 1.4 ? 'run0' : lt < 2.2 ? 'run1' : 'runok';
      screen(S, 'th' + s, g => s === 'steps' ? WEB.captchaSteps(g, 3) : WEB.runBox(g, s === 'run0' ? 0 : 1, { pressOk: s === 'runok' })); },
    ui: (lt) => ({ stat: { n: lt < 0.6 ? '0 s' : lt < 1.4 ? '1 s' : lt < 2.2 ? '2 s' : '3 s', s: 'وكلشي سالا', top: 1250, age: lt } }) },
  { id: 'reveal', dur: 9.5, text: 'شنو وقع؟ ف اللحظة اللي كليكا، le site كوبا ليه واحد la commande مخبّعة… وهو بيدّو اللي لصقها وخدّمها.', gold: ['مخبّعة', 'بيدّو'],
    cam: SC(0.85, 0.72, 0.02, 36), capTop: 1500, sfx: [[3.0, 'alert']],
    update(S, lt, t, G, d) { const rv = lt > d * 0.3; const typed = seg(lt, d * 0.55, d * 0.75); screen(S, `rv${rv}${Math.round(typed * 40)}`, g => WEB.runBox(g, rv ? Math.max(0.02, typed) : 0, { reveal: rv })); },
    ui: (lt, d) => ({ tags: lt > d * 0.3 ? [{ at: onScreen(330, 572), text: 'commande مخبّعة', cls: 'red', dy: 230, dx: 120, age: lt - d * 0.3 }] : [] }) },
  { id: 'theft', dur: 9, text: 'وف تواني: les mots de passe ديال Chrome، Facebook، Instagram، WhatsApp Web، والحساب ديال البنكة… كلشي مشى للهاكر.', gold: ['كلشي', 'للهاكر'],
    cam: { fov: 52, lift: 0.02, from: [[0.3, 1.55, 0.7], [1.5, 1.9, -10]], to: [[0.12, 1.62, 0.45], [1.5, 1.9, -10]] }, capTop: 1500, sfx: [[0.3, 'beam'], [1.5, 'pop'], [2.6, 'pop'], [3.7, 'pop'], [4.8, 'pop'], [5.9, 'pop']],
    setup(S, G) {
      const c = new THREE.QuadraticBezierCurve3(SCREEN.c.clone().add(V(0, 0.1, 0.05)), V(1.2, 2.3, -6), S.hacker.clone()); G.userData.curve = c;
      G.userData.cards = [['key', 'Chrome', '#f2a900'], ['f', 'Facebook', '#3b5bdb'], ['camera', 'Instagram', '#c2255c'], ['chat', 'WhatsApp', '#2f9e44'], ['card', 'Banque', '#4e4796']].map(([g, l, col]) => { const m = FX.dataCard(g, l, col, 0.14); G.add(m); return m; });
      const tube = K.arc(SCREEN.c.clone().add(V(0, 0.1, 0.05)), S.hacker.clone(), 1.8, 0xff4d4d, 0.012, 0.7); G.add(tube); G.userData.tube = tube; },
    update(S, lt, t, G, d) { screen(S, 'th-run', g => WEB.runBox(g, 1, { pressOk: true }));
      const tg = G.userData.tube.geometry; tg.setDrawRange(0, Math.floor(tg.index.count * easeOut(seg(lt, 0.2, 1.2)) / 6) * 6);
      G.userData.cards.forEach((m, i) => { const a = 1.2 + i * 1.1, u = ease(seg(lt, a, a + 3.2)); m.visible = u > 0 && u < 0.98;
        m.position.copy(G.userData.curve.getPoint(u)).add(V((i - 2) * 0.35 * (1 + u * 6), Math.sin(i * 1.7) * 0.25 * (1 + u * 5), 0)); m.scale.setScalar(1 + u * 9); m.lookAt(V(0.2, 1.6, 0.5)); }); },
    ui: (lt) => ({ tags: [{ at: null, text: '', hide: true }].filter(() => false).concat(lt > 0.8 ? [{ at: V(2.5, 2.7, -16), text: 'الهاكر', cls: 'red', dy: -120, age: lt - 0.8 }] : []) }) },
  { id: 'av', dur: 6, text: 'والـ antivirus؟ ما دار والو… حيت أحمد هو اللي خدّم la commande بيدّو.', gold: ['والو', 'بيدّو'],
    cam: { fov: 42, lift: 0, from: [[1.7, 1.35, -0.4], [0.72, 0.98, -1.63]], to: [[1.5, 1.28, -0.58], [0.72, 0.98, -1.63]] }, capTop: 1500, sfx: [[0.6, 'pop']],
    setup(S, G) { const av = FX.avBadge('check', 0.16); av.position.copy(SCREEN.c).add(V(0, 0.2, 0.05)); av.lookAt(V(1.6, 1.3, -0.5)); G.add(av); G.userData.av = av; },
    update(S, lt) { screen(S, 'av', g => WEB.runBox(g, 1, {})); const k = backOut(seg(lt, 0.5, 1.0)); G_av(S, k, lt); },
    ui: (lt) => ({ tags: lt > 1.2 ? [{ at: SCREEN.c.clone().add(V(0, 0.3, 0.05)), text: 'Antivirus: ✓ autorisé', dy: -110, age: lt - 1.2 }] : [] }) },
  { id: 'door', dur: 5, text: 'يعني ماشي الهاكر اللي دخل… أحمد هو اللي حل ليه الباب.', gold: ['أحمد', 'الباب'],
    cam: WIDE([-1.2, 1.5, 1.0], [-1.6, 1.65, 1.5]), capTop: 1500,
    update(S, lt) { screen(S, 'door', g => WEB.runBox(g, 1, { reveal: true })); },
    ui: (lt) => ({ tags: lt > 1.6 ? [{ at: V(0.75, 1.45, -0.83), text: 'حل الباب بيدّو', cls: 'red', dy: -90, age: lt - 1.6 }] : [] }) },
  { id: 'y2026', dur: 7.5, text: 'وف 2026 ولاو كيطوروها: كاينة نسخة كتحل Windows Terminal، وكاينة نسخة كتخدم حتى على Mac.', gold: ['2026', 'Mac'],
    cam: SC(0.82, 0.74, 0.02, 36), capTop: 1520, sfx: [[0.4, 'pop']],
    update(S, lt) { screen(S, 'term', g => WEB.terminals(g)); },
    ui: (lt) => ({ stat: lt > 0.4 ? { n: '2026', s: 'Windows Terminal · Mac', top: 1250, age: lt - 0.4 } : null }) },
  { id: 'rule', dur: 9, text: 'القاعدة ساهلة: حتى شي site حقيقي ما غادي يطلب منك تكوبي وتكولي شي commande. إلا شفتيها… سد الصفحة ديريكت.', gold: ['commande', 'ديريكت'],
    cam: OTS, capTop: 1500, sfxFn: (d) => [[0.3, 'pop'], [d * 0.45, 'slam'], [d * 0.78, 'ding']],
    update(S, lt, t, G, d) { const st = lt < d * 0.45 ? 'steps' : lt < d * 0.78 ? 'cross' : 'closed';
      screen(S, 'ru' + st + (st === 'cross' ? Math.round(seg(lt, d * 0.45, d * 0.5) * 10) : ''), g => { if (st === 'closed') WEB.closedTab(g); else { WEB.captchaSteps(g, 0); if (st === 'cross') WEB.redCross(g, easeOut(seg(lt, d * 0.45, d * 0.5))); } }); },
    ui: (lt) => ({ chip: lt > 0.3 ? { kind: 'green', label: 'القاعدة', text: 'حتى site ما كيطلب Ctrl + V', age: lt - 0.3 } : null }) },
  { id: 'cta', dur: 9, text: 'تبعنا باش تعرف كتر على la cybersécurité… وإلا بغيتي تتعلم كتر، كتب ف le commentaire: Cybersecurity.', gold: [],
    cam: WIDE([-1.3, 1.55, 1.1], [-2.0, 1.9, 2.2]), sfx: [[0.3, 'ding']],
    update(S, lt) { screen(S, 'closed', g => WEB.closedTab(g)); },
    ui: (lt) => ({ end: { cta: 'تبّعنا', comment: 'Cybersecurity', sub: 'كتب [Cybersecurity] ف le commentaire', age: lt } }) },
];
// antivirus badge animation (kept out of the shot table for readability)
let AVG = null; function G_av(S, k, lt) { if (!AVG) return; AVG.visible = lt > 0.5; AVG.scale.setScalar(Math.max(0.001, k)); AVG.position.y = SCREEN.c.y + 0.2 + Math.sin(lt * 2) * 0.01; }

export function init(stage, uiEl, timing) {
  const S = build(stage);
  const shots = TL.plan(SHOTS, timing);
  const cam = R.cam(45);
  let curId = null, G = null;
  function renderAt(t) {
    const i = Math.max(0, shots.findIndex((s, k) => t >= s.start && (t < s.end || k === shots.length - 1)));
    const sh = shots[i], lt = t - sh.start;
    if (sh.id !== curId) { if (G) S.scene.remove(G); G = new THREE.Group(); S.scene.add(G); curId = sh.id; DEV.resetKeys(S.kb); sh.setup?.(S, G, sh.dur); AVG = G.userData.av || null; }
    sh.update?.(S, lt, t, G, sh.dur);
    TL.moveCam(cam, sh.cam, lt / sh.dur);
    stage.renderer.render(S.scene, cam);
    const extra = sh.ui?.(lt, sh.dur, G) || {};
    const spec = extra.end ? extra : { title: TITLE, titleAge: t, capTop: sh.capTop, ...TL.captionAt(sh, t), ...extra };
    drawUI(uiEl, spec, { camera: cam });
  }
  const events = [];
  shots.forEach((s, i) => { if (i) events.push({ t: s.start, type: 'whoosh' }); [...(s.sfx || []), ...(s.sfxFn ? s.sfxFn(s.dur) : [])].forEach(([lt, type]) => events.push({ t: s.start + lt, type })); });
  return { renderAt, events, duration: shots[shots.length - 1].end, shots: shots.map(s => ({ id: s.id, start: s.start, end: s.end })) };
}
