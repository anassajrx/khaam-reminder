// «تذكير خام»: the textures, made here from arithmetic (no pictures shipped): paper grain and film grain (wood and wall too, unused here).
// A small PNG writer (zlib from Node) so nothing has to be installed.
import fs from "node:fs";
import zlib from "node:zlib";

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, "ascii"), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };

export function writePng(file, w, h, rgba) {
  const row = w * 4 + 1, raw = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) { raw[y * row] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * row + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]));
}

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// value noise that tiles: cx by cy cells over a size x size tile
function tileNoise(size, cx, cy, seed) {
  const r = rng(seed), g = new Float32Array(cx * cy); for (let i = 0; i < g.length; i++) g[i] = r();
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = (x / size) * cx, fy = (y / size) * cy, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = s(fx - x0), ty = s(fy - y0);
    const X0 = ((x0 % cx) + cx) % cx, X1 = (X0 + 1) % cx, Y0 = ((y0 % cy) + cy) % cy, Y1 = (Y0 + 1) % cy;
    const a = g[Y0 * cx + X0], b = g[Y0 * cx + X1], c = g[Y1 * cx + X0], d = g[Y1 * cx + X1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
}

// dark walnut, fibres running along x; tiles both ways
export function wood(file, size = 1024, seed = 1492) {
  const n1 = tileNoise(size, 3, 40, seed), n2 = tileNoise(size, 6, 160, seed + 1), n3 = tileNoise(size, 12, 12, seed + 2), n4 = tileNoise(size, 2, 9, seed + 3);
  const px = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const warp = n4(x, y) * 3.2;
    const ring = 0.5 + 0.5 * Math.sin(((y / size) * 9 + warp) * Math.PI * 2);
    let v = 0.42 * n1(x, y) + 0.23 * n2(x, y) + 0.2 * ring + 0.15 * n3(x, y);
    v = Math.pow(Math.min(1, Math.max(0, v)), 1.35);
    const i = (y * size + x) * 4;
    px[i] = 24 + v * 70; px[i + 1] = 15 + v * 44; px[i + 2] = 9 + v * 24; px[i + 3] = 255;
  }
  writePng(file, size, size, px);
}

// the investigation board: dark mottled teal, like painted card or old plaster; tiles both ways
export function wall(file, size = 1024, seed = 1981) {
  const a = tileNoise(size, 3, 3, seed), b = tileNoise(size, 9, 9, seed + 1), c = tileNoise(size, 29, 29, seed + 2), d = tileNoise(size, 140, 140, seed + 3), r = rng(seed + 4);
  const px = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0.42 * a(x, y) + 0.3 * b(x, y) + 0.18 * c(x, y) + 0.1 * d(x, y) + (r() - 0.5) * 0.045;
    v = Math.min(1, Math.max(0, (v - 0.2) / 0.6));
    v = v * v * (3 - 2 * v);
    const i = (y * size + x) * 4; // from #0f1f1e to #2c4a48
    px[i] = 14 + v * 31; px[i + 1] = 30 + v * 45; px[i + 2] = 29 + v * 44; px[i + 3] = 255;
  }
  writePng(file, size, size, px);
}

// paper fibres: a grey tile used with multiply over the prints' borders and the map sheet
export function paper(file, size = 512, seed = 711) {
  const a = tileNoise(size, 96, 96, seed), b = tileNoise(size, 24, 24, seed + 1), c = tileNoise(size, 5, 5, seed + 2), r = rng(seed + 3);
  const px = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = i % size, y = (i / size) | 0;
    const v = 0.5 * a(x, y) + 0.3 * b(x, y) + 0.2 * c(x, y) + (r() - 0.5) * 0.08;
    const g = 205 + v * 50;
    px[i * 4] = g; px[i * 4 + 1] = g; px[i * 4 + 2] = g; px[i * 4 + 3] = 255;
  }
  writePng(file, size, size, px);
}

// ink: an alpha mask with blotches and dry patches, so a stamp prints unevenly
export function ink(file, size = 256, seed = 25) {
  const a = tileNoise(size, 32, 32, seed), b = tileNoise(size, 8, 8, seed + 1), r = rng(seed + 2), px = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = i % size, y = (i / size) | 0;
    const v = 0.55 * a(x, y) + 0.45 * b(x, y) + (r() - 0.5) * 0.25;
    const al = Math.max(0, Math.min(1, (v - 0.28) * 2.6));
    px[i * 4] = 255; px[i * 4 + 1] = 255; px[i * 4 + 2] = 255; px[i * 4 + 3] = Math.round(al * 255);
  }
  writePng(file, size, size, px);
}

// film grain: grey noise around mid-grey, for an overlay blend
export function grain(file, size = 256, seed = 1) {
  const r = rng(seed), px = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const g = 128 + ((r() + r() + r() - 1.5) / 1.5) * 90;
    px[i * 4] = g; px[i * 4 + 1] = g; px[i * 4 + 2] = g; px[i * 4 + 3] = 255;
  }
  writePng(file, size, size, px);
}
