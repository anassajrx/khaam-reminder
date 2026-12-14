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
// layers: ambient air bed (always), pad, sub, kick + clap + hats from 'beat', arpeggio plucks from 'hats', riser into the whisper,
// the whisper keeps only pad + shimmer, 'return' brings the groove back, 'outro' is the fullest.
const M = new Float32Array(N);
{
  const BPM = 100, beat = 60 / BPM, bar = beat * 4, s16 = beat / 4;
  const PAD = [[110, 130.81, 164.81], [87.31, 110, 130.81], [130.81, 164.81, 196], [98, 123.47, 146.83]], BASS = [55, 43.65, 65.41, 49];
  const ARP = [[440, 523.25, 659.25, 880, 659.25, 523.25], [349.23, 440, 523.25, 698.46, 523.25, 440], [392, 523.25, 659.25, 783.99, 659.25, 523.25], [392, 493.88, 587.33, 783.99, 587.33, 493.88]];
  let lpP = 0, lpA = 0, airL = 0, airL2 = 0, hpN = 0, prevN = 0, lpN = 0, lpArp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, ch = Math.floor(t / bar) % 4, tb = t % bar, env = Math.min(1, tb / .35) * Math.min(1, (bar - tb) / .25 + .2);
    const inDrop = t >= C.drop && t < C.ret, build = clamp((t - C.beat) / Math.max(1, C.drop - C.beat)), outro = t >= C.outro ? 1 : 0;
    // ambient air: soft filtered noise that breathes (the "background sound")
    const n0 = rnd(); airL += .02 * (n0 - airL); airL2 += .004 * (airL - airL2);
    let v = (airL - airL2) * .9 * (.7 + .3 * Math.sin(t * .4)) * (inDrop ? .6 : 1);
    // pad: soft saw (6 harmonics), brighter as it builds
    const bright = .4 + .35 * build + .2 * outro;
    let p = 0; for (const f of PAD[ch]) for (const d of [1, 1.005]) { let hb = 1; for (let h = 1; h <= 6; h++) { p += Math.sin(TAU * f * d * h * t) * hb / h; hb *= bright; } }
    lpP += .08 * (p - lpP);
    v += lpP * .05 * (inDrop ? .3 : .55 + .2 * build + .15 * outro) * env;
    v += Math.sin(TAU * BASS[ch] * t) * (inDrop ? .1 : .07) * env;          // sub drone
    const on = t >= C.beat && !inDrop, tbeat = t % beat, bi = Math.floor(t / beat) % 4;
    const n = rnd(); hpN = .7 * (hpN + n - prevN); prevN = n;
    if (on) {
      v += Math.sin(TAU * (45 + 95 * Math.exp(-tbeat * 30)) * tbeat) * Math.exp(-tbeat * 9) * (.36 + .1 * build);   // kick
      v += Math.sin(TAU * BASS[ch] * t + Math.sin(TAU * BASS[ch] * 2 * t) * .7) * .14 * Math.exp(-tbeat * 3) * (.7 + .3 * build);   // bass
      if (bi % 2 === 1) v += hpN * Math.exp(-tbeat * 20) * (.07 + .05 * build);        // clap
      const t8 = t % (beat / 2); v += hpN * Math.exp(-t8 * 80) * (.03 + .025 * build);   // closed hats (8ths)
      if (t >= C.hats) { const to = (t + beat / 2) % beat; if (to < .12) v += hpN * Math.exp(-to * 16) * .02; }   // open hat on the off-beat
    }
    // arpeggio plucks (16ths) from the 'hats' cue
    if (t >= C.hats && !inDrop) { const k = Math.floor(t / s16), ts = t % s16, f = ARP[ch][k % 6] * (k % 12 >= 6 ? 1 : 1);
      const pl = (Math.sin(TAU * f * t) + .35 * Math.sin(TAU * f * 2 * t) + .15 * Math.sin(TAU * f * 3 * t)) * Math.exp(-ts * 14);
      lpArp += (.25 + .25 * build) * (pl - lpArp); v += lpArp * (.035 + .03 * build + .02 * outro); }
    // riser into line 11
    if (t >= C.riser && t < C.drop) { const r = seg(t, C.riser, C.drop); lpN += (.02 + .3 * r) * (rnd() - lpN); v += lpN * r * r * .26 + Math.sin(TAU * (200 + 700 * r * r) * t) * r * r * .035; }
    if (inDrop) v += Math.sin(TAU * 1760 * t) * Math.sin(TAU * .5 * t) ** 6 * .014;    // shimmer on the whisper
    M[i] = v * Math.min(1, t / .02) * Math.min(1, (dur - t) / .05);
  }
}

