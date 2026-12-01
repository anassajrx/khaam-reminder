// The world of «الكود ديال الواتساب»: Ahmed's sunny terrace (A) and the hacker's dark pier (B) across the water.
import * as K from '../../engine/kit3d.js';
const { THREE } = K;

export const A = new THREE.Vector3(0, 0, 0);
export const B = new THREE.Vector3(95, 0, -45);
export const TOWER = new THREE.Vector3(46, 0, -18);

function planter(x, z) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, 2.2, 20), K.mat(0xc56b3d)); pot.position.y = 1.1; pot.castShadow = true;
  const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 1), K.mat(0x5d8a3a, { flatShading: true })); bush.position.y = 3.6; bush.castShadow = true;
  g.add(pot, bush); g.position.set(x, 3, z); return g;
}
function bollard(x, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 1.6, 14), K.mat(0x2b2f36, { roughness: 0.5, metalness: 0.4 }));
  m.position.set(x, 3.8, z); m.castShadow = true; return m;
}
function parasol(x, z) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 9, 8), K.mat(0xeeeeee)); pole.position.y = 4.5;
  const top = new THREE.Mesh(new THREE.ConeGeometry(6, 2, 16), K.mat(0xf3efe6)); top.position.y = 9; top.castShadow = true;
  g.add(pole, top); g.position.set(x, 3, z); return g;
}

export function build(stage, o = {}) {
  const w = K.makeWorld(stage, o);
  const { scene } = w;
  const S = { ...w };

  // --- A: Ahmed's terrace
  const pa = K.platform(70, 52, 3); pa.position.copy(A); scene.add(pa);
  [[-30, -20], [30, -20], [-30, 20]].forEach(([x, z]) => scene.add(planter(x, z)));
  for (let x = -33; x <= 33; x += 11) scene.add(bollard(x, 25));
  scene.add(parasol(-22, 4));
  const phA = K.phone(); phA.position.set(A.x + 2, 3, A.z); phA.rotation.y = -0.28; scene.add(phA);
  S.phA = phA;
  const ahmed = K.person(); ahmed.position.set(A.x - 9, 3, A.z + 5); ahmed.rotation.y = 1.25; ahmed.scale.setScalar(1.1); scene.add(ahmed);
  S.ahmed = ahmed;

  // --- B: hacker's pier
  const pb = K.platform(44, 36, 3, { base: '#4a505b', line: '#3a3f48', side: 0x3a3f48, edge: K.C.red }); pb.position.copy(B); scene.add(pb);
  const phB = K.phone({ body: 0x111316 }); phB.position.set(B.x + 4, 3, B.z + 2); phB.rotation.y = 0.35; scene.add(phB);
  const hk = K.hooded(); hk.position.set(B.x - 10, 3, B.z + 4); hk.rotation.y = 0.9; hk.scale.setScalar(1.5); scene.add(hk);
  const lamp = new THREE.PointLight(0xff4a4a, 120, 40, 1.6); lamp.position.set(B.x, 10, B.z); scene.add(lamp);
  S.phB = phB; S.hacker = hk;

  // --- cell tower on a rock in between
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(5, 0), K.mat(0x8d8577, { flatShading: true })); rock.position.copy(TOWER); rock.position.y = 0.5; rock.scale.y = 0.5; rock.receiveShadow = true; scene.add(rock);
  const tw = K.tower(26); tw.position.copy(TOWER); tw.position.y = 2; scene.add(tw); S.tower = tw;

  return S;
}

// lift = how far above centre the look-target sits on screen (fraction of height), so subjects clear the caption.
export function look(cam, from, to, lift = 0.1) {
  cam.position.set(...from); cam.lookAt(...to);
  cam.setViewOffset(1080, 1920, 0, 1920 * lift, 1080, 1920);
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
}
