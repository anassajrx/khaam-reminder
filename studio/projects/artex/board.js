// Storyboard — «الـ IA ولّات كتهكّر بوحدها» (ARTEX). Personal account branding.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as SCR from '../../engine/screens.js';
import * as CS from '../../engine/components/corpscreens.js';
import * as BK from '../../engine/components/bank.js';
import { drawUI } from '../../engine/ui.js';
import { makePost, LOOK } from '../../engine/post.js';
import { build, BRAND, TPE, PHONE, ATM, GATE, ZERO, SPHONE } from './world.js';
const { THREE } = K; const look = K.look;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = 'الـ IA ولّات [كتهكّر]\n[بوحدها]';
const CAP = 1500;
const TW = (W, i) => W.bank.userData.pos[i].clone().add(W.bank.position); // window world pos
// tower helpers
const lightUp = (N, list, col) => list.forEach(i => N.bank.userData.setWin(i, col));
const someLit = (N) => { for (let i = 0; i < N.bank.userData.n; i++) if ((i * 7) % 5 === 0) N.bank.userData.setWin(i, BK.WIN.lit); };
const FAILLES = [5, 18, 27, 34, 46, 59, 63, 77, 82];
const TOWERCAM = (c, fov = 50) => { c.fov = fov; look(c, [13, 2.2, 52], [0, 18, 0], 0.0); };

