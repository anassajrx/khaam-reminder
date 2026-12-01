// «ويفي القهوة» — a real street café in a Moroccan city (1 unit = 1 m).
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const Y = 0.15; // sidewalk top

export const P = {
  ahmed: v(-1.4, Y, 1.85), phone: v(-1.4, Y + 0.97, 2.2),
  hacker: v(1.5, Y, 1.45), laptop: v(1.5, Y + 0.755, 2.02),
  router: v(1.6, 1.95, -6.7),
};

// orient a kit phone: n = screen normal, t = direction of the phone's top
export function orient(obj, n, t) {
  const Yv = n.clone().normalize(), Zv = t.clone().normalize().negate(), Xv = new THREE.Vector3().crossVectors(Yv, Zv).normalize();
  obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xv, Yv, Zv));
}

export function laptopScreen(lp, mode = 'capture', nLines = 99) {
  const g = lp.userData.ctx, w = 1024, h = 672;
  g.fillStyle = '#0b0f14'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2129'; g.fillRect(0, 0, w, 54);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 34, 27, 10, 0, 7); g.fill(); });
  g.font = `600 34px monospace`; g.textAlign = 'left'; g.direction = 'ltr';
  const lines = [['#7d8590', '> hotspot: Cafe_Atlas_FREE  [ON]'], ['#7d8590', '> new device: Ahmed-Phone'],
    ...(mode === 'capture' ? [['#e3b341', '> page: free-wifi-login'], ['#ff6b6b', '> CAPTURED:'], ['#ffffff', '  ahmed.b@gmail.com'], ['#ffffff', '  Ahmed@1995']] : [['#e3b341', '> waiting...']])];
  lines.slice(0, nLines).forEach(([c, t], i) => { g.fillStyle = c; g.fillText(t, 40, 125 + i * 78); });
  if (mode === 'capture' && nLines >= lines.length) { g.strokeStyle = '#ff6b6b'; g.lineWidth = 5; g.strokeRect(26, 420, 560, 180); }
  lp.userData.redraw();
}

