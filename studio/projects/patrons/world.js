// «5 بلايص فين كيتجمعو الـ patrons» — data void + growing 3D network (the motif: connections are built, node by node),
// full-frame photo plates, real website screenshots, glass panels. Reuses the panel helpers from the /human project.
import * as K from '../../engine/kit3d.js';
import * as PH from '../../engine/components/photo.js';
import { panel, shot, IM, CY } from '../humanize/world.js';
export { IM, CY, loadImages, BRAND } from '../humanize/world.js';
const { THREE } = K;
const FONT = K.FONT;
const rr = (g, x, y, w, h, r) => K.roundRect(g, x, y, w, h, r);
const hsh = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- the network ----------
export function network(N = 90) {
  const g = new THREE.Group();
  const P = [new THREE.Vector3(0, 0, 0)];
  for (let i = 1; i < N; i++) { const u = hsh(i, 1) * 2 - 1, th = hsh(i, 2) * Math.PI * 2, r = 0.25 + 0.75 * Math.pow(hsh(i, 3), 0.7);
    const s = Math.sqrt(1 - u * u); P.push(new THREE.Vector3(Math.cos(th) * s * 3.0 * r, u * 4.3 * r, Math.sin(th) * s * 2.0 * r)); }
  const order = P.map((p, i) => i).sort((a, b) => P[a].length() - P[b].length()); const Q = order.map(i => P[i]);   // nodes in reveal order
  const edges = [];
  for (let i = 1; i < N; i++) { const near = [...Array(i).keys()].sort((a, b) => Q[a].distanceTo(Q[i]) - Q[b].distanceTo(Q[i])).slice(0, i < 6 ? 1 : 2); near.forEach(j => edges.push([j, i])); }
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (Q[i].distanceTo(Q[j]) < 1.0 && !edges.some(e => e[0] === i && e[1] === j) && hsh(i * 7 + j) > 0.6) edges.push([i, j]);
  edges.sort((a, b) => Math.max(...a) - Math.max(...b));
  const pos = new Float32Array(edges.length * 6); edges.forEach(([a, b], k) => { Q[a].toArray(pos, k * 6); Q[b].toArray(pos, k * 6 + 3); });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x4fe3ff, transparent: true, opacity: 0.45, toneMapped: false })); g.add(lines);
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.048, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), N); g.add(dots);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  // the 5 places: gold nodes, spread around, mid/far distance
  const gold = []; for (let i = 20; i < N && gold.length < 5; i++) { if (gold.every(j => Q[j].distanceTo(Q[i]) > 2.2)) gold.push(i); }
  // path for «your name travels»: walk outward along edges
  const path = [0]; while (path.length < 7) { const c = path[path.length - 1]; const nx = edges.filter(e => e.includes(c)).map(e => (e[0] === c ? e[1] : e[0])).filter(n => !path.includes(n)).sort((a, b) => Q[b].length() - Q[a].length() + hsh(a + b) * 0.6)[0]; if (nx == null) break; path.push(nx); }
  const me = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.4), toneMapped: false })); g.add(me);
  const runner = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 0.5), toneMapped: false })); runner.visible = false; g.add(runner);
  g.userData = { Q, edges, gold, path, me, runner, lines, dots,
    // k: share of the network built (0..1); lit: set of node indices lit gold; goldOn: how many of the 5 places are shown; run: 0..1 along path
    set({ k = 1, goldOn = 0, run = -1, dim = 0, hl = -1, t = 0 } = {}) {
      const n = Math.max(1, Math.round(1 + k * (N - 1))); let lit = new Set();
      if (run >= 0) { const f = run * (path.length - 1); for (let i = 0; i <= Math.floor(f); i++) lit.add(path[i]); const a = Math.floor(Math.min(f, path.length - 1.001)); runner.visible = true; runner.position.lerpVectors(Q[path[a]], Q[path[Math.min(a + 1, path.length - 1)]], f - a); } else runner.visible = false;
      for (let i = 0; i < N; i++) { const on = i < n; const gi = gold.indexOf(i); const isG = gi >= 0 && gi < goldOn; const s = on ? (isG ? 2.6 : lit.has(i) ? 1.8 : 1) * (i === n - 1 ? 1.4 : 1) * (gi === hl ? 1.4 + 0.3 * Math.sin(t * 8) : 1) : 0.0001;
        m4.makeScale(s, s, s).setPosition(Q[i]); dots.setMatrixAt(i, m4);
        if (isG || lit.has(i)) col.setRGB(2.2, 1.55, 0.35); else col.setRGB(0.45 * (1 - dim) + 0.1, 1.3 * (1 - dim) + 0.15, 1.7 * (1 - dim) + 0.2); dots.setColorAt(i, col); }
      dots.instanceMatrix.needsUpdate = true; dots.instanceColor.needsUpdate = true;
      let ec = 0; while (ec < edges.length && Math.max(...edges[ec]) < n) ec++; lg.setDrawRange(0, ec * 2); lines.material.opacity = 0.45 * (1 - dim * 0.7); }
  };
  g.userData.set({ k: 0 }); return g;
}

