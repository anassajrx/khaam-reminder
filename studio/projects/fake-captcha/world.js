// «Je ne suis pas un robot» — Ahmed's room at night; the hacker's red window across the street.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as HOME from '../../engine/components/home.js';
import * as DEV from '../../engine/components/devices.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);

export const P = { laptop: v(0.75, 0.76, -1.64), kb: v(0.75, 0.765, -1.3), ahmed: v(0.75, 0, -0.8) };
// laptop screen geometry (R.laptop = kit laptop ×0.02, lid opened 0.3 rad)
const OPEN = 0.3, SW = 0.30, SH = 0.19;
export const SCREEN = { c: P.laptop.clone().add(v(0, 0.014 + 0.105 * Math.cos(OPEN), -0.105 - 0.105 * Math.sin(OPEN))),
  n: v(0, Math.sin(OPEN), Math.cos(OPEN)), up: v(0, Math.cos(OPEN), -Math.sin(OPEN)), right: v(1, 0, 0) };
// canvas pixel (1024×672) → world point on the screen
export const onScreen = (x, y) => SCREEN.c.clone().add(SCREEN.right.clone().multiplyScalar((x / 1024 - 0.5) * SW)).add(SCREEN.up.clone().multiplyScalar((0.5 - y / 672) * SH));
// camera looking straight at the screen from distance d (with optional offset)
export const screenCam = (d = 0.33, dx = 0, dy = 0) => ({ pos: SCREEN.c.clone().add(SCREEN.n.clone().multiplyScalar(d)).add(v(dx, dy, 0)), at: SCREEN.c.clone().add(v(dx * 0.3, dy * 0.3, 0)) });

export function build(stage) {
  const { scene } = HOME.makeInterior(stage, { mood: 'night' });
  const S = { scene };
  const rm = HOME.room({ w: 5, d: 4, wall: '#857f76', floor: '#6b4a30', win: { x: 0.6, w: 1.6, h: 1.3, y: 0.95 } }); scene.add(rm);
  const moon = new THREE.DirectionalLight(0x8fa0ff, 0.5); moon.position.set(3, 6, -12); moon.target.position.set(0, 0, 0); scene.add(moon, moon.target);
  const dk = HOME.desk({ w: 1.4, d: 0.7 }); dk.position.set(0.6, 0, -1.6); scene.add(dk);
  const lamp = HOME.deskLamp({ intensity: 3.5 }); lamp.position.set(0.05, 0.76, -1.82); scene.add(lamp);
  const lp = R.laptop(); lp.position.copy(P.laptop); scene.add(lp); S.laptop = lp;
  const glow = new THREE.PointLight(0x9ab8ff, 1.6, 2.2, 1.6); glow.position.copy(SCREEN.c).add(SCREEN.n.clone().multiplyScalar(0.25)); scene.add(glow); S.glow = glow;
  const kb = DEV.keyboard(); kb.position.copy(P.kb); scene.add(kb); S.kb = kb;
  const tg = R.teaGlass(); tg.position.set(1.18, 0.76, -1.4); scene.add(tg);
  const mug = R.cup(); mug.position.set(0.25, 0.76, -1.35); scene.add(mug);
  const ch = HOME.officeChair(); ch.position.set(0.75, 0, -0.73); ch.rotation.y = Math.PI; scene.add(ch);
  const ahmed = R.seated({ shirt: 0xe39a3b, pants: 0x34466e, hands: [v(-0.12, 0.8, 0.48), v(0.12, 0.8, 0.48)], headDown: 0.25, lean: 0.2 });
  ahmed.position.copy(P.ahmed); ahmed.rotation.y = Math.PI; scene.add(ahmed); S.ahmed = ahmed;
  const b = HOME.bed(); b.position.set(-1.75, 0, -0.75); scene.add(b);
  const sh = HOME.shelf(); sh.position.set(2.36, 1.35, -0.7); sh.rotation.y = -Math.PI / 2; scene.add(sh);
  const po = HOME.poster('CODE'); po.position.set(-2.43, 1.55, 0.2); po.rotation.y = Math.PI / 2; scene.add(po);
  const pl = R.plant(); pl.position.set(-0.6, 0, -1.7); scene.add(pl);
  const city = HOME.nightFacade({ w: 30, floors: 7, x0: -14, z: -16, hackerFloor: 2, hackerCol: 5 }); city.group.position.y = -5.5; scene.add(city.group);
  S.hacker = city.hacker.clone().add(v(0, -5.5, 0));
  return S;
}
