// «الـ IA ولّات كتهكّر بوحدها» (ARTEX) — café street + bank front, office at night, the bank tower ("castle") at night,
// expert's room, SOC, hacker's room, city map, living room. Personal account (no school branding).
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as OF from '../../engine/components/office.js';
import * as CS from '../../engine/components/corpscreens.js';
import * as BK from '../../engine/components/bank.js';
import { build as cafeStreet, orient } from '../cafe-wifi/world.js';
import { livingRoom } from '../home-camera/world.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const Y = 0.15;

export const BRAND = { name: '@anass.savvy', color: '#1d2b4f',
  logo: (c = '#1d2b4f') => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="${c}"/><text x="50" y="68" text-anchor="middle" font-family="Readex, sans-serif" font-weight="700" font-size="54" fill="#f7b928">A</text></svg>` };

export const TPE = v(-1.62, Y + 0.77, 2.42);   // card terminal on Anass's table
export const PHONE = v(-1.4, Y + 0.97, 2.2);   // Anass's phone (café)
export const ATM = v(6, Y, 0.25);               // ATM on the bank front next door
export const GATE = v(0, 0, 13);                // bank tower gate
export const ZERO = 21;                         // the zero-day window (index on the tower)
export const SH = v(-1.2, 0.07, 1.25), SPHONE = v(-1.2, 1.09, 0.87); // living room sofa + phone

export function build(stage) {
  // 1) café street: Anass at his table, waiter, card terminal, bank front with an ATM
  const C = cafeStreet(stage, { mood: 'day' });
  C.hacker.visible = false; C.laptop.visible = false;
  const tpe = BK.cardTerminal(); tpe.position.copy(TPE); tpe.rotation.y = 0.35; C.scene.add(tpe); C.tpe = tpe; BK.tpeScreen(tpe.userData.ctx, 'amount'); tpe.userData.redraw();
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.002, 0.054), new THREE.MeshStandardMaterial({ color: 0x2a5bd7, roughness: 0.3, metalness: 0.4 })); card.position.copy(TPE).add(v(0.13, -0.008, 0.02)); card.rotation.y = -0.3; C.scene.add(card);
  const waiter = R.standing({ vest: 0x1f1f1f, shirt: 0xf3f3f0, hands: [v(-0.25, 0.85, 0.05), v(0.2, 1.0, 0.3)] }); waiter.position.set(-0.55, Y, 2.7); waiter.rotation.y = -1.9; C.scene.add(waiter);
  const atm = BK.atm(); atm.position.copy(ATM); C.scene.add(atm); C.atm = atm; BK.atmScreen(atm.userData.ctx, 'crash'); atm.userData.redraw();
  const atm2 = BK.atm(); atm2.position.copy(ATM).add(v(1.0, 0, 0)); C.scene.add(atm2); BK.atmScreen(atm2.userData.ctx, 'crash'); atm2.userData.redraw();
  const sc = document.createElement('canvas'); sc.width = 800; sc.height = 160; const s = sc.getContext('2d'); s.fillStyle = '#0f3d2e'; s.fillRect(0, 0, 800, 160); s.fillStyle = '#f7b928'; s.font = `800 90px ${K.FONT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText('BANQUE', 400, 84);
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; const sign = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.6), new THREE.MeshBasicMaterial({ map: st, toneMapped: false })); sign.position.set(6.5, 3.4, 0.25); C.scene.add(sign);
  // 2) office at night with the alert on one monitor
  const O = OF.companyFloor(stage, { night: true, crowdTex: OF.screenTex(g => CS.workDesktop(g, { bg: '#1d2d44' })) });
  const alert = OF.screenTex(g => CS.alertScreen(g)); O.stations[7].userData.mon.userData.setTex(alert); O.hero = O.stations[7];
  O.heroScreen = () => O.hero.userData.mon.userData.screen.getWorldPosition(new THREE.Vector3());
  // 3) the bank tower at night ("the castle") + city
  const N = BK.nightCity(stage);
  N.workers = [-1.6, 1.6].map((x, i) => { const w = BK.worker({ shirt: [0x3d6fb6, 0x2a9d8f][i] }); w.position.set(x, 0, 5.6); w.rotation.y = Math.PI; N.scene.add(w); return w; });
  N.swarm = BK.swarm(600); N.swarm.material.color.multiplyScalar(1.6); N.scene.add(N.swarm);
  N.rings = [N.bank, ...N.others].map(t => { const r = new THREE.Mesh(new THREE.RingGeometry(9, 11, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3b30).multiplyScalar(2.5), transparent: true, opacity: 0.9, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.copy(t.position).setY(0.1); r.visible = false; N.scene.add(r); return r; });
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.054, 0.004), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); badge.visible = false; N.scene.add(badge); N.badge = badge;
  // 4) expert's room (months of work) and 5) the hacker's room (ARTEX)
  const E = OF.hackerDen(stage, { hood: false, shirt: 0x3d6fb6, calendar: true });
  const D = OF.hackerDen(stage);
  // 6) SOC (companies use ARTEX to test themselves)
  const SOC = OF.socRoom(stage); CS.socWall(SOC.wallTex.userData.ctx); SOC.wallTex.needsUpdate = true; CS.socDesk(SOC.deskTex.userData.ctx); SOC.deskTex.needsUpdate = true;
  // 7) living room: Anass on the sofa with his phone
  const L = livingRoom(stage);
  for (const k of ['kid1', 'kid2', 'ball', 'ahmedBox', 'ahmedInstall', 'ahmedPhone', 'ahmedWalk']) L[k].visible = false;
  const an = R.seated({ shirt: 0xe39a3b, pants: 0x34466e, skin: 0xd9a77f, hands: [v(-0.05, 0.98, 0.36), v(0.05, 0.98, 0.36)], headDown: 0.45 }); an.position.copy(SH); an.rotation.y = Math.PI; L.scene.add(an);
  const ph = R.phone(); ph.position.set(0, 1.02, 0.38); { const n = v(-0.35, 0.6, -0.72).normalize(); const t0 = v(0, 0.81, 0.58); orient(ph, n, t0.sub(n.clone().multiplyScalar(t0.dot(n))).normalize()); } an.add(ph); L.phone = ph;
  return { C, O, N, E, D, SOC, L };
}
