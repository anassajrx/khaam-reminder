// Phone screen drawings (generic messaging UI — no real app logos).
import { FONT, roundRect } from './kit3d.js';

const W = 540, H = 1140;

function base(g, bg = '#efe7dc') {
  g.setTransform(1, 0, 0, 1, 0, 0); g.direction = 'rtl';
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
}

function statusBar(g, color = '#fff') {
  g.fillStyle = color; g.font = `600 24px ${FONT}`; g.textAlign = 'left'; g.direction = 'ltr';
  g.fillText('09:41', 34, 44); g.textAlign = 'right'; g.fillText('▮▮▮  100%', W - 30, 44); g.direction = 'rtl';
}

function wrap(g, text, maxW) {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

export function chat(ph, o) {
  const g = ph.userData.ctx; base(g, '#ece5dd');
  // wallpaper dots
  g.fillStyle = 'rgba(0,0,0,.035)';
  for (let y = 120; y < H; y += 46) for (let x = (y / 46) % 2 ? 20 : 43; x < W; x += 46) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  g.fillStyle = o.header || '#128c5e'; g.fillRect(0, 0, W, 150); statusBar(g);
  g.fillStyle = '#cfd8dc'; g.beginPath(); g.arc(W - 70, 104, 30, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = `700 32px ${FONT}`; g.textAlign = 'right'; g.fillText(o.name, W - 118, 100);
  g.font = `400 21px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText(o.status || 'متصل الآن', W - 118, 132);
  let y = 200;
  for (const m of o.msgs) {
    g.font = `600 ${m.fs || 30}px ${FONT}`;
    const lines = wrap(g, m.text, 330); const lh = (m.fs || 30) * 1.45;
    const bw = Math.max(...lines.map(l => g.measureText(l).width)) + 48, bh = lines.length * lh + 36;
    const x = m.me ? 26 : W - 26 - bw;
    g.fillStyle = m.me ? '#d9fdd3' : '#ffffff'; g.shadowColor = 'rgba(0,0,0,.12)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
    roundRect(g, x, y, bw, bh, 22); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = m.color || '#111b21'; g.textAlign = 'right';
    lines.forEach((l, i) => g.fillText(l, x + bw - 24, y + 22 + lh * (i + 0.72)));
    y += bh + 22;
  }
  // input bar
  g.fillStyle = '#fff'; roundRect(g, 20, H - 100, W - 120, 70, 35); g.fill();
  g.fillStyle = o.header || '#128c5e'; g.beginPath(); g.arc(W - 55, H - 65, 35, 0, 7); g.fill();
  ph.userData.redraw();
}

export function lockSms(ph, o) {
  const g = ph.userData.ctx; base(g);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2c4d7a'); gr.addColorStop(1, '#16202e');
  g.fillStyle = gr; g.fillRect(0, 0, W, H); statusBar(g);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.direction = 'ltr'; g.font = `300 140px ${FONT}`; g.fillText('09:41', W / 2, 290);
  g.direction = 'rtl'; g.font = `400 28px ${FONT}`; g.fillText('الثلاثاء 2 دجنبر', W / 2, 340);
  // notification card
  g.fillStyle = 'rgba(255,255,255,.92)'; roundRect(g, 26, 420, W - 52, 250, 30); g.fill();
  g.fillStyle = '#2e7d32'; roundRect(g, W - 100, 446, 50, 50, 12); g.fill();
  g.fillStyle = '#555'; g.textAlign = 'right'; g.font = `600 24px ${FONT}`; g.fillText('رسائل · SMS', W - 116, 480);
  g.fillStyle = '#111'; g.font = `600 27px ${FONT}`; g.fillText('رمز التحقق ديالك هو:', W - 54, 545);
  g.direction = 'ltr'; g.textAlign = 'center'; g.font = `700 66px ${FONT}`; g.fillStyle = '#111';
  g.fillText(o.code || '482 913', W / 2, 630);
  ph.userData.redraw();
}

export function verify(ph, o) {
  const g = ph.userData.ctx; base(g, '#0f1418'); statusBar(g);
  g.fillStyle = '#25d366'; g.textAlign = 'center'; g.font = `700 36px ${FONT}`; g.fillText('تأكيد الرقم', W / 2, 190);
  g.fillStyle = '#c9d1d6'; g.font = `400 24px ${FONT}`; g.fillText('دخّل الرمز اللي وصل ف SMS', W / 2, 240);
  const code = (o.code || '482913').split('');
  code.forEach((d, i) => {
    const x = 60 + i * 72, y = 330;
    g.fillStyle = '#1d262c'; roundRect(g, x, y, 60, 84, 12); g.fill();
    g.fillStyle = '#fff'; g.direction = 'ltr'; g.font = `700 50px ${FONT}`; g.fillText(d, x + 30, y + 60);
    g.fillStyle = '#25d366'; g.fillRect(x + 6, y + 90, 48, 4);
  });
  if (o.ok) { g.fillStyle = '#25d366'; g.beginPath(); g.arc(W / 2, 640, 90, 0, 7); g.fill();
    g.strokeStyle = '#0f1418'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(W / 2 - 40, 640); g.lineTo(W / 2 - 8, 672); g.lineTo(W / 2 + 46, 606); g.stroke();
    g.fillStyle = '#fff'; g.direction = 'rtl'; g.font = `700 32px ${FONT}`; g.fillText('مرحبا بيك!', W / 2, 800); }
  ph.userData.redraw();
}

export function loggedOut(ph) {
  const g = ph.userData.ctx; base(g, '#3a3f45'); statusBar(g);
  g.fillStyle = '#e5484d'; g.beginPath(); g.arc(W / 2, 420, 90, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 18; g.lineCap = 'round';
  g.beginPath(); g.moveTo(W / 2 - 36, 384); g.lineTo(W / 2 + 36, 456); g.moveTo(W / 2 + 36, 384); g.lineTo(W / 2 - 36, 456); g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 34px ${FONT}`; g.fillText('تسجّل الخروج', W / 2, 590);
  g.fillStyle = '#c4c9cf'; g.font = `400 24px ${FONT}`; g.fillText('الرقم ديالك تسجّل', W / 2, 640); g.fillText('ف تيليفون آخر', W / 2, 676);
  ph.userData.redraw();
}

export function pin(ph) {
  const g = ph.userData.ctx; base(g, '#0f1418'); statusBar(g);
  g.fillStyle = '#25d366'; g.textAlign = 'center'; g.font = `700 34px ${FONT}`; g.fillText('التحقق بخطوتين', W / 2, 200);
  g.fillStyle = '#c9d1d6'; g.font = `400 24px ${FONT}`; g.fillText('دخّل PIN ديالك', W / 2, 250);
  for (let i = 0; i < 6; i++) { g.fillStyle = '#25d366'; g.beginPath(); g.arc(110 + i * 64, 360, 16, 0, 7); g.fill(); }
  ph.userData.redraw();
}
