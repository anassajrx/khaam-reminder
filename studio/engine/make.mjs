#!/usr/bin/env node
// One command per step, for reels written in a Claude.ai Project and rendered on your own computer.
// Run from the studio/ folder:
//   node engine/make.mjs <project> transcribe        voice.mp3 → transcript.txt (lines with times) to upload to the chat
//   node engine/make.mjs <project> preview [t1,t2]   test frames → preview.jpg (contact sheet) to upload to the chat
//   node engine/make.mjs <project> final             full render → <project>-anass.mp4 (voice + SFX + music)
//   node engine/make.mjs <project> cover             cover.html → cover.png
// Settings in projects/<project>/reel.json: { "voice": "voice.mp3", "speed": 1.2, "music": "lofi" | "beat" | "none", "musicVol": 0.22 }
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const STUDIO = path.resolve(here, '..'), REPO = path.resolve(STUDIO, '..');
const require = createRequire(import.meta.url);
const [proj, step = 'preview', extra] = process.argv.slice(2);
if (!proj) { console.log('usage: node engine/make.mjs <project> transcribe|preview|final|cover'); process.exit(1); }
const dir = path.join(STUDIO, 'projects', proj);
if (!fs.existsSync(dir)) { console.error('no folder', dir); process.exit(1); }
const cfgFile = path.join(dir, 'reel.json');
const cfg = { voice: 'voice.mp3', speed: 1, music: 'lofi', musicVol: 0.22, ...(fs.existsSync(cfgFile) ? JSON.parse(fs.readFileSync(cfgFile, 'utf8')) : {}) };
const work = path.join(dir, '.sync'); fs.mkdirSync(work, { recursive: true });
const sh = (cmd, args, o = {}) => { const r = spawnSync(cmd, args, { stdio: 'inherit', cwd: STUDIO, ...o }); if (r.status !== 0) { console.error('failed:', cmd, args.join(' ')); process.exit(1); } return r; };
const out = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
const probe = f => parseFloat(out('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout);
const voiceIn = path.join(dir, cfg.voice);

// ---------- transcribe: Whisper on your computer (first run downloads ~450 MB once) ----------
async function transcribe() {
  if (!fs.existsSync(voiceIn)) { console.error('put your voice in', voiceIn); process.exit(1); }
  const { CACHE } = await import(pathToFileURL(path.join(REPO, 'scripts', 'lib', 'tools.mjs')).href);
  const LDIR = path.join(CACHE, 'listen');
  if (!fs.existsSync(path.join(LDIR, 'node_modules', '@huggingface', 'transformers'))) {
    console.log('installing Whisper (once)…'); fs.mkdirSync(LDIR, { recursive: true });
    if (!fs.existsSync(path.join(LDIR, 'package.json'))) fs.writeFileSync(path.join(LDIR, 'package.json'), '{"name":"listen","private":true}');
    sh('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts', '@huggingface/transformers@3.5.1'], { cwd: LDIR, shell: process.platform === 'win32' });
  }
  const dur = probe(voiceIn);
  // cut at pauses into ~15 s pieces (Whisper drops words on long takes)
  const sil = []; let open = null;
  for (const line of out('ffmpeg', ['-hide_banner', '-nostats', '-i', voiceIn, '-af', 'silencedetect=noise=-35dB:d=0.25', '-f', 'null', '-']).stderr.split(/\r?\n/)) {
    let m = line.match(/silence_start: ([\d.]+)/); if (m) open = +m[1];
    m = line.match(/silence_end: ([\d.]+)/); if (m && open != null) { sil.push((open + +m[1]) / 2); open = null; } }
  const cuts = [0]; for (const s of sil) if (s - cuts.at(-1) > 12 && dur - s > 4) cuts.push(s); cuts.push(dur);
  const listen = path.join(REPO, 'scripts', 'listen.mjs'); const words = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const pcm = path.join(work, `c${i}.f32`), js = path.join(work, `c${i}.json`);
    sh('ffmpeg', ['-v', 'error', '-y', '-ss', String(cuts[i]), '-t', String(cuts[i + 1] - cuts[i]), '-i', voiceIn, '-ac', '1', '-ar', '16000', '-f', 'f32le', pcm]);
    let ok = false;
    for (const m of ['Xenova/whisper-small', 'Xenova/whisper-base']) {
      const r = spawnSync(process.execPath, [listen, '--asr', m, pcm, js], { encoding: 'utf8', maxBuffer: 1 << 26 });
      if (r.status === 0) { ok = true; break; }
    }
    if (ok) words.push(...JSON.parse(fs.readFileSync(js, 'utf8')).map(w => ({ w: w.w, s: +(w.s + cuts[i]).toFixed(2), e: +((w.e ?? cuts[i + 1] - cuts[i]) + cuts[i]).toFixed(2) })));
    fs.rmSync(pcm, { force: true });
    console.log(`piece ${i + 1}/${cuts.length - 1}: ${ok ? 'ok' : 'failed'}`);
  }
  // lines: break on a pause, on punctuation, or after 10 words
  const lines = []; let cur = [];
  words.forEach((w, i) => { cur.push(w); const nx = words[i + 1];
    if (!nx || nx.s - w.e > 0.35 || /[.،,؟?!…]$/.test(w.w) || cur.length >= 10) { lines.push(cur); cur = []; } });
  const txt = lines.map(l => `[${l[0].s.toFixed(2)} – ${l.at(-1).e.toFixed(2)}] ${l.map(w => w.w).join(' ')}`).join('\n');
  fs.writeFileSync(path.join(dir, 'transcript.txt'), `# ${proj} · voice ${cfg.voice} · ${dur.toFixed(2)} s (times in the ORIGINAL voice)\n${txt}\n`);
  fs.writeFileSync(path.join(work, 'words-raw.json'), JSON.stringify(words));
  console.log(`\nwrote ${path.join(dir, 'transcript.txt')}\nUpload it to the chat (Whisper makes mistakes in Darija: the chat fixes the words, the times stay).`);
}

