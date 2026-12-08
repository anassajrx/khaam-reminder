// Punchy upbeat beat → WAV. node beat.mjs <duration> <out.wav>   (120 bpm: four-on-the-floor kick, claps on 2&4, 16th hats, synth bass, stab chords)
import fs from 'node:fs';
const [durS, out] = process.argv.slice(2); const SR = 44100, dur = +durS, N = Math.ceil(dur * SR); const L = new Float32Array(N);
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; };
const add = (t0, len, fn) => { const s = Math.floor(t0 * SR); for (let i = 0; i < len * SR && s + i < N; i++) if (s + i >= 0) L[s + i] += fn(i / SR); };
const hz = m => 440 * Math.pow(2, (m - 69) / 12), beat = 60 / 120, bar = beat * 4;
const BASS = [33, 33, 36, 31], CH = [[57, 60, 64], [57, 60, 64], [60, 64, 67], [55, 59, 62]];
for (let b = 0, t = 0; t < dur; b++, t += bar) {
  for (let k = 0; k < 4; k++) { const tb = t + k * beat;
    add(tb, 0.4, x => 0.55 * Math.sin(2 * Math.PI * (45 + 120 * Math.exp(-x * 30)) * x) * Math.exp(-x * 7));          // kick
    if (k % 2) { let lp = 0; add(tb, 0.22, x => { lp += 0.5 * (rnd() - lp); return 0.22 * lp * (Math.exp(-x * 18) + 0.6 * Math.exp(-Math.max(0, x - 0.012) * 22) * (x > 0.012)); }); } // clap
    for (let s = 0; s < 4; s++) { let hp = 0, pv = 0; const acc = s === 2 ? 0.09 : 0.045; add(tb + s * beat / 4, 0.05, x => { const n = rnd(); hp = 0.5 * (hp + n - pv); pv = n; return acc * hp * Math.exp(-x * 70); }); }
    // offbeat synth bass
    const f = hz(BASS[b % 4]); add(tb + beat / 2, beat / 2, x => 0.2 * Math.tanh(3 * Math.sin(2 * Math.PI * f * x)) * Math.exp(-x * 5) * Math.min(1, x / 0.005));
  }
  // short chord stabs
  for (const off of [0, 1.5, 2.5]) CH[b % 4].forEach(m => add(t + off * beat, 0.25, x => 0.035 * (Math.sin(2 * Math.PI * hz(m) * x) + 0.4 * Math.sin(4 * Math.PI * hz(m) * x)) * Math.exp(-x * 10)));
}
for (let i = 0; i < N; i++) { const t = i / SR; L[i] *= Math.min(1, t / 0.05, (dur - t) / 0.8); }
const pcm = Buffer.alloc(44 + N * 2);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + N * 2, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round(Math.tanh(L[i] * 1.3) * 30000), 44 + i * 2);
fs.writeFileSync(out, pcm); console.log('beat', out);
