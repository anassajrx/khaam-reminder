// node local/cover.mjs <projdir> <t> <out.png> : a frame of the reel + the cover title (captions hidden by drawing over them with the title block)
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire('/home/claude/tools/package.json'); const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const F = '/home/claude/tools/node_modules/@fontsource/';
GlobalFonts.registerFromPath(F + 'cairo/files/cairo-arabic-800-normal.woff2', 'Cairo'); GlobalFonts.registerFromPath(F + 'cairo/files/cairo-latin-800-normal.woff2', 'Cairo');
GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-latin-700-normal.woff2', 'Readex Pro'); GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-arabic-700-normal.woff2', 'Readex Pro');
for (const w of [500, 600, 700]) GlobalFonts.registerFromPath(F + `inter/files/inter-latin-${w}-normal.woff2`, 'Inter');
const [dir, t, out] = process.argv.slice(2);
const { init } = await import(pathToFileURL(path.join(dir, 'film.js')));
const c = createCanvas(1080, 1920);
const film = await init(c, { mk: (w, h) => createCanvas(w, h), load: async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), noCaptions: true });
await film.renderAt(+t); const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0)';
const box = (y, h, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(70, y, 940, h, 34); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1B1720'; g.stroke(); };
box(150, 300, '#FFD23F');
g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#1B1720';
g.font = '800 82px Cairo'; g.fillText('عرف الـpassword ديالي', 540, 250);
g.font = '800 78px Cairo'; g.fillText('غير من صوت الـkeyboard', 540, 375);
fs.writeFileSync(out, c.toBuffer('image/png')); console.log('cover', out);
