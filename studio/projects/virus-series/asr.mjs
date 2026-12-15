// Whisper medium word stamps for the whole voice-over, cut at pauses (long pieces make Whisper loop), sharded.
//   SHARD=i NSHARD=n node asr.mjs <voice>  → asr/pieces-<i>.json  [{ from, to, words:[{w,s,e}] }] (times in the whole file)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(here, '../../..');
const { CACHE } = await import(path.join(REPO, 'scripts/lib/tools.mjs'));
const LDIR = path.join(CACHE, 'listen');
if (!fs.existsSync(path.join(LDIR, 'node_modules/@huggingface/transformers'))) { fs.mkdirSync(LDIR, { recursive: true });
  fs.writeFileSync(path.join(LDIR, 'package.json'), '{"name":"listen","private":true}');
  spawnSync('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts', '@huggingface/transformers@3.5.1'], { cwd: LDIR, stdio: 'inherit' }); }
const voice = process.argv[2], out = s => spawnSync(s[0], s.slice(1), { encoding: 'utf8', maxBuffer: 1 << 28 });
const dur = parseFloat(out(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice]).stdout);
const sil = []; let open = null;
for (const l of out(['ffmpeg', '-hide_banner', '-nostats', '-i', voice, '-af', 'silencedetect=noise=-35dB:d=0.18', '-f', 'null', '-']).stderr.split('\n')) {
  let m = l.match(/silence_start: ([\d.]+)/); if (m) open = +m[1]; m = l.match(/silence_end: ([\d.]+)/); if (m && open != null) { sil.push([open, +m[1]]); open = null; } }
fs.mkdirSync(path.join(here, 'asr'), { recursive: true });
fs.writeFileSync(path.join(here, 'asr', 'silences.json'), JSON.stringify({ dur, sil }));
const cuts = [0]; for (const [a, b] of sil) { const s = (a + b) / 2; if (s - cuts.at(-1) > 1.0 && dur - s > .8) cuts.push(s); } cuts.push(dur);
// long pieces (>20 s) are split at their middle silence-free point anyway by Whisper chunking; fine.
const I = +(process.env.SHARD || 0), N = +(process.env.NSHARD || 1);
const work = path.join(here, '.sync'); fs.mkdirSync(work, { recursive: true });
const listen = path.join(REPO, 'scripts/listen.mjs'), m = 'Xenova/whisper-medium', res = [];
for (let i = 0; i < cuts.length - 1; i++) {
  if (Math.floor(cuts[i] / dur * N) !== I) continue;
  const pcm = path.join(work, `p${i}.f32`), js = path.join(work, `p${i}.json`); fs.rmSync(js, { force: true });
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(cuts[i]), '-t', String(cuts[i + 1] - cuts[i]), '-i', voice, '-ac', '1', '-ar', '16000', '-f', 'f32le', pcm]);
  const r = spawnSync(process.execPath, [listen, '--asr', m, pcm, js], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const words = r.status === 0 && fs.existsSync(js) ? JSON.parse(fs.readFileSync(js, 'utf8')).map(w => ({ w: w.w, s: +(w.s + cuts[i]).toFixed(2), e: +((w.e ?? 0) + cuts[i]).toFixed(2) })) : null;
  res.push({ i, from: +cuts[i].toFixed(2), to: +cuts[i + 1].toFixed(2), words, err: words ? undefined : (r.stderr || '').split('\n').slice(-3).join(' | ') });
  console.log(i, cuts[i].toFixed(1), words ? words.map(w => w.w).join(' ') : 'FAILED');
}
fs.writeFileSync(path.join(here, 'asr', `pieces-${I}.json`), JSON.stringify(res, null, 1));