// ---------- shared: timing + sped-up voice ----------
function prepare() {
  if (fs.existsSync(path.join(dir, 'mktiming.mjs'))) sh(process.execPath, [path.join(dir, 'mktiming.mjs')]);
  if (!fs.existsSync(voiceIn)) { console.error('missing voice', voiceIn); process.exit(1); }
  const vf = path.join(dir, 'voice-final.mp3');
  if (!fs.existsSync(vf) || fs.statSync(vf).mtimeMs < Math.max(fs.statSync(voiceIn).mtimeMs, fs.existsSync(cfgFile) ? fs.statSync(cfgFile).mtimeMs : 0)) {
    const sp = +cfg.speed || 1;
    sh('ffmpeg', ['-v', 'error', '-y', '-i', voiceIn, ...(sp !== 1 ? ['-filter:a', `atempo=${sp}`] : []), '-c:a', 'libmp3lame', '-b:a', '192k', vf]);
    console.log(`voice-final.mp3: ×${sp} → ${probe(vf).toFixed(2)} s`);
  }
  return path.join(dir, 'voice-final.mp3');
}
async function pageDo(file, fn) {
  const { chromium } = require('playwright'); const serve = require('./serve.js');
  const { srv, port } = await serve(); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('[page error]', e.message));
  await p.goto(`http://localhost:${port}/projects/${proj}/${file}`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  const r = await fn(p); await b.close(); srv.close(); return r;
}

