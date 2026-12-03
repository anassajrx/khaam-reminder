// «الكاميرا ديال دارك… live ف الأنترنيت؟» — four sets: living room (real scale), CCTV wall, door field, bedroom.
import * as K from '../../engine/kit3d.js';
import * as R from '../../engine/real.js';
import * as HOME from '../../engine/components/home.js';
import * as LR from '../../engine/components/livingroom.js';
import * as SEC from '../../engine/components/security.js';
const { THREE } = K;
const v = (x, y, z) => new THREE.Vector3(x, y, z);

export function orient(obj, n, t) { const Y = n.clone().normalize(), Z = t.clone().normalize().negate(), X = new THREE.Vector3().crossVectors(Y, Z).normalize(); obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); }

export const CAM_POS = v(-2.82, 2.2, 1.9), CAM_AIM = v(0.6, 0.85, -1.2);
export const DOOR_X = 2.35;
export const TILE = { r: 4, c: 7 }; // Ahmed's tile on the wall

export function livingRoom(stage) {
  const { scene } = HOME.makeInterior(stage, { mood: 'day' });
  scene.background = new THREE.Color(0xd9c7a8); scene.environmentIntensity = 0.45;
  const S = { scene };
  const rm = HOME.room({ w: 6, d: 5, h: 2.8, wall: '#e7dcc8', floor: '#8a5a36', curtain: 0x2f5d62, win: { x: 0.9, w: 1.6, h: 1.4, y: 0.9 } }); scene.add(rm);
  // outside the window: bright garden backdrop
  const out = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ color: 0xbfe0f5 })); out.position.set(0.9, 2, -6); scene.add(out);
  const sun = new THREE.DirectionalLight(0xffd9a8, 3.2); sun.position.set(2.4, 4.5, -7); sun.target.position.set(-0.5, 0, 0.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 }); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
  const fill = new THREE.PointLight(0xffe6c4, 3, 9, 1.4); fill.position.set(0, 2.5, 1.5); scene.add(fill);
  // doorway (dark hall behind) + door
  const hall = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 2.06), new THREE.MeshBasicMaterial({ color: 0x3a2f28 })); hall.position.set(DOOR_X, 1.04, -2.43); scene.add(hall);
  const dr = LR.door(); dr.position.set(DOOR_X, 0, -2.38); scene.add(dr); S.door = dr.userData.leaf;
  // furniture
  const tv = LR.tvSet(); tv.position.set(-1.2, 0, -2.2); scene.add(tv); S.tv = tv;
  const rt = K.router(); rt.scale.setScalar(0.022); rt.position.set(-0.55, 0.47, -2.2); scene.add(rt);
  const so = LR.sofa({ w: 2.2 }); so.position.set(-1.2, 0, 1.25); so.rotation.y = Math.PI; scene.add(so);
  scene.add(Object.assign(LR.rug(2.4, 1.7), {}).translateX(-1.2).translateZ(-0.35));
  const ct = LR.coffeeTable(); ct.position.set(-1.2, 0, 0.2); scene.add(ct);
  const fl = LR.floorLamp(); fl.position.set(-2.6, 0, 0.9); scene.add(fl);
  const pl = R.plant(); pl.position.set(-2.55, 0, -2.1); scene.add(pl);
  const pl2 = R.plant(); pl2.position.set(1.95, 0, -2.15); pl2.scale.setScalar(0.8); scene.add(pl2);
  const f1 = LR.frame({ w: 0.6, h: 0.42 }); f1.position.set(-1.2, 1.85, -2.43); scene.add(f1);
  const f2 = LR.frame({ w: 0.36, h: 0.46, sky: '#a8dadc', ground: '#457b9d' }); f2.position.set(-2.95 + 0.07, 1.6, -0.9); f2.rotation.y = Math.PI / 2; scene.add(f2);
  const clk = LR.wallClock(); clk.position.set(-2.93, 1.95, -1.6); clk.rotation.y = Math.PI / 2; scene.add(clk); S.clock = clk;
  const sh = HOME.shelf(); sh.position.set(2.9, 1.3, 0.6); sh.rotation.y = -Math.PI / 2; scene.add(sh);
  // the Wi-Fi camera on a small wall bracket, high in the corner
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.16), new THREE.MeshStandardMaterial({ color: 0xf2f2f0 })); br.position.copy(CAM_POS).add(v(0.05, -0.01, 0)); scene.add(br);
  const wc = SEC.wifiCam(); wc.position.copy(CAM_POS); wc.lookAt(CAM_AIM.clone().setY(CAM_POS.y)); wc.userData.pivot.rotation.x = 0.32; scene.add(wc); S.wifiCam = wc;
  // people
  S.ahmedBox = R.standing({ shirt: 0xe39a3b, pants: 0x34466e, skin: 0xd9a77f, hands: [v(-0.16, 1.0, 0.32), v(0.16, 1.0, 0.32)] });
  const bx = K.rbox(0.3, 0.2, 0.22, 0.01, new THREE.MeshStandardMaterial({ map: boxTex(), roughness: 0.6 })); bx.position.set(0, 1.06, 0.34); S.ahmedBox.add(bx);
  S.ahmedInstall = R.standing({ shirt: 0xe39a3b, pants: 0x34466e, skin: 0xd9a77f, hands: [v(-0.12, 1.78, 0.4), v(0.12, 1.8, 0.42)] });
  S.ahmedPhone = R.standing({ shirt: 0xe39a3b, pants: 0x34466e, skin: 0xd9a77f, hands: [v(-0.05, 1.12, 0.3), v(0.05, 1.12, 0.3)] });
  S.ahmedWalk = R.standing({ shirt: 0xe39a3b, pants: 0x34466e, skin: 0xd9a77f, hands: [v(-0.24, 0.86, 0.08), v(0.24, 0.86, -0.04)] });
  const ph = R.phone(); ph.position.set(0, 1.17, 0.31); { const n = v(-0.42, 0.8, -0.42).normalize(); const t0 = v(0, 0.49, 0.87); const t = t0.sub(n.clone().multiplyScalar(t0.dot(n))).normalize(); orient(ph, n, t); } S.ahmedPhone.add(ph); S.phone = ph;
  for (const a of [S.ahmedBox, S.ahmedInstall, S.ahmedPhone, S.ahmedWalk]) { a.visible = false; scene.add(a); }
  S.kid1 = LR.child({ shirt: 0xe76f51, hands: [v(-0.2, 0.9, 0.25), v(0.2, 0.9, 0.25)] }); S.kid1.position.set(-1.75, 0, -0.45); S.kid1.rotation.y = Math.PI / 2; scene.add(S.kid1);
  S.kid2 = LR.child({ shirt: 0x2a9d8f, pants: 0x3d405b, skin: 0xe6bb94, s: 0.55, hands: [v(-0.2, 0.9, 0.25), v(0.2, 0.9, 0.25)] }); S.kid2.position.set(-0.65, 0, -0.45); S.kid2.rotation.y = -Math.PI / 2; scene.add(S.kid2);
  S.ball = LR.ball(); S.ball.position.set(-1.2, 0.09, -0.45); scene.add(S.ball);
  return S;
}
function boxTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 170; const g = c.getContext('2d'); g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, 256, 170);
  g.fillStyle = '#4e4796'; g.fillRect(0, 0, 256, 44); g.fillStyle = '#fff'; g.font = `700 26px ${K.FONT}`; g.fillText('HomeCam', 14, 32);
  g.fillStyle = '#222'; g.font = `600 20px ${K.FONT}`; g.fillText('Wi-Fi · 1080p', 14, 80); g.fillStyle = '#e5484d'; g.font = `700 18px ${K.FONT}`; g.fillText('Prix: 199 DH', 14, 150);
  g.fillStyle = '#ddd'; g.beginPath(); g.arc(200, 105, 38, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(200, 105, 18, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function wallSet(stage) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x04060c); scene.fog = new THREE.Fog(0x04060c, 8, 34);
  scene.add(new THREE.HemisphereLight(0x4060a0, 0x000000, 0.4));
  const wall = SEC.videoWall({ cols: 14, rows: 9 }); wall.position.set(0, 4.3, -6); scene.add(wall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x05070d, roughness: 0.15, metalness: 0.8 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  scene.environment = stage.skyEnv('wall', ['#05070d', '#0a1020', '#1a2440']); scene.environmentIntensity = 0.6;
  const glow = new THREE.PointLight(0x5a8cff, 6, 18, 1.5); glow.position.set(0, 4, -3); scene.add(glow);
  const tiles = wall.userData.tiles; const T = tiles[TILE.r * 14 + TILE.c];
  // overlay plane for Ahmed's live tile (label / LIVE) + red border
  const oc = document.createElement('canvas'); oc.width = 640; oc.height = 360; const otex = new THREE.CanvasTexture(oc);
  const over = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: otex, transparent: true, toneMapped: false })); over.position.copy(T.mesh.position); over.rotation.copy(T.mesh.rotation); over.translateZ(0.004); wall.add(over);
  const border = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.02), new THREE.MeshBasicMaterial({ color: 0xff3b30, toneMapped: false })); border.position.copy(T.mesh.position); border.rotation.copy(T.mesh.rotation); border.translateZ(-0.003); wall.add(border);
  return { scene, wall, tiles, T, over, otex, octx: oc.getContext('2d'), border };
}

