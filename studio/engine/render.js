// node engine/render.js <project> [--fps 30] [--from s] [--to s] [--audio file] [--out name.mp4] [--stills t1,t2,...]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { execFileSync } = require('child_process');
const serve = require('./serve');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };

(async () => {
  const proj = process.argv[2];
  const dir = path.resolve(__dirname, '..', 'projects', proj);
  const { srv, port } = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('[err]', e.message));
  page.on('console', m => m.type() === 'error' && console.log('[page]', m.text()));
  await page.goto(`http://localhost:${port}/projects/${proj}/film.html`);
  await page.waitForFunction(() => window.ready, null, { timeout: 120000 });
  const dur = await page.evaluate(() => window.DURATION);
  const stage = page.locator('#stage');
  const stills = arg('stills');
  if (stills) {
    fs.mkdirSync(path.join(dir, 'stills'), { recursive: true });
    for (const t of stills.split(',').map(Number)) { await page.evaluate(t => window.renderAt(t), t); await stage.screenshot({ path: path.join(dir, 'stills', `t${t.toFixed(2)}.png`) }); console.log('still', t); }
    await browser.close(); srv.close(); return;
  }
  const fps = +arg('fps', 30), from = +arg('from', 0), to = +arg('to', dur);
  // --tag <x> renders into frames-<x>/ so several segments can run in parallel
  const fdir = path.join(dir, 'frames' + (arg('tag') ? '-' + arg('tag') : '')); fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir, { recursive: true });
  const n = Math.round((to - from) * fps); const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.renderAt(t), from + i / fps);
    await stage.screenshot({ path: path.join(fdir, `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
    if (i % 60 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000 / (i + 1)).toFixed(2)}s/frame`);
  }
  const events = await page.evaluate(() => window.EVENTS || []);
  await browser.close(); srv.close();
  const out = path.join(dir, arg('out', 'video.mp4'));
  // sound: procedural SFX bed (+ voice when given)
  const evf = path.join(fdir, 'events.json'); fs.writeFileSync(evf, JSON.stringify(events.map(e => ({ ...e, t: e.t - from }))));
  const sfx = path.join(fdir, 'sfx.wav');
  execFileSync(process.execPath, [path.join(__dirname, 'sfx.mjs'), evf, String(to - from), sfx], { stdio: 'inherit' });
  const audio = arg('audio');
  const a = audio
    ? ['-i', sfx, '-ss', String(from), '-i', audio, '-filter_complex', '[2:a]volume=1.0,apad[v];[1:a]volume=0.55[s];[v][s]amix=inputs=2:duration=first:normalize=0[a]', '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', '-t', String(to - from)]
    : ['-i', sfx, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-t', String(to - from)];
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(fdir, 'f%05d.jpg'), ...a,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log('wrote', out);
})();
