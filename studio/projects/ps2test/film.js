// PS2-style test frame: a low-poly Moroccan family on a sedari in a zellige living room, rendered at PS2 resolution
// (vertex snapping, nearest upscale, 4x4 ordered dither, 15-bit colour, scanlines). Two shots: wide (t < 1) and a close-up (t >= 1).
import * as THREE from 'three';

const W0 = 320, H0 = 568;   // internal "PS2" resolution (portrait, about 1/3.4 of 1080x1920)
const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
// PS2 vertex wobble: snap projected vertices to the low-res pixel grid
const snap = m => { m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  vec2 g = vec2(${W0 / 2}.0, ${H0 / 2}.0); gl_Position.xy = floor(gl_Position.xy / gl_Position.w * g + .5) / g * gl_Position.w;`); }; return m; };
const mat = (o) => snap(new THREE.MeshLambertMaterial({ flatShading: true, ...o }));

// ---------- textures (small, like a PS2 game) ----------
const zellige = tex(64, 64, (g, w) => { g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, w, w);
  const star = (cx, cy, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? r * .55 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.fill(); };
  star(32, 32, 26, '#1f6f5c'); star(32, 32, 13, '#e2b23a'); star(32, 32, 5, '#1b3f7a');
  for (const [x, y] of [[0, 0], [64, 0], [0, 64], [64, 64]]) { star(x, y, 16, '#1b3f7a'); star(x, y, 7, '#e9e1cf'); } }, [10, 3]);
const plaster = tex(32, 32, (g, w) => { g.fillStyle = '#4f9187'; g.fillRect(0, 0, w, w); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * w, 2, 2); } }, [6, 3]);
const rug = (base, a, b) => tex(64, 96, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = a; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
  for (let y = 16; y < h - 8; y += 22) { g.fillStyle = b; g.beginPath(); g.moveTo(w / 2, y - 9); g.lineTo(w / 2 + 14, y); g.lineTo(w / 2, y + 9); g.lineTo(w / 2 - 14, y); g.fill(); g.fillStyle = a; g.fillRect(w / 2 - 3, y - 3, 6, 6); }
  for (let x = 6; x < w - 6; x += 6) { g.fillStyle = b; g.fillRect(x, 10, 3, 3); g.fillRect(x, h - 13, 3, 3); } });
const cushion = tex(64, 32, (g, w, h) => { g.fillStyle = '#8e1f23'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9a441'; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x + 8, 4); g.lineTo(x + 14, 16); g.lineTo(x + 8, 28); g.lineTo(x + 2, 16); g.fill(); }
  g.fillStyle = '#1d3a6b'; for (let x = 0; x < w; x += 16) g.fillRect(x + 6, 14, 4, 4); g.fillStyle = '#5a1015'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); }, [4, 1]);
const plaid = tex(32, 32, (g, w) => { g.fillStyle = '#6d6a5e'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(40,36,30,.55)'; for (let i = 0; i < w; i += 8) { g.fillRect(i, 0, 3, w); g.fillRect(0, i, w, 3); } g.fillStyle = 'rgba(190,180,150,.35)'; for (let i = 4; i < w; i += 8) { g.fillRect(i, 0, 1, w); g.fillRect(0, i, w, 1); } }, [2, 2]);
const flowers = tex(32, 32, (g, w) => { g.fillStyle = '#121418'; g.fillRect(0, 0, w, w); const c = ['#e04a3a', '#f1c232', '#3aa0e0', '#e86fb0'];
  for (let i = 0; i < 6; i++) { g.fillStyle = c[i % 4]; const x = (i * 11) % w, y = (i * 17) % w; g.fillRect(x, y, 5, 5); g.fillRect(x + 1, y - 2, 3, 9); } }, [2, 2]);
const knit = tex(16, 16, (g, w) => { g.fillStyle = '#e2d7c3'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(120,100,70,.25)'; for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, w); }, [3, 3]);
// a face texture wrapped on a sphere: the face sits around u = .25 (+z)
const face = (skin, o = {}) => tex(128, 64, (g, w, h) => { g.fillStyle = skin; g.fillRect(0, 0, w, h); const cx = w * .25;
  if (o.beard) { g.fillStyle = 'rgba(60,38,25,.85)'; g.beginPath(); g.ellipse(cx, h * .78, 17, 13, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = skin; g.fillRect(cx - 7, h * .64, 14, 4); }
  for (const s of [-1, 1]) { const ex = cx + s * 8; g.fillStyle = '#f4efe6'; g.fillRect(ex - 4, h * .46, 8, 4); g.fillStyle = o.eye || '#3a2a1c'; g.fillRect(ex - 2 + (o.look || 0), h * .46, 4, 4);
    g.fillStyle = o.brow || '#3b2618'; g.fillRect(ex - 5, h * .39, 10, 2); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(cx - 2, h * .5, 4, 8);
  g.fillStyle = o.lip || '#9a4b3f'; g.fillRect(cx - 5, h * .7, 10, o.open ? 4 : 2); if (o.open) { g.fillStyle = '#3a1712'; g.fillRect(cx - 3, h * .71, 6, 2); }
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(cx - 12, h * .3, 24, 3); });

// ---------- a seated low-poly person ----------
function person({ skin, shirt, pants = 0x2b2f3a, hair = 0x2a1a10, hairStyle = 'short', faceTex, scale = 1, glasses = false, turn = 0, gesture = 0 }) {
  const P = new THREE.Group(), sk = mat({ color: skin }), sh = mat(shirt.map ? { map: shirt.map } : { color: shirt.color }), pa = mat({ color: pants }), ha = mat({ color: hair });
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, par = P) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); par.add(o); return o; };
  // legs (seated: thighs forward, shins down)
  for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(.075, .085, .42, 6), pa, s * .1, .47, .16, Math.PI / 2);
    add(new THREE.CylinderGeometry(.06, .07, .44, 6), pa, s * .1, .24, .37); add(new THREE.BoxGeometry(.1, .06, .2), mat({ color: 0x1b1b1f }), s * .1, .03, .42); }
  // torso + shoulders
  const torso = new THREE.Group(); torso.position.set(0, .5, -.02); torso.rotation.y = turn; torso.rotation.x = -.06; P.add(torso);
  add(new THREE.CylinderGeometry(.19, .16, .56, 7), sh, 0, .3, 0, 0, 0, 0, torso);
  add(new THREE.SphereGeometry(.2, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), sh, 0, .55, 0, 0, 0, 0, torso);
  add(new THREE.CylinderGeometry(.05, .055, .1, 6), sk, 0, .64, 0, 0, 0, 0, torso);
  // arms: one rests on the lap, the other can gesture
  for (const s of [-1, 1]) { const g = s === 1 ? gesture : 0;
    const up = add(new THREE.CylinderGeometry(.055, .06, .3, 6), sh, s * .22, .42, .02, -.2 - g * .5, 0, s * .12, torso);
    const fo = add(new THREE.CylinderGeometry(.045, .05, .28, 6), sk, s * .2, .26 + g * .18, .16 + g * .04, -1.3 + g * .9, 0, -s * .1 * g, torso);
    add(new THREE.SphereGeometry(.05, 5, 4), sk, s * .19, .2 + g * .33, .3 - g * .02, 0, 0, 0, torso); }
  // head
  const head = new THREE.Group(); head.position.set(0, .84, 0); head.rotation.y = turn * .6; torso.add(head);
  const hm = snap(new THREE.MeshLambertMaterial({ map: faceTex, flatShading: true }));
  const hd = add(new THREE.SphereGeometry(.14, 10, 8), hm, 0, 0, 0, 0, 0, 0, head); hd.scale.set(.92, 1.12, 1);
  add(new THREE.SphereGeometry(.03, 4, 3), sk, 0, -.01, .135, 0, 0, 0, head);                      // nose
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(.03, 4, 3), sk, s * .13, 0, 0, 0, 0, 0, head);  // ears
  if (hairStyle === 'short' || hairStyle === 'curly') { const cap = add(new THREE.SphereGeometry(hairStyle === 'curly' ? .158 : .15, hairStyle === 'curly' ? 6 : 9, 5, 0, Math.PI * 2, 0, Math.PI * .52), ha, 0, .03, -.01, -.25, 0, 0, head); cap.scale.set(.98, 1.15, 1.05); }
  if (hairStyle === 'long') { const cap = add(new THREE.SphereGeometry(.155, 9, 5, 0, Math.PI * 2, 0, Math.PI * .5), ha, 0, .03, -.01, -.2, 0, 0, head); cap.scale.set(1, 1.15, 1.05);
    add(new THREE.BoxGeometry(.3, .42, .1), ha, 0, -.16, -.09, .1, 0, 0, head); }
  if (glasses) { const gm = mat({ color: 0x15161a }); for (const s of [-1, 1]) add(new THREE.TorusGeometry(.04, .007, 3, 8), gm, s * .055, .02, .14, 0, 0, 0, head); add(new THREE.BoxGeometry(.03, .006, .006), gm, 0, .025, .145, 0, 0, 0, head); }
  P.scale.setScalar(scale); return P;
}

export async function init(canvas, ui) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1d2a2a); scene.fog = new THREE.Fog(0x2a2620, 6, 14);
  scene.add(new THREE.HemisphereLight(0xfff0d8, 0x3a2a20, 1.1));
  const sun = new THREE.DirectionalLight(0xffd9a6, 2.2); sun.position.set(-3, 4, 3); scene.add(sun);
  const fill = new THREE.PointLight(0x9fd0c8, 6, 8, 2); fill.position.set(1.8, 1.8, 1); scene.add(fill);
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); scene.add(o); return o; };
  // room: plaster walls, zellige dado, terracotta floor
  add(new THREE.PlaneGeometry(8, 4), mat({ map: plaster }), 0, 2, -1.2);
  add(new THREE.PlaneGeometry(8, .9), mat({ map: zellige }), 0, .45, -1.19);
  for (const s of [-1, 1]) { add(new THREE.PlaneGeometry(6, 4), mat({ map: plaster }), s * 2.6, 2, 1.8, 0, -s * Math.PI / 2); add(new THREE.PlaneGeometry(6, .9), mat({ map: zellige }), s * 2.59, .45, 1.8, 0, -s * Math.PI / 2); }
  const terr = tex(32, 32, (g, w) => { g.fillStyle = '#a5532f'; g.fillRect(0, 0, w, w); g.fillStyle = '#7b3a22'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, w); g.fillStyle = 'rgba(255,220,180,.08)'; g.fillRect(4, 4, 10, 10); }, [12, 12]);
  add(new THREE.PlaneGeometry(8, 8), mat({ map: terr }), 0, 0, 1.5, -Math.PI / 2);
  add(new THREE.PlaneGeometry(2.6, 1.7), mat({ map: rug('#7a1d22', '#e1b04a', '#1d3a6b') }), 0, .005, .9, -Math.PI / 2, 0, Math.PI / 2);
  add(new THREE.PlaneGeometry(1.5, 1.05), mat({ map: rug('#3a2b5a', '#d9a441', '#9a2a2a') }), -1.15, 2.2, -1.18);    // wall carpet
  const frame = add(new THREE.BoxGeometry(.7, .55, .04), mat({ color: 0x4a2f1c }), 1.05, 2.15, -1.17);
  add(new THREE.PlaneGeometry(.58, .43), mat({ map: tex(32, 24, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fb7c9'); gr.addColorStop(1, '#5e7a52'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#3f5a3a'; g.fillRect(0, h * .6, w, h * .4); }) }), 1.05, 2.15, -1.145);
  add(new THREE.BoxGeometry(.85, 1.9, .06), mat({ color: 0x3b2416 }), 2.1, .95, -1.16);       // door
  // the sedari: low bench + back cushions along the wall
  add(new THREE.BoxGeometry(3.6, .34, .7), mat({ color: 0x5c2a1e }), 0, .17, -.82);
  add(new THREE.BoxGeometry(3.6, .1, .72), mat({ map: cushion }), 0, .39, -.81);
  add(new THREE.BoxGeometry(3.6, .5, .18), mat({ map: cushion }), 0, .62, -1.08, -.12);
  // low round table, brass teapot, two tea glasses
  add(new THREE.CylinderGeometry(.42, .42, .05, 10), mat({ color: 0x6b3f22 }), .05, .42, .3);
  add(new THREE.CylinderGeometry(.08, .1, .4, 6), mat({ color: 0x4a2a16 }), .05, .2, .3);
  const brass = mat({ color: 0xc89b45, emissive: 0x2a1a05 });
  const pot = add(new THREE.LatheGeometry([[0, 0], [.08, .01], [.1, .06], [.09, .12], [.05, .15], [.03, .17], [.035, .19], [0, .2]].map(([x, y]) => new THREE.Vector2(x, y)), 7), brass, .15, .445, .25);
  add(new THREE.CylinderGeometry(.012, .018, .14, 4), brass, .26, .53, .25, 0, 0, -.9);
  for (const [x, z] of [[-.12, .38], [-.02, .45]]) add(new THREE.CylinderGeometry(.03, .025, .08, 6), mat({ color: 0xb8e0d0, transparent: true, opacity: .75 }), x, .485, z);
  // the family
  const mom = person({ skin: 0xd9a47c, shirt: { map: knit }, pants: 0x3a3330, hair: 0x2b1810, hairStyle: 'long', faceTex: face('#d9a47c', { lip: '#a2463f', brow: '#2b1810', look: 1 }), turn: .35 });
  mom.position.set(-.62, .44 - .46, -.72); scene.add(mom);
  const kid = person({ skin: 0xd8a27a, shirt: { map: flowers }, pants: 0x2a3550, hair: 0x7a4a22, hairStyle: 'curly', faceTex: face('#d8a27a', { open: true, look: 1 }), scale: .78, turn: .5, gesture: 1 });
  kid.position.set(-.02, .44 - .36, -.66); scene.add(kid);
  const dad = person({ skin: 0xc98e66, shirt: { map: plaid }, pants: 0x262a33, hair: 0x3a2214, faceTex: face('#c98e66', { beard: true, brow: '#2a170e', look: -1, open: true }), glasses: true, turn: -.55, gesture: .6 });
  dad.position.set(.66, .44 - .46, -.7); scene.add(dad);
  const cam = new THREE.PerspectiveCamera(42, 1080 / 1920, .05, 50);

  // ---------- PS2 pipeline: low-res render → nearest upscale + dither + 15-bit colour + scanlines ----------
  const low = new THREE.WebGLRenderTarget(W0, H0, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const post = new THREE.ShaderMaterial({ uniforms: { t: { value: low.texture }, res: { value: new THREE.Vector2(W0, H0) }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D t; uniform vec2 res; uniform float uT; varying vec2 vUv;
      float bayer(vec2 p){ int x = int(mod(p.x, 4.)), y = int(mod(p.y, 4.)); int i = x + y * 4;
        float m[16]; m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
        for (int k = 0; k < 16; k++) if (k == i) return m[k] / 16.; return 0.; }
      void main(){ vec2 px = floor(vUv * res); vec2 uv = (px + .5) / res;
        vec3 c = texture2D(t, uv).rgb; vec3 l = texture2D(t, uv - vec2(1. / res.x, 0.)).rgb; c = mix(c, l, .28);     // soft horizontal bleed (composite video)
        c = pow(c, vec3(1. / 2.2));
        c += (bayer(px) - .5) / 31.; c = floor(c * 31. + .5) / 31.;                                                   // 4x4 ordered dither, 15-bit colour
        float line = mod(gl_FragCoord.y, 3.4) < 1.15 ? .86 : 1.;                                                       // scanlines
        vec2 q = vUv - .5; c *= 1. - .35 * dot(q * vec2(1., .7), q * vec2(1., .7)) * 2.;
        gl_FragColor = vec4(clamp(c * line * 1.04, 0., 1.), 1.); }` });
  const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

  function renderAt(time) {
    const close = time >= 1;
    if (close) { cam.fov = 34; cam.position.set(.12, 1.22, .75); cam.lookAt(.6, 1.3, -.7); }
    else { cam.fov = 44; cam.position.set(0, 1.25, 2.55); cam.lookAt(.02, .95, -.6); }
    cam.updateProjectionMatrix();
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setRenderTarget(low); renderer.render(scene, cam);
    renderer.setRenderTarget(null); post.uniforms.uT.value = time; renderer.render(quadScene, quadCam);
    ui.innerHTML = `<div class="cap"><span class="w">${close ? 'لا أ وليدي،' : 'بابا،'}</span> <span class="w k">${close ? 'هادشي' : 'واش'}</span> <span class="w">${close ? 'ماشي هكا' : 'بصح؟'}</span></div>`;
  }
  return { renderAt, duration: 2, events: [] };
}
