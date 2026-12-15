// lists word queries that match no word of their scene's line (typos in fx / W / k)
import { NC } from './fonts.mjs'; import { init } from './film.js';
const { createCanvas } = NC; const c = createCanvas(1080, 1920);
for (let n = 1; n <= 10; n++) { globalThis.WMISS = new Set(); const film = await init(c, { reel: n, mk: (w, h) => createCanvas(w, h), load: async () => { throw 0; } });
  for (let t = 0; t < film.duration; t += .25) await film.renderAt(t); console.log('reel', n, [...globalThis.WMISS].join(' | ') || 'ok'); }
