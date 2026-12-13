import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire('/home/claude/tools/package.json'); const { createCanvas, loadImage } = require('@napi-rs/canvas');
const dir = process.argv[2]; const { init } = await import(pathToFileURL(path.join(dir, 'film.js')));
const c = createCanvas(1080, 1920); const film = await init(c, { mk: (w, h) => createCanvas(w, h), load: async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), img: f => loadImage(path.join(dir, f)) });
let bad = 0; for (let t = 0; t < film.duration; t += 1 / 30) { try { await film.renderAt(t); } catch (e) { bad++; if (bad < 8) console.log('ERR', t.toFixed(3), e.message); } }
console.log('swept', film.duration.toFixed(2), 'errors', bad);
