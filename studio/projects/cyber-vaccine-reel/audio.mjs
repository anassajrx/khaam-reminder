// Procedural sound for the find-skills reel → music.wav (upbeat) and sfx.wav (from the film's events). No noise beds.
//   node audio.mjs <events.json> <duration> <music.wav> <sfx.wav>
// Music: C major pop groove at 120 bpm (C G Am F): kick on every beat, clap on 2 and 4, short closed hat on the off-beats,
// bouncy bass, bright pluck arpeggio and a soft pad.
import fs from 'node:fs';
const [evFile, durS, musOut, sfxOut] = process.argv.slice(2);
const SR = 48000, dur = +durS, N = Math.ceil(dur * SR), TAU = Math.PI * 2;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const add = (B, t0, len, f) => { const s = Math.floor(t0 * SR); for (let i = 0; i < len * SR && s + i < N; i++) if (s + i >= 0) B[s + i] += f(i / SR, i); };
const EV = JSON.parse(fs.readFileSync(evFile, 'utf8')).sort((a, b) => a.t - b.t);
const M = new Float32Array(N);
{ const BPM = 120, beat = 60 / BPM, bar = beat * 4;
  const CH = [[261.63, 329.63, 392], [246.94, 293.66, 392], [220, 261.63, 329.63], [220, 261.63, 349.23]];
  const BASS = [65.41, 49, 55, 43.65];
  const ARP = [[523.25, 659.25, 783.99, 1046.5], [493.88, 587.33, 783.99, 987.77], [440, 523.25, 659.25, 880], [440, 523.25, 698.46, 880]];
  let lp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, ch = Math.floor(t / bar) % 4, tq = t % beat, b = Math.floor(t / beat) % 4, k16 = Math.floor(t / (beat / 4)) % 16, t16 = t % (beat / 4), t8 = t % (beat / 2), off = Math.floor(t / (beat / 2)) % 2;
    let p = 0; for (const f of CH[ch]) p += Math.sin(TAU * f * t) + .3 * Math.sin(TAU * f * 2.002 * t);
    lp += .05 * (p - lp); let v = lp * .03;
    v += Math.sin(TAU * (50 + 90 * Math.exp(-tq * 40)) * tq) * Math.exp(-tq * 9) * .5;                                   // kick
    if (b % 2 === 1) { const n = rnd(); v += n * Math.exp(-tq * 28) * .16 + Math.sin(TAU * 190 * tq) * Math.exp(-tq * 30) * .1; } // clap
    if (off) v += Math.sin(TAU * 9100 * t) * Math.sin(TAU * 6300 * t) * Math.exp(-t8 * 90) * .03;                          // hat
    const bp = [0, 0, 1, 0, 0, 1, 0, 1][Math.floor(t / (beat / 2)) % 8]; const bf = BASS[ch] * (bp ? 2 : 1);
    v += (Math.sin(TAU * bf * t) + .3 * Math.sin(TAU * bf * 2 * t)) * Math.exp(-t8 * 6) * Math.min(1, t8 / .004) * .16;   // bass
    const af = ARP[ch][k16 % 4]; v += (Math.sin(TAU * af * t) + .3 * Math.sin(TAU * af * 3 * t)) * Math.exp(-t16 * 14) * Math.min(1, t16 / .003) * .035; // pluck
    M[i] = v * Math.min(1, t / .25) * Math.min(1, (dur - t) / .4);
  }
}
const S = new Float32Array(N);
const noiseBand = (a, b) => { let l1 = 0, l2 = 0; return () => { const n = rnd(); l1 += a * (n - l1); l2 += b * (n - l2); return l1 - l2; }; };
const T = {
  whoosh: t => { const nb = noiseBand(.3, .02); add(S, t - .2, .42, x => nb() * Math.sin(Math.PI * Math.min(1, x / .42)) ** 2 * .42); },
  tick: t => add(S, t, .05, x => Math.sin(TAU * 2400 * x) * Math.exp(-x * 120) * .05),
  tap: t => { for (let k = 0; k < 3; k++) add(S, t + k * .09, .03, x => Math.sin(TAU * 1500 * x) * Math.exp(-x * 220) * .22); },
  ping: t => [1568, 2093].forEach((f, k) => add(S, t + k * .06, .45, x => Math.sin(TAU * f * x) * Math.exp(-x * 9) * .11)),
  pop: t => add(S, t, .12, x => Math.sin(TAU * (420 + 900 * x * 8) * x) * Math.exp(-x * 30) * .26),
  ding: t => [1760, 2637].forEach((f, k) => add(S, t + k * .01, 1, x => Math.sin(TAU * f * x) * Math.exp(-x * 5) * (.14 - k * .05))),
  click: t => { add(S, t, .03, x => Math.sin(TAU * 3200 * x) * Math.exp(-x * 260) * .26); add(S, t + .012, .04, x => Math.sin(TAU * 1700 * x) * Math.exp(-x * 200) * .16); },
  boom: t => { const nb = noiseBand(.05, .005); add(S, t, 1.1, x => (Math.sin(TAU * (48 + 60 * Math.exp(-x * 9)) * x) * .5 + nb() * .4) * Math.exp(-x * 3.5) * Math.min(1, x / .004)); },
  slam: t => { const nb = noiseBand(.3, .03); add(S, t, .4, x => (Math.sin(TAU * (90 + 80 * Math.exp(-x * 30)) * x) * .45 + nb() * .4) * Math.exp(-x * 14)); },
  thud: t => add(S, t, .35, x => Math.sin(TAU * (70 + 90 * Math.exp(-x * 25)) * x) * Math.exp(-x * 13) * .5),
  stamp: t => { T.thud(t); T.slam(t); const nb = noiseBand(.5, .08); add(S, t, .08, x => nb() * Math.exp(-x * 60) * .4); },
  crash: t => { T.slam(t); const nb = noiseBand(.7, .15); for (let k = 0; k < 9; k++) { const o = .03 + k * .05 + Math.abs(rnd()) * .04; add(S, t + o, .09, x => nb() * Math.exp(-x * 40) * .22); } },
  count: t => { for (let k = 0; k < 14; k++) add(S, t + k * .07, .04, x => Math.sin(TAU * (1800 + k * 80) * x) * Math.exp(-x * 140) * .07); },
  sparkle: t => { for (let k = 0; k < 9; k++) { const f = 2400 + k * 380 + (k % 3) * 150; add(S, t + k * .04, .5, x => Math.sin(TAU * f * x) * Math.exp(-x * 9) * .045); } },
  type: t => { for (let k = 0; k < 6; k++) { const o = k * .075 + Math.abs(rnd()) * .025, f = 2800 + Math.abs(rnd()) * 1400; add(S, t + o, .025, x => Math.sin(TAU * f * x) * Math.exp(-x * 320) * .16); } },
  buzz: t => add(S, t, .35, x => { let y = 0; for (let h = 1; h < 9; h++) y += Math.sin(TAU * 110 * h * x) / h; return y * .08 * Math.min(1, x / .01) * Math.min(1, (.35 - x) / .03); }),
  laugh: t => { const nb = noiseBand(.5, .05); for (let k = 0; k < 3; k++) add(S, t + k * .13, .12, x => nb() * Math.sin(Math.PI * x / .12) * .26 * (1 - k * .2)); },   // "pfff" puffs
  pat: t => { for (let k = 0; k < 2; k++) add(S, t + k * .14, .08, x => Math.sin(TAU * (160 + 60 * Math.exp(-x * 40)) * x) * Math.exp(-x * 35) * .3); },
  grab: t => { const nb = noiseBand(.6, .1); add(S, t, .14, x => nb() * Math.exp(-x * 25) * .3); T.click(t + .08); },
  rise: t => add(S, t, .9, x => Math.sin(TAU * (300 * x + 900 * x * x / .9 * .5) ) * Math.sin(Math.PI * x / .9) * .07),
  snap: t => { add(S, t, .05, x => Math.sin(TAU * 2100 * x) * Math.exp(-x * 160) * .25); add(S, t + .01, .12, x => Math.sin(TAU * (300 + 400 * x) * x) * Math.exp(-x * 30) * .2); },
  scroll: t => { for (let k = 0; k < 10; k++) add(S, t + k * .08, .02, x => Math.sin(TAU * 3500 * x) * Math.exp(-x * 300) * .1); },
  swipe: t => { const nb = noiseBand(.4, .04); add(S, t, .35, x => nb() * Math.sin(Math.PI * x / .35) * .45); },
};
const miss = new Set(); for (const e of EV) { if (T[e.type]) T[e.type](e.t); else if (e.type !== 'cue') miss.add(e.type); }
function wav(file, A) { const b = Buffer.alloc(44 + N * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.tanh(A[i]) * 30000), 44 + i * 2); fs.writeFileSync(file, b); }
wav(musOut, M); wav(sfxOut, S); console.log('audio', EV.length, 'events', miss.size ? 'MISSING ' + [...miss].join(',') : 'all sounds known');