export const SHOTS = [
  // 1 hook: café, card refused
  (st) => { const { C } = build(st); BK.tpeScreen(C.tpe.userData.ctx, 'refused'); C.tpe.userData.redraw(); SCR.bankApp(C.phone, { k: 0.2 });
    const c = R.cam(); c.fov = 30; look(c, [-2.05, 1.5, 3.05], TPE.toArray(), 0.05);
    return { scene: C.scene, cam: c, ui: { title: TITLE, chip: { kind: 'red', label: 'la carte', text: 'refusée' }, cap: 'la carte: [refusée]', capTop: CAP } }; },
  // 2 bank app stuck
  (st) => { const { C } = build(st); SCR.bankApp(C.phone, { k: 0.35 }); const c = R.cam(); c.fov = 22; look(c, [-0.95, 1.74, 1.68], PHONE.toArray(), 0.07);
    return { scene: C.scene, cam: c, ui: { cap: 'l\'app ديال البنك… [ما كتحلّش]', capTop: CAP } }; },
  // 3 ATM crash, 8.5M PCs
  (st) => { const { C } = build(st); const c = R.cam(); c.fov = 42; look(c, [4.4, 1.6, 4.6], [6.5, 1.3, 0.2], 0.04);
    return { scene: C.scene, cam: c, ui: { stat: { n: '8,5 M', s: 'PC طفاو ف 2024', top: 330 }, cap: 'هادشي [ماشي film]', capTop: CAP } }; },
  // 4 office night: alert
  (st) => { const { O } = build(st); const s = O.heroScreen(); const c = R.cam(); c.fov = 34; look(c, [s.x + 0.5, 1.66, s.z + 1.6], s.toArray(), 0.07);
    return { scene: O.scene, cam: c, ui: { cap: 'الـ [FBI] دار تحذير', capTop: CAP, tags: [{ at: s.clone().add(V(-0.1, 0.06, 0)), text: 'ARTEX', cls: 'red', dy: -170 }] } }; },
  // 5 the castle
  (st) => { const { N } = build(st); someLit(N); const c = R.cam(); TOWERCAM(c);
    return { scene: N.scene, cam: c, ui: { cap: 'بحال [قصر محصّن]', capTop: CAP, tags: [{ at: V(0, 30, 5), text: 'système', cls: 'dark', dy: -90 }] } }; },
  // 6 gate + badge = password
  (st) => { const { N } = build(st); someLit(N); N.fence.userData.led.color.set(0x34c759); N.fence.userData.gate.position.x = 1.6;
    const rd = N.fence.userData.reader.clone().add(GATE); N.badge.visible = true; N.badge.position.copy(rd).add(V(0, 0, 0.12));
    const c = R.cam(); c.fov = 46; look(c, [4.2, 1.7, 18.5], [1.2, 1.3, 13], 0.05);
    return { scene: N.scene, cam: c, ui: { cap: 'الدخول غير [بالساروت]', capTop: CAP, tags: [{ at: rd, text: 'le mot de passe', cls: 'gold', dy: -150 }] } }; },
  // 7 failles: red windows
  (st) => { const { N } = build(st); someLit(N); lightUp(N, FAILLES, BK.WIN.red); const c = R.cam(); TOWERCAM(c);
    return { scene: N.scene, cam: c, ui: { cap: 'كل غلطة [شرجم محلول]', capTop: CAP, tags: [{ at: TW(N, 34), text: 'une faille', cls: 'red', dy: -100 }] } }; },
  // 8 patch: workers brick a window (shown low on the tower) + update popup idea
  (st) => { const { N } = build(st); someLit(N); lightUp(N, FAILLES, BK.WIN.red); N.bank.userData.brick(5, 1); N.bank.userData.brick(18, 0.6);
    const c = R.cam(); c.fov = 44; look(c, [7, 4.5, 16], [0, 4.5, 4], 0.04);
    return { scene: N.scene, cam: c, ui: { chip: { kind: 'green', label: 'patch', text: 'la mise à jour' }, cap: 'كتسدّو [بـ patch]', capTop: CAP, tags: [{ at: TW(N, 5), text: 'patch', cls: 'gold', dy: -110 }] } }; },
  // 9 zero-day
  (st) => { const { N } = build(st); someLit(N); lightUp(N, FAILLES, BK.WIN.red); FAILLES.forEach(i => N.bank.userData.brick(i, 1)); N.bank.userData.setWin(ZERO, BK.WIN.zero);
    const p = TW(N, ZERO); const c = R.cam(); c.fov = 30; look(c, [p.x + 3, p.y + 1, 22], p.toArray(), 0.03);
    return { scene: N.scene, cam: c, ui: { chip: { kind: 'red', label: 'الأخطر', text: 'zero-day' }, cap: 'حتى مول القصر [ما عارفش]', capTop: CAP, tags: [{ at: p, text: 'zero-day', cls: 'gold', dy: -120 }] } }; },
  // 10 2 million dollars
  (st) => { const { N } = build(st); someLit(N); FAILLES.forEach(i => N.bank.userData.brick(i, 1)); N.bank.userData.setWin(ZERO, BK.WIN.zero);
    const p = TW(N, ZERO); const c = R.cam(); c.fov = 30; look(c, [p.x + 3, p.y + 1, 22], p.toArray(), 0.03);
    return { scene: N.scene, cam: c, ui: { stat: { n: '$2 000 000', s: 'على faille وحدة', top: 1150 }, cap: 'Apple كتخلّص حتى [2 مليون دولار]', capTop: CAP } }; },
  // 11 months of experts
  (st) => { const { E } = build(st); CS.calendarPage(E.calendar.userData.ctx, 'MARS'); E.calendar.needsUpdate = true;
    CS.codeScreen(E.laptop.userData.ctx, { hl: 12 }); E.laptop.userData.redraw(); E.mons.forEach((m, i) => { CS.codeScreen(m.userData.ctx, { off: i * 300 }); m.userData.redraw(); });
    const c = R.cam(); c.fov = 46; look(c, [1.3, 1.55, 1.0], [-0.4, 1.2, -0.8], 0.05);
    return { scene: E.scene, cam: c, ui: { stat: { n: 'شهور', s: 'ديال الخدمة ديال خبراء', top: 330 }, cap: 'كان كياخد [شهور]', capTop: CAP } }; },
  // 12 made for companies (SOC)
  (st) => { const { SOC } = build(st); const c = R.cam(); c.fov = 50; look(c, [1.2, 1.7, 3.6], [0, 1.4, -2.5], 0.04);
    return { scene: SOC.scene, cam: c, ui: { chip: { kind: 'green', label: 'تصاوب', text: 'للشركات' }, cap: 'يقلبو على [الشراجم] ديالهم', capTop: CAP } }; },
  // 13 open source, anyone
  (st) => { const { D } = build(st); CS.aiConsole(D.laptop.userData.ctx, { n: 7 }); D.laptop.userData.redraw(); D.mons.forEach(m => { CS.aiConsole(m.userData.ctx, { n: 3 }); m.userData.redraw(); });
    const c = R.cam(); c.fov = 44; look(c, [1.3, 1.5, 0.9], [-0.05, 1.05, -0.55], 0.05);
    return { scene: D.scene, cam: c, ui: { chip: { kind: 'red', label: 'ولكن', text: 'open source' }, cap: 'كيهكّر [بوحدو]', capTop: CAP } }; },
  // 14 WOW: swarm on the tower, every window red
  (st) => { const { N } = build(st); for (let i = 0; i < N.bank.userData.n; i++) N.bank.userData.setWin(i, i % 3 ? BK.WIN.red : BK.WIN.lit);
    const sw = N.swarm.userData; for (let i = 0; i < sw.n; i++) { const a = i * 2.399, r = 2 + (i % 40) * 0.25, y = (i * 0.07) % 40; sw.setAt(i, V(Math.cos(a) * (8 + r * 0.3), y, 5.5 + Math.sin(a) * 2 + r * 0.2)); } sw.commit();
    const c = R.cam(); TOWERCAM(c, 54);
    return { scene: N.scene, cam: c, ui: { cap: 'كتعطيه [الهدف]… وهو يهكّر', capTop: CAP, tags: [{ at: V(-6, 22, 7), text: 'agents IA', cls: 'dark', dy: -90 }] } }; },
  // 15 South Korea: map, rings
  (st) => { const { N } = build(st); N.rings.slice(0, 5).forEach(r => (r.visible = true)); [N.bank, ...N.others.slice(0, 4)].forEach(t => { for (let i = 0; i < t.userData.n; i++) if (i % 2) t.userData.setWin(i, BK.WIN.red); });
    const c = R.cam(); c.fov = 55; look(c, [10, 120, 60], [0, 0, -10], 0);
    return { scene: N.scene, cam: c, ui: { stat: { n: '67 000', s: 'واحد تسرقات الداتا ديالو', top: 1150 }, cap: 'بنوكة تهكّرو [وحدة مورا وحدة]', capTop: CAP } }; },
  // 16 patch = map
  (st) => { const { N } = build(st); someLit(N); N.bank.userData.brick(ZERO, 1); N.others.slice(0, 3).forEach(t => t.userData.setWin(ZERO % t.userData.n, BK.WIN.red));
    const sw = N.swarm.userData; const tgt = N.others.slice(0, 3).map(t => t.userData.pos[ZERO % t.userData.n].clone().add(t.position));
    for (let i = 0; i < 180; i++) { const T = tgt[i % 3], a = i * 2.4; sw.setAt(i, T.clone().add(V(Math.cos(a) * 1.5, Math.sin(a * 1.3) * 1.2, 1.5 + (i % 7) * 0.3))); } sw.commit();
    const c = R.cam(); c.fov = 58; look(c, [0, 30, 60], [0, 8, -12], 0.0);
    return { scene: N.scene, cam: c, ui: { chip: { kind: 'red', label: 'الخطير', text: 'الـ patch ولّا خريطة' }, cap: '[نفس الشرجم] عند الخرين', capTop: CAP } }; },
  // 17 tips: living room, settings
  (st) => { const { L } = build(st); SCR.securitySettings(L.phone, { on: 3 }); const c = R.cam(); c.fov = 24; look(c, [-0.76, 1.52, 1.46], SPHONE.toArray(), 0.08);
    return { scene: L.scene, cam: c, ui: { chip: { kind: 'green', label: 'جوج', text: 'les mises à jour automatiques' }, cap: 'دير [les mises à jour] automatiques', capTop: CAP } }; },
  // 18 CTA
  (st) => { const { L } = build(st); const c = R.cam(); c.fov = 50; look(c, [0.9, 1.55, 3.9], [-0.9, 1.0, 0.6], -0.06);
    return { scene: L.scene, cam: c, ui: { end: { cta: 'تبّعني', comment: 'AMAN', sub: 'كتب [AMAN] فالكومنتير ونصيفطليك la checklist', age: 3 } } }; },
];

const MOOD = ['day', 'day', 'day', 'room', 'night', 'night', 'night', 'night', 'night', 'night', 'room', 'hack', 'hack', 'night', 'night', 'night', 'room', 'room'];
let post = null;
export async function shot(i, st, uiEl) {
  const { scene, cam, ui, fx } = SHOTS[i](st);
  post ||= makePost(st);
  post.render(scene, cam, { ...LOOK[MOOD[i]], ...(fx || {}) }, i * 1.37);
  drawUI(uiEl, ui, { camera: cam, brand: BRAND });
}