async function preview() {
  prepare();
  const D = await pageDo('film.html', p => p.evaluate(() => window.DURATION));
  const ts = extra ? extra.split(',').map(Number) : Array.from({ length: Math.ceil(D / 2.5) }, (_, i) => +(i * 2.5 + 0.6).toFixed(2)).filter(t => t < D);
  fs.rmSync(path.join(dir, 'stills'), { recursive: true, force: true });
  sh(process.execPath, [path.join(here, 'render.js'), proj, '--stills', ts.join(',')]);
  const tmp = path.join(work, 'sheet'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
  ts.forEach((t, i) => fs.copyFileSync(path.join(dir, 'stills', `t${t.toFixed(2)}.png`), path.join(tmp, `s${String(i).padStart(3, '0')}.png`)));
  const cols = Math.min(6, ts.length), rows = Math.ceil(ts.length / cols);
  sh('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tmp, 's%03d.png'), '-vf', `scale=270:480,drawtext=text='%{n}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', '-q:v', '3', path.join(dir, 'preview.jpg')]);
  console.log(`\nwrote ${path.join(dir, 'preview.jpg')}  (frame k = ${ts.map((t, i) => `${i}:${t}s`).join(' ')})\nUpload preview.jpg to the chat for review. Full-size frames are in stills/.`);
}

async function final() {
  const vf = prepare();
  const D = await pageDo('film.html', p => p.evaluate(() => window.DURATION));
  const N = 4, step = Math.ceil(D / N * 30) / 30, tags = ['a', 'b', 'c', 'd'];
  const parts = tags.map((x, i) => ({ x, from: +(i * step).toFixed(4), to: +Math.min(D, (i + 1) * step).toFixed(4) })).filter(s => s.to > s.from);
  console.log(`rendering ${D.toFixed(2)} s in ${parts.length} parts…`);
  await Promise.all(parts.map(s => new Promise((res, rej) => {
    const c = spawn(process.execPath, [path.join(here, 'render.js'), proj, '--tag', s.x, '--from', String(s.from), '--to', String(s.to), '--out', `seg-${s.x}.mp4`], { cwd: STUDIO, stdio: ['ignore', 'pipe', 'inherit'] });
    c.stdout.on('data', d => { const l = String(d).trim().split('\n').at(-1); if (/frame \d+\//.test(l)) process.stdout.write(`[${s.x}] ${l}\n`); });
    c.on('exit', code => (code ? rej(new Error('render ' + s.x)) : res())); })));
  // video: join the parts
  fs.writeFileSync(path.join(work, 'parts.txt'), parts.map(s => `file '${path.join(dir, `seg-${s.x}.mp4`).replace(/\\/g, '/')}'`).join('\n'));
  sh('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(work, 'parts.txt'), '-map', '0:v', '-c', 'copy', path.join(work, 'video.mp4')]);
  // sound: SFX events from every part, music bed, voice
  const ev = []; const seen = new Set();
  for (const s of parts) for (const e of JSON.parse(fs.readFileSync(path.join(dir, `frames-${s.x}`, 'events.json'), 'utf8'))) {
    const t = +(e.t + s.from).toFixed(3), k = e.type + t; if (!seen.has(k)) { seen.add(k); ev.push({ t, type: e.type }); } }
  fs.writeFileSync(path.join(work, 'events.json'), JSON.stringify(ev.sort((a, b) => a.t - b.t)));
  const sfx = path.join(work, 'sfx.wav'); sh(process.execPath, [path.join(here, 'sfx.mjs'), path.join(work, 'events.json'), String(D), sfx]);
  const ins = ['-i', path.join(work, 'video.mp4'), '-i', sfx, '-i', vf]; let mix = '[2:a]volume=1.0,apad[v];[1:a]volume=0.4[s];', n = 2;
  if (cfg.music && cfg.music !== 'none') {
    let mf = cfg.music; if (['lofi', 'beat'].includes(mf)) { mf = path.join(work, 'music.wav'); sh(process.execPath, [path.join(here, 'music', `${cfg.music}.mjs`), String(D), mf]); } else mf = path.join(dir, mf);
    ins.push('-i', mf); mix += `[3:a]volume=${cfg.musicVol}[m];[v][s][m]amix=inputs=3:duration=first:normalize=0[a]`; n = 3;
  } else mix += '[v][s]amix=inputs=2:duration=first:normalize=0[a]';
  const OUT = path.join(dir, `${proj}-anass.mp4`);
  sh('ffmpeg', ['-v', 'error', '-y', ...ins, '-filter_complex', mix, '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '8M', '-bufsize', '16M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(D), '-movflags', '+faststart', OUT]);
  const lv = out('ffmpeg', ['-i', OUT, '-af', 'volumedetect', '-f', 'null', '-']).stderr.match(/mean_volume: [-\d.]+ dB|max_volume: [-\d.]+ dB/g) || [];
  console.log(`\nwrote ${OUT}  (${probe(OUT).toFixed(2)} s, ${lv.join(', ')})`);
}

async function cover() {
  const f = path.join(dir, 'cover.html'); if (!fs.existsSync(f)) { console.error('missing', f); process.exit(1); }
  await pageDo('cover.html', p => p.locator('body > *').first().screenshot({ path: path.join(dir, 'cover.png') }));
  console.log('wrote', path.join(dir, 'cover.png'));
}

({ transcribe, preview, final, cover }[step] || (() => { console.error('unknown step', step); process.exit(1); }))();
