#!/usr/bin/env node
// Hands in a finished reel, the same way for every engine:
//   node autopilot/edit/deliver.mjs <id> <final.mp4> [cover.jpg] --storyboard sheet.jpg --layout-clean --sheet-reviewed --scene-sounds --safe-zone
// Files go straight to Drive through the one-use addresses in ~/autopilot-work/<id>/job.json. Then autopilot-qa decides.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const WORK = process.env.AUTOPILOT_WORK ?? path.join(os.homedir(), 'autopilot-work'), argv = process.argv.slice(2), die = m => { console.error('FAILED: ' + m); process.exit(1); };
const si = argv.indexOf('--storyboard'), story = si < 0 ? null : argv.splice(si, 2)[1], flags = argv.filter(a => a.startsWith('--')), [id, video, coverIn] = argv.filter(a => !a.startsWith('--'));
if (!id || !video) die('usage: deliver.mjs <id> <final.mp4> [cover.jpg] [--storyboard sheet.jpg] [checks]');
const jf = path.join(WORK, id, 'job.json'); if (!fs.existsSync(jf)) die(`no job ${id} on this machine: start with next-job.mjs`);
const job = JSON.parse(fs.readFileSync(jf)), sent = job.sent ?? {}, save = () => fs.writeFileSync(jf, JSON.stringify({ ...job, sent }, null, 1));
for (const f of [video, coverIn, story]) if (f && !fs.existsSync(f)) die('file not found: ' + f);
if (sent.done) die(`already delivered. For a new version: next-job.mjs --engine ${job.engine} --renew ${id}`);
let cover = coverIn; if (!cover) { cover = path.join(WORK, id, 'cover.jpg'); if (spawnSync('ffmpeg', ['-v', 'error', '-y', '-nostdin', '-i', video, '-frames:v', '1', '-q:v', '2', cover]).status) die('could not take the first frame as cover'); }
else if (!/\.jpe?g$/i.test(cover)) { const j = path.join(WORK, id, 'cover.jpg'); if (spawnSync('ffmpeg', ['-v', 'error', '-y', '-nostdin', '-i', cover, '-frames:v', '1', '-q:v', '2', j]).status) die('cover is not a picture'); cover = j; }
async function put(kind, body, size) {
  if (sent[kind]) return; const url = job.uploads[kind];
  if (url.startsWith('file://')) { fs.writeFileSync(new URL(url), typeof body === 'string' ? body : fs.readFileSync(body.path)); sent[kind] = true; return save(); }
  let at = 0; for (let n = 0; n < 6; n++) { // resumable: after a cut, ask Drive how much it has and go on from there
    try {
      const data = typeof body === 'string' ? Buffer.from(body).subarray(at) : (await fs.openAsBlob(body.path)).slice(at);
      const r = await fetch(url, { method: 'PUT', body: data, headers: { 'Content-Range': at < size ? `bytes ${at}-${size - 1}/${size}` : `bytes */${size}` } });
      if (r.ok) { sent[kind] = true; return save(); }
      if (r.status === 404 || r.status === 410) die(`upload address expired. Run: next-job.mjs --engine ${job.engine} --renew ${id}`);
    } catch { /* network cut: retried below */ }
    await new Promise(r => setTimeout(r, 2000 * 2 ** n));
    try { const q = await fetch(url, { method: 'PUT', headers: { 'Content-Range': `bytes */${size}` } }); if (q.ok) { sent[kind] = true; return save(); } const g = q.headers.get('range'); at = g ? +g.split('-')[1] + 1 : 0; } catch { /* tried again by the loop */ }
  }
  die('could not send the ' + kind);
}
const files = { video, cover, ...(story ? { storyboard: story } : {}) };
for (const [k, f] of Object.entries(files)) { await put(k, { path: f }, fs.statSync(f).size); console.log('sent: ' + k); }
const on = f => flags.includes('--' + f), done = JSON.stringify({ job_id: id, claim: job.claim, engine: job.engine, started_at: job.started_at, finished_at: new Date().toISOString(),
  files: Object.fromEntries(Object.keys(files).map(k => [k, job.files[k]])), checks: { layout_clean: on('layout-clean'), sheet_reviewed: on('sheet-reviewed'), scene_sounds: on('scene-sounds'), safe_zone: on('safe-zone') } }, null, 1);
await put('done', done, Buffer.byteLength(done)); console.log('sent: done');
if (!process.env.AUTOPILOT_FAKE && !process.env.GITHUB_ACTIONS) { // in Actions the next step starts it; if this fails the hourly quality control finds the video anyway
  const r = spawnSync('gh', ['api', '-X', 'POST', 'repos/anassajrx/khaam-reminder/dispatches', '-f', 'event_type=autopilot-qa'], { encoding: 'utf8' }); console.log(r.status ? 'quality control will start within the hour' : 'quality control started'); }
