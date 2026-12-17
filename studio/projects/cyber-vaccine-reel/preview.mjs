// stills: node preview.mjs <outDir> board|t1,t2,...   (board = 2 per scene)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { NC } from './fonts.mjs'; import { init } from './film.js';
const here = path.dirname(fileURLToPath(import.meta.url)); const { createCanvas } = NC; const [out, list] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
globalThis.WMISS = new Set();
const c = createCanvas(1080, 1920); const film = await init(c, { mk: (w, h) => createCanvas(w, h), load: async f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')) });
const ts = list === 'board' ? film.scenes.flatMap(s => { const d = s.t1 - s.t0; return [s.t0 + d * .3, s.t0 + d * .82]; }) : list.split(',').map(Number);
console.log('duration', film.duration.toFixed(2), film.scenes.map(s => `${s.id}@${s.t0.toFixed(2)}`).join(' '));
for (const t of ts) { await film.renderAt(t); fs.writeFileSync(path.join(out, `t${t.toFixed(2).padStart(5, '0')}.jpg`), c.toBuffer('image/jpeg', 80)); }
console.log(ts.length, 'stills', [...globalThis.WMISS].join(' | ') || 'all words found');
