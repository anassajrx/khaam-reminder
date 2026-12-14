// Records the live Deskpet site with a visible animated cursor: home → copy the prompt → upload the sheet → preview → download.
//   node record.mjs  → rec/site.mp4 (30 fps, 2160×1350 = 1080×675 at 2×), rec/marks.json (step start times), rec/*.png stills
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const here = path.dirname(fileURLToPath(import.meta.url)); const require = createRequire(path.join(here, '../../package.json'));
const { chromium } = require('playwright');
const URL = process.env.SITE || 'https://desktop-pet-maker.vercel.app/';
const OUT = path.join(here, 'rec'); fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'f'), { recursive: true });
const W = 1080, H = 675;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, bypassCSP: true, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
await ctx.addInitScript(() => {
  const mk = () => {
    if (document.getElementById('__cur')) return;
    const st = document.createElement('style'); st.textContent = `#__cur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:30px;height:40px;transform:translate(-100px,-100px);transition:none}
#__cur svg{width:30px;height:40px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));transition:transform .12s}#__cur.down svg{transform:scale(.82)}
.__rip{position:fixed;z-index:2147483646;pointer-events:none;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:3px solid #624de3;animation:__r .55s ease-out forwards}
@keyframes __r{to{transform:scale(4.5);opacity:0}}`;
    document.documentElement.appendChild(st);
    const c = document.createElement('div'); c.id = '__cur';
    c.innerHTML = '<svg viewBox="0 0 24 32"><path d="M2 2 L2 26 L8 20 L12.5 30 L16.5 28.2 L12 18.5 L20.5 18.5 Z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(c);
    addEventListener('mousemove', e => { c.style.transform = `translate(${e.clientX - 3}px,${e.clientY - 2}px)`; }, true);
    addEventListener('mousedown', e => { c.classList.add('down'); const r = document.createElement('div'); r.className = '__rip'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.documentElement.appendChild(r); setTimeout(() => r.remove(), 700); }, true);
    addEventListener('mouseup', () => c.classList.remove('down'), true);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', mk); else mk();
});
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const frames = []; let n = 0;
cdp.on('Page.screencastFrame', async f => {
  const file = `f${String(n++).padStart(5, '0')}.jpg`; fs.writeFileSync(path.join(OUT, 'f', file), Buffer.from(f.data, 'base64'));
  frames.push({ file, t: f.metadata.timestamp }); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
});
const marks = {}; let T0 = 0; const now = () => Date.now() / 1000;
const mark = k => { marks[k] = +(now() - T0).toFixed(2); console.log('mark', k, marks[k]); };
const wait = ms => page.waitForTimeout(ms);
let mx = W / 2, my = H * .6;
async function moveTo(x, y, ms = 700) { const steps = Math.max(8, Math.round(ms / 16)); for (let i = 1; i <= steps; i++) { const k = i / steps, e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; await page.mouse.move(mx + (x - mx) * e, my + (y - my) * e); await wait(ms / steps * .6); } mx = x; my = y; }
async function moveToEl(sel, ms) { const b = await page.locator(sel).first().boundingBox(); await moveTo(b.x + b.width / 2, b.y + b.height / 2, ms); }
async function click() { await page.mouse.down(); await wait(110); await page.mouse.up(); }
async function smoothScrollTo(sel, ms = 1400, off = 40) {
  await page.evaluate(([sel, ms, off]) => new Promise(res => { const el = sel === 'top' ? null : document.querySelector(sel); const y0 = scrollY, y1 = el ? el.getBoundingClientRect().top + scrollY - off : 0; const t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; scrollTo(0, y0 + (y1 - y0) * e); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }), [sel, ms, off]);
}
async function shot(name) { await page.screenshot({ path: path.join(OUT, name + '.png') }); }

await page.goto(URL, { waitUntil: 'networkidle' });
await page.evaluate(() => document.documentElement.style.scrollBehavior = 'auto');
await page.mouse.move(mx, my); await wait(600);
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: W * 2, maxHeight: H * 2, everyNthFrame: 1 });
T0 = now(); await wait(300);
mark('home'); await moveTo(W * .62, H * .45, 900); await wait(1600); await shot('home');
await smoothScrollTo('#how', 1600); await wait(1200); await shot('how');
mark('make'); await smoothScrollTo('#make', 1600); await wait(900); await shot('make');
mark('copy'); await moveToEl('#copyPrompt', 900); await wait(350); await click(); await wait(1400); await shot('copied');
mark('upload'); await smoothScrollTo('#upload', 1500); await wait(500); await moveToEl('#drop', 800); await wait(400); await click().catch(() => {});
await page.locator('#file').setInputFiles(path.join(here, 'assets/sheet.png')); await wait(300);
mark('preview'); await page.waitForSelector('#result:not([hidden])', { timeout: 30000 }).catch(() => {}); await wait(600);
await smoothScrollTo('#result', 1000, 70); await moveTo(W * .82, H * .2, 700); await wait(3800); await shot('preview');
mark('tiles'); await smoothScrollTo('.tiles-head', 1600, 30); await wait(1800); await shot('tiles');
mark('download'); await smoothScrollTo('#download-step', 1500); await wait(400);
await moveToEl('#petName', 700); await click(); await page.locator('#petName').pressSequentially('Leo', { delay: 140 }); await wait(400);
await moveToEl('#download', 800); await wait(300);
const dl = page.waitForEvent('download', { timeout: 30000 }).catch(() => null);
mark('click'); await click(); const d = await dl; if (d) await d.saveAs(path.join(OUT, 'pet.zip')); await wait(1800); await shot('downloaded');
mark('end'); await wait(300);
await cdp.send('Page.stopScreencast'); await browser.close();
// frames → constant 30 fps video (each frame shown until the next one arrives)
const t0 = frames[0].t; let list = 'ffconcat version 1.0\n';
frames.forEach((f, i) => { const d = (frames[i + 1]?.t ?? f.t + .5) - f.t; list += `file 'f/${f.file}'\nduration ${d.toFixed(4)}\n`; });
list += `file 'f/${frames.at(-1).file}'\n`; fs.writeFileSync(path.join(OUT, 'list.txt'), list);
const shift = +(t0 - (T0)).toFixed(3);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'list.txt'), '-vf', 'fps=30,scale=2160:1350:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', path.join(OUT, 'site.mp4')], { cwd: OUT });
fs.writeFileSync(path.join(OUT, 'marks.json'), JSON.stringify({ ...marks, firstFrame: shift, frames: frames.length }, null, 1));
fs.rmSync(path.join(OUT, 'f'), { recursive: true, force: true }); fs.rmSync(path.join(OUT, 'list.txt'));
console.log('done', frames.length, 'frames', marks);
