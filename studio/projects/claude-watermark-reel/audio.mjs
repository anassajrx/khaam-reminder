// Procedural sound for the Skydive reel (from the mute-keyboard kit) → two WAVs: light playful music and the SFX (pops, clicks, whooshes, boing, snore).
//   node audio.mjs <events.json> <duration> <music.wav> <sfx.wav>
// Music: calm C-major underscore (80 bpm): warm pad, soft kalimba plucks, round bass; no noise beds. Quieter under the outro whisper.
import fs from 'node:fs';
const [evFile, durS, musOut, sfxOut] = process.argv.slice(2);
const SR = 48000, dur = +durS, N = Math.ceil(dur * SR), TAU = Math.PI * 2;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const add = (B, t0, len, f) => { const s = Math.floor(t0 * SR); for (let i = 0; i < len * SR && s + i < N; i++) if (s + i >= 0) B[s + i] += f(i / SR, i); };
const EV = JSON.parse(fs.readFileSync(evFile, 'utf8')).sort((a, b) => a.t - b.t);
const cue = n => (EV.find(e => e.type === 'cue' && e.v === n) || { t: 1e9 }).t;
const OUTRO = cue('outro');
const M = new Float32Array(N);
{ // calm underscore, no noise at all: warm sine pad, soft kalimba plucks, round sub bass (C Am F G, 80 bpm)
  const BPM = 104, beat = 60 / BPM, bar = beat * 4;
  const CH = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];
  const BASS = [65.41, 55, 43.65, 49];
  const MEL = [[523.25, 659.25, 783.99, 659.25], [523.25, 659.25, 880, 659.25], [523.25, 698.46, 880, 698.46], [493.88, 587.33, 783.99, 587.33]];
  let lp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, bi = Math.floor(t / bar), ch = bi % 4, tb = t % bar, k = Math.floor(t / (beat / 2)) % 4, tk = t % (beat / 2);
    const quiet = 1;
    const env = Math.min(1, tb / .9) * Math.min(1, (bar - tb) / .6 + .35);
    let p = 0; for (const f of CH[ch]) p += Math.sin(TAU * f * t) + .25 * Math.sin(TAU * f * 2 * t + .3) + .12 * Math.sin(TAU * f * .5 * t);
    lp += .05 * (p - lp);
    let v = lp * .045 * env;
    v += Math.sin(TAU * BASS[ch] * t) * .09 * Math.min(1, tb / .4) * Math.min(1, (bar - tb) / .3 + .2);
    const f = MEL[ch][k]; v += (Math.sin(TAU * f * t) + .3 * Math.sin(TAU * f * 3 * t)) * Math.exp(-tk * 5.5) * Math.min(1, tk / .006) * .045;
    M[i] = v * quiet * Math.min(1, t / 1.2) * Math.min(1, (dur - t) / .6);
  }
}
const S = new Float32Array(N);
const noiseBand = (a, b) => { let l1 = 0, l2 = 0; return () => { const n = rnd(); l1 += a * (n - l1); l2 += b * (n - l2); return l1 - l2; }; };
const T = {
  whoosh: t => { const nb = noiseBand(.25, .02); add(S, t - .22, .5, x => nb() * Math.sin(Math.PI * Math.min(1, x / .5)) ** 2 * .35); },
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
  click: t => { add(S, t, .03, x => Math.sin(TAU * 3200 * x) * Math.exp(-x * 260) * .28); add(S, t + .012, .04, x => Math.sin(TAU * 1700 * x) * Math.exp(-x * 200) * .18); },
  boing: t => add(S, t, .55, x => Math.sin(TAU * (180 + 260 * Math.exp(-x * 7) * (1 + .25 * Math.sin(TAU * 14 * x))) * x) * Math.exp(-x * 4.5) * .3),
  snore: t => { const nb = noiseBand(.08, .01); add(S, t, 1.0, x => (nb() * 1.4 + Math.sin(TAU * 95 * x) * .25) * Math.sin(Math.PI * Math.min(1, x / 1.0)) ** 2 * .22); },
  key: t => { const f = 2600 + Math.abs(rnd()) * 1400; add(S, t, .04, x => Math.sin(TAU * f * x) * Math.exp(-x * 220) * .22); const nb = noiseBand(.9, .3); add(S, t, .03, x => nb() * Math.exp(-x * 260) * .5); },
  beep: t => add(S, t, .16, x => Math.sin(TAU * 1320 * x) * Math.min(1, x / .005) * Math.min(1, (.16 - x) / .02) * .09),
  lock: t => { add(S, t, .25, x => Math.sin(TAU * (520 - 300 * x) * x) * Math.exp(-x * 9) * .16); T.click(t + .12); },
  step: t => add(S, t, .1, x => Math.sin(TAU * 90 * x) * Math.exp(-x * 40) * .35),
  slide: t => { const nb = noiseBand(.35, .05); add(S, t, .45, x => nb() * Math.sin(Math.PI * x / .45) * .35); },
  robot: t => add(S, t, .8, x => (Math.sign(Math.sin(TAU * 110 * x)) * .5 + Math.sin(TAU * 55 * x)) * Math.min(1, x / .05) * Math.exp(-x * 2.5) * .06 * (1 + .5 * Math.sin(TAU * 8 * x))),
  hit: t => { add(S, t, .5, x => Math.sin(TAU * (90 - 40 * x) * x) * Math.exp(-x * 7) * .45); const nb = noiseBand(.5, .05); add(S, t, .2, x => nb() * Math.exp(-x * 20) * .4); },
  chop: t => { const nb = noiseBand(.8, .2); add(S, t, .12, x => nb() * Math.exp(-x * 30) * .5); add(S, t, .06, x => Math.sin(TAU * 1900 * x) * Math.exp(-x * 80) * .1); },
  rattle: t => { for (let k = 0; k < 10; k++) add(S, t + k * .045, .03, x => Math.sin(TAU * (700 + (k % 2) * 300) * x) * Math.exp(-x * 150) * .14); },
  scratch: t => { const nb = noiseBand(.6, .08); add(S, t, .55, x => { const sp = Math.sin(TAU * 7 * x); return (nb() * .6 + Math.sin(TAU * (300 + 900 * sp) * x) * .25) * Math.exp(-x * 3) * .55; }); },
  flash: t => { const nb = noiseBand(.3, .01); add(S, t - .3, .6, x => nb() * Math.pow(x / .6, 2) * .3); [880, 1318.5].forEach(f => add(S, t, 1.2, x => Math.sin(TAU * f * x) * Math.exp(-x * 3) * .05)); },
  sad: t => [[392, 0], [370, .22], [349, .44], [330, .66]].forEach(([f, o], k) => add(S, t + o, k === 3 ? .7 : .22, x => { let y = 0; for (let h = 1; h < 6; h++) y += Math.sin(TAU * f * h * x) / h; return y * .06 * Math.min(1, x / .02) * Math.min(1, ((k === 3 ? .7 : .22) - x) / .05); })),
  // short crowd cheer on a goal (1.3 s, no bed): band-passed noise swell + a few whistles
  cheer: t => { const nb = noiseBand(.35, .04); add(S, t, 1.4, x => nb() * Math.min(1, x / .12) * Math.exp(-Math.max(0, x - .3) * 2.6) * .55);
    for (let k = 0; k < 3; k++) add(S, t + .1 + k * .18, .25, x => Math.sin(TAU * (2600 + k * 300 + 400 * Math.sin(TAU * 9 * x)) * x) * Math.exp(-x * 9) * .03); },
  // digital glitch: stuttering square bursts
  glitch: t => { for (let k = 0; k < 7; k++) { const f = 120 + Math.abs(rnd()) * 900; add(S, t - .2 + k * .06, .05, x => Math.sign(Math.sin(TAU * f * x)) * .09 * (1 - x / .05)); } },
  'laugh-sting': t => [0, .14, .28].forEach(o => add(S, t + o, .12, x => Math.sin(TAU * (880 - 300 * x * 8) * x) * Math.exp(-x * 25) * .06)),
};
for (const e of EV) T[e.type]?.(e.t);
function wav(file, A) { const b = Buffer.alloc(44 + N * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.tanh(A[i]) * 30000), 44 + i * 2); fs.writeFileSync(file, b); }
wav(musOut, M); wav(sfxOut, S); console.log('audio', musOut, sfxOut, 'outro', OUTRO.toFixed(2));
