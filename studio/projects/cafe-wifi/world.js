// «ويفي القهوة»: a seaside café terrace. Ahmed + giant phone (left), the café router on the counter (back),
// the hacker with a giant laptop at the next table (right).
import * as K from '../../engine/kit3d.js';
const { THREE } = K;

export const P = {
  ahmed: [-11, 3, 12], phone: [0, 3, 17], router: [0, 7, -26],
  hacker: [15, 3, -2], laptop: [5, 3, 0], tower: [-60, 0, -80],
};

function parasol(x, z, col = 0xf3efe6) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 10, 8), K.mat(0xeeeeee)); pole.position.y = 5;
  const top = new THREE.Mesh(new THREE.ConeGeometry(7, 2.2, 8), K.mat(col)); top.position.y = 10; top.castShadow = true;
  g.add(pole, top); g.position.set(x, 3, z); return g;
}

export function laptopScreen(lp, mode = 'capture') {
  const g = lp.userData.ctx, w = 1024, h = 672;
  g.fillStyle = '#0b0f14'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1a2129'; g.fillRect(0, 0, w, 54);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 34, 27, 10, 0, 7); g.fill(); });
  g.font = `600 30px monospace`; g.textAlign = 'left'; g.direction = 'ltr';
  const lines = mode === 'capture' ? [
    ['#7d8590', '> listening on Cafe_Atlas_FREE ...'],
    ['#7d8590', '> device connected: Ahmed-Phone'],
    ['#e3b341', '> GET  http://free-wifi-login.net'],
    ['#ff6b6b', '> CAPTURED:'],
    ['#ffffff', '   email: ahmed.b@gmail.com'],
    ['#ffffff', '   pass : Ahmed@1995'],
  ] : [
    ['#7d8590', '> listening on Cafe_Atlas_FREE ...'],
    ['#7d8590', '> device connected: Ahmed-Phone'],
    ['#e3b341', '> traffic: 1.2 MB'],
  ];
  lines.forEach(([c, t], i) => { g.fillStyle = c; g.fillText(t, 40, 120 + i * 70); });
  if (mode === 'capture') { g.strokeStyle = '#ff6b6b'; g.lineWidth = 4; g.strokeRect(28, 380, 620, 150); }
  lp.userData.redraw();
}

export function build(stage, o = {}) {
  const w = K.makeWorld(stage, { shadowSize: 75, ...o });
  const { scene } = w; const S = { ...w };

  const deck = K.platform(96, 70, 3); scene.add(deck);
  // counter + router
  const counter = K.rbox(30, 4, 9, 0.4, K.mat(0x8a5a3b, { roughness: 0.7 })); counter.position.set(0, 5, -27); scene.add(counter);
  const rt = K.router(); rt.position.set(...P.router); scene.add(rt); S.router = rt;
  const sign = K.bubble('Café Atlas', { h: 3.4, bg: '#1f3b4d', fg: '#ffffff' }); sign.position.set(0, 17, -31); scene.add(sign);
  // café furniture
  for (const [x, z, c] of [[-32, -16, 0xc0392b], [28, -18, 0x2d6cdf], [-32, 4, 0x2d6cdf], [32, 14, 0xc0392b], [-26, -30, 0x2d6cdf]]) {
    const t = K.cafeTable(); t.position.set(x, 3, z); scene.add(t);
    const ch = K.chair(c); ch.position.set(x + 4.5, 3, z); ch.rotation.y = -Math.PI / 2; scene.add(ch);
  }
  scene.add(parasol(-32, -16), parasol(28, -18, 0xe7d3b0));
  // Ahmed + his table + giant phone
  const ta = K.cafeTable(); ta.position.set(-18, 3, 9); scene.add(ta);
  const ahmed = K.person(); ahmed.position.set(...P.ahmed); ahmed.rotation.y = 0.9; ahmed.scale.setScalar(1.1); scene.add(ahmed); S.ahmed = ahmed;
  const ph = K.phone(); ph.position.set(...P.phone); ph.rotation.y = -0.15; scene.add(ph); S.phone = ph;
  // hacker + giant laptop
  const hk = K.hooded(); hk.position.set(...P.hacker); hk.rotation.y = -1.75; hk.scale.setScalar(1.45); scene.add(hk); S.hacker = hk;
  const lp = K.laptop(); lp.position.set(...P.laptop); lp.rotation.y = 0.1; scene.add(lp); S.laptop = lp; laptopScreen(lp, 'idle');
  // cell tower out at sea (for the 4G fix)
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(6, 0), K.mat(0x8d8577, { flatShading: true })); rock.position.set(P.tower[0], 0.5, P.tower[2]); rock.scale.y = 0.5; scene.add(rock);
  const tw = K.tower(30); tw.position.set(P.tower[0], 2, P.tower[2]); scene.add(tw); S.tower = tw;
  return S;
}

// rings above the router (green) and above the laptop (red), aimed at Ahmed's phone
export function addRings(S, { green = true, red = true } = {}) {
  const aim = (g, from) => { g.lookAt(new THREE.Vector3(P.phone[0], from.y, P.phone[2])); };
  if (green) { const g = K.wifiRings(K.C.green, 3, 2.2, 2.4); g.position.set(0, 22, -26); S.scene.add(g); aim(g, g.position); S.green = g; }
  if (red) { const r = K.wifiRings(K.C.red, 4, 2.4, 2.6); r.position.set(5, 16, -4); S.scene.add(r); aim(r, r.position); S.red = r; }
}
