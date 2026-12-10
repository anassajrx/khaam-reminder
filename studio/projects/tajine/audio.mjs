// Procedural sound for «الطاجين تحت البحر» → two WAVs: the underscore (music) and the SFX.
//   node audio.mjs <events.json> <duration> <music.wav> <sfx.wav>
// SFX types: boom whoosh tick lock shatter muffle sonar buzz chime ding swoosh
import fs from 'node:fs';
const [evFile, durS, musOut, sfxOut] = process.argv.slice(2);
const SR = 48000, dur = +durS, N = Math.ceil(dur * SR);
let seed = 99; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const add = (B, t0, len, f) => { const s = Math.floor(t0 * SR); for (let i = 0; i < len * SR && s + i < N; i++) if (s + i >= 0) B[s + i] += f(i / SR); };
const TAU = Math.PI * 2;

// ---- underscore: dark drone (D minor), sub pulse, filtered "underwater" rumble, high shimmer; builds over time
const M = new Float32Array(N);
{ const notes = [36.71, 55.0, 73.42, 110.0]; let lp = 0, lp2 = 0;
  for (let i = 0; i < N; i++) { const t = i / SR, build = Math.min(1, 0.55 + t / 60);
    let v = 0; notes.forEach((f, k) => { v += Math.sin(TAU * f * t + Math.sin(t * .3 + k)) * (k ? .12 : .22) + Math.sin(TAU * f * 1.006 * t) * (k ? .08 : .1); });
    const n = rnd(); lp += .015 * (n - lp); lp2 += .03 * (lp - lp2);                      // deep rumble
    const pulse = Math.exp(-((t % 1.0)) * 6) * Math.sin(TAU * 42 * t) * .35;             // 60 bpm heartbeat sub
    const shimmer = Math.sin(TAU * 1760 * t) * Math.sin(TAU * .25 * t) ** 8 * .015;
    M[i] = (v * .55 + lp2 * 3.2 + pulse * build + shimmer) * Math.min(1, t / .05); } }

// ---- SFX
const S = new Float32Array(N);
const T = {
  boom: t => { add(S, t, 2.2, x => (Math.sin(TAU * (34 + 60 * Math.exp(-x * 5)) * x) * .9 + rnd() * .25 * Math.exp(-x * 9)) * Math.exp(-x * 1.8) * .9); },
  whoosh: t => { let a = 0, b = 0; add(S, t - .25, .7, x => { a += (.02 + .35 * Math.min(1, x / .35)) * (rnd() - a); b += .5 * (a - b); const e = Math.sin(Math.PI * Math.min(1, x / .7)) ** 2; return (a - b) * e * 1.4; }); },
  swoosh: t => { let a = 0; add(S, t - .1, .3, x => { a += .4 * (rnd() - a); return a * Math.sin(Math.PI * x / .3) ** 2 * .5; }); },
  tick: t => add(S, t, .025, x => Math.sin(TAU * 3200 * x) * Math.exp(-x * 220) * .25),
  lock: t => { add(S, t, .05, x => rnd() * Math.exp(-x * 120) * .6); add(S, t + .045, .12, x => Math.sin(TAU * 900 * x) * Math.exp(-x * 60) * .35); add(S, t, .5, x => Math.sin(TAU * 55 * x) * Math.exp(-x * 9) * .5); },
  shatter: t => { for (let k = 0; k < 26; k++) { const o = Math.abs(rnd()) * .5, f = 2500 + Math.abs(rnd()) * 5000; add(S, t + o, .09, x => Math.sin(TAU * f * x) * Math.exp(-x * 60) * .09); } add(S, t, .4, x => rnd() * Math.exp(-x * 14) * .3); },
  muffle: t => { let a = 0; add(S, t, 1.6, x => { a += .01 * (rnd() - a); return a * 6 * Math.sin(Math.PI * x / 1.6); }); },
  sonar: t => add(S, t, 1.8, x => Math.sin(TAU * 1180 * x) * Math.exp(-x * 2.6) * .22 * (1 + .3 * Math.sin(TAU * 6 * x))),
  buzz: t => add(S, t, .32, x => Math.sign(Math.sin(TAU * 110 * x)) * .12 * Math.exp(-x * 4)),
  chime: t => [1046.5, 1318.5, 1568, 2093].forEach((f, k) => add(S, t + k * .06, 1.4, x => Math.sin(TAU * f * x) * Math.exp(-x * 3.2) * .12)),
  ding: t => add(S, t, 1.2, x => (Math.sin(TAU * 1568 * x) + .4 * Math.sin(TAU * 3136 * x)) * Math.exp(-x * 4) * .2),
};
for (const e of JSON.parse(fs.readFileSync(evFile, 'utf8'))) T[e.type]?.(e.t);

function wav(file, A, gain) { const b = Buffer.alloc(44 + N * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.tanh(A[i] * gain) * 30000), 44 + i * 2); fs.writeFileSync(file, b); }
wav(musOut, M, 1.0); wav(sfxOut, S, 1.1); console.log('audio', musOut, sfxOut);
