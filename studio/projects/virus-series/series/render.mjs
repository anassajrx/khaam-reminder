// node render.mjs <reel n> <reelDir> <out.mp4>  → silent 30 fps 1080x1920 H.264 + <out>-events.json (reelDir holds timing.json, env.json)
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { NC } from './fonts.mjs'; import { init } from './film.js';
const { createCanvas } = NC; const [n, rd, out] = process.argv.slice(2);
const c = createCanvas(1080, 1920);
const film = await init(c, { reel: +n, mk: (w, h) => createCanvas(w, h), load: async f => JSON.parse(fs.readFileSync(path.join(rd, f), 'utf8')) });
if (film.fake) console.log('WARNING: no timing.json, fake timing');
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const N = Math.round(film.duration * 30), t0 = Date.now();
for (let i = 0; i < N; i++) { await film.renderAt(i / 30); const b = c.toBuffer('image/jpeg', 93); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 450 === 0) console.log(`reel ${n} frame ${i}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
ff.stdin.end(); await new Promise(r => ff.on('close', r));
fs.writeFileSync(out.replace(/\.mp4$/, '-events.json'), JSON.stringify(film.events)); console.log('wrote', out, N, 'frames', film.duration.toFixed(2), 's in', ((Date.now() - t0) / 1000).toFixed(0), 's');
