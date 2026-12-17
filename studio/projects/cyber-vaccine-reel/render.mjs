// node render.mjs <out.mp4>  → silent 30 fps 1080x1920 H.264 + <out>-events.json. Optional: START END (seconds) for a part.
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { NC } from './fonts.mjs'; import { init } from './film.js';
const here = path.dirname(fileURLToPath(import.meta.url)); const { createCanvas } = NC; const [out, a, b] = process.argv.slice(2);
const c = createCanvas(1080, 1920); const film = await init(c, { mk: (w, h) => createCanvas(w, h), load: async f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')) });
const i0 = Math.round((+a || 0) * 30), i1 = b ? Math.round(+b * 30) : Math.round(film.duration * 30);
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let i = i0; i < i1; i++) { await film.renderAt(i / 30); const buf = c.toBuffer('image/jpeg', 93); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 300 === 0) console.log(`frame ${i}/${i1} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
ff.stdin.end(); await new Promise(r => ff.on('close', r));
fs.writeFileSync(out.replace(/\.mp4$/, '-events.json'), JSON.stringify(film.events)); console.log('wrote', out, i1 - i0, 'frames', ((Date.now() - t0) / 1000).toFixed(0), 's');