export function build(stage, o = {}) {
  const { scene, sun } = R.makeStreet(stage, o);
  const S = { scene, sun };
  R.street(scene);
  // buildings: café block (open ground floor), neighbours, far side of the street
  const main = R.building({ w: 16, x0: -8, floors: 4, color: '#efe8da', open: true, balconies: true }); scene.add(main);
  const wall = new THREE.MeshStandardMaterial({ map: R.tex.plaster('#efe8da', [1, 1]), roughness: 0.95 });
  for (const x of [-6, 6]) { const b = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 10), wall); b.position.set(x, 2, -5); b.castShadow = b.receiveShadow = true; scene.add(b); }
  for (const x of [-6, 6]) { // closed shop shutters
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.8), new THREE.MeshStandardMaterial({ map: R.tex.stripes('#9aa0a6', '#868c92', 40), roughness: 0.6, metalness: 0.4 }));
    sh.rotation.z = Math.PI / 2; sh.position.set(x, 1.55, 0.02); sh.scale.set(1, 1, 1); scene.add(sh);
  }
  scene.add(R.building({ w: 14, x0: -22, floors: 5, color: '#e3d2b4', shutter: 0x7a4b2a, antenna: true }));
  const left = scene.children[scene.children.length - 1]; S.antenna = left.userData.antennaTop;
  scene.add(R.building({ w: 14, x0: 8, floors: 3, color: '#f4f1ea', balconies: true, shutter: 0x2f5f8f }));
  for (const [x0, w, c] of [[-20, 12, '#ece2cf'], [-8, 16, '#f2ede3'], [8, 14, '#e6d8bd']]) {
    const b = R.building({ w, x0: 0, floors: 4, color: c, balconies: true }); b.rotation.y = Math.PI; b.position.set(x0 + w, 0, 16); scene.add(b);
  }
  S.cafe = R.cafe(scene);

  // terrace
  const T = (x, z, rot = 0) => { const t = R.table(); t.position.set(x, Y, z); t.rotation.y = rot; scene.add(t); return t; };
  const Ch = (x, z, ry = 0, c) => { const c2 = R.chair({ color: c }); c2.position.set(x, Y, z); c2.rotation.y = ry; scene.add(c2); return c2; };
  // Ahmed
  T(-1.4, 2.4); Ch(-1.4, 1.78); Ch(-1.95, 2.85, -2.2);
  const ahmed = R.seated({ shirt: 0xe39a3b, pants: 0x34466e, hands: [v(-0.05, 0.94, 0.33), v(0.05, 0.94, 0.33)], headDown: 0.45 });
  ahmed.position.copy(P.ahmed); scene.add(ahmed); S.ahmed = ahmed;
  const tg = R.teaGlass(); tg.position.set(-1.25, Y + 0.755, 2.5); scene.add(tg);
  const ph = R.phone(); ph.position.copy(P.phone); orient(ph, v(0, 0.75, -0.66), v(0, 0.66, 0.75)); scene.add(ph); S.phone = ph;
  // hacker
  T(1.5, 2.0); Ch(1.5, 1.38);
  const hk = R.seated({ shirt: 0x2b2e34, pants: 0x1d1f24, hood: true, hands: [v(-0.1, 0.92, 0.42), v(0.1, 0.92, 0.42)], headDown: 0.3 });
  hk.position.copy(P.hacker); scene.add(hk); S.hacker = hk;
  const lp = R.laptop(); lp.position.copy(P.laptop); lp.rotation.y = Math.PI; scene.add(lp); S.laptop = lp; laptopScreen(lp, 'idle');
  const cp = R.cup(); cp.position.set(1.75, Y + 0.755, 2.25); scene.add(cp);
  // other customers
  T(4.2, 2.6); Ch(4.2, 2.05);
  const old = R.seated({ robe: 0x7b5a3c, cap: 0xf2f2f2, skin: 0xc98f66, hands: [v(-0.18, 0.9, 0.34), v(0.18, 0.9, 0.34)], headDown: 0.2 });
  old.position.set(4.2, Y, 2.1); scene.add(old);
  const np = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshStandardMaterial({ map: R.tex.stripes('#e9e5dc', '#d8d3c8', 30), side: THREE.DoubleSide })); np.position.set(4.2, Y + 0.97, 2.47); np.rotation.x = -0.4; scene.add(np);
  T(-4.4, 2.9); Ch(-4.4, 2.33);
  const yg = R.seated({ shirt: 0x3f7f5a, pants: 0x2a2a30, skin: 0xe6bb94, hands: [v(-0.18, 0.82, 0.3), v(0.25, 0.92, 0.42)], headDown: 0.1 });
  yg.position.set(-4.4, Y, 2.38); scene.add(yg);
  const tg2 = R.teaGlass(); tg2.position.set(-4.2, Y + 0.755, 3.0); scene.add(tg2);
  T(0.0, 3.9); Ch(0, 3.35); Ch(0.55, 4.4, 2.6);
  for (const x of [-4.4, 4.4]) { const p = R.plant(); p.position.set(x, Y, 0.45); scene.add(p); }
  // street
  const tx = R.taxi(); tx.position.set(-5.2, 0, 6.2); scene.add(tx);
  const tx2 = R.taxi(0xd8d4cb); tx2.position.set(9, 0, 11.4); tx2.rotation.y = Math.PI; scene.add(tx2);
  for (const x of [-9, 6]) { const l = R.lamp(); l.position.set(x, Y, 4.6); l.rotation.y = -Math.PI / 2; scene.add(l); }
  const pm = R.palm(7); pm.position.set(-8, Y, 4.3); scene.add(pm);
  const pm2 = R.palm(6.5); pm2.position.set(12, Y, 4.3); scene.add(pm2);
  return S;
}

export function rings(S, { green = true, red = true } = {}) {
  if (green) { const g = K.wifiRings(K.C.green, 3, 2.2, 2.4); g.scale.setScalar(0.07); g.position.copy(P.router).add(v(0, 0.35, 0.3)); g.lookAt(P.phone.clone().setY(g.position.y)); S.scene.add(g); S.green = g; }
  if (red) { const r = K.wifiRings(K.C.red, 4, 2.4, 2.6); r.scale.setScalar(0.06); r.position.copy(P.laptop).add(v(0, 0.45, 0.05)); r.lookAt(P.phone.clone().setY(r.position.y)); S.scene.add(r); S.red = r; }
}
