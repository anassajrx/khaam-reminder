// Bakes a static page to PNG:  node bake.mjs tajine-photo.html tajine.png 1080 1350
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const serve = require('../../engine/serve.js');
const [page_, out, w = 1080, h = 1350] = process.argv.slice(2);
const { srv, port } = await serve();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', e => console.log('[err]', e.message));
await page.goto(`http://localhost:${port}/projects/tajine/${page_}`);
await page.waitForFunction(() => window.ready, null, { timeout: 180000 });
await page.locator('canvas').first().screenshot({ path: path.resolve(out) });
await browser.close(); srv.close(); console.log('baked', out);
