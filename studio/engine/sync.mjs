// node engine/sync.mjs <project> <voice.mp3>
// Whisper word times (via the khaam-reminder listen tool) → projects/<p>/timing.json : each shot starts when its first word is heard.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const [proj, voice] = process.argv.slice(2);
const dir = path.resolve(here, '..', 'projects', proj);
const src = fs.readFileSync(path.join(dir, 'film.js'), 'utf8');
const texts = [...src.matchAll(/\bid: '[^']+',.*?\btext: '([^']+)'/g)].map(m => m[1]);
const toks = t => t.replace(/[﴾﴿«»"“”]/g, ' ').split(/\s+/).filter(w => w.replace(/[^\p{L}\p{N}]/gu, '').length);
const counts = texts.map(t => toks(t).length);
const work = path.join(dir, '.sync'); fs.mkdirSync(work, { recursive: true });
fs.writeFileSync(path.join(work, 'text.json'), JSON.stringify({ body: texts.join(' ') }));
const listen = path.resolve(here, '..', '..', 'scripts', 'listen.mjs');
// chunked ASR: Whisper drops words on long takes, so cut the voice at pauses into ~15 s pieces
const ff = (a) => spawnSync('ffmpeg', a, { encoding: 'utf8', maxBuffer: 1 << 26 });
const dur = parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice], { encoding: 'utf8' }).stdout);
const sil = []; let open = null;
for (const line of ff(['-hide_banner', '-nostats', '-i', voice, '-af', 'silencedetect=noise=-35dB:d=0.25', '-f', 'null', '-']).stderr.split(/\r?\n/)) {
  let m = line.match(/silence_start: ([\d.]+)/); if (m) open = +m[1]; m = line.match(/silence_end: ([\d.]+)/); if (m && open != null) { sil.push((open + +m[1]) / 2); open = null; } }
const cuts = [0]; for (const s of sil) if (s - cuts[cuts.length - 1] > 12 && dur - s > 4) cuts.push(s); cuts.push(dur);
let heard = [];
for (let i = 0; i < cuts.length - 1; i++) {
  const pcm = path.join(work, `c${i}.f32`), out = path.join(work, `c${i}.json`);
  ff(['-v', 'error', '-y', '-ss', String(cuts[i]), '-t', String(cuts[i + 1] - cuts[i]), '-i', voice, '-ac', '1', '-ar', '16000', '-f', 'f32le', pcm]);
  const a = spawnSync(process.execPath, [listen, '--asr', 'Xenova/whisper-small', pcm, out], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (a.status === 0) heard.push(...JSON.parse(fs.readFileSync(out, 'utf8')).map(w => ({ w: w.w, s: w.s + cuts[i], e: (w.e ?? (cuts[i + 1] - cuts[i])) + cuts[i] })));
  console.log(`chunk ${i + 1}/${cuts.length - 1} ${cuts[i].toFixed(1)}–${cuts[i + 1].toFixed(1)}s: ${a.status === 0 ? 'ok' : 'failed'}`);
}
fs.writeFileSync(path.join(work, 'heard.json'), JSON.stringify(heard));
const r = spawnSync(process.execPath, [listen, '--voice', path.resolve(voice), '--text', path.join(work, 'text.json'), '--heard', path.join(work, 'heard.json'), '--out', path.join(work, 'words.json')], { encoding: 'utf8', maxBuffer: 1 << 26 });
console.log(r.stdout.slice(-600)); if (r.status !== 0) { console.error(r.stderr.slice(-2000)); process.exit(1); }
const W = JSON.parse(fs.readFileSync(path.join(work, 'words.json'), 'utf8'));
let k = 0; const shots = counts.map((c, i) => { const w = W.words[k]; k += c; return i === 0 ? 0 : Math.max(0, w.start - 0.12); });
const end = W.duration + 2.2; // hold for the end card
const timing = { voice: path.basename(voice), duration: W.duration, end, shots, words: W.words.map(w => ({ w: w.text, start: w.start, end: w.end })) };
fs.writeFileSync(path.join(dir, 'timing.json'), JSON.stringify(timing, null, 1));
console.log('shots:', shots.map(s => s.toFixed(2)).join(' '), '| end', end.toFixed(2));