function doorSet(stage) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x03050b); scene.fog = new THREE.Fog(0x050912, 10, 46);
  scene.add(new THREE.HemisphereLight(0x7090e0, 0x101830, 1.8));
  for (let z = 2; z > -50; z -= 7) { const pl = new THREE.PointLight(0x6a9cff, 10, 12, 1.4); pl.position.set(0, 6.5, z); scene.add(pl); }
  const key = new THREE.DirectionalLight(0x9fb8ff, 1.6); key.position.set(4, 8, 6); scene.add(key);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 120), new THREE.MeshStandardMaterial({ color: 0x070a14, roughness: 0.25, metalness: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.position.z = -30; scene.add(floor);
  const df = SEC.doorField({ rows: 3, depth: 30 }); scene.add(df);
  // special door (Ahmed's): right wall, 5th door, ground floor — the instance there is hidden
  const di = 4 * 6 + 3; const p = df.userData.pos[di]; const z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const im of [df.userData.leaves, df.userData.lights, df.userData.frames]) { im.setMatrixAt(di, z0); im.instanceMatrix.needsUpdate = true; }
  const sd = LR.door({ color: '#3d5288' }); sd.position.copy(p).add(v(-0.02, 0, 0)); sd.rotation.y = -Math.PI / 2; scene.add(sd);
  const light = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 2.06), new THREE.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false })); light.position.copy(p).add(v(0.06, 1.04, 0)); light.rotation.y = -Math.PI / 2; scene.add(light);
  const spill = new THREE.PointLight(0xffd9a0, 0, 8, 1.5); spill.position.copy(p).add(v(-0.8, 1.2, 0)); scene.add(spill);
  const drones = Array.from({ length: 14 }, (_, i) => { const d = SEC.drone(); scene.add(d); return d; });
  return { scene, df, special: sd, specialPos: p, spill, drones, leafM: df.userData.leaves };
}

