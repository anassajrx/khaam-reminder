// Storyboard — Company breach (one phishing email → whole company down)
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as FX from '../../engine/components/fx.js';
import * as CS from '../../engine/components/corpscreens.js';
import { drawUI } from '../../engine/ui.js';
import { build, HERO, INFECT } from './world.js';
const { THREE } = K; const look = K.look;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TITLE = '[إيميل واحد]…\nوقّف شركة كاملة';
const WIDE = (c) => { c.fov = 58; look(c, [8.5, 2.55, 6.4], [-1.5, 0.9, -1.6], 0.02); };
const OTS = (c, F) => { const s = F.heroScreen(); c.fov = 36; look(c, [s.x + 0.5, 1.68, s.z + 1.75], [s.x, s.y - 0.05, s.z], 0.07); };
const TOP = (c) => { c.fov = 55; look(c, [1.5, 15, 9], [0.5, 0, -0.4], 0.0); };
const redraw = (F, fn) => { fn(F.heroTex.userData.ctx); F.heroTex.needsUpdate = true; };

export const SHOTS = [
  // 1 hook: busy open space
  (st) => { const { F } = build(st); const c = R.cam(); WIDE(c);
    return { scene: F.scene, cam: c, ui: { title: TITLE, stat: { n: '+300', s: 'موظف · آلاف الكليان', top: 1250 }, cap: 'شركة فيها [مئات] الموظفين', capTop: 1500 } }; },
  // 2 stakes: servers behind glass
  (st) => { const { F } = build(st); const c = R.cam(); c.fov = 50; look(c, [-3.2, 1.7, 4.2], [-9.6, 1.1, -0.5], 0.03);
    return { scene: F.scene, cam: c, ui: { title: TITLE, cap: 'Hacker واحد يقدر يحولها [لكارثة]', capTop: 1500,
      stat: { n: '1', s: 'Hacker واحد', top: 330 }, tags: [{ at: V(-10.15, 1.9, -1.2), text: 'les serveurs', cls: 'dark', dy: -120, dx: -40 }, { at: V(-10.15, 1.2, -3.0), text: 'معلومات الكليان', cls: 'gold', dy: -110, dx: -200 }] } }; },
  // 3 email arrives
  (st) => { const { F } = build(st); redraw(F, g => CS.mailInbox(g, { newMail: 1 })); const c = R.cam(); OTS(c, F);
    const env = K.envelope(0.03); env.position.copy(F.heroScreen()).add(V(0.12, 0.38, 0.25)); env.rotation.set(1.2, 0.3, 0); F.scene.add(env);
    return { scene: F.scene, cam: c, ui: { title: TITLE, cap: 'كلشي كيبدا [بإيميل] عادي', capTop: 1500, tags: [{ at: F.heroScreen().add(V(0, 0.12, 0)), text: 'Service IT', cls: 'gold', dy: -150 }] } }; },
  // 4 phishing email opened
  (st) => { const { F } = build(st); redraw(F, g => CS.mailInbox(g, { open: true, revealFrom: true })); const c = R.cam(); const s = F.heroScreen(); c.fov = 26; look(c, [s.x + 0.3, 1.45, s.z + 1.3], [s.x + 0.12, s.y, s.z], 0.06);
    return { scene: F.scene, cam: c, ui: { title: TITLE, chip: { kind: 'red', label: 'الفخ', text: 'Phishing' }, cap: 'كيبان [رسمي]… ولكن مزوّر', capTop: 1500 } }; },
  // 5 fake portal, typing the password
  (st) => { const { F } = build(st); redraw(F, g => CS.fakePortal(g, { typed: 0.85, warn: true })); const c = R.cam(); OTS(c, F);
    return { scene: F.scene, cam: c, ui: { title: TITLE, cap: 'كيكتب [le mot de passe] ديالو', capTop: 1500, tags: [{ at: F.heroScreen().add(V(0, 0.17, 0)), text: 'site مزوّر', cls: 'red', dy: -150 }] } }; },
  // 6 hacker receives the login
  (st) => { const { D } = build(st); CS.attackerConsole(D.laptop.userData.ctx, { n: 4 }); D.laptop.userData.redraw();
    D.mons.forEach((m, i) => { (i ? CS.attackerConsole : CS.lockedFiles)(m.userData.ctx, { n: 8, k: 0 }); m.userData.redraw(); });
    const card = FX.dataCard('key', 'LOGIN', '#e0383e', 0.16); card.position.set(0.42, 1.38, -0.35); card.lookAt(1.3, 1.5, 0.9); D.scene.add(card);
    const c = R.cam(); c.fov = 44; look(c, [1.3, 1.5, 0.9], [-0.05, 1.05, -0.55], 0.05);
    return { scene: D.scene, cam: c, ui: { title: TITLE, cap: 'le login وصل [للهاكر]', capTop: 1500 } }; },
  // 7 first door: top view, one PC red
  (st) => { const { F } = build(st); F.ceiling.visible = false; F.infect([HERO]); F.setAlarm(0.15); const c = R.cam(); TOP(c);
    return { scene: F.scene, cam: c, ui: { title: TITLE, cap: 'فتح [أول باب] للشركة', capTop: 1500, tags: [{ at: F.monPos(HERO), text: 'PC 1', cls: 'red', dy: -120 }] } }; },
  // 8 recon: scanning rings
  (st) => { const { F } = build(st); F.ceiling.visible = false; F.infect([HERO]); F.setAlarm(0.2); F.rings.forEach(r => (r.visible = true)); const c = R.cam(); TOP(c);
    return { scene: F.scene, cam: c, ui: { title: TITLE, chip: { kind: 'red', label: 'كيقلب على', text: 'les failles' }, cap: 'كيدور ف [le réseau]', capTop: 1500 } }; },
  // 9 lateral movement: arcs PC → PC → servers
  (st) => { const { F } = build(st); F.ceiling.visible = false; F.infect(INFECT); F.setAlarm(0.3); F.arcs.forEach(a => (a.visible = true)); const c = R.cam(); c.fov = 55; look(c, [4, 11, 10], [-2.5, 0, -0.8], 0.0);
    return { scene: F.scene, cam: c, ui: { title: TITLE, cap: 'من PC [لـ PC]…', capTop: 1500, tags: [{ at: V(-10.1, 2.1, -0.6), text: 'les serveurs', cls: 'red', dy: -120 }] } }; },
  // 10 server room red
  (st) => { const { F } = build(st); F.racks.forEach((r, i) => r.userData.setState(i % 3 ? 'alert' : 'locked')); F.srLight.color.set(0xff3030); F.setAlarm(0.4);
    const c = R.cam(); c.fov = 52; look(c, [-8.6, 1.6, 5.2], [-10.3, 1.2, -1.5], 0.03);
    return { scene: F.scene, cam: c, ui: { title: TITLE, cap: 'حتى وصل [les serveurs]', capTop: 1500, tags: [{ at: V(-10.15, 1.7, 2.1), text: 'les bases de données', cls: 'red', dy: -140 }] } }; },
  // 11 data stolen: cards flying out
  (st) => { const { F } = build(st); F.racks.forEach(r => r.userData.setState('alert')); F.srLight.color.set(0xff3030); F.setAlarm(0.4);
    ['card', 'key', 'chat', 'card', 'key'].forEach((gl, i) => { const d = FX.dataCard(gl, ['CLIENTS', 'LOGIN', 'EMAILS', 'CARTES', 'ADMIN'][i], '#e0383e', 0.32); d.position.set(-9.4 + i * 0.25, 1.3 + (i % 2) * 0.5, 2.4 - i * 0.7); d.lookAt(-8.6, 1.6, 5.2); F.scene.add(d); });
    const c = R.cam(); c.fov = 52; look(c, [-8.6, 1.6, 5.2], [-10.3, 1.2, -1.5], 0.03);
    return { scene: F.scene, cam: c, ui: { title: TITLE, chip: { kind: 'red', label: 'تسرقات', text: 'معلومات الكليان' }, cap: 'كيسرق [معلومات الكليان]', capTop: 1500 } }; },
  // 12 ransomware: every screen locked
  (st) => { const { F } = build(st); F.ransomAll(); F.setAlarm(0.7); const c = R.cam(); c.fov = 40; look(c, [2.2, 1.55, 3.5], [-1.0, 1.0, -0.6], 0.05);
    return { scene: F.scene, cam: c, ui: { title: TITLE, chip: { kind: 'red', label: 'Ransomware', text: 'الملفات تسدّو' }, cap: 'Ransomware [كيسد] على الملفات', capTop: 1500 } }; },
  // 13 company stopped: wide, red
  (st) => { const { F } = build(st); F.ransomAll(); F.setAlarm(1); F.racks.forEach(r => r.userData.setState('locked')); const c = R.cam(); WIDE(c);
    return { scene: F.scene, cam: c, ui: { title: TITLE, stat: { n: '0', s: 'خدمة خدّامة', top: 1250 }, cap: 'الشركة [توقفات] كاملة', capTop: 1500 } }; },
  // 14 recap: one email in front of the red office
  (st) => { const { F } = build(st); F.ransomAll(); F.setAlarm(1); const env = K.envelope(0.1, { seal: 0xe0383e }); env.position.set(6.7, 2.2, 4.95); env.lookAt(8.5, 2.55, 6.4); env.rotateX(Math.PI / 2); F.scene.add(env);
    const c = R.cam(); WIDE(c);
    return { scene: F.scene, cam: c, ui: { title: TITLE, cap: 'كلشي بدا من [إيميل واحد]', capTop: 1500 } }; },
  // 15 cliffhanger: the Cybersecurity team (next video)
  (st) => { const { SOC } = build(st); CS.socWall(SOC.wallTex.userData.ctx); SOC.wallTex.needsUpdate = true; CS.socDesk(SOC.deskTex.userData.ctx); SOC.deskTex.needsUpdate = true;
    const c = R.cam(); c.fov = 50; look(c, [1.2, 1.7, 3.6], [0, 1.4, -2.5], 0.04);
    return { scene: SOC.scene, cam: c, ui: { title: TITLE, chip: { kind: 'green', label: 'الفيديو الجاي', text: 'فريق Cybersecurity' }, cap: 'كيفاش كيوقفو [الهجوم]؟', capTop: 1500 } }; },
  // 16 CTA
  (st) => { const { SOC } = build(st); const c = R.cam(); c.fov = 50; look(c, [1.2, 1.7, 3.6], [0, 1.4, -2.5], 0.04);
    return { scene: SOC.scene, cam: c, ui: { end: { cta: 'تبّعنا', comment: 'Cybersecurity', sub: 'كتب [Cybersecurity] ف le commentaire', age: 3 } } }; },
];

export async function shot(i, st, uiEl) {
  const { scene, cam, ui } = SHOTS[i](st);
  st.renderer.render(scene, cam);
  drawUI(uiEl, ui, { camera: cam });
}
