#!/usr/bin/env node
// «تذكير خام»: word times from the voice, aligned to the user's text. The text is the truth; the times come from the voice.
// Whisper (small; base or tiny when the computer is short of memory) runs here through transformers.js; nothing is sent. The first use
// fetches it into ~/.cache/khaam-reminder/listen (about 450 MB, once).
//   node listen.mjs --voice "<file>" --text "<folder>/.khaam-reminder/text.json" [--out "<words.json>"]
// Whisper's word stamps are lined up with the text's words (same letters, harakat ignored); each pause in the voice
// (FFmpeg silencedetect) then moves the nearest word edge onto it, so a phrase starts when its first word is heard.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { CACHE, find } from "./lib/tools.mjs";

const PKG = "@huggingface/transformers@3.5.1", MODELS = ["Xenova/whisper-small", "Xenova/whisper-base", "Xenova/whisper-tiny"];
const DIR = path.join(CACHE, "listen");
const args = process.argv.slice(2);
// the child: node listen.mjs --asr <model> <pcm.f32> <heard.json>
if (args[0] === "--asr") {
  const [, m, pcmIn, out] = args, b = fs.readFileSync(pcmIn);
  const audio = new Float32Array(b.length / 4); for (let i = 0; i < audio.length; i++) audio[i] = b.readFloatLE(i * 4);
  const TF = createRequire(path.join(DIR, "package.json"))("@huggingface/transformers");
  TF.env.cacheDir = path.join(DIR, "models");
  const asr = await TF.pipeline("automatic-speech-recognition", m, { dtype: "q8" });
  const res = await asr(audio, { language: "arabic", task: "transcribe", chunk_length_s: 30, stride_length_s: 5, return_timestamps: "word" });
  fs.writeFileSync(out, JSON.stringify((res.chunks || []).map((c) => ({ w: c.text.trim(), s: c.timestamp[0], e: c.timestamp[1] })).filter((c) => c.w)));
  process.exit(0);
}
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const say = (o) => { console.log(JSON.stringify(o, null, 1)); process.exit(o.ok ? 0 : 1); };
const voice = opt("--voice"), textFile = opt("--text");
if (!voice || !fs.existsSync(voice) || !textFile || !fs.existsSync(textFile)) say({ ok: false, error: 'usage: node listen.mjs --voice "<file>" --text "<text.json from gate.mjs>"' });
const ffmpeg = find("ffmpeg"), ffprobe = find("ffprobe");
if (!ffmpeg || !ffprobe) say({ ok: false, error: "FFmpeg ناقص", fix: "node scripts/get-tools.mjs --plan" });
const T = JSON.parse(fs.readFileSync(textFile, "utf8"));
const words = T.body.replace(/[﴾﴿«»"“”]/g, " ").split(/\s+/).filter((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length);

const have = fs.existsSync(path.join(DIR, "node_modules", "@huggingface", "transformers"));
let fetched = false;
if (!have) {
  fs.mkdirSync(DIR, { recursive: true });
  if (!fs.existsSync(path.join(DIR, "package.json"))) fs.writeFileSync(path.join(DIR, "package.json"), JSON.stringify({ name: "khaam-reminder-listen", private: true }, null, 2));
  const a = ["install", "--no-audit", "--no-fund", "--ignore-scripts", PKG];
  const r = process.platform === "win32" ? spawnSync("npm " + a.join(" "), { cwd: DIR, shell: true, encoding: "utf8", windowsHide: true }) : spawnSync("npm", a, { cwd: DIR, encoding: "utf8" });
  if (r.status !== 0) say({ ok: false, step: "npm install", log: ((r.stdout || "") + (r.stderr || "")).split(/\r?\n/).slice(-8) });
  fetched = true;
}
const dur = parseFloat(spawnSync(ffprobe.path, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", voice], { encoding: "utf8", windowsHide: true }).stdout);
const pcm = spawnSync(ffmpeg.path, ["-hide_banner", "-loglevel", "error", "-i", voice, "-ac", "1", "-ar", "16000", "-f", "f32le", "pipe:1"], { maxBuffer: 1 << 30, windowsHide: true });
if (pcm.status !== 0) say({ ok: false, error: "ما قدرت أقرأ الصوت" });
// Whisper runs in a child process: on a computer short of memory it can crash, and then the next smaller model is tried.
const work = path.join(path.dirname(path.resolve(textFile)));
const pcmFile = path.join(work, "voice.f32"), heardFile = path.join(work, "heard.json");
fs.writeFileSync(pcmFile, pcm.stdout);
// --heard <file>: word stamps already computed (e.g. chunked ASR); skip running Whisper here
let heard = opt("--heard") ? JSON.parse(fs.readFileSync(opt("--heard"), "utf8")) : null, model = heard ? "x/given" : null, tried = [];
for (const m of heard ? [] : MODELS) {
  if (!fs.existsSync(path.join(DIR, "models", ...m.split("/")))) fetched = true;
  fs.rmSync(heardFile, { force: true });
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), "--asr", m, pcmFile, heardFile], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26 });
  if (r.status === 0 && fs.existsSync(heardFile)) { heard = JSON.parse(fs.readFileSync(heardFile, "utf8")).map((c) => ({ ...c, e: c.e == null ? dur : c.e })); model = m; break; }
  tried.push(m.split("/")[1] + ": " + ((r.stderr || "").match(/(out of memory|bad allocation|Error[^\n]{0,120})/) || ["exit " + r.status])[0]);
}
fs.rmSync(pcmFile, { force: true }); fs.rmSync(heardFile, { force: true });
if (!heard) say({ ok: false, error: "ما قدرت أسمع الصوت", tried, fix: "سكّر البرامج الثقيلة (الذاكرة) وجرّب مرة ثانية" });