function bedroomSet(stage) {
  const { scene } = HOME.makeInterior(stage, { mood: 'day' }); scene.background = new THREE.Color(0xd9c7a8); scene.environmentIntensity = 0.45;
  const rm = HOME.room({ w: 4.5, d: 4, h: 2.7, wall: '#dfe7ea', floor: '#9a6a44', curtain: 0xb56576, win: { x: -0.8, w: 1.3, h: 1.3, y: 0.95 } }); scene.add(rm);
  const out = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshBasicMaterial({ color: 0xbfe0f5 })); out.position.set(-0.8, 2, -5); scene.add(out);
  const sun = new THREE.DirectionalLight(0xffe0b8, 2.6); sun.position.set(-2, 4.5, -6); sun.target.position.set(0, 0, 0.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); scene.add(sun, sun.target);
  scene.add(new THREE.PointLight(0xffe6c4, 2.5, 8, 1.4).translateY(2.4).translateZ(1));
  const b = HOME.bed({ blanket: 0x6d597a }); b.position.set(0.6, 0, -0.9); scene.add(b);
  const dresser = K.rbox(0.9, 0.8, 0.45, 0.02, new THREE.MeshStandardMaterial({ map: R.tex.wood('#7a5234'), roughness: 0.6 })); dresser.position.set(-1.6, 0.4, 1.2); scene.add(dresser);
  const wc = SEC.wifiCam(); wc.position.set(-1.6, 0.8, 1.2); wc.lookAt(0.6, 0.8, -0.9); scene.add(wc);
  const lamp = HOME.deskLamp({ intensity: 1 }); lamp.position.set(1.6, 0.5, -1.7); scene.add(lamp);
  const ns = K.rbox(0.45, 0.5, 0.4, 0.02, new THREE.MeshStandardMaterial({ map: R.tex.wood('#7a5234') })); ns.position.set(1.6, 0.25, -1.7); scene.add(ns);
  return { scene, wifiCam: wc };
}

export function build(stage) {
  const H = livingRoom(stage), W = wallSet(stage), D = doorSet(stage), B = bedroomSet(stage);
  // live feed: Ahmed's camera renders the living room into a texture used on the wall tile
  const rt = new THREE.WebGLRenderTarget(640, 360, { samples: 2 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const pov = new THREE.PerspectiveCamera(78, 16 / 9, 0.05, 50);
  W.T.mesh.material = new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false });
  return { H, W, D, B, rt, pov };
}

// point a camera through Ahmed's Wi-Fi camera lens
export function lensCam(cam) { cam.position.copy(CAM_POS).add(v(0.06, 0.05, -0.04)); cam.lookAt(CAM_AIM); cam.updateMatrixWorld(); }
