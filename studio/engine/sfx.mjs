// Procedural sound design → WAV. node engine/sfx.mjs <events.json> <duration> <out.wav>
// events: [{t, type}] with type in whoosh | pop | click | alert | ding | slam | beam
import fs from 'node:fs';
const [evFile, durS, out] = process.argv.slice(2);
const SR = 48000, dur = +durS, N = Math.ceil(dur * SR); const buf = new Float32Array(N);
let seed = 12345; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; };
const add = (t0, len, f) => { const s = Math.floor(t0 * SR); for (let i = 0; i < len * SR && s + i < N; i++) if (s + i >= 0) buf[s + i] += f(i / SR); };
// café bed: low murmur (filtered noise with slow swell) + random cup/spoon clinks
let lp = 0, lp2 = 0;
for (let i = 0; i < N; i++) { const n = rnd(); lp += 0.02 * (n - lp); lp2 += 0.05 * (lp - lp2); const sw = 0.7 + 0.3 * Math.sin(i / SR * 0.7) * Math.sin(i / SR * 1.3); buf[i] += lp2 * 1.6 * sw * 0.5; }
for (let t = 0.8; t < dur; t += 1.7 + Math.abs(rnd()) * 2.5) { const f = 2400 + Math.abs(rnd()) * 1800; add(t, 0.25, x => Math.sin(2 * Math.PI * f * x) * Math.exp(-x * 30) * 0.05); }
const S = {
  whoosh: t => { let a = 0; add(t - 0.12, 0.38, x => { const n = rnd(); const k = Math.min(1, x / 0.18) * Math.exp(-Math.max(0, x - 0.18) * 14); a += (0.05 + 0.4 * x) * (n - a); return a * k * 1.0; }); },
  pop: t => add(t, 0.14, x => Math.sin(2 * Math.PI * (520 + 900 * x) * x) * Math.exp(-x * 38) * 0.32),
  click: t => add(t, 0.03, x => rnd() * Math.exp(-x * 260) * 0.22),
  ding: t => add(t, 0.9, x => (Math.sin(2 * Math.PI * 1320 * x) + 0.5 * Math.sin(2 * Math.PI * 1980 * x)) * Math.exp(-x * 5) * 0.16),
  alert: t => { for (const d of [0, 0.16]) add(t + d, 0.12, x => Math.sign(Math.sin(2 * Math.PI * 880 * x)) * Math.exp(-x * 18) * 0.09); },
  slam: t => { add(t, 0.35, x => (Math.sin(2 * Math.PI * 90 * x) * 0.8 + rnd() * 0.4) * Math.exp(-x * 12) * 0.45); },
  beam: t => add(t, 1.1, x => Math.sin(2 * Math.PI * (300 + 900 * x) * x) * Math.min(1, x * 8) * Math.exp(-x * 2.6) * 0.14),
};
for (const e of JSON.parse(fs.readFileSync(evFile, 'utf8'))) S[e.type]?.(e.t);
// soft limiter + WAV
const pcm = Buffer.alloc(44 + N * 2);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + N * 2, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round(Math.tanh(buf[i] * 1.2) * 30000), 44 + i * 2);
fs.writeFileSync(out, pcm); console.log('sfx', out);
