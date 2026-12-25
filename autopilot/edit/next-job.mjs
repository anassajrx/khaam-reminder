#!/usr/bin/env node
// Next reel to edit, for any engine:   node autopilot/edit/next-job.mjs --engine A
//   --heartbeat <id>   still working on it          --release <id> --reason "..."   give it back
//   --renew <id>       new upload addresses for a reel this engine holds
// With the secrets in the environment the work is done here; without them (engines A and B) the workflow autopilot-jobs does it and
// answers on a temporary branch of the PRIVATE repo content-os. Files go to ~/autopilot-work/<id>/, outside every repository.
import { spawnSync } from 'node:child_process'; import crypto from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), argv = process.argv.slice(2);
const opt = k => { const i = argv.indexOf('--' + k); return i < 0 ? null : argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
const engine = opt('engine'), action = ['heartbeat', 'release', 'renew'].find(k => opt(k) !== null) ?? 'next', id = action === 'next' ? '' : opt(action);
if (!/^[ABC]$/.test(engine ?? '') || (action !== 'next' && !/^[\w-]+$/.test(id))) { console.error('usage: next-job.mjs --engine A|B|C [--heartbeat|--release|--renew <id>] [--reason "..."]'); process.exit(2); }
const WORK = process.env.AUTOPILOT_WORK ?? path.join(os.homedir(), 'autopilot-work'), KH = 'anassajrx/khaam-reminder', CO = 'https://github.com/anassajrx/content-os';
const run = (c, a, o = {}) => spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 28, ...o }), sleep = s => new Promise(r => setTimeout(r, s * 1000));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ap-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));

function local() {
  const a = ['-m', 'autopilot.edit.jobs', action, '--engine', engine, '--id', id, '--reason', opt('reason') ?? '', '--reset', opt('reset') ?? '', '--out', path.join(tmp, 'b')];
  const r = run('python3', a, { cwd: REPO }); if (r.status || /not configured/.test(r.stdout)) { console.error((r.stdout + r.stderr).trim()); process.exit(1); }
  return /: done/.test(r.stdout);
}
async function remote() {
  const nonce = crypto.randomBytes(12).toString('hex'), branch = 'autopilot-job-' + nonce;
  const p = { event_type: 'autopilot-jobs', client_payload: { nonce, engine, action, id, reason: (opt('reason') ?? '').slice(0, 200), reset: opt('reset') ?? '' } };
  const r = run('gh', ['api', '-X', 'POST', `repos/${KH}/dispatches`, '--input', '-'], { input: JSON.stringify(p) });
  if (r.status) { console.error('could not start autopilot-jobs: ' + r.stderr.trim()); process.exit(1); }
  if (action === 'heartbeat' || action === 'release') { console.log('envoyé'); return null; }
  for (let i = 0; i < 72; i++) { // up to 12 minutes
    await sleep(10);
    if (run('git', ['ls-remote', '--exit-code', CO, 'refs/heads/' + branch]).status) continue;
    const c = run('git', ['clone', '-q', '--depth', '1', '--branch', branch, CO, path.join(tmp, 'b')]); if (c.status) { console.error(c.stderr); process.exit(1); }
    fs.rmSync(path.join(tmp, 'b/.git'), { recursive: true, force: true }); return !JSON.parse(fs.readFileSync(path.join(tmp, 'b/job.json'))).nothing;
  }
  console.error('autopilot-jobs did not answer in 12 minutes. Look at the Actions tab of khaam-reminder.'); process.exit(1);
}
const here = process.env.AUTOPILOT_FAKE || process.env.GOOGLE_REFRESH_TOKEN && process.env.NOTION_TOKEN, ok = here ? local() : await remote();
if (action === 'heartbeat' || action === 'release') { if (here) console.log(ok ? 'ok' : 'ce reel n’est plus réservé par ce moteur'); process.exit(here && !ok ? 1 : 0); }
if (!ok) { console.log('rien à faire'); process.exit(0); }
const job = JSON.parse(fs.readFileSync(path.join(tmp, 'b/job.json'))), dir = path.join(WORK, job.id);
fs.mkdirSync(WORK, { recursive: true, mode: 0o700 }); fs.rmSync(dir, { recursive: true, force: true }); fs.cpSync(path.join(tmp, 'b'), dir, { recursive: true });
const prompt = fs.readFileSync(path.join(dir, 'prompt.md'), 'utf8').replaceAll('{REPO}', REPO).replaceAll('{VOICE}', path.join(dir, job.voice)); fs.writeFileSync(path.join(dir, 'prompt.md'), prompt);
if (process.env.GITHUB_ACTIONS) { fs.appendFileSync(process.env.GITHUB_OUTPUT, `dir=${dir}\nid=${job.id}\nproject=${job.project}\n`); console.log('one reel reserved'); } else console.log(prompt); // the Actions log is public
