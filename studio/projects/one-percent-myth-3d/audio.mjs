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
// Music follows the film's acts (events of type 'cue', field m): hook drive → light story → minor "block" → rising tension under the
// reply pile-up → calm → dark heartbeat → a deliberate silence → final groove. One tempo (100 bpm), layers crossfade.
{ const BPM = 100, beat = 60 / BPM, bar = beat * 4;
  const MAJ = { CH: [[261.63, 329.63, 392], [246.94, 293.66, 392], [220, 261.63, 329.63], [220, 261.63, 349.23]], BASS: [65.41, 49, 55, 43.65] };
  const MIN = { CH: [[220, 261.63, 329.63], [220, 261.63, 349.23], [261.63, 329.63, 392], [246.94, 311.13, 392]], BASS: [55, 43.65, 65.41, 61.74] };
  //            pad  kick clap hat  h16  bass arp  riser drone heart
  const MODE = { hook: [1, 1, 1, 1, .4, 1, 1, 0, 0, 0], story: [1, 0, 0, .6, 0, .6, 1, 0, 0, 0], block: [1, .9, 0, .5, 0, 1, .3, 0, .5, 0],
    tension: [.8, 1, 1, .4, 1, 1, 0, 1, .7, 0], calm: [1, 0, 0, 0, 0, .3, .2, 0, 0, 0], dark: [.6, 0, 0, 0, 0, .5, 0, 0, 1, 1], silence: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], final: [1, 1, .8, 1, .6, 1, .8, 0, .3, 0] };
  const CUES = EV.filter(e => e.type === 'cue').map(e => [e.t, e.m]); if (!CUES.length) CUES.push([0, 'hook']);
  const modeAt = t => { let m = CUES[0][1], t0 = 0; for (const [a, x] of CUES) if (t >= a) { m = x; t0 = a; } return [m, t0]; };
  const G = new Float32Array(10); let lp = 0, rs = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, [mode, mt0] = modeAt(t), tgt = MODE[mode] ?? MODE.hook, sp = mode === 'silence' ? 1 / (.12 * SR) : 1 / (.5 * SR);
    for (let j = 0; j < 10; j++) G[j] += (tgt[j] - G[j]) * sp;
    const H = (mode === 'block' || mode === 'tension' || mode === 'dark' || mode === 'calm') ? MIN : MAJ;
    const ch = Math.floor(t / bar) % 4, tq = t % beat, b = Math.floor(t / beat) % 4, k16 = Math.floor(t / (beat / 4)) % 16, t16 = t % (beat / 4), t8 = t % (beat / 2), off = Math.floor(t / (beat / 2)) % 2;
    let p = 0; for (const f of H.CH[ch]) p += Math.sin(TAU * f * t) + .3 * Math.sin(TAU * f * 2.002 * t);
    lp += .05 * (p - lp); let v = lp * .03 * G[0];
    v += Math.sin(TAU * (50 + 90 * Math.exp(-tq * 40)) * tq) * Math.exp(-tq * 9) * .2 * G[1];
    if (b % 2 === 1) v += rnd() * Math.exp(-tq * 28) * .03 * G[2];
    if (off) v += Math.sin(TAU * 9100 * t) * Math.sin(TAU * 6300 * t) * Math.exp(-t8 * 90) * .012 * G[3];
    v += Math.sin(TAU * 8700 * t) * Math.sin(TAU * 5900 * t) * Math.exp(-t16 * 120) * .009 * G[4];
    const bp = [0, 0, 1, 0, 0, 1, 0, 1][Math.floor(t / (beat / 2)) % 8]; const bf = H.BASS[ch] * (bp ? 2 : 1);
    v += (Math.sin(TAU * bf * t) + .3 * Math.sin(TAU * bf * 2 * t)) * Math.exp(-t8 * 6) * Math.min(1, t8 / .004) * .16 * G[5];
    const af = H.CH[ch][k16 % 3] * 2; v += (Math.sin(TAU * af * t) + .3 * Math.sin(TAU * af * 3 * t)) * Math.exp(-t16 * 14) * Math.min(1, t16 / .003) * .035 * G[6];
    if (G[7] > .001) { const u = Math.min(1, (t - mt0) / 20), f = 220 * (1 + u * 1.5); rs += TAU * f / SR; v += (Math.sin(rs) + .5 * Math.sin(rs * 2.01) + .3 * Math.sin(rs * 3.02)) * (.008 + .03 * u) * G[7]; }
    v += (Math.sin(TAU * 55 * t) + .5 * Math.sin(TAU * 82.4 * t)) * .03 * G[8];
    const hb = t % (beat * 2); v += (Math.sin(TAU * 52 * hb) * Math.exp(-hb * 14) + (hb > .22 ? Math.sin(TAU * 48 * (hb - .22)) * Math.exp(-(hb - .22) * 16) * .7 : 0)) * .22 * G[9];
    M[i] = v * Math.min(1, t / .25) * Math.min(1, (dur - t) / .4);
  }
}
// tape stop: the music slows to a halt over .6 s, then .3 s of silence (events of type 'tapestop')
for (const e of EV.filter(e => e.type === 'tapestop')) { const s0 = Math.round(e.t * SR), L = Math.round(.6 * SR), Z = Math.round(.3 * SR), src = M.slice(s0, s0 + L);
  for (let i = 0; i < L && s0 + i < N; i++) { const x = i / L, p = (x - x * x / 2) * L; const j = Math.floor(p), f = p - j; M[s0 + i] = ((src[j] ?? 0) * (1 - f) + (src[j + 1] ?? 0) * f) * (1 - x * .3); }
  for (let i = L; i < L + Z && s0 + i < N; i++) M[s0 + i] *= Math.max(0, (i - L - Z * .7) / (Z * .3)) ; }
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
  clang: t => { [1180, 1730, 2410, 3170].forEach((f, k) => add(S, t, .8, x => Math.sin(TAU * f * x) * Math.exp(-x * (5 + k * 2)) * .14)); T.click(t); T.thud(t); },
  wheels: t => { for (let k = 0; k < 14; k++) add(S, t + k * .1, .06, x => Math.sin(TAU * (95 + (k % 3) * 25) * x) * Math.exp(-x * 45) * .22 + (Math.sin(TAU * 1900 * x) * Math.exp(-x * 300) * .03)); },
  whirr: (t, e) => { const len = e?.len ?? 2; let ph = 0; const nb = noiseBand(.5, .06); add(S, t, len, x => { const f = 380 + 900 * x / len + 40 * Math.sin(TAU * 7 * x); ph += TAU * f / SR;
      return (Math.sin(ph) * .5 + Math.sin(ph * 2.01) * .25 + nb() * .5) * .08 * Math.min(1, x / .08) * Math.min(1, (len - x) / .12); }); },
  tapestop: t => { let ph = 0; add(S, t, .6, x => { const f = 220 * (1 - x / .6) + 30; ph += TAU * f / SR; return (Math.sin(ph) + .4 * Math.sin(ph * 2)) * .06 * (1 - x / .6); }); },
  // Chest Rush: chest creak, dull bonk, card falling flat, heartbeat, marker squeak, stamp block, crack
  creak: (t, e, len = .22, g = .16) => { let ph = 0; const nb = noiseBand(.5, .1); add(S, t, len, x => { const f = 190 + 260 * x / len + 40 * Math.sin(TAU * 21 * x); ph += f / SR; const q = ph % 1; return (Math.exp(-q * 9) * Math.sin(TAU * 620 * q / f * 1.4) + nb() * .1) * g * Math.sin(Math.PI * x / len); }); },
  creak2: t => T.creak(t, null, 1.25, .24),
  bonk: t => { add(S, t, .3, x => (Math.sin(TAU * (150 + 70 * Math.exp(-x * 40)) * x) + .35 * Math.sin(TAU * 395 * x) * Math.exp(-x * 30)) * Math.exp(-x * 15) * .42); },
  fall: t => { const nb = noiseBand(.25, .02); add(S, t, .16, x => (nb() * .5 + Math.sin(TAU * 110 * x) * .5) * Math.exp(-x * 34) * .5); },
  heart: t => add(S, t, .3, x => Math.sin(TAU * (44 + 34 * Math.exp(-x * 22)) * x) * Math.exp(-x * 12) * .75 + Math.sin(TAU * 118 * x) * Math.exp(-x * 26) * .22),
  squeak: t => { const f0 = 1500 + Math.abs(rnd()) * 900, nb = noiseBand(.7, .25); let ph = 0; add(S, t, .16, x => { const f = f0 * (1 + .22 * Math.sin(TAU * 5.5 * x)); ph += f / SR; return (Math.sin(TAU * ph) * .022 + nb() * .09) * Math.sin(Math.PI * x / .16); }); },
  crack: t => { const nb = noiseBand(.8, .2); for (let k = 0; k < 5; k++) add(S, t + k * .045, .05, x => nb() * Math.exp(-x * 90) * .4); },
  stampS: t => add(S, t, .14, x => Math.sin(TAU * (120 + 90 * Math.exp(-x * 45)) * x) * Math.exp(-x * 28) * .3),
  popS: t => add(S, t, .07, x => Math.sin(TAU * (620 + 5200 * x) * x) * Math.exp(-x * 55) * .1),
  noop: () => {},
  swipe: t => { const nb = noiseBand(.4, .04); add(S, t, .35, x => nb() * Math.sin(Math.PI * x / .35) * .45); },
};
// real sounds from the SFX Kit (CC0) where tools/sfx-kit.sh fetched one for this event type; the procedural ones stay as fallback
const KITDIR = new URL('./assets/sfx/', import.meta.url); let KIT = {}; try { KIT = JSON.parse(fs.readFileSync(new URL('map.json', KITDIR), 'utf8')); } catch { }
const SMP = {}; for (const k of Object.keys(KIT)) { const b = fs.readFileSync(new URL(k + '.wav', KITDIR)); let o = 12; while (b.toString('ascii', o, o + 4) !== 'data') o += 8 + b.readUInt32LE(o + 4);
  const n = b.readUInt32LE(o + 4) / 2, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = b.readInt16LE(o + 8 + i * 2) / 32768; SMP[k] = a; }
const kitAt = (k, t) => { const a = SMP[k], g = KIT[k].gain, s0 = Math.round((t - KIT[k].sync) * SR); for (let i = 0; i < a.length; i++) { const j = s0 + i; if (j >= 0 && j < N) S[j] += a[i] * g; } };
const miss = new Set(); let used = 0; for (const e of EV) { if (SMP[e.type]) { kitAt(e.type, e.t); used++; } else if (T[e.type]) T[e.type](e.t, e); else if (e.type !== 'cue') miss.add(e.type); }
console.log('sfx kit samples placed:', used);
function wav(file, A) { const b = Buffer.alloc(44 + N * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.tanh(A[i]) * 30000), 44 + i * 2); fs.writeFileSync(file, b); }
wav(musOut, M); wav(sfxOut, S); console.log('audio', EV.length, 'events', miss.size ? 'MISSING ' + [...miss].join(',') : 'all sounds known');
