// node engine/board.js <project> [shotIndex...]  → projects/<project>/storyboard/shot-N.png + storyboard.png
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { execFileSync } = require('child_process');
const serve = require('./serve');

(async () => {
  const proj = process.argv[2]; const only = process.argv.slice(3).map(Number);
  const out = path.resolve(__dirname, '..', 'projects', proj, 'storyboard'); fs.mkdirSync(out, { recursive: true });
  const { srv, port } = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', m => m.type() === 'error' && console.log('[page]', m.text()));
  page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto(`http://localhost:${port}/projects/${proj}/board.html`);
  await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
  const n = await page.evaluate(() => window.SHOT_COUNT);
  const idx = only.length ? only.map(i => i - 1) : [...Array(n).keys()];
  for (const i of idx) {
    const t = Date.now();
    await page.evaluate(i => window.shot(i), i);
    await page.locator('#stage').screenshot({ path: path.join(out, `shot-${i + 1}.png`) });
    console.log(`shot ${i + 1} ${Date.now() - t}ms`);
  }
  await browser.close(); srv.close();
  const files = [...Array(n).keys()].map(i => path.join(out, `shot-${i + 1}.png`)).filter(fs.existsSync);
  if (files.length > 1) {
    const cols = Math.min(5, files.length), rows = Math.ceil(files.length / cols);
    const inputs = files.flatMap(f => ['-i', f]);
    const scaled = files.map((_, i) => `[${i}]scale=432:768[s${i}]`).join(';');
    const layout = files.map((_, i) => `${(i % cols) * 432}_${Math.floor(i / cols) * 768}`).join('|');
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${scaled};${files.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=black`, path.join(out, 'storyboard.png')]);
  }
})();
