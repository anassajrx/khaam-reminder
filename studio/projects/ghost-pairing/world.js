// «صاحبك طلب منك فلوس ف WhatsApp… وهو ما عارف والو» — GhostPairing. Living room (reused) + network void.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as SCR from '../../engine/screens.js';
import { livingRoom, orient } from '../home-camera/world.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);

export const AH = v(-1.2, 0.07, 1.25);              // Ahmed on the sofa (faces -z)
export const PHONE = v(-1.2, 1.09, 0.87);           // his phone (world)
export const GHOST = v(0.55, 1.35, -0.9);           // ghost PC floating in the room

// make an object translucent "ghost" purple
export function ghostify(obj, color = 0x9b8cff, opacity = 0.38) {
  obj.traverse(m => { if (!m.isMesh) return; const mats = Array.isArray(m.material) ? m.material : [m.material];
    m.material = mats.map(() => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, transparent: true, opacity, depthWrite: false, roughness: 0.3 }));
    if (m.material.length === 1) m.material = m.material[0]; m.castShadow = false; });
  return obj;
}

export function build(stage) {
  const H = livingRoom(stage);
  for (const k of ['kid1', 'kid2', 'ball', 'ahmedBox', 'ahmedInstall', 'ahmedPhone', 'ahmedWalk']) H[k].visible = false;
  // Ahmed on the sofa with his phone
  const ah = R.seated({ shirt: 0xe39a3b, pants: 0x34466e, skin: 0xd9a77f, hands: [v(-0.05, 0.98, 0.36), v(0.05, 0.98, 0.36)], headDown: 0.45 });
  ah.position.copy(AH); ah.rotation.y = Math.PI; H.scene.add(ah); H.ahmed = ah;
  const ph = R.phone(); ph.position.set(0, 1.02, 0.38);
  { const n = v(-0.35, 0.6, -0.72).normalize(); const t0 = v(0, 0.81, 0.58); orient(ph, n, t0.sub(n.clone().multiplyScalar(t0.dot(n))).normalize()); }
  ah.add(ph); H.phone = ph;
  // friend's phone lying on the coffee table (hook)
  const fp = R.phone(); fp.position.set(-1.15, 0.452, 0.38); fp.rotation.y = 0.15; H.scene.add(fp); H.friendPhone = fp;
  // ghost PC
  const gp = ghostify(R.laptop(), 0xa48cff, 0.6); gp.scale.setScalar(0.05); gp.position.copy(GHOST); gp.rotation.y = 0.5; H.scene.add(gp); H.ghost = gp;
  const gl = new THREE.PointLight(0x8f7bff, 0, 4, 1.4); gl.position.copy(GHOST); H.scene.add(gl); H.ghostLight = gl;
  return { H, N: network(stage) };
}

// network void: the ghost PC in the middle, Ahmed's contacts in a ring
function network(stage) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0820); scene.fog = new THREE.Fog(0x0b0820, 6, 22);
  scene.add(new THREE.HemisphereLight(0x8a7cff, 0x05040d, 1.2));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: 0x120c2e, roughness: 0.2, metalness: 0.7 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  scene.environment = stage.skyEnv('net', ['#0b0820', '#1a1240', '#3a2a80']); scene.environmentIntensity = 0.6;
  const ghost = ghostify(R.laptop(), 0xb39dff, 0.55); ghost.scale.setScalar(0.11); ghost.position.set(0, 1.0, 0); scene.add(ghost);
  const gl = new THREE.PointLight(0xa08cff, 18, 10, 1.5); gl.position.set(0, 2.2, 0.5); scene.add(gl);
  const names = ['Yassine', 'Maman', 'Sara', 'Hamza', 'Khalid', 'Tonton', 'Imane', 'Omar'];
  const phones = names.map((nm, i) => {
    const a = Math.PI * (0.15 + 0.7 * i / (names.length - 1)) + Math.PI, r = 3.6; // fan behind/around
    const p = K.phone({ glow: 1 }); p.scale.setScalar(0.06); const ang = -Math.PI * 0.95 + i * (Math.PI * 1.9 / (names.length - 1));
    const pos = v(Math.sin(ang) * r, 0.9 + (i % 2) * 0.35, -Math.cos(ang) * r * 0.75 - 0.8);
    p.position.copy(pos); p.rotation.x = Math.PI / 2 - 0.25; p.rotation.order = 'YXZ'; p.rotation.y = Math.atan2(-pos.x, 4 - pos.z);
    SCR.chat(p, { name: 'Ahmed', msgs: [{ text: 'تقدر تسلفني 3600 درهم؟', fs: 46 }, { text: 'نعطيك n° ديال le compte', fs: 40 }] });
    scene.add(p);
    const tag = K.bubble(nm, { h: 0.22, bg: '#ffffff', fg: '#1b1e25' }); tag.position.copy(pos).add(v(0, 0.75, 0)); scene.add(tag);
    const arc = K.arc(v(0, 1.25, 0), pos.clone().add(v(0, 0.3, 0)), 1.2, 0xb39dff, 0.018, 0.85); scene.add(arc);
    return { p, tag, arc, pos };
  });
  return { scene, ghost, phones };
}
