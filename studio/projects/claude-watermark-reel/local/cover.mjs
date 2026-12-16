// Reel cover (1080x1920; the key content sits inside the 3:4 profile-grid crop, y 240..1680):  node cover.mjs <projdir> <out.png>
import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire('/home/claude/tools/package.json'); const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const F = '/home/claude/tools/node_modules/@fontsource/';
GlobalFonts.registerFromPath(F + 'cairo/files/cairo-arabic-800-normal.woff2', 'Cairo'); GlobalFonts.registerFromPath(F + 'cairo/files/cairo-latin-800-normal.woff2', 'Cairo');
GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-latin-700-normal.woff2', 'Readex Pro'); GlobalFonts.registerFromPath(F + 'readex-pro/files/readex-pro-arabic-700-normal.woff2', 'Readex Pro');
for (const w of [500, 600, 700]) GlobalFonts.registerFromPath(F + `inter/files/inter-latin-${w}-normal.woff2`, 'Inter');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 'DejaVu Sans Mono'); GlobalFonts.registerFromPath('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf', 'Noto Color Emoji');
const [dir, out] = process.argv.slice(2);
const H = await import(pathToFileURL(path.join(dir, 'hud.js'))); const D = await import(pathToFileURL(path.join(dir, 'draw.js')));
const c = createCanvas(1080, 1920), g = c.getContext('2d'), mk = (w, h) => createCanvas(w, h);
H.neonBG(g, mk, 0.3);
// text chips row with a glowing hidden watermark under it
const ws = ['The', 'weather', 'in', 'Casablanca', 'is', 'nice'], pos = []; let x = 70; g.font = '700 44px Inter';
for (const w of ws) { const wd = Math.max(70, g.measureText(w).width + 40); pos.push({ x: x + wd / 2, w }); x += wd + 14; }
const off = (1080 - x + 14) / 2 - 70; pos.forEach((p, i) => H.tok(g, p.x + off, 520, p.w, 1, { size: 44, noPop: true, state: [1, 3, 5].includes(i) ? 'win' : 'n' }));
H.goldKey(g, 830, 700, .85, -.3, 1, 1.4);
H.fingerprint(g, 250, 760, .7, 1, .9);
// headline
function big(text, y, size, col, font = 'Cairo, "Noto Color Emoji"') { g.save(); g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (/[\u0600-\u06FF]/.test(text)) g.direction = 'rtl'; g.lineWidth = size * .18; g.strokeStyle = '#10061F'; g.strokeText(text, 540, y); g.shadowColor = col; g.shadowBlur = 30; g.fillStyle = col; g.fillText(text, 540, y); g.restore(); }
big('Claude', 1000, 170, '#FFFFFF', 'Inter');
big('كيخبّي watermark', 1180, 112, '#FFD23F');
big('فكل text كيكتب ليك 😳', 1320, 84, '#FFFFFF');
// BAD NEWS tag
g.save(); g.translate(540, 330); g.rotate(-.06); g.font = '900 84px Inter'; const tw = g.measureText('BAD NEWS').width + 90; g.shadowColor = '#FF2D46'; g.shadowBlur = 40;
D.rr(g, -tw / 2, -66, tw, 132, 20); g.fillStyle = '#FF2D46'; g.fill(); g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BAD NEWS', 0, 5); g.restore();
// Anass, shocked, pointing at the headline
H.spot(g, 880, 1560, 280);
D.person(g, 'anass', { x: 880, y: 1800, s: .56, face: -1, mouth: 'jaw', eyes: 'wide', browUp: [14, 14], arms: [[-14, -8], [-140, -160]], point: 1 });
D.qmark(g, 1000, 1450, .5, 1, '!', '#FF4040');
H.vignette(g);
fs.writeFileSync(out, c.toBuffer('image/png')); console.log('wrote', out);
