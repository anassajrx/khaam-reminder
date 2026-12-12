// Procedural sound for the Claude Duet reel → two WAVs: the underscore (music) and the SFX.
//   node audio.mjs <events.json> <duration> <music.wav> <sfx.wav>
// Music follows the 'cue' events: beat (kick + sub), hats, riser (into line 11), drop (the whisper: almost nothing), return, outro.
import fs from 'node:fs';
const [evFile, durS, musOut, sfxOut] = process.argv.slice(2);
const SR = 48000, dur = +durS, N = Math.ceil(dur * SR), TAU = Math.PI * 2;
let seed = 99; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const add = (B, t0, len, f) => { const s = Math.floor(t0 * SR); for (let i = 0; i < len * SR && s + i < N; i++) if (s + i >= 0) B[s + i] += f(i / SR, i); };
const EV = JSON.parse(fs.readFileSync(evFile, 'utf8')).sort((a, b) => a.t - b.t);
const cue = n => (EV.find(e => e.type === 'cue' && e.v === n) || { t: 1e9 }).t;
const C = { beat: cue('beat'), hats: cue('hats'), riser: cue('riser'), drop: cue('drop'), ret: cue('return'), outro: cue('outro') };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => clamp((t - a) / (b - a));

// ---------------- music: A minor, 100 bpm (bar = 2.4 s): Am F C G ----------------
const M = new Float32Array(N);
{
  const BPM = 100, beat = 60 / BPM, bar = beat * 4;
  const PAD = [[110, 130.81, 164.81], [87.31, 110, 130.81], [130.81, 164.81, 196], [98, 123.47, 146.83]], BASS = [55, 43.65, 65.41, 49];
  let lpP = 0, lpN = 0, hpN = 0, prevN = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, ch = Math.floor(t / bar) % 4, tb = t % bar, env = Math.min(1, tb / .35) * Math.min(1, (bar - tb) / .25 + .2);
    const inDrop = t >= C.drop && t < C.ret, build = clamp((t - C.beat) / Math.max(1, C.drop - C.beat));
    // pad: soft saw (6 harmonics), brighter as it builds; near silent in the drop
    const bright = .35 + .4 * build + (t >= C.outro ? .25 : 0);
    let p = 0; for (const f of PAD[ch]) for (const d of [1, 1.004]) { let hb = 1; for (let h = 1; h <= 6; h++) { p += Math.sin(TAU * f * d * h * t) * hb / h; hb *= bright; } }
    lpP += .08 * (p - lpP);
    const padAmt = inDrop ? .18 : (t < C.beat ? .5 : .42 + .25 * build) * (t >= C.outro ? 1.1 : 1);
    let v = lpP * .05 * padAmt * env;
    // sub drone always there (the whisper keeps only this)
    v += Math.sin(TAU * BASS[ch] * t) * (inDrop ? .1 : .06) * env;
    const on = t >= C.beat && !inDrop, tbeat = t % beat, bi = Math.floor(t / beat) % 4;
    if (on) {
      // kick (half-time after the return), sub bass that follows it
      const half = t >= C.ret && t < C.outro; if (!half || bi % 2 === 0) v += Math.sin(TAU * (45 + 90 * Math.exp(-tbeat * 30)) * tbeat) * Math.exp(-tbeat * 9) * (.32 + .12 * build);
      v += Math.sin(TAU * BASS[ch] * t + Math.sin(TAU * BASS[ch] * 2 * t) * .6) * .12 * Math.exp(-tbeat * 3) * (.6 + .4 * build);
      // clap on 2 and 4
      const n = rnd(); hpN = .7 * (hpN + n - prevN); prevN = n;
      if (bi % 2 === 1 && build > .15) v += hpN * Math.exp(-tbeat * 22) * .08 * build;
      // hats: 8ths
      const t8 = t % (beat / 2); if (t >= C.hats && !(half)) v += hpN * Math.exp(-t8 * 70) * .035 * (.6 + .6 * build);
    }
    // riser into line 11
    if (t >= C.riser && t < C.drop) { const r = seg(t, C.riser, C.drop); lpN += (.02 + .3 * r) * (rnd() - lpN); v += lpN * r * r * .22 + Math.sin(TAU * (200 + 700 * r * r) * t) * r * r * .03; }
    // shimmer on the drop
    if (inDrop) v += Math.sin(TAU * 1760 * t) * Math.sin(TAU * .5 * t) ** 6 * .012;
    M[i] = v * Math.min(1, t / .02) * Math.min(1, (dur - t) / .05);
  }
}