// ---------------- SFX ----------------
const S = new Float32Array(N);
const noiseBand = (a, b) => { let l1 = 0, l2 = 0; return () => { const n = rnd(); l1 += a * (n - l1); l2 += b * (n - l2); return l1 - l2; }; };
const T = {
  boom: t => add(S, t, 2.2, x => (Math.sin(TAU * (32 + 70 * Math.exp(-x * 6)) * x) * .95 + rnd() * .3 * Math.exp(-x * 10)) * Math.exp(-x * 1.9) * .5),
  hit: t => add(S, t, .5, x => (Math.sin(TAU * (50 + 80 * Math.exp(-x * 25)) * x) * .7 + rnd() * .4 * Math.exp(-x * 30)) * Math.exp(-x * 7) * .4),
  whoosh: t => { const nb = noiseBand(.25, .02); add(S, t - .25, .7, x => nb() * Math.sin(Math.PI * Math.min(1, x / .7)) ** 2 * .8); },
  swoosh: t => { const nb = noiseBand(.4, .05); add(S, t - .12, .32, x => nb() * Math.sin(Math.PI * x / .32) ** 2 * .7); },
  tick: t => add(S, t, .025, x => Math.sin(TAU * 3200 * x) * Math.exp(-x * 220) * .22),
  key: t => add(S, t, .03, x => rnd() * Math.exp(-x * 260) * .12),
  click: t => { add(S, t, .03, x => rnd() * Math.exp(-x * 300) * .3); add(S, t, .06, x => Math.sin(TAU * 1800 * x) * Math.exp(-x * 90) * .18); },
  pop: t => add(S, t, .14, x => Math.sin(TAU * (500 + 700 * x * 8) * x) * Math.exp(-x * 30) * .22),
  thud: t => add(S, t, .35, x => Math.sin(TAU * (70 + 60 * Math.exp(-x * 30)) * x) * Math.exp(-x * 14) * .32),
  coin: t => { const f = 3800 + (t * 997 % 1) * 900; add(S, t, .4, x => (Math.sin(TAU * f * x) + .5 * Math.sin(TAU * f * 1.48 * x)) * Math.exp(-x * 14) * .06); },
  register: t => { add(S, t, .12, x => rnd() * Math.exp(-x * 40) * .25 * (Math.sin(TAU * 60 * x) > 0 ? 1 : .4));            // drawer + lever
    add(S, t + .1, 1.4, x => (Math.sin(TAU * 2637 * x) + .7 * Math.sin(TAU * 3951 * x) + .3 * Math.sin(TAU * 5274 * x)) * Math.exp(-x * 4.2) * .16);   // the bell
    add(S, t + .1, .25, x => rnd() * Math.exp(-x * 30) * .08); },
  error: t => add(S, t, .36, x => (Math.sign(Math.sin(TAU * 140 * x)) * .6 + Math.sign(Math.sin(TAU * 147 * x)) * .4) * .055 * Math.exp(-x * 3.5) * (x < .14 || x > .2 ? 1 : 0)),
  buzz: t => add(S, t, .5, x => Math.sin(TAU * 165 * x) * (.6 + .4 * Math.sign(Math.sin(TAU * 28 * x))) * .26 * Math.sin(Math.PI * x / .5) ** .4),
  rise: t => [523.25, 659.25, 783.99].forEach((f, k) => add(S, t + k * .12, 1.6, x => Math.sin(TAU * f * 2 * x) * Math.sin(Math.PI * x / 1.6) * .03)),
  'chime-s': t => [1318.5, 1975.5].forEach((f, k) => add(S, t + k * .07, 1.1, x => Math.sin(TAU * f * x) * Math.exp(-x * 4) * .07)),
  chime: t => [1046.5, 1318.5, 1568, 2093].forEach((f, k) => add(S, t + k * .06, 1.4, x => Math.sin(TAU * f * x) * Math.exp(-x * 3.2) * .11)),
  stamp: t => { add(S, t, .3, x => Math.sin(TAU * (60 + 40 * Math.exp(-x * 40)) * x) * Math.exp(-x * 16) * .45); add(S, t, .08, x => rnd() * Math.exp(-x * 50) * .35); },
  bell: t => [0, .22].forEach(o => add(S, t + o, .9, x => (Math.sin(TAU * 1568 * x) + .4 * Math.sin(TAU * 3136 * x)) * Math.exp(-x * 5) * .14)),
  sub: t => add(S, t, 2.5, x => Math.sin(TAU * (40 + 25 * Math.exp(-x * 2)) * x) * Math.exp(-x * 1.2) * .28),
  dissolve: t => { for (let k = 0; k < 30; k++) { const o = Math.abs(rnd()) * 1.1, f = 1800 + Math.abs(rnd()) * 3200; add(S, t + o, .25, x => Math.sin(TAU * f * x) * Math.exp(-x * 18) * .04); }
    const nb = noiseBand(.5, .1); add(S, t, 1.3, x => nb() * Math.sin(Math.PI * x / 1.3) * .12); },
  flip: t => { const nb = noiseBand(.6, .1); add(S, t, .18, x => nb() * Math.exp(-x * 25) * .5); },
};
Object.assign(T, {
  swell: t => { const nb = noiseBand(.3, .03); add(S, t - .45, .45, x => nb() * (x / .45) ** 2.5 * .4); },          // reverse swell into a cut
  impact: t => { add(S, t, .7, x => Math.sin(TAU * (38 + 50 * Math.exp(-x * 18)) * x) * Math.exp(-x * 6) * .34); add(S, t, .06, x => rnd() * Math.exp(-x * 60) * .16); },
  blip: t => add(S, t, .07, x => Math.sin(TAU * (1500 + 900 * Math.exp(-x * 60)) * x) * Math.exp(-x * 45) * .07),
  sparkle: t => { for (let k = 0; k < 8; k++) { const f = 2600 + k * 420 + (k % 3) * 170; add(S, t + k * .035, .5, x => Math.sin(TAU * f * x) * Math.exp(-x * 9) * .035); } },
  glitch: t => { let h = 0; add(S, t, .22, x => { if (Math.floor(x * 90) % 3 === 0) h = rnd(); return h * .06 * (Math.floor(x * 40) % 2); }); },
  data: t => { for (let k = 0; k < 5; k++) add(S, t + k * .05, .03, x => Math.sin(TAU * (1800 + k * 300) * x) * Math.exp(-x * 120) * .05); },
});
for (const e of EV) T[e.type]?.(e.t);
// extra layers
const { VOICE, PUNCH, KEYWORDS, COUNTER } = await import('./config.js');
const W = JSON.parse(fs.readFileSync(new URL('./timing.json', import.meta.url), 'utf8')).words.map(w => ({ ...w, t: w.s / VOICE.speed }));
const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»]/g, '');
const findW = ref => { const [L, q] = ref.split('/'), ln = +L.slice(1), ws = W.filter(w => w.line === ln); if (!q) return ws[0]; const ex = q.endsWith('!'), qq = strip(q.replace(/!$/, '')); return ws.find(x => ex ? strip(x.w) === qq : strip(x.w).includes(qq)); };
const Tb = b => typeof b === 'number' ? b : Array.isArray(b) ? Tb(b[0]) + b[1] : findW(b).t;
const cuts = EV.filter(e => ['swoosh', 'hit', 'whoosh'].includes(e.type)).map(e => e.t);
for (const c of cuts) { T.swell(c); }
EV.filter(e => e.type === 'hit').forEach(e => T.impact(e.t));
PUNCH.forEach(r => { if (r.includes('لا')) return; const t = Tb(r); T.impact(t - .02); T.sparkle(t + .05); });
EV.filter(e => e.type === 'error').forEach(e => T.glitch(e.t + .02));
// gold keywords: a soft UI blip as each appears in the captions
W.forEach(w => { if (KEYWORDS.some(k => strip(w.w) === k || (k.length > 2 && strip(w.w).includes(k)))) T.blip(w.t); });
// counter: digital ticks while it moves
const CK = COUNTER.map(([b, v]) => [Tb(b), v]);
for (let i = 1; i < CK.length; i++) { const [a, va] = CK[i - 1], [b, vb] = CK[i]; if (va === vb || b - a <= 0) continue; const n = Math.min(24, Math.max(3, Math.round((b - a) / .09)));
  for (let k = 0; k < n; k++) T.tick(a + (b - a) * k / n); T.data(b); }

function wav(file, A, gain) { const b = Buffer.alloc(44 + N * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.tanh(A[i] * gain) * 30000), 44 + i * 2); fs.writeFileSync(file, b); }
wav(musOut, M, 1.0); wav(sfxOut, S, 1.0); console.log('audio', musOut, sfxOut, Object.entries(C).map(([k, v]) => `${k}=${v < 1e8 ? v.toFixed(2) : '-'}`).join(' '));