// ---- line the heard words up with the text's words ----
const norm = (w) => w.normalize("NFC").replace(/[ً-ٰٟـ]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N}]/gu, "");
const A = words.map(norm), B = heard.map((h) => norm(h.w));
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const sim = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);
const n = A.length, m = B.length, cost = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)), back = Array.from({ length: n + 1 }, () => new Int8Array(m + 1));
for (let i = 1; i <= n; i++) { cost[i][0] = i; back[i][0] = 1; }
for (let j = 1; j <= m; j++) { cost[0][j] = j; back[0][j] = 2; }
for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
  const s = sim(A[i - 1], B[j - 1]), c = [cost[i - 1][j - 1] + (1 - s) * 1.6, cost[i - 1][j] + 1, cost[i][j - 1] + 1];
  const k = c[0] <= c[1] && c[0] <= c[2] ? 0 : c[1] <= c[2] ? 1 : 2; cost[i][j] = c[k]; back[i][j] = k;
}
const match = new Array(n).fill(-1);
for (let i = n, j = m; i > 0 || j > 0;) { const k = back[i][j]; if (i > 0 && j > 0 && k === 0) { if (sim(A[i - 1], B[j - 1]) >= 0.4) match[i - 1] = j - 1; i--; j--; } else if (i > 0 && (k === 1 || j === 0)) i--; else j--; }
const out = words.map((w, i) => (match[i] >= 0 ? { text: w, start: heard[match[i]].s, end: heard[match[i]].e, heard: true } : { text: w, start: null, end: null, heard: false }));
// words Whisper missed: spread by letters between their known neighbours
for (let i = 0; i < n; i++) if (out[i].start == null) {
  let j = i; while (j < n && out[j].start == null) j++;
  const a = i > 0 ? out[i - 1].end : 0, b = j < n ? out[j].start : dur, run = out.slice(i, j), tot = run.reduce((x, r) => x + norm(r.text).length + 1, 0);
  let c = a; for (const r of run) { const d = ((b - a) * (norm(r.text).length + 1)) / tot; r.start = c; r.end = c + d; c += d; }
  i = j - 1;
}
// pauses: put the word edge on the pause
const sd = spawnSync(ffmpeg.path, ["-hide_banner", "-nostats", "-i", voice, "-af", "silencedetect=noise=-35dB:d=0.15", "-f", "null", "-"], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 25 });
const sil = []; let open = null;
for (const line of (sd.stderr || "").split(/\r?\n/)) { let mm = line.match(/silence_start: (-?[\d.]+)/); if (mm) open = Math.max(0, +mm[1]); mm = line.match(/silence_end: ([\d.]+)/); if (mm && open != null) { sil.push([open, +mm[1]]); open = null; } }
if (open != null) sil.push([open, dur]);
if (sil.length && sil[0][0] <= 0.05) out[0].start = Math.max(out[0].start, sil[0][1]);
for (const [s0, s1] of sil) {
  if (s1 - s0 < 0.18 || s0 <= 0.05 || s1 >= dur - 0.05) continue;
  const mid = (s0 + s1) / 2;
  // b: the first word after the pause, as heard
  let b = out.findIndex((w) => mid >= w.start && mid < w.end);
  if (b < 0) b = out.findIndex((w) => w.start >= mid); else if (mid - out[b].start >= (out[b].end - out[b].start) / 2) b++;
  if (b <= 0 || b >= n) continue;
  // a reader pauses at punctuation: if the text has a mark one or two words away, the pause belongs there
  const punct = (k) => k > 0 && k < n && /[.،,:؛;؟?!]["»”)]*$/.test(out[k - 1].text);
  let bb = b;
  if (!punct(b)) for (const d of [1, -1, 2, -2]) if (punct(b + d)) { bb = b + d; break; }
  const spread = (i0, i1, a, z) => { const run = out.slice(i0, i1 + 1), tot = run.reduce((x, r) => x + norm(r.text).length + 1, 0); let c = a; for (const r of run) { const d = ((z - a) * (norm(r.text).length + 1)) / tot; r.start = c; r.end = c + d; c += d; } };
  if (bb < b) { out[bb - 1].end = s0; spread(bb, b, s1, out[b].end); }
  else if (bb > b) { spread(b - 1, bb - 1, out[b - 1].start, s0); out[bb].start = Math.max(out[bb].start, s1); }
  else { out[b - 1].end = Math.min(out[b - 1].end, s0); out[b].start = Math.max(out[b].start, s1); }
}
const last = sil.length && sil[sil.length - 1][1] >= dur - 0.05 ? sil[sil.length - 1][0] : dur;
out[n - 1].end = Math.min(out[n - 1].end, last);
const r3 = (x) => Math.round(x * 1000) / 1000;
const pauses = sil.filter(([a, b]) => a > 0.05 && b < dur - 0.05).map(([a, b]) => [r3(a), r3(b)]);
const file = path.resolve(opt("--out") || path.join(path.dirname(path.resolve(textFile)), "words.json"));
fs.writeFileSync(file, JSON.stringify({ voice: path.resolve(voice), duration: r3(dur), pauses, words: out.map((w) => ({ text: w.text, start: r3(w.start), end: r3(w.end), heard: w.heard })) }, null, 1));
const missed = out.filter((w) => !w.heard).length;
say({ ok: true, file, seconds: r3(dur), words: n, heard_matched: n - missed, model: model.split("/")[1], fetched_listen_tool: fetched,
  note: missed > n * 0.3 ? "كلمات كثيرة ما انسمعت: يمكن الصوت والنص مو نفس الكلام. قل للمستخدم بسطر" : undefined });
