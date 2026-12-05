// «الـAI يقدر يزوّر وجهك… وهاد الدرع كيحميك» (MIT PhotoGuard). Living room (Anass + phone), hacker's room (AI editor),
// data void (giant selfie → pixel blocks → numbers → AI scan → shield). Personal account (@anass.savvy).
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as OF from '../../engine/components/office.js';
import * as PH from '../../engine/components/photo.js';
import { livingRoom, orient } from '../home-camera/world.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);

export const BRAND = { name: '@anass.savvy', color: '#1d2b4f',
  logo: (c = '#1d2b4f') => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="${c}"/><text x="50" y="68" text-anchor="middle" font-family="Readex, sans-serif" font-weight="700" font-size="54" fill="#f7b928">A</text></svg>` };

export const SH = v(-1.2, 0.07, 1.25), SPHONE = v(-1.2, 1.09, 0.87);
export const PY = 2.3;                               // giant photo centre height (void)
// face features on the 3×4 m photo (canvas fractions → metres)
const F = (x, y) => v((x - 0.5) * 3, PY + (0.5 - y) * 4, 0.02);
export const EYES = F(0.494, 0.375), NOSE = F(0.5, 0.49), SMILE = F(0.505, 0.6), PIX = F(0.36, 0.5);
export const CROP = [145, 0, 410, 546];   // selfie.png → 3:4 portrait

export function build(stage) {
  // 1) living room: Anass on the sofa with his phone (profile screen)
  const L = livingRoom(stage);
  for (const k of ['kid1', 'kid2', 'ball', 'ahmedBox', 'ahmedInstall', 'ahmedPhone', 'ahmedWalk']) if (L[k]) L[k].visible = false;
  const an = R.seated({ shirt: 0x8a8d93, pants: 0x34466e, skin: 0xd9a77f, hands: [v(-0.05, 0.98, 0.36), v(0.05, 0.98, 0.36)], headDown: 0.45 }); an.position.copy(SH); an.rotation.y = Math.PI; L.scene.add(an);
  const ph = R.phone(); ph.position.set(0, 1.02, 0.38); { const n = v(-0.35, 0.6, -0.72).normalize(); const t0 = v(0, 0.81, 0.58); orient(ph, n, t0.sub(n.clone().multiplyScalar(t0.dot(n))).normalize()); } an.add(ph); L.phone = ph;
  PH.socialProfile(ph, {});
  // 2) the faker's room: laptop with the AI editor
  const D = OF.hackerDen(stage);
  PH.aiEditor(D.laptop.userData.ctx, { typed: 1 }); D.laptop.userData.redraw();
  D.mons.forEach(m => { PH.socialProfile({ userData: { ctx: m.userData.ctx, redraw: () => {} } }, { sel: true }); m.userData.redraw(); });
  // 3) data void
  const V = PH.dataVoid(stage);
  const photo = PH.photoPanel(3, 4); photo.position.set(0, PY, 0); V.scene.add(photo); V.photo = photo;
  const blocks = PH.pixelBlocks(3, 4, 30, 40); blocks.position.set(0, PY, 0.05); blocks.visible = false; V.scene.add(blocks); V.blocks = blocks;
  const wall = PH.numberWall(3, 4, 12, 16); wall.position.set(0, PY, 0.06); wall.visible = false; V.scene.add(wall); V.wall = wall;
  const px = PH.portraitCanvas({}, 384, 512).getContext('2d').getImageData(Math.round(0.36 * 384), Math.round(0.5 * 512), 1, 1).data; const rgb = PH.rgbPillars([px[0], px[1], px[2]]); rgb.userData.vals = [px[0], px[1], px[2]]; rgb.position.set(1.9, 0, 1.2); rgb.visible = false; V.scene.add(rgb); V.rgb = rgb;
  V.scans = [[EYES, 1.05, 0.32, 'العينين'], [NOSE, 0.34, 0.36, 'النيف'], [SMILE, 0.6, 0.26, 'الضحكة']].map(([p, w, h]) => { const f = PH.scanFrame(w, h); f.position.copy(p).add(v(0, 0, 0.05)); f.visible = false; V.scene.add(f); return f; });
  const dome = PH.shieldDome(2.7); dome.position.set(0, PY - 0.1, 0.05); dome.visible = false; V.scene.add(dome); V.dome = dome;
  // second photo (side by side "your eye vs the AI")
  const photo2 = PH.photoPanel(3, 4); photo2.position.set(3.6, PY, 0); photo2.visible = false; V.scene.add(photo2); V.photo2 = photo2;
  // human eye + AI eye
  const eye = new THREE.Group(); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })); eye.add(ball);
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.18, 32), new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.4 })); iris.position.z = 0.395; eye.add(iris);
  const pup = new THREE.Mesh(new THREE.CircleGeometry(0.08, 24), new THREE.MeshBasicMaterial({ color: 0x0a0a0a })); pup.position.z = 0.4; eye.add(pup); eye.visible = false; V.scene.add(eye); V.eye = eye;
  V.ais = [PH.aiBox(0x4fe3ff, 'IA 1'), PH.aiBox(0xff5c8a, 'IA 2')]; V.ais.forEach(a => { a.visible = false; V.scene.add(a); });
  V.beams = [PH.beam(0x4fe3ff), PH.beam(0xff5c8a)]; V.beams.forEach(b => { b.visible = false; V.scene.add(b); });
  // marker sketches on the face (eyes / nose / smile), iteration ring
  V.marks = [[EYES, 1.1, 0.34, 'العينين'], [NOSE, 0.36, 0.4, 'النيف'], [SMILE, 0.7, 0.3, 'الضحكة']].map(([p, w, h, t]) => { const m = PH.sketchMark(w, h, t); m.position.copy(p).add(v(0, 0, 0.08)); m.visible = false; V.scene.add(m); return m; });
  V.ring = PH.iterRing(2.3); V.ring.position.set(0, PY, 0.1); V.ring.visible = false; V.scene.add(V.ring);
  // 4) evidence corkboard: the selfie as a big polaroid in the middle + comparison card
  const C = PH.evidenceWall(stage);
  C.selfie = PH.polaroid((g, w, h) => g.drawImage(PH.portraitCanvas({}, 456, 608), 0, -40, 456, 608), 1.5); C.pin(C.selfie, -0.2, 0.05, -0.04);
  const cardTex = OF.screenTex(null, 1024, 1100); PH.compareCard(cardTex.userData.ctx, {}); cardTex.needsUpdate = true;
  C.card = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.88), new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.6, emissive: 0xffffff, emissiveMap: cardTex, emissiveIntensity: 0.2 })); C.card.userData.tex = cardTex; C.card.userData.ph = 1.88; C.pin(C.card, 1.0, 0.0, 0.03); C.card.visible = false;
  return { L, D, V, C };
}
