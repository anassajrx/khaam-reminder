// components/livingroom.js — real-scale living-room furniture (1 unit = 1 m). All face +z unless noted.
import * as K from '../kit3d.js';
import * as R from '../real.js';
const { THREE } = K;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function sofa(o = {}) {
  const g = new THREE.Group(); const fab = M(o.color ?? 0x5b6b7a, { roughness: 1 }); const w = o.w ?? 2.2;
  const base = K.rbox(w, 0.42, 0.9, 0.06, fab); base.position.y = 0.25; g.add(base);
  const back = K.rbox(w, 0.5, 0.22, 0.08, fab); back.position.set(0, 0.68, -0.36); g.add(back);
  for (const s of [-1, 1]) { const arm = K.rbox(0.2, 0.32, 0.9, 0.08, fab); arm.position.set(s * (w / 2 - 0.1), 0.56, 0); g.add(arm); }
  const n = Math.round(w / 0.7); for (let i = 0; i < n; i++) { const c = K.rbox((w - 0.44) / n - 0.02, 0.14, 0.62, 0.06, M(o.cushion ?? 0x6c7d8c, { roughness: 1 })); c.position.set(-w / 2 + 0.22 + (i + 0.5) * (w - 0.44) / n, 0.52, 0.08); g.add(c); }
  const pil = K.rbox(0.38, 0.34, 0.12, 0.06, M(o.pillow ?? 0xd9a441)); pil.position.set(-w / 2 + 0.45, 0.72, -0.18); pil.rotation.set(-0.2, 0.2, 0.1); g.add(pil);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.08, 8), M(0x2a2018)); l.position.set(x * (w / 2 - 0.1), 0.04, z * 0.38); g.add(l); }
  return g;
}
export function rug(w = 2.4, d = 1.7, o = {}) {
  const t = ctex(512, 360, (g, W, H) => { g.fillStyle = o.a ?? '#8e2f2f'; g.fillRect(0, 0, W, H); g.strokeStyle = o.b ?? '#e9c46a'; g.lineWidth = 14; g.strokeRect(24, 24, W - 48, H - 48);
    g.lineWidth = 6; g.strokeRect(50, 50, W - 100, H - 100); g.fillStyle = o.b ?? '#e9c46a';
    for (let i = 0; i < 5; i++) { const x = 110 + i * 73; g.beginPath(); g.moveTo(x, H / 2 - 40); g.lineTo(x + 30, H / 2); g.lineTo(x, H / 2 + 40); g.lineTo(x - 30, H / 2); g.closePath(); g.fill(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.006; m.receiveShadow = true; return m;
}
export function coffeeTable() {
  const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ map: R.tex.wood('#7a5234'), roughness: 0.5 });
  g.add(box(1.0, 0.05, 0.55, wood, 0, 0.42, 0)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.05, 0.4, 0.05, wood, x * 0.44, 0.2, z * 0.22));
  const tg = R.teaGlass(); tg.position.set(0.2, 0.445, 0.05); g.add(tg); const tg2 = R.teaGlass(); tg2.position.set(0.32, 0.445, -0.05); g.add(tg2);
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 14), M(0xd9dde3, { metalness: 0.9, roughness: 0.2 })); pot.scale.y = 0.85; pot.position.set(-0.15, 0.52, 0); pot.castShadow = true; g.add(pot);
  return g;
}
// TV on a stand; userData.ctx/redraw = TV screen canvas (960×540)
export function tvSet() {
  const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ map: R.tex.wood('#3a2a20'), roughness: 0.6 });
  g.add(box(1.8, 0.45, 0.42, wood, 0, 0.25, 0));
  const tv = K.rbox(1.3, 0.76, 0.05, 0.012, M(0x0d0d0f, { roughness: 0.3, metalness: 0.4 })); tv.position.set(0, 0.95, -0.05); g.add(tv);
  const c = document.createElement('canvas'); c.width = 960; c.height = 540; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.71), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.set(0, 0.95, -0.02); g.add(scr);
  const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 960, 540); gr.addColorStop(0, '#1d3557'); gr.addColorStop(1, '#2a9d8f'); x.fillStyle = gr; x.fillRect(0, 0, 960, 540); t.needsUpdate = true;
  g.userData = { ctx: x, redraw: () => (t.needsUpdate = true) };
  return g;
}
export function frame(o = {}) {
  const t = ctex(256, 200, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, o.sky ?? '#f4a261'); gr.addColorStop(1, o.ground ?? '#e76f51'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(40,30,30,.6)'; g.beginPath(); g.moveTo(0, H); g.lineTo(80, 110); g.lineTo(150, 160); g.lineTo(210, 90); g.lineTo(W, H); g.fill(); });
  const g = new THREE.Group(); g.add(box(o.w ?? 0.5, o.h ?? 0.4, 0.03, M(0x2b211a), 0, 0, 0));
  const p = new THREE.Mesh(new THREE.PlaneGeometry((o.w ?? 0.5) - 0.06, (o.h ?? 0.4) - 0.06), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); p.position.z = 0.017; g.add(p); return g;
}
export function wallClock() {
  const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.16, 40), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); face.position.z = 0.021; g.add(face);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 40), M(0x222222, { metalness: 0.5 })); rim.rotation.x = Math.PI / 2; g.add(rim);
  g.userData.set = (h, m) => { const x = c.getContext('2d'); x.fillStyle = '#f7f3ea'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#222'; x.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; x.lineWidth = 6; x.beginPath(); x.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); x.lineTo(128 + Math.sin(a) * 115, 128 - Math.cos(a) * 115); x.stroke(); }
    const ha = ((h % 12) + m / 60) / 6 * Math.PI, ma = m / 30 * Math.PI;
    x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(ha) * 55, 128 - Math.cos(ha) * 55); x.stroke();
    x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(ma) * 85, 128 - Math.cos(ma) * 85); x.stroke(); t.needsUpdate = true; };
  g.userData.set(2, 30); return g;
}
// interior door in a wall plane; userData.leaf rotates (open angle)
export function door(o = {}) {
  const g = new THREE.Group(); const fr = M(0xe8e2d6, { roughness: 0.6 });
  g.add(box(0.08, 2.1, 0.14, fr, -0.47, 1.05, 0), box(0.08, 2.1, 0.14, fr, 0.47, 1.05, 0), box(1.02, 0.08, 0.14, fr, 0, 2.12, 0));
  const hinge = new THREE.Group(); hinge.position.set(-0.43, 0, 0); g.add(hinge);
  const leaf = box(0.86, 2.06, 0.045, new THREE.MeshStandardMaterial({ map: R.tex.wood(o.color ?? '#6b4226'), roughness: 0.55 }), 0.43, 1.04, 0); hinge.add(leaf);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), M(0xc9a227, { metalness: 0.9, roughness: 0.25 })); knob.position.set(0.78, 1.0, 0.04); hinge.add(knob);
  g.userData.leaf = hinge; return g;
}
export function floorLamp() {
  const g = new THREE.Group(); const m = M(0x222222, { metalness: 0.6, roughness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 8), m); pole.position.y = 0.75; g.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.03, 20), m); base.position.y = 0.015; g.add(base);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.28, 24, 1, true), M(0xf1e4c8, { side: THREE.DoubleSide, emissive: 0xffd9a0, emissiveIntensity: 0.6 })); shade.position.y = 1.55; g.add(shade);
  const l = new THREE.PointLight(0xffcf8a, 2.5, 5, 1.6); l.position.y = 1.5; g.add(l); return g;
}
// small child (scaled standing figure)
export function child(o = {}) { const c = R.standing({ shirt: o.shirt ?? 0xe76f51, pants: o.pants ?? 0x264653, skin: o.skin ?? 0xd9a77f, hands: o.hands }); c.scale.setScalar(o.s ?? 0.62); return c; }
export function ball(color = 0xffd166) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), M(color, { roughness: 0.5 })); b.castShadow = true; return b; }