// ---------- panels ----------
// big gold number + name: {k: 0..1 slam}
export function numCard(n, name, sub = '') {
  return panel(3.0, 2.2, 1000, (g, W, H, o) => {
    if (o.bg) { const gr = g.createRadialGradient(W / 2, H * 0.5, 40, W / 2, H * 0.5, W * 0.55); gr.addColorStop(0, 'rgba(6,9,18,.82)'); gr.addColorStop(1, 'rgba(6,9,18,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    g.textAlign = 'center'; g.direction = 'ltr'; g.shadowColor = 'rgba(247,185,40,.8)'; g.shadowBlur = 60; g.fillStyle = '#f7b928'; g.font = `700 420px ${FONT}`; g.fillText(n, W / 2, 400); g.shadowBlur = 0;
    g.fillStyle = '#fff'; g.font = `700 ${name.length > 22 ? 70 : 92}px ${FONT}`; g.fillText(name, W / 2, 560);
    if (sub) { g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `400 54px ${FONT}`; g.fillText(sub, W / 2, 650); } });
}
// round gold number badge over a gold node
export function markDot(n) {
  return panel(0.46, 0.46, 300, (g, W, H, o) => { g.fillStyle = '#f7b928'; g.shadowColor = '#f7b928'; g.shadowBlur = 30; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 34, 0, 7); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#10141f'; g.font = `700 ${Math.round(W * 0.42)}px ${FONT}`; g.textAlign = 'center'; g.direction = 'ltr'; g.textBaseline = 'middle'; g.fillText(n, W / 2, H / 2 + 6); });
}
// rounded pill with Arabic text: {on, off (strike), col}
export function pill(text, col = '#4fe3ff', size = 1) {
  return panel(2.4 * size, 0.6 * size, 900, (g, W, H, o) => { const c = o.col || col; g.fillStyle = 'rgba(12,18,34,.88)'; rr(g, 6, 6, W - 12, H - 12, H / 2 - 6); g.fill();
    g.strokeStyle = c; g.lineWidth = 8; g.shadowColor = c; g.shadowBlur = o.on ? 40 : 10; rr(g, 6, 6, W - 12, H - 12, H / 2 - 6); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = '#fff'; g.font = `700 ${Math.round(H * 0.42)}px ${FONT}`; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(text, W / 2, H * 0.64);
    if (o.off) { const tw = g.measureText(text).width; g.strokeStyle = '#ff3b45'; g.lineWidth = 12; g.beginPath(); g.moveTo(W / 2 + tw / 2 + 12, H * 0.5); g.lineTo(W / 2 + tw / 2 + 12 - (tw + 24) * o.off, H * 0.5); g.stroke(); } });
}
// visitor badge
export function badge() {
  return panel(1.5, 2.1, 700, (g, W, H, o) => { g.fillStyle = '#f7f5f0'; rr(g, 0, 60, W, H - 60, 30); g.fill(); g.fillStyle = '#1d4ed8'; rr(g, W / 2 - 80, 0, 160, 110, 20); g.fill(); g.fillStyle = '#c9ced8'; rr(g, W / 2 - 50, 30, 100, 26, 13); g.fill();
    g.fillStyle = '#c8102e'; g.fillRect(0, 170, W, 150); g.fillStyle = '#fff'; g.font = `700 92px ${FONT}`; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText('VISITEUR', W / 2, 280);
    g.fillStyle = '#1a1a1a'; g.font = `700 64px ${FONT}`; g.fillText('Petit-déjeuner', W / 2, 460); g.fillStyle = '#555'; g.font = `400 56px ${FONT}`; g.fillText('chaque semaine · 7:00', W / 2, 550);
    g.fillStyle = '#ddd'; for (let i = 0; i < 3; i++) g.fillRect(90, 650 + i * 60, W - 180 - i * 80, 24); });
}
// LinkedIn-style search (drawn, no logo, faceless profiles): {n rows, typed}
export function linkedin() {
  return panel(3.0, 4.0, 1000, (g, W, H, o) => { g.fillStyle = '#f3f2ef'; rr(g, 0, 0, W, H, 40); g.fill(); g.fillStyle = '#fff'; rr(g, 0, 0, W, 150, 40); g.fill(); g.fillRect(0, 100, W, 50);
    g.fillStyle = '#0a66c2'; rr(g, 40, 40, 80, 80, 14); g.fill(); g.fillStyle = '#fff'; g.font = `700 52px ${FONT}`; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText('in', 80, 98);
    g.fillStyle = '#edf3f8'; rr(g, 150, 40, W - 190, 80, 40); g.fill(); g.textAlign = 'left'; g.fillStyle = '#333'; g.font = `400 36px ${FONT}`;
    const q = 'Lauréat Réseau Entreprendre Maroc'; g.fillText('🔍 ' + q.slice(0, Math.round(q.length * (o.typed ?? 1))), 180, 94);
    for (let i = 0; i < (o.n || 0); i++) { const y = 200 + i * 225; g.fillStyle = '#fff'; rr(g, 30, y, W - 60, 205, 20); g.fill();
      const gr = g.createLinearGradient(60, y + 40, 180, y + 160); gr.addColorStop(0, ['#f7b928', '#4fe3ff', '#9b5cff', '#1fd17a'][i % 4]); gr.addColorStop(1, '#1d2b4f'); g.fillStyle = gr; g.beginPath(); g.arc(125, y + 102, 65, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(125, y + 82, 24, 0, 7); g.fill(); g.beginPath(); g.ellipse(125, y + 140, 40, 26, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#191919'; g.font = `700 42px ${FONT}`; g.fillText(['Founder · FinTech', 'Founder · AgriTech', 'CEO · Logistique', 'Co-founder · EdTech', 'Founder · Santé'][i % 5], 220, y + 75);
      g.fillStyle = '#555'; g.font = `400 32px ${FONT}`; g.fillText('Lauréat Réseau Entreprendre Maroc', 220, y + 122); g.fillStyle = '#0a66c2'; g.font = `700 32px ${FONT}`; g.fillText('+ Se connecter', 220, y + 172); } });
}
// DM on the phone: {typed}
export function dm() {
  return panel(2.25, 4.2, 700, (g, W, H, o) => { g.fillStyle = '#0b0b0d'; rr(g, 0, 0, W, H, 60); g.fill();
    g.fillStyle = '#fff'; g.font = `700 40px ${FONT}`; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText('‹', 30, 120);
    const gr = g.createLinearGradient(80, 70, 160, 150); gr.addColorStop(0, '#f7b928'); gr.addColorStop(1, '#1d2b4f'); g.fillStyle = gr; g.beginPath(); g.arc(120, 105, 40, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = `700 36px ${FONT}`; g.fillText('CEO · Founder', 180, 100); g.fillStyle = '#9a9a9a'; g.font = `400 26px ${FONT}`; g.fillText('Club des Dirigeants', 180, 138);
    g.fillStyle = '#222'; g.fillRect(0, 175, W, 2);
    const msg = 'Bonjour Monsieur, j’ai suivi votre intervention à Digital Now. J’ai une question précise sur votre secteur, et je serais ravi de…';
    const txt = msg.slice(0, Math.round(msg.length * (o.typed ?? 0))); const words = txt.split(' '); g.font = `400 32px ${FONT}`; const lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > W - 200) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur);
    if (txt) { const bh = lines.length * 44 + 40, by = H - 300 - bh; g.fillStyle = '#3d6ef7'; rr(g, 120, by, W - 150, bh, 34); g.fill(); g.fillStyle = '#fff'; lines.forEach((l, i) => g.fillText(l, 145, by + 50 + i * 44));
      if ((o.typed ?? 0) > 0.55) { g.save(); g.beginPath(); rr(g, 120, by + bh * 0.42, W - 150, bh * 0.58, 30); g.clip(); g.filter = 'blur(10px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none'; g.fillStyle = 'rgba(20,20,30,.55)'; g.fillRect(0, 0, W, H); g.restore();
        g.fillStyle = '#f7b928'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.fillText('🔒 FOUNDER', 120 + (W - 150) / 2, by + bh * 0.78); g.textAlign = 'left'; } }
    g.fillStyle = '#1c1c1e'; rr(g, 30, H - 170, W - 60, 90, 45); g.fill(); g.fillStyle = '#777'; g.font = `400 30px ${FONT}`; g.fillText('Message…', 70, H - 113); });
}

export function build(stage) {
  const V = PH.dataVoid(stage); const scene = V.scene;
  const plates = {}; for (const k of ['door', 'congress', 'question', 'breakfast', 'forum', 'mentor', 'africa', 'phone']) { const im = IM[k]; const tx = im ? new THREE.Texture(im) : null; if (tx) { tx.colorSpace = THREE.SRGBColorSpace; tx.needsUpdate = true; tx.anisotropy = 8; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(6.75, 12), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); m.position.set(0, CY, 0); m.visible = false; scene.add(m); plates[k] = m; }
  const add = (m) => { scene.add(m); return m; };
  const net = network(); net.position.set(0, CY, 0); scene.add(net);
  const P = {
    nums: [['1', 'Club des Dirigeants', 'CDD'], ['2', 'BNI', 'Business Network International'], ['3', 'CJD', 'Centre des Jeunes Dirigeants'], ['4', 'Réseau Entreprendre', 'Maroc'], ['5', 'Africa Development Club', 'Attijariwafa bank']].map(a => add(numCard(...a))),
    cdd: add(shot('cdd', 0, 0, 2560, 1150, 3.2)), dn: add(shot('dn', 1300, 230, 1260, 1000, 3.0)), dnFull: add(shot('dn', 0, 0, 2560, 1450, 3.2)), bni: add(shot('bni', 0, 0, 2560, 1500, 3.2)), rem: add(shot('rem', 0, 0, 2560, 1560, 3.2)),
    yes: add(pill('✓  سول وفتح نقاش', '#1fd17a')), no: add(pill('✕  تطلب خدمة', '#ff3b45')), badge: add(badge()), li: add(linkedin()), dm: add(dm()),
    times: ['مرة', 'جوج', 'تلاتة'].map(t => add(pill(t, '#f7b928', 0.6))), tagF: add(pill('founder', '#4fe3ff', 0.7)), tagP: add(pill('patron', '#f7b928', 0.7)),
    marks: ['1', '2', '3', '4', '؟'].map(n => add(markDot(n))),
  };
  return { scene, floor: V.floor, dust: V.dust, plates, net, P };
}
