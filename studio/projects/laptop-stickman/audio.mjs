// Procedural sound for the laptop stickman reel → two WAVs: music + market ambience, and the SFX.
//   node audio.mjs <events.json> <duration> <music.wav> <sfx.wav>
// Music: light, playful C-major loop (112 bpm): plucked chords, walking bass, soft kick, shaker, glockenspiel hook. Quieter under the outro whisper.
import fs from 'node:fs';
const [evFile, durS, musOut, sfxOut] = process.argv.slice(2);
const SR = 48000, dur = +durS, N = Math.ceil(dur * SR), TAU = Math.PI * 2;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const add = (B, t0, len, f) => { const s = Math.floor(t0 * SR); for (let i = 0; i < len * SR && s + i < N; i++) if (s + i >= 0) B[s + i] += f(i / SR, i); };
const EV = JSON.parse(fs.readFileSync(evFile, 'utf8')).sort((a, b) => a.t - b.t);
const cue = n => (EV.find(e => e.type === 'cue' && e.v === n) || { t: 1e9 }).t;
const OUTRO = cue('outro');
const M = new Float32Array(N);
{
  const BPM = 112, beat = 60 / BPM, bar = beat * 4, e8 = beat / 2;
  const CH = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];   // C Am F G
  const BASS = [[65.41, 98, 82.41, 98], [55, 82.41, 65.41, 82.41], [43.65, 65.41, 55, 65.41], [49, 73.42, 61.74, 73.42]];
  const GLOCK = [1046.5, 1318.5, 1568, 1318.5, 1174.7, 1046.5, 987.8, 1174.7];
  let amb1 = 0, amb2 = 0, sh = 0, shp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, bi = Math.floor(t / bar), ch = bi % 4, tb = t % beat, b4 = Math.floor(t / beat) % 4, t8 = t % e8, k8 = Math.floor(t / e8) % 8;
    const quiet = t >= OUTRO ? .45 : 1;
    let v = 0;
    // plucked chord on every 8th (ukulele-like): decaying harmonics
    const c = CH[ch]; const pf = c[k8 % 3] * (k8 % 2 ? 2 : 1);
    v += (Math.sin(TAU * pf * t) + .4 * Math.sin(TAU * pf * 2 * t) + .15 * Math.sin(TAU * pf * 3 * t)) * Math.exp(-t8 * 11) * .05;
    // bass on beats
    const bf = BASS[ch][b4]; v += (Math.sin(TAU * bf * t) + .3 * Math.sin(TAU * bf * 2 * t)) * Math.exp(-tb * 5) * .12;
    // soft kick on 1 and 3, snap on 2 and 4
    if (b4 % 2 === 0) v += Math.sin(TAU * (48 + 80 * Math.exp(-tb * 32)) * tb) * Math.exp(-tb * 12) * .25;
    const n = rnd(); sh = .6 * (sh + n - shp); shp = n;
    if (b4 % 2 === 1) v += sh * Math.exp(-tb * 28) * .09;
    v += sh * Math.exp(-t8 * 60) * .035;                       // shaker
    // glockenspiel hook every other bar
    if (bi % 2 === 1) { const g = GLOCK[k8], tg = t8; v += Math.sin(TAU * g * t) * Math.exp(-tg * 7) * .028; }
    v *= quiet;
    // market ambience: soft crowd murmur (band noise with slow swells)
    const a = rnd(); amb1 += .06 * (a - amb1); amb2 += .01 * (amb1 - amb2);
    v += (amb1 - amb2) * (1.1 + .5 * Math.sin(t * .7) + .3 * Math.sin(t * 2.3)) ;
    M[i] = v * Math.min(1, t / .05) * Math.min(1, (dur - t) / .08);
  }
  // distant market sounds: a scooter, a far horn
  for (let t = 3; t < dur - 2; t += 9.5) { add(M, t, 2.2, x => Math.sign(Math.sin(TAU * (95 + 12 * Math.sin(x * 3)) * x)) * .012 * Math.sin(Math.PI * x / 2.2)); }
  for (let t = 14; t < dur - 2; t += 21) add(M, t, .5, x => (Math.sin(TAU * 420 * x) + Math.sin(TAU * 530 * x)) * .018 * Math.min(1, x / .03) * Math.min(1, (.5 - x) / .1));
}
const S = new Float32Array(N);
const noiseBand = (a, b) => { let l1 = 0, l2 = 0; return () => { const n = rnd(); l1 += a * (n - l1); l2 += b * (n - l2); return l1 - l2; }; };
const T = {
  whoosh: t => { const nb = noiseBand(.25, .02); add(S, t - .22, .5, x => nb() * Math.sin(Math.PI * Math.min(1, x / .5)) ** 2 * .7); },
  tick: t => add(S, t, .05, x => Math.sin(TAU * 2400 * x) * Math.exp(-x * 120) * .06),
  pop: t => add(S, t, .12, x => Math.sin(TAU * (420 + 900 * x * 8) * x) * Math.exp(-x * 30) * .28),
  ding: t => [1760, 2637].forEach((f, k) => add(S, t + k * .01, 1, x => Math.sin(TAU * f * x) * Math.exp(-x * 5) * (.12 - k * .05))),
  sparkle: t => { for (let k = 0; k < 9; k++) { const f = 2400 + k * 380 + (k % 3) * 150; add(S, t + k * .04, .5, x => Math.sin(TAU * f * x) * Math.exp(-x * 9) * .04); } },
  flip: t => { const nb = noiseBand(.6, .1); for (const o of [0, .12, .22]) add(S, t + o, .12, x => nb() * Math.exp(-x * 30) * .45); },
  // comedy sting: trombone-ish "wah wah" down
  sting: t => [[311, 0], [293, .32], [277, .64], [262, .96]].forEach(([f, o], k) => add(S, t + o, k === 3 ? .9 : .32, x => { const fm = f * (1 + (k === 3 ? .02 * Math.sin(TAU * 6 * x) : 0));
    let y = 0; for (let h = 1; h < 7; h++) y += Math.sin(TAU * fm * h * x) / h; return y * .07 * Math.min(1, x / .03) * Math.min(1, ((k === 3 ? .9 : .32) - x) / .06); })),
  confetti: t => { T.pop(t); for (let k = 0; k < 26; k++) { const o = Math.abs(rnd()) * .9, f = 2000 + Math.abs(rnd()) * 3000; add(S, t + .05 + o, .12, x => Math.sin(TAU * f * x) * Math.exp(-x * 30) * .05); }
    [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => add(S, t + k * .07, .8, x => Math.sin(TAU * f * x) * Math.exp(-x * 4) * .06)); },
  'laugh-sting': t => [0, .14, .28].forEach(o => add(S, t + o, .12, x => Math.sin(TAU * (880 - 300 * x * 8) * x) * Math.exp(-x * 25) * .06)),
};
for (const e of EV) T[e.type]?.(e.t);
function wav(file, A) { const b = Buffer.alloc(44 + N * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.tanh(A[i]) * 30000), 44 + i * 2); fs.writeFileSync(file, b); }
wav(musOut, M); wav(sfxOut, S); console.log('audio', musOut, sfxOut, 'outro', OUTRO.toFixed(2));
