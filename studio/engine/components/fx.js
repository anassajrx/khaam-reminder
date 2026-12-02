// components/fx.js — explainer effects: flying data cards, antivirus badge, glowing trails.
import * as K from '../kit3d.js';
const { THREE } = K;

// generic icon glyphs drawn on canvas (no brand logos)
const GLYPH = {
  key: (g, s) => { g.lineWidth = s * 0.08; g.beginPath(); g.arc(s * 0.35, s * 0.5, s * 0.14, 0, 7); g.stroke(); g.beginPath(); g.moveTo(s * 0.49, s * 0.5); g.lineTo(s * 0.8, s * 0.5); g.lineTo(s * 0.8, s * 0.62); g.moveTo(s * 0.7, s * 0.5); g.lineTo(s * 0.7, s * 0.6); g.stroke(); },
  card: (g, s) => { g.lineWidth = s * 0.06; K.roundRect(g, s * 0.2, s * 0.3, s * 0.6, s * 0.4, s * 0.06); g.stroke(); g.fillRect(s * 0.2, s * 0.4, s * 0.6, s * 0.08); },
  chat: (g, s) => { g.lineWidth = s * 0.07; K.roundRect(g, s * 0.2, s * 0.25, s * 0.6, s * 0.4, s * 0.12); g.stroke(); g.beginPath(); g.moveTo(s * 0.35, s * 0.65); g.lineTo(s * 0.3, s * 0.78); g.lineTo(s * 0.48, s * 0.65); g.stroke(); },
  camera: (g, s) => { g.lineWidth = s * 0.07; K.roundRect(g, s * 0.22, s * 0.22, s * 0.56, s * 0.56, s * 0.16); g.stroke(); g.beginPath(); g.arc(s * 0.5, s * 0.5, s * 0.13, 0, 7); g.stroke(); },
  f: (g, s) => { g.font = `800 ${s * 0.6}px ${K.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('f', s * 0.5, s * 0.55); },
  coin: (g, s) => { g.lineWidth = s * 0.07; g.beginPath(); g.arc(s * 0.5, s * 0.5, s * 0.26, 0, 7); g.stroke(); g.font = `800 ${s * 0.3}px ${K.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('₿', s * 0.5, s * 0.52); },
};

// A glowing card: coloured tile with a glyph and a label underneath. Faces +z. Size in metres.
export function dataCard(glyph, label, color = '#4e4796', size = 0.12) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d');
  g.fillStyle = color; K.roundRect(g, 8, 8, 240, 240, 48); g.fill();
  g.strokeStyle = g.fillStyle = '#fff'; GLYPH[glyph]?.(g, 256);
  g.fillStyle = '#fff'; g.font = `700 34px ${K.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr'; g.fillText(label, 128, 290);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 1.25), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, toneMapped: false }));
  return m;
}

// Antivirus badge: shield with a symbol ('check' | 'question' | 'cross'). Faces +z.
export function avBadge(sym = 'check', size = 0.16, color = 0x1fa855) {
  const g = new THREE.Group();
  const sh = K.shield(size, color); g.add(sh);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.strokeStyle = '#fff'; x.lineWidth = 14; x.lineCap = 'round'; x.fillStyle = '#fff';
  if (sym === 'check') { x.beginPath(); x.moveTo(34, 66); x.lineTo(56, 88); x.lineTo(96, 40); x.stroke(); }
  if (sym === 'cross') { x.beginPath(); x.moveTo(40, 40); x.lineTo(88, 88); x.moveTo(88, 40); x.lineTo(40, 88); x.stroke(); }
  if (sym === 'question') { x.font = `800 96px ${K.FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 64, 70); }
  const t = new THREE.CanvasTexture(c); const p = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.6, size * 0.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
  p.position.z = size * 0.1; g.add(p); return g;
}

// Move objects along a curve: k in 0..1 for the whole flock, with stagger.
export function flock(objs, curve, k, stagger = 0.12, spin = 0) {
  objs.forEach((o, i) => { const u = Math.min(1, Math.max(0, k * (1 + stagger * objs.length) - i * stagger)); o.visible = u > 0 && u < 1; if (o.visible) { o.position.copy(curve.getPoint(u)); if (spin) o.rotation.y = u * spin; } });
}