// ---------------- SFX ----------------
const S = new Float32Array(N);
const noiseBand = (a, b) => { let l1 = 0, l2 = 0; return () => { const n = rnd(); l1 += a * (n - l1); l2 += b * (n - l2); return l1 - l2; }; };
const T = {
  boom: t => add(S, t, 2.2, x => (Math.sin(TAU * (32 + 70 * Math.exp(-x * 6)) * x) * .95 + rnd() * .3 * Math.exp(-x * 10)) * Math.exp(-x * 1.9) * .9),
  hit: t => add(S, t, .5, x => (Math.sin(TAU * (50 + 80 * Math.exp(-x * 25)) * x) * .7 + rnd() * .4 * Math.exp(-x * 30)) * Math.exp(-x * 7) * .6),
  whoosh: t => { const nb = noiseBand(.25, .02); add(S, t - .25, .7, x => nb() * Math.sin(Math.PI * Math.min(1, x / .7)) ** 2 * 1.3); },
  swoosh: t => { const nb = noiseBand(.4, .05); add(S, t - .12, .32, x => nb() * Math.sin(Math.PI * x / .32) ** 2 * .7); },
  tick: t => add(S, t, .025, x => Math.sin(TAU * 3200 * x) * Math.exp(-x * 220) * .22),
  key: t => add(S, t, .03, x => rnd() * Math.exp(-x * 260) * .12),
  click: t => { add(S, t, .03, x => rnd() * Math.exp(-x * 300) * .3); add(S, t, .06, x => Math.sin(TAU * 1800 * x) * Math.exp(-x * 90) * .18); },
  pop: t => add(S, t, .14, x => Math.sin(TAU * (500 + 700 * x * 8) * x) * Math.exp(-x * 30) * .22),
  thud: t => add(S, t, .35, x => Math.sin(TAU * (70 + 60 * Math.exp(-x * 30)) * x) * Math.exp(-x * 14) * .55),
  coin: t => { const f = 3800 + (t * 997 % 1) * 900; add(S, t, .4, x => (Math.sin(TAU * f * x) + .5 * Math.sin(TAU * f * 1.48 * x)) * Math.exp(-x * 14) * .06); },
  register: t => { add(S, t, .12, x => rnd() * Math.exp(-x * 40) * .25 * (Math.sin(TAU * 60 * x) > 0 ? 1 : .4));            // drawer + lever
    add(S, t + .1, 1.4, x => (Math.sin(TAU * 2637 * x) + .7 * Math.sin(TAU * 3951 * x) + .3 * Math.sin(TAU * 5274 * x)) * Math.exp(-x * 4.2) * .16);   // the bell
    add(S, t + .1, .25, x => rnd() * Math.exp(-x * 30) * .08); },
  error: t => add(S, t, .36, x => (Math.sign(Math.sin(TAU * 140 * x)) * .6 + Math.sign(Math.sin(TAU * 147 * x)) * .4) * .1 * Math.exp(-x * 3.5) * (x < .14 || x > .2 ? 1 : 0)),
  buzz: t => add(S, t, .5, x => Math.sin(TAU * 165 * x) * (.6 + .4 * Math.sign(Math.sin(TAU * 28 * x))) * .26 * Math.sin(Math.PI * x / .5) ** .4),
  rise: t => [523.25, 659.25, 783.99].forEach((f, k) => add(S, t + k * .12, 1.6, x => Math.sin(TAU * f * 2 * x) * Math.sin(Math.PI * x / 1.6) * .03)),
  'chime-s': t => [1318.5, 1975.5].forEach((f, k) => add(S, t + k * .07, 1.1, x => Math.sin(TAU * f * x) * Math.exp(-x * 4) * .07)),
  chime: t => [1046.5, 1318.5, 1568, 2093].forEach((f, k) => add(S, t + k * .06, 1.4, x => Math.sin(TAU * f * x) * Math.exp(-x * 3.2) * .11)),
  stamp: t => { add(S, t, .3, x => Math.sin(TAU * (60 + 40 * Math.exp(-x * 40)) * x) * Math.exp(-x * 16) * .7); add(S, t, .08, x => rnd() * Math.exp(-x * 50) * .35); },
  bell: t => [0, .22].forEach(o => add(S, t + o, .9, x => (Math.sin(TAU * 1568 * x) + .4 * Math.sin(TAU * 3136 * x)) * Math.exp(-x * 5) * .14)),
  sub: t => add(S, t, 2.5, x => Math.sin(TAU * (40 + 25 * Math.exp(-x * 2)) * x) * Math.exp(-x * 1.2) * .5),
  dissolve: t => { for (let k = 0; k < 30; k++) { const o = Math.abs(rnd()) * 1.1, f = 1800 + Math.abs(rnd()) * 3200; add(S, t + o, .25, x => Math.sin(TAU * f * x) * Math.exp(-x * 18) * .04); }
    const nb = noiseBand(.5, .1); add(S, t, 1.3, x => nb() * Math.sin(Math.PI * x / 1.3) * .12); },
  flip: t => { const nb = noiseBand(.6, .1); add(S, t, .18, x => nb() * Math.exp(-x * 25) * .5); },
};
for (const e of EV) T[e.type]?.(e.t);

function wav(file, A, gain) { const b = Buffer.alloc(44 + N * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.tanh(A[i] * gain) * 30000), 44 + i * 2); fs.writeFileSync(file, b); }
wav(musOut, M, 1.0); wav(sfxOut, S, 1.0); console.log('audio', musOut, sfxOut, Object.entries(C).map(([k, v]) => `${k}=${v < 1e8 ? v.toFixed(2) : '-'}`).join(' '));
