// components/devices.js — keyboard with pressable, glowing keys (real scale, metres).
import * as K from '../kit3d.js';
const { THREE } = K;

const LAYOUT = [
  ['Esc', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫:2'],
  ['Tab:1.5', 'A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'Entrée:1.5'],
  ['Caps:1.8', 'Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', '⏎:1.2'],
  ['Shift:2.3', 'W', 'X', 'C', 'V', 'B', 'N', ',', ';', 'Shift:2.7'],
  ['Ctrl:1.5', '⊞:1.2', 'Alt:1.2', ' :6.2', 'Alt:1.2', 'Ctrl:1.5'],
];
const NAME = { '⊞': 'win', 'Ctrl': 'ctrl', 'R': 'r', 'V': 'v', 'Entrée': 'enter', 'X': 'x', 'I': 'i', 'C': 'c' };

function capTex(label) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#26282d'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#e8e8ea'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 ${label.length > 2 ? 34 : 56}px ${K.FONT}`; g.direction = 'ltr'; g.fillText(label, 64, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Returns group (keys facing +y, front edge toward +z). userData.keys[name] = key mesh; press(name, k, glowColor)
export function keyboard(o = {}) {
  const u = o.unit ?? 0.019, gap = 0.002;
  const g = new THREE.Group();
  const base = K.rbox(13.4 * u, 0.012, 5.6 * u, 0.004, new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.5, metalness: 0.3 })); base.position.y = 0.006; g.add(base);
  const keys = {}; const all = [];
  LAYOUT.forEach((row, r) => {
    let x = -6.55 * u;
    row.forEach(k => {
      const [label, wid] = k.split(':'); const kw = (+(wid || 1)) * u;
      const top = new THREE.MeshStandardMaterial({ color: 0xffffff, map: capTex(label), roughness: 0.6, emissive: 0x000000 });
      const side = new THREE.MeshStandardMaterial({ color: 0x1d1e22, roughness: 0.6, emissive: 0x000000 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(kw - gap, 0.008, u - gap), [side, side, top, side, side, side]);
      m.position.set(x + kw / 2, 0.016, (-2.2 + r) * u); m.castShadow = true; g.add(m); all.push(m);
      const n = NAME[label.trim()]; if (n && !keys[n]) keys[n] = m; x += kw;
    });
  });
  g.userData = { keys, all };
  return g;
}

// k: 0..1 press amount; glow colour lights the cap.
export function press(kb, name, k, glow = 0xf7b928) {
  const m = kb.userData.keys[name]; if (!m) return;
  m.position.y = 0.016 - 0.004 * k;
  for (const mt of m.material) { mt.emissive.setHex(k > 0 ? glow : 0x000000); mt.emissiveIntensity = 1.6 * k; }
}
export function resetKeys(kb) { for (const n of Object.keys(kb.userData.keys)) press(kb, n, 0); }
