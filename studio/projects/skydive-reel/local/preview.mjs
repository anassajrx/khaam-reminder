// local stills of the reel with @napi-rs/canvas:  node preview.mjs <projectDir> <outDir> t1,t2,...  (or "board" for the scene list)
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire('/home/claude/tools/package.json');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const F = '/home/claude/tools/node_modules/@fontsource/';
GlobalFonts.registerFromPath(F + 'cairo/files/cairo-arabic-800-normal.woff2', 'Cairo'); GlobalFonts.registerFromPath(F + 'cairo/files/cairo-latin-800-normal.woff2', 'Cairo');
GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-latin-700-normal.woff2', 'Readex Pro'); GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-arabic-700-normal.woff2', 'Readex Pro');
for (const w of [500, 600, 700]) GlobalFonts.registerFromPath(F + `inter/files/inter-latin-${w}-normal.woff2`, 'Inter');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 'DejaVu Sans Mono'); GlobalFonts.registerFromPath('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf', 'Noto Color Emoji');
const [dir, out, list] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const { init } = await import(pathToFileURL(path.join(dir, 'film.js')));
const c = createCanvas(1080, 1920);
const film = await init(c, { mk: (w, h) => createCanvas(w, h), load: async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), img: f => loadImage(path.join(dir, f)) });
let ts;
if (list === 'board') ts = film.scenes.map(s => +(s.t0 + Math.min(1.6, (s.t1 - s.t0) * .6)).toFixed(2));
else ts = list.split(',').map(Number);
console.log('duration', film.duration.toFixed(2), film.scenes.map(s => `${s.id}@${s.t0.toFixed(2)}`).join(' '));
for (const t of ts) { await film.renderAt(t); fs.writeFileSync(path.join(out, `t${t.toFixed(2)}.jpg`), c.toBuffer('image/jpeg', 85)); }
console.log('wrote', ts.join(','));
