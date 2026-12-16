// Real screenshots of Anthropic's watermark article (GitHub Actions, Playwright Chromium).
//   node capture.mjs <url> <outDir>  → page.png (full page, 1080 px wide), crop-a/b/c.png, boxes.json, article.txt
// The page's text is never changed: crops are plain clips of the rendered page.
import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PW_DIR + '/package.json')('playwright');
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const r = await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(e => { console.log('goto', e.message); return null; });
console.log('status', r?.status(), 'final', p.url());
await p.waitForTimeout(2500);
// close cookie banners if any (click buttons that accept/close), without touching the article
for (const t of ['Accept all cookies', 'Accept All Cookies', 'Accept all', 'Accept', 'Reject all', 'Close']) {
  const btn = p.getByRole('button', { name: t, exact: true }); if (await btn.count().catch(() => 0)) { await btn.first().click().catch(() => {}); await p.waitForTimeout(600); break; } }
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 800) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); });
await p.waitForTimeout(1200);
fs.writeFileSync(path.join(out, 'article.txt'), await p.evaluate(() => document.body.innerText));
await p.screenshot({ path: path.join(out, 'page.png'), fullPage: true });
// boxes: smallest block holding a phrase; (b) also takes the next block (EU AI Act line); (a) = h1 + date
const boxes = await p.evaluate(() => {
  const blocks = [...document.querySelectorAll('h1,h2,h3,p,li,time,blockquote,div,span')];
  const find = re => { let best = null; for (const el of blocks) { const tx = el.innerText || ''; if (!re.test(tx.replace(/\s+/g, ' '))) continue; const r = el.getBoundingClientRect(); if (!r.height) continue; if (!best || r.height * r.width < best.r.height * best.r.width) best = { el, r }; } return best; };
  const box = (r) => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height });
  const res = {};
  const h1 = document.querySelector('h1'); if (h1) res.h1 = box(h1.getBoundingClientRect());
  const dt = find(/\b(Aug(ust)?\.? 14, 2026|14 Aug(ust)? 2026)\b/i); if (dt) res.date = box(dt.r);
  const fb = find(/Future Claude models will generate text that contains a watermark/i); if (fb) { res.b = box(fb.r); res.bText = fb.el.innerText;
    let n = fb.el.nextElementSibling; for (let k = 0; k < 3 && n; k++, n = n.nextElementSibling) { if (/AI Act/i.test(n.innerText)) { res.bNext = box(n.getBoundingClientRect()); res.bNextText = n.innerText; break; } }
    const ai = find(/EU AI Act|AI Act/i); if (ai) { res.ai = box(ai.r); res.aiText = ai.el.innerText; } }
  for (const [k, re] of [['c1', /light(ly)? edit/i], ['c2', /every word|complete(ly)? rewr|full(y)? rewr|rewritten/i], ['c3', /paraphras/i]]) { const f = find(re); if (f) { res[k] = box(f.r); res[k + 'Text'] = f.el.innerText; } }
  res.page = { w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight };
  return res;
});
fs.writeFileSync(path.join(out, 'boxes.json'), JSON.stringify(boxes, null, 1)); console.log(JSON.stringify(boxes, null, 1));
const clip = async (name, rs) => { rs = rs.filter(Boolean); if (!rs.length) return console.log('no', name);
  const x0 = 0, y0 = Math.max(0, Math.min(...rs.map(r => r.y)) - 40), y1 = Math.max(...rs.map(r => r.y + r.h)) + 40;
  await p.screenshot({ path: path.join(out, `crop-${name}.png`), fullPage: true, clip: { x: x0, y: y0, width: 1080, height: Math.min(1800, y1 - y0) } }); console.log('crop', name, y0, y1); };
await clip('a', [boxes.h1, boxes.date]);
await clip('b', [boxes.b, boxes.bNext || (boxes.ai && Math.abs(boxes.ai.y - boxes.b.y) < 700 ? boxes.ai : null)]);
await clip('c', [boxes.c1, boxes.c2 && boxes.c1 && Math.abs(boxes.c2.y - boxes.c1.y) < 900 ? boxes.c2 : (boxes.c1 ? null : boxes.c2)]);
await b.close();
