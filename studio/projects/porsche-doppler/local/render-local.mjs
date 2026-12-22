// node render-local.mjs <projdir> <out.mp4>   → silent 30 fps H.264 + events.json next to it
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const require = createRequire('/home/claude/tools/package.json'); const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const F = '/home/claude/tools/node_modules/@fontsource/';
GlobalFonts.registerFromPath(F + 'cairo/files/cairo-arabic-800-normal.woff2', 'Cairo'); GlobalFonts.registerFromPath(F + 'cairo/files/cairo-latin-800-normal.woff2', 'Cairo');
GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-latin-700-normal.woff2', 'Readex Pro'); GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-arabic-700-normal.woff2', 'Readex Pro');
for (const w of [500, 600, 700]) GlobalFonts.registerFromPath(F + `inter/files/inter-latin-${w}-normal.woff2`, 'Inter');
GlobalFonts.registerFromPath(F + 'caveat/files/caveat-latin-700-normal.woff2', 'Caveat');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 'DejaVu Sans Mono');
const [dir, out] = process.argv.slice(2); const { init } = await import(pathToFileURL(path.join(dir, 'film.js')));
const c = createCanvas(1080, 1920); const film = await init(c, { mk: (w, h) => createCanvas(w, h), load: async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), img: f => loadImage(path.join(dir, f)) });
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const n = Math.round(film.duration * 30), ONLY = process.env.STILLS ? process.env.STILLS.split(',').map(Number) : null;
if (ONLY) { for (const t of ONLY) { await film.renderAt(t); fs.writeFileSync(path.join(path.dirname(out), `still-${t.toFixed(2)}.png`), c.toBuffer('image/png')); } console.log('stills', ONLY.length); process.exit(0); }
for (let i = 0; i < n; i++) { await film.renderAt(i / 30); const b = c.toBuffer('image/jpeg', 95); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 300 === 0) console.log('frame', i, '/', n); }
ff.stdin.end(); await new Promise(r => ff.on('close', r));
fs.writeFileSync(out.replace(/\.mp4$/, '-events.json'), JSON.stringify(film.events)); console.log('wrote', out, n, 'frames');
