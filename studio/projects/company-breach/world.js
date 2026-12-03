// «إيميل واحد… وقّف شركة كاملة» — company floor (open space + glass server room), hacker den, SOC teaser.
import * as K from '../../engine/kit3d.js';
import * as OF from '../../engine/components/office.js';
import * as CS from '../../engine/components/corpscreens.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);

export const HERO = 7;                           // index of the victim's workstation
export const INFECT = [7, 13, 1, 19, 26, 32];    // lateral-movement path (stations), then the server room

export function build(stage) {
  const work = OF.screenTex(g => CS.workDesktop(g));
  const F = OF.companyFloor(stage, { crowdTex: work });
  const hero = F.stations[HERO]; const heroTex = OF.screenTex(g => CS.mailInbox(g, {})); hero.userData.mon.userData.setTex(heroTex);
  F.hero = hero; F.heroTex = heroTex; F.work = work;
  F.heroScreen = () => hero.userData.mon.userData.screen.getWorldPosition(new THREE.Vector3());
  F.monPos = i => F.stations[i].userData.mon.userData.screen.getWorldPosition(new THREE.Vector3());
  // textures for states
  F.redTex = OF.screenTex(g => { CS.workDesktop(g); g.fillStyle = 'rgba(200,20,30,.55)'; g.fillRect(0, 0, 1024, 672); g.fillStyle = '#fff'; g.font = `800 64px ${K.FONT}`; g.textAlign = 'center'; g.fillText('⚠ ACCÈS HACKER', 512, 360); });
  F.ransomTex = OF.screenTex(g => CS.ransomScreen(g, { t: 0 }));
  // infected station: red screen + red glow disc on the floor
  const discM = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.45, depthWrite: false });
  F.infect = (list) => list.forEach(i => { const s = F.stations[i]; s.userData.mon.userData.setTex(F.redTex);
    const d = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), discM); d.rotation.x = -Math.PI / 2; d.position.copy(s.position).setY(0.02); F.scene.add(d); });
  F.ransomAll = () => F.stations.forEach(s => s.userData.mon.userData.setTex(F.ransomTex));
  // network arcs (red), from station to station then to the server room
  F.arcs = []; const pts = INFECT.map(F.monPos); pts.push(v(-10.1, 1.6, -0.6));
  for (let i = 0; i < pts.length - 1; i++) { const a = K.arc(pts[i].clone().add(v(0, 0.3, 0)), pts[i + 1].clone().add(v(0, 0.3, 0)), 1.6, 0xff3b30, 0.035, 0.95); a.visible = false; F.scene.add(a); F.arcs.push(a); }
  // scan rings (recon)
  F.rings = [1, 2, 3].map(i => { const r = new THREE.Mesh(new THREE.RingGeometry(i * 2.6 - 0.06, i * 2.6, 96), new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.copy(F.heroScreen()).setY(0.05); r.visible = false; F.scene.add(r); return r; });
  return { F, D: OF.hackerDen(stage), SOC: OF.socRoom(stage) };
}
