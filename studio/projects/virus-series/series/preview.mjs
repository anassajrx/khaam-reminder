// stills: node preview.mjs <reel n> <outDir> board|t1,t2,...   [reelDir with timing.json/env.json, optional]
import fs from 'node:fs'; import path from 'node:path'; import { NC } from './fonts.mjs'; import { init } from './film.js';
const { createCanvas } = NC; const [n, out, list, rd] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const c = createCanvas(1080, 1920);
const film = await init(c, { reel: +n, mk: (w, h) => createCanvas(w, h), load: async f => { if (!rd) throw 0; return JSON.parse(fs.readFileSync(path.join(rd, f), 'utf8')); } });
let ts = list === 'board' ? film.scenes.flatMap(s => { const d = s.t1 - s.t0; return [s.t0 + Math.min(.9, d * .3), s.t0 + d * .8]; }) : list.split(',').map(Number);
console.log('duration', film.duration.toFixed(2), film.fake ? '(fake timing)' : '', film.scenes.map(s => `${s.id}@${s.t0.toFixed(1)}`).join(' '));
const files = []; for (const t of ts) { await film.renderAt(t); const f = path.join(out, `r${n}-t${t.toFixed(2)}.jpg`); fs.writeFileSync(f, c.toBuffer('image/jpeg', 80)); files.push(f); }
console.log(files.length, 'stills');
