// «تذكير خام»: the sound of each place. Wind, crickets, birds, a far market's hum, water drips, a lamp catching, a coin and
// a gust are made here from arithmetic; the rain is one soft recording of light rain (sounds/rain-light.mp3, see LICENSE.md),
// looped with cross-fades on its own stem. No music, no outside service. Stereo 48 kHz.
// The levels against the voice are set by build.mjs from measured loudness; here everything is shaped, not levelled.
import fs from "node:fs";

const SR = 48000, TAU = Math.PI * 2;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const lpK = (fc) => 1 - Math.exp((-TAU * fc) / SR);
function biquadBP(fc, q) { const w = (TAU * fc) / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al; const b0 = al / a0, b2 = -al / a0, a1 = (-2 * Math.cos(w)) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return (x) => { const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; }

export function makeBed(scenes, dur, events, seed = 6369, rainRec = null) {
  const N = Math.ceil((dur + 0.1) * SR), L = new Float32Array(N), R = new Float32Array(N), rand = rng(seed);
  const rL = new Float32Array(N), rR = new Float32Array(N); let rainOn = false;
  // the rain recording as a seamless loop: its last 1.5 s cross-faded (equal power) into its first 1.5 s
  const loop = (() => {
    if (!rainRec || !rainRec.L || rainRec.L.length < SR * 4) return null;
    const n = rainRec.L.length, xf = Math.floor(1.5 * SR), len = n - xf, lL = rainRec.L.slice(0, len), lR = rainRec.R.slice(0, len);
    for (let j = 0; j < xf; j++) { const u = j / xf, gi = Math.sin(u * Math.PI / 2), go = Math.cos(u * Math.PI / 2); lL[j] = rainRec.L[j] * gi + rainRec.L[len + j] * go; lR[j] = rainRec.R[j] * gi + rainRec.R[len + j] * go; }
    return { L: lL, R: lR, len };
  })();
  const add = (i, v, pan) => { if (i >= 0 && i < N) { L[i] += v * (1 - (pan || 0)); R[i] += v * (1 + (pan || 0)); } };
  // each scene's window, with 0.5 s cross-fades in the pauses
  const win = (k) => { const s = scenes[k], a = k === 0 ? 0 : s.t0 - 0.25, b = k === scenes.length - 1 ? dur + 0.1 : scenes[k + 1].t0 + 0.25; return [a, b]; };
  const fade = (t, a, b) => Math.min(1, (t - a) / 0.5 + (a <= 0 ? 1 : 0), (b - t) / 0.5 + (b >= dur ? 1 : 0));
  const evAt = (k, type) => (scenes[k].events || []).find((e) => e.type === type);
  const prog = (t, e, d) => (e ? Math.max(0, Math.min(1, (t - e.at) / d)) : 0);

  // ---- layers ----
  function wind(k, amt, gustAt) {
    const [a, b] = win(k), i0 = Math.max(0, Math.floor(a * SR)), i1 = Math.min(N, Math.ceil(b * SR));
    let bl = 0, br = 0; const r2 = rng(seed + k * 7), bpL = biquadBP(520, 0.7), bpR = biquadBP(610, 0.7);
    for (let i = i0; i < i1; i++) {
      const t = i / SR, g = gustAt != null ? Math.exp(-Math.pow((t - gustAt - 0.5) / 0.55, 2)) : 0;
      bl = bl * 0.995 + (r2() * 2 - 1) * 0.06; br = br * 0.995 + (r2() * 2 - 1) * 0.06;
      const lfo = 0.6 + 0.4 * Math.sin(TAU * 0.11 * t + k) * Math.sin(TAU * 0.047 * t);
      const v = amt * (lfo + 1.6 * g) * fade(t, a, b);
      const hissL = bpL(bl * 3), hissR = bpR(br * 3);
      L[i] += (bl * 1.2 + hissL * (0.6 + 2 * g)) * v; R[i] += (br * 1.2 + hissR * (0.6 + 2 * g)) * v;
    }
  }
  // rain: the recording, onto its own stem (build.mjs sets it about 32 dB under the voice); it swells softly on «rain»
  function rain(k, amt, swellAt) {
    if (!loop) return;
    const [a, b] = win(k), i0 = Math.max(0, Math.floor(a * SR)), i1 = Math.min(N, Math.ceil(b * SR)), off = Math.floor(rng(seed + 31 + k)() * loop.len);
    for (let i = i0; i < i1; i++) {
      const t = i / SR, sw = swellAt != null ? Math.min(1, Math.max(0, (t - swellAt) / 1.4)) : 0, v = amt * (0.62 + 0.38 * sw) * fade(t, a, b), j = (i + off) % loop.len;
      rL[i] += loop.L[j] * v; rR[i] += loop.R[j] * v;
    }
    rainOn = true;
  }
  function chirp(t0, f0, amp, pan) { // one small bird call: a few falling syllables
    const syl = 2 + Math.floor(rand() * 4);
    for (let s = 0; s < syl; s++) {
      const st = t0 + s * (0.07 + rand() * 0.06), d = 0.05 + rand() * 0.05, n = Math.floor(d * SR), fa = f0 * (1 + rand() * 0.25), fb = fa * (0.6 + rand() * 0.25); let ph = 0;
      for (let j = 0; j < n; j++) { const u = j / n, f = fa + (fb - fa) * u; ph += (TAU * f) / SR; add(Math.floor(st * SR) + j, Math.sin(ph + 0.6 * Math.sin(ph * 0.5)) * Math.sin(Math.PI * u) * amp, pan); }
    }
  }
  function birds(k, density, amt, from) {
    const [a, b] = win(k);
    for (let t = Math.max(a, from || a) + rand() * 0.6; t < b - 0.2; t += (0.35 + rand() * 1.2) / density) chirp(t, 2900 + rand() * 2200, amt * (0.5 + rand() * 0.5) * fade(t, a, b), rand() * 1.6 - 0.8);
  }
  function crickets(k, amt, fadeOut) {
    const [a, b] = win(k), i0 = Math.max(0, Math.floor(a * SR)), i1 = Math.min(N, Math.ceil(b * SR));
    for (let i = i0; i < i1; i++) { const t = i / SR, gate = Math.max(0, Math.sin(TAU * 31 * t)) * (Math.sin(TAU * 0.9 * t) > 0.1 ? 1 : 0.15), v = amt * fade(t, a, b) * (fadeOut ? 1 - fadeOut(t) : 1); const s = Math.sin(TAU * 4400 * t) * gate * v * 0.12; L[i] += s; R[i] += s * 0.7; }
  }
  function murmur(k, amt) {
    const [a, b] = win(k), i0 = Math.max(0, Math.floor(a * SR)), i1 = Math.min(N, Math.ceil(b * SR));
    const bands = [[280, 2.2], [460, 2.6], [720, 3]].map(([f, q], j) => ({ bp: biquadBP(f, q), bp2: biquadBP(f * 1.07, q), r: rng(seed + 50 + j), ph: j * 1.7, sp: 0.6 + j * 0.37 }));
    for (let i = i0; i < i1; i++) { const t = i / SR, v = amt * fade(t, a, b); let sl = 0, sr = 0; for (const B of bands) { const env = 0.5 + 0.5 * Math.sin(TAU * B.sp * t + B.ph) * Math.sin(TAU * B.sp * 0.43 * t + B.ph * 2); const x = B.r() * 2 - 1; sl += B.bp(x) * env; sr += B.bp2(x) * env; } L[i] += sl * v * 1.4; R[i] += sr * v * 1.4; }
  }
  function drip(t, amt) { const n = Math.floor(0.05 * SR); let ph = 0; for (let j = 0; j < n; j++) { const u = j / n, f = 1400 - 800 * u; ph += (TAU * f) / SR; add(Math.floor(t * SR) + j, Math.sin(ph) * Math.exp(-u * 5) * amt, 0.2); } }
  function puff(t, amt, pan) { const n = Math.floor(0.35 * SR); let y = 0; const r2 = rng(Math.floor(t * 1000)); for (let j = 0; j < n; j++) { const u = j / n; y += lpK(900) * (r2() * 2 - 1 - y); add(Math.floor(t * SR) + j, y * Math.sin(Math.PI * Math.min(1, u * 3)) * Math.exp(-u * 4) * amt * 4, pan); } }
  function clink(t, amt) { for (const [f, d, a] of [[2093, 0.5, 1], [3389, 0.35, 0.6], [5230, 0.22, 0.4], [2637, 0.6, 0.5]]) { const n = Math.floor(d * SR * 3); for (let j = 0; j < n; j++) add(Math.floor(t * SR) + j, Math.sin((TAU * f * j) / SR) * Math.exp(-j / (d * SR)) * a * amt, 0.3); } }

  // water running in a channel: band-passed noise in a few bubbling bands, a soft gurgle
  function water(k, amt) {
    const [a, b] = win(k), i0 = Math.max(0, Math.floor(a * SR)), i1 = Math.min(N, Math.ceil(b * SR));
    const bands = [[600, 4], [1100, 5], [1900, 6], [3200, 5]].map(([f, q], j) => ({ bp: biquadBP(f, q), bp2: biquadBP(f * 1.09, q), r: rng(seed + 90 + j), ph: j * 2.1, sp: 2.3 + j * 1.7 }));
    for (let i = i0; i < i1; i++) { const t = i / SR, v = amt * fade(t, a, b); let sl = 0, sr = 0; for (const B of bands) { const env = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(TAU * B.sp * t + B.ph) * Math.sin(TAU * B.sp * 0.37 * t + B.ph * 3), 2); const x = B.r() * 2 - 1; sl += B.bp(x) * env; sr += B.bp2(x) * env; } L[i] += sl * v * 1.3; R[i] += sr * v * 1.3; }
  }
  // a mud brick set down on the wall: a low dull knock and a little grit
  function knock(t, amt) {
    const n = Math.floor(0.22 * SR), r2 = rng(Math.floor(t * 997)); let y = 0, ph = 0;
    for (let j = 0; j < n; j++) { const u = j / n; ph += (TAU * (140 - 60 * u)) / SR; y += lpK(1800) * (r2() * 2 - 1 - y); add(Math.floor(t * SR) + j, (Math.sin(ph) * Math.exp(-u * 9) * 1.2 + y * 2.5 * Math.exp(-u * 6)) * amt, 0.15); }
  }
  // palm fronds in a breeze: a slow airy rustle
  function rustle(k, amt) {
    const [a, b] = win(k), i0 = Math.max(0, Math.floor(a * SR)), i1 = Math.min(N, Math.ceil(b * SR)), bp = biquadBP(2600, 0.9), bp2 = biquadBP(3100, 0.9), r2 = rng(seed + 77);
    for (let i = i0; i < i1; i++) { const t = i / SR, env = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 0.4 * t + k) * Math.sin(TAU * 0.17 * t), 2), v = amt * env * fade(t, a, b), x = r2() * 2 - 1; L[i] += bp(x) * v; R[i] += bp2(x) * v; }
  }

  scenes.forEach((s, k) => {
    const dawn = evAt(k, "dawn"), dawnP = (t) => prog(t, dawn, 2.3);
    switch (s.place) {
      case "doorstep": rain(k, s.weather || 1, (evAt(k, "rain") || {}).at); break; // the recording carries its own air
      case "roofs": wind(k, 0.5); crickets(k, 0.6); birds(k, 0.5, 0.05); { const e = evAt(k, "lanterns"); if (e) for (let j = 0; j < 6; j++) puff(e.at + (j / 6) * (e.span || 2) + 0.15, 0.22, (j / 5) * 1.2 - 0.6); } break;
      case "well": wind(k, 0.3); birds(k, 1.2, 0.08); { const [a, b] = win(k); for (let t = a + 0.5; t < b; t += 0.45 + rand() * 0.4) drip(t, 0.05); } break;
      case "souq": murmur(k, 0.7); wind(k, 0.25); { const e = evAt(k, "give"); if (e) clink(e.at + 0.35, 0.14); } break;
      case "road": wind(k, 1.1 * (s.weather || 1), (evAt(k, "wind") || {}).at); break;
      case "build": wind(k, 0.35); birds(k, 0.4, 0.04); { const [a, b] = win(k); for (let c = 0; c < 3; c++) { const at = s.t0 + 0.15 + (c + 0.66) * 2.6; if (at > a && at < b) knock(at, 0.35); } } break;
      case "oasis": wind(k, 0.3); rustle(k, 0.5); birds(k, 1.6, 0.08); break;
      case "falaj": water(k, 0.45); birds(k, 1.0, 0.06); wind(k, 0.2); break;
      case "dune": wind(k, 0.8 * (s.weather || 1), (evAt(k, "wind") || {}).at); crickets(k, 0.4, dawn ? dawnP : null); if (dawn) birds(k, 1.0, 0.06, dawn.at + 0.6); break;
      default: wind(k, 0.4); crickets(k, 0.6, dawn ? dawnP : null); if (dawn) birds(k, 1.3, 0.07, dawn.at + 0.6); else birds(k, 0.4, 0.04);
    }
    for (const e of s.events || []) if (e.type === "wind" && s.place !== "road") wind(k, 0.6, e.at);
  });
  for (const e of events || []) if (e.type === "rain_all") rain(0, 0.5);
  return { L, R, sr: SR, rain: rainOn ? { L: rL, R: rR, sr: SR } : null };
}

export function writeWav(file, { L, R, sr }) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = peak > 0 ? 0.7 / peak : 1;
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(L[i] * g * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(R[i] * g * 32767))), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}
