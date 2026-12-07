// node projects/security/mktiming.mjs → timing.json (hand-aligned segments, mapped through the voice speed-up)
import fs from 'node:fs';
import { SEGS, speed, VOICE_END } from './data.js';
const dir = new URL('.', import.meta.url).pathname;
const words = [], shots = [];
Object.values(SEGS).forEach((segs, i) => {
  shots.push(i ? +(speed(segs[0][0]) - 0.1).toFixed(3) : 0);
  segs.forEach(([a0, b0, txt]) => { const a = speed(a0), b = speed(b0); const ws = txt.split(/\s+/).filter(Boolean); const L = ws.reduce((s, x) => s + x.length + 1, 0); let acc = a;
    ws.forEach(x => { const d = (b - a) * (x.length + 1) / L; words.push({ w: x, start: +acc.toFixed(3), end: +(acc + d).toFixed(3) }); acc += d; }); });
});
fs.writeFileSync(dir + 'timing.json', JSON.stringify({ voice: 'voice-fast.mp3', duration: VOICE_END, end: VOICE_END + 1.8, shots, words }, null, 1));
console.log(Object.keys(SEGS).map((k, i) => k + ' ' + shots[i].toFixed(2)).join(' | '), '| end', (VOICE_END + 1.8).toFixed(2));
