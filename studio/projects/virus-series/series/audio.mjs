// Procedural sound for one virus reel → two WAVs: calm, slightly tense music and the SFX from the film's events.
//   node audio.mjs <events.json> <duration> <music.wav> <sfx.wav> [seed]
// Music: A minor underscore at 92 bpm (Am F C E): soft dark pad, pulsing sub bass, quiet pluck arpeggio, light hat ticks. No noise beds.
import fs from 'node:fs';
const [evFile, durS, musOut, sfxOut, seedS] = process.argv.slice(2);
const SR = 48000, dur = +durS, N = Math.ceil(dur * SR), TAU = Math.PI * 2;
let seed = +(seedS || 11) || 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const add = (B, t0, len, f) => { const s = Math.floor(t0 * SR); for (let i = 0; i < len * SR && s + i < N; i++) if (s + i >= 0) B[s + i] += f(i / SR, i); };
const EV = JSON.parse(fs.readFileSync(evFile, 'utf8')).sort((a, b) => a.t - b.t);
const M = new Float32Array(N);
{ const BPM = 92, beat = 60 / BPM, bar = beat * 4;
  const CH = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 261.63, 329.63], [207.65, 246.94, 329.63]];
  const BASS = [55, 43.65, 65.41, 41.2];
  const ARP = [[440, 523.25, 659.25, 523.25], [349.23, 440, 523.25, 440], [392, 523.25, 659.25, 523.25], [415.3, 493.88, 659.25, 493.88]];
  let lp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, ch = Math.floor(t / bar) % 4, tb = t % bar, tq = t % beat, k8 = Math.floor(t / (beat / 2)) % 4, t8 = t % (beat / 2);
    const env = Math.min(1, tb / 1.1) * Math.min(1, (bar - tb) / .7 + .4);
    let p = 0; for (const f of CH[ch]) p += Math.sin(TAU * f * t) + .2 * Math.sin(TAU * f * 2.003 * t + .7) + .15 * Math.sin(TAU * f * .5 * t);
    lp += .04 * (p - lp);
    let v = lp * .05 * env;
    v += Math.sin(TAU * BASS[ch] * t) * .11 * Math.exp(-tq * 3.2) * Math.min(1, tq / .01);           // pulsing sub, one per beat
    const f = ARP[ch][k8]; v += (Math.sin(TAU * f * t) + .25 * Math.sin(TAU * f * 2 * t)) * Math.exp(-t8 * 7) * Math.min(1, t8 / .005) * .03;
    if (k8 % 2 === 1) v += Math.sin(TAU * 7800 * t) * Math.sin(TAU * 5100 * t) * Math.exp(-t8 * 70) * .012; // soft off-beat tick
    M[i] = v * Math.min(1, t / 1.5) * Math.min(1, (dur - t) / .8);
  }
}
const S = new Float32Array(N);
const noiseBand = (a, b) => { let l1 = 0, l2 = 0; return () => { const n = rnd(); l1 += a * (n - l1); l2 += b * (n - l2); return l1 - l2; }; };
const T = {
  whoosh: t => { const nb = noiseBand(.25, .02); add(S, t - .22, .5, x => nb() * Math.sin(Math.PI * Math.min(1, x / .5)) ** 2 * .35); },
  tick: t => add(S, t, .05, x => Math.sin(TAU * 2400 * x) * Math.exp(-x * 120) * .06),
  pop: t => add(S, t, .12, x => Math.sin(TAU * (420 + 900 * x * 8) * x) * Math.exp(-x * 30) * .24),
  ding: t => [1760, 2637].forEach((f, k) => add(S, t + k * .01, 1, x => Math.sin(TAU * f * x) * Math.exp(-x * 5) * (.12 - k * .05))),
  click: t => { add(S, t, .03, x => Math.sin(TAU * 3200 * x) * Math.exp(-x * 260) * .26); add(S, t + .012, .04, x => Math.sin(TAU * 1700 * x) * Math.exp(-x * 200) * .16); },
  flip: t => { const nb = noiseBand(.6, .1); for (const o of [0, .12, .22]) add(S, t + o, .12, x => nb() * Math.exp(-x * 30) * .4); },
  boom: t => { const nb = noiseBand(.05, .005); add(S, t, 1.4, x => (Math.sin(TAU * (48 + 60 * Math.exp(-x * 9)) * x) * .55 + nb() * .5) * Math.exp(-x * 3.2) * Math.min(1, x / .004)); },
  slam: t => { const nb = noiseBand(.3, .03); add(S, t, .4, x => (Math.sin(TAU * (90 + 80 * Math.exp(-x * 30)) * x) * .45 + nb() * .4) * Math.exp(-x * 14)); },
  thud: t => add(S, t, .35, x => Math.sin(TAU * (70 + 90 * Math.exp(-x * 25)) * x) * Math.exp(-x * 13) * .45),
  stamp: t => { T.thud(t); const nb = noiseBand(.5, .08); add(S, t, .08, x => nb() * Math.exp(-x * 60) * .35); },
  alarm: t => { for (let k = 0; k < 3; k++) add(S, t + k * .42, .34, x => { const f = 880 + 220 * (x < .17 ? 0 : 1); let y = 0; for (let h = 1; h < 6; h += 2) y += Math.sin(TAU * f * h * x) / h;
    return y * .07 * Math.min(1, x / .01) * Math.min(1, (.34 - x) / .02); }); },
  glitch: t => { for (let k = 0; k < 7; k++) { const o = k * .035 + Math.abs(rnd()) * .02, f = 300 + Math.abs(rnd()) * 2400, sq = Math.abs(rnd()) > .5;
    add(S, t + o, .03, x => (sq ? Math.sign(Math.sin(TAU * f * x)) : rnd()) * .09); } },
  count: t => { for (let k = 0; k < 10; k++) add(S, t + k * .075, .04, x => Math.sin(TAU * (2000 + k * 90) * x) * Math.exp(-x * 140) * .06); },
  coin: t => [[988, 0], [1319, .07]].forEach(([f, o]) => add(S, t + o, o ? .45 : .08, x => Math.sign(Math.sin(TAU * f * x)) * .045 * Math.exp(-x * (o ? 6 : 20)))),
  buzz: t => add(S, t, .45, x => { let y = 0; for (let h = 1; h < 9; h++) y += Math.sin(TAU * 110 * h * x) / h; return y * .09 * Math.min(1, x / .01) * Math.min(1, (.45 - x) / .03); }),
  switch: t => { add(S, t, .025, x => Math.sin(TAU * 4200 * x) * Math.exp(-x * 300) * .22); add(S, t + .05, .03, x => Math.sin(TAU * 2600 * x) * Math.exp(-x * 260) * .18); },
  type: t => { for (let k = 0; k < 6; k++) { const o = k * .085 + Math.abs(rnd()) * .025, f = 2800 + Math.abs(rnd()) * 1400; add(S, t + o, .025, x => Math.sin(TAU * f * x) * Math.exp(-x * 320) * .14); } },
  spin: t => add(S, t, .7, x => Math.sin(TAU * (300 + 900 * x) * x + 4 * Math.sin(TAU * 18 * x)) * Math.sin(Math.PI * x / .7) * .08),
  crash: t => { T.slam(t); const nb = noiseBand(.7, .15); for (let k = 0; k < 9; k++) { const o = .03 + k * .05 + Math.abs(rnd()) * .04; add(S, t + o, .09, x => nb() * Math.exp(-x * 40) * .22); }
    add(S, t, 1.2, x => Math.sin(TAU * 3100 * x) * Math.sin(TAU * 4700 * x) * Math.exp(-x * 4) * .04); },
  sparkle: t => { for (let k = 0; k < 9; k++) { const f = 2400 + k * 380 + (k % 3) * 150; add(S, t + k * .04, .5, x => Math.sin(TAU * f * x) * Math.exp(-x * 9) * .04); } },
};
const miss = new Set(); for (const e of EV) { if (T[e.type]) T[e.type](e.t); else if (e.type !== 'cue') miss.add(e.type); }
function wav(file, A) { const b = Buffer.alloc(44 + N * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.tanh(A[i]) * 30000), 44 + i * 2); fs.writeFileSync(file, b); }
wav(musOut, M); wav(sfxOut, S); console.log('audio', EV.length, 'events', miss.size ? 'MISSING ' + [...miss].join(',') : 'all sounds known');
