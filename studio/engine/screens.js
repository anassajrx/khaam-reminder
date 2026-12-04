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

function wifiIcon(g, x, y, s, col, bars = 3) {
  g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = s * 0.16;
  for (let i = 1; i <= 3; i++) { g.globalAlpha = i <= bars ? 1 : 0.25; g.beginPath(); g.arc(x, y, s * i * 0.32, -Math.PI * 0.75, -Math.PI * 0.25); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = col; g.beginPath(); g.arc(x, y, s * 0.1, 0, 7); g.fill();
}
function lockIcon(g, x, y, s, col) {
  g.fillStyle = col; roundRect(g, x - s * 0.4, y - s * 0.1, s * 0.8, s * 0.6, s * 0.1); g.fill();
  g.strokeStyle = col; g.lineWidth = s * 0.12; g.beginPath(); g.arc(x, y - s * 0.1, s * 0.26, Math.PI, 0); g.stroke();
}

// Wi-Fi network list: nets = [{name, lock, bars, hi}]
export function wifiList(ph, nets, o = {}) {
  const g = ph.userData.ctx; base(g, '#f2f2f7'); statusBar(g, '#111');
  g.fillStyle = '#111'; g.textAlign = 'right'; g.font = `700 44px ${FONT}`; g.fillText('Wi-Fi', W - 40, 150);
  g.fillStyle = '#777'; g.font = `600 24px ${FONT}`; g.fillText('الشبكات القريبة', W - 40, 215);
  g.fillStyle = '#fff'; roundRect(g, 24, 235, W - 48, nets.length * 110, 26); g.fill();
  nets.forEach((n, i) => {
    const y = 235 + i * 110;
    if (n.hi) { g.fillStyle = n.hi; roundRect(g, 30, y + 6, W - 60, 98, 22); g.fill(); }
    if (i) { g.fillStyle = '#e3e3e8'; g.fillRect(40, y, W - 80, 2); }
    g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = '#111'; g.font = `600 32px ${FONT}`; g.fillText(n.name, 50, y + 66);
    wifiIcon(g, W - 70, y + 74, 52, '#111', n.bars ?? 3);
    if (n.lock) lockIcon(g, W - 130, y + 56, 30, '#111');
    if (n.connected) { g.fillStyle = '#1fa855'; g.font = `600 22px ${FONT}`; g.fillText('✓ connected', 50, y + 96); }
    g.direction = 'rtl';
  });
  if (o.tap) { const y = 235 + o.tap.row * 110 + 55; g.fillStyle = `rgba(37,99,235,${0.35 * (1 - o.tap.k)})`; g.beginPath(); g.arc(W / 2, y, 40 + 220 * o.tap.k, 0, 7); g.fill(); }
  ph.userData.redraw();
}

// Fake "log in to use the Wi-Fi" page (generic — no real brand).
export function fakeLogin(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#ffffff'); statusBar(g, '#111');
  g.fillStyle = '#eef0f3'; roundRect(g, 20, 70, W - 40, 56, 28); g.fill();
  g.direction = 'ltr'; g.textAlign = 'center'; g.fillStyle = '#c0392b'; g.font = `600 24px ${FONT}`; g.fillText('⚠ http://free-wifi-login.net', W / 2, 106);
  g.direction = 'rtl'; g.fillStyle = '#2563eb'; g.beginPath(); g.arc(W / 2, 250, 64, 0, 7); g.fill();
  wifiIcon(g, W / 2, 285, 80, '#fff');
  g.fillStyle = '#111'; g.font = `700 38px ${FONT}`; g.fillText('ويفي مجاني', W / 2, 380);
  g.fillStyle = '#555'; g.font = `400 25px ${FONT}`; g.fillText('دخّل الحساب ديالك باش تتصل', W / 2, 425);
  const field = (y, label, val) => {
    g.fillStyle = '#f3f4f6'; roundRect(g, 50, y, W - 100, 90, 18); g.fill();
    g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = '#888'; g.font = `400 22px ${FONT}`; g.fillText(label, 72, y + 32);
    g.fillStyle = '#111'; g.font = `600 30px ${FONT}`; g.fillText(val, 72, y + 72); g.direction = 'rtl'; g.textAlign = 'center';
  };
  field(480, 'Email', o.email || 'ahmed.b@gmail.com');
  field(590, 'Password', o.pass || '••••••••••');
  g.fillStyle = '#2563eb'; roundRect(g, 50, 720, W - 100, 90, 45); g.fill();
  g.fillStyle = '#fff'; g.font = `700 32px ${FONT}`; g.fillText('اتصل', W / 2, 778);
  ph.userData.redraw();
}

// Real site with the padlock in the address bar.
export function secureSite(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#ffffff'); statusBar(g, '#111');
  g.fillStyle = '#e8f5ec'; roundRect(g, 20, 70, W - 40, 56, 28); g.fill();
  lockIcon(g, 64, 98, 30, '#1fa855');
  g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = '#14532d'; g.font = `600 24px ${FONT}`; g.fillText(o.url || 'https://bank.ma', 90, 106);
  g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = '#0f3d5e'; g.fillRect(0, 150, W, 220);
  g.fillStyle = '#fff'; g.font = `700 40px ${FONT}`; g.fillText(o.title || 'البنك ديالي', W / 2, 280);
  g.fillStyle = '#111'; g.font = `600 30px ${FONT}`; g.fillText('الرصيد', W / 2, 460);
  g.direction = 'ltr'; g.font = `700 60px ${FONT}`; g.fillText('•••• DH', W / 2, 545); g.direction = 'rtl';
  ph.userData.redraw();
}

// Status bar showing mobile data instead of Wi-Fi.
export function mobileData(ph) {
  secureSite(ph, {});
  const g = ph.userData.ctx;
  g.fillStyle = '#1fa855'; roundRect(g, W / 2 - 90, 620, 180, 70, 35); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.direction = 'ltr'; g.font = `700 38px ${FONT}`; g.fillText('4G', W / 2, 668); g.direction = 'rtl';
  g.fillStyle = '#555'; g.font = `400 24px ${FONT}`; g.fillText('متصل ب الأنترنيت ديالك', W / 2, 740);
  ph.userData.redraw();
}

// ---------- generic home-camera app (no real brand) ----------
function appHeader(g, title) {
  g.fillStyle = '#4e4796'; g.fillRect(0, 0, W, 170); statusBar(g);
  g.fillStyle = '#fff'; g.font = `700 36px ${FONT}`; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText(title, W / 2, 128);
}
function field(g, y, label, val, o = {}) {
  g.direction = 'ltr'; g.textAlign = 'left';
  g.fillStyle = '#6b7280'; g.font = `500 22px ${FONT}`; g.fillText(label, 50, y);
  g.fillStyle = o.bad ? '#fff1f1' : o.good ? '#effaf3' : '#f3f4f6'; roundRect(g, 40, y + 14, W - 80, 78, 16); g.fill();
  if (o.bad || o.good) { g.strokeStyle = o.bad ? '#e5484d' : '#1fa855'; g.lineWidth = 4; roundRect(g, 40, y + 14, W - 80, 78, 16); g.stroke(); }
  g.fillStyle = val ? '#111' : '#9ca3af'; g.font = `600 32px ${o.mono ? 'monospace' : FONT}`; g.fillText(val || (o.ph ?? ''), 62, y + 65);
}
// mode 'login': user/pass (pass='' shows "(vide)"); 'settings': {pw: 0..1 typed, upd: 0..1, remote: bool}; 'share'
export function camApp(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#ffffff');
  if (o.mode === 'login') {
    appHeader(g, 'HomeCam');
    g.fillStyle = '#eef0f7'; g.beginPath(); g.arc(W / 2, 300, 70, 0, 7); g.fill(); g.fillStyle = '#4e4796'; g.beginPath(); g.arc(W / 2, 300, 30, 0, 7); g.fill();
    field(g, 430, 'Utilisateur', o.user ?? 'admin', { bad: o.bad });
    field(g, 560, 'Mot de passe', o.pass === '' ? '' : (o.pass ?? 'admin'), { bad: o.bad, ph: '(vide)' });
    if (o.stamp) { g.save(); g.translate(W / 2, 800); g.rotate(-0.18); g.strokeStyle = '#e5484d'; g.lineWidth = 8; roundRect(g, -210, -50, 420, 100, 14); g.stroke();
      g.fillStyle = '#e5484d'; g.font = `800 40px ${FONT}`; g.textAlign = 'center'; g.fillText(o.stamp, 0, 15); g.restore(); }
  } else if (o.mode === 'settings') {
    appHeader(g, 'Paramètres');
    const pw = 'K7#mar-Lune!29'; const n = Math.floor(pw.length * (o.pw ?? 0));
    field(g, 220, 'Nouveau mot de passe', o.pw ? pw.slice(0, n) + (o.pw < 1 ? '|' : '') : 'admin', { good: o.pw >= 1, mono: true });
    if (o.pw >= 1) { g.fillStyle = '#1fa855'; g.font = `700 24px ${FONT}`; g.textAlign = 'left'; g.fillText('✓ Mot de passe fort', 50, 340); }
    // update
    g.fillStyle = '#111'; g.font = `600 28px ${FONT}`; g.textAlign = 'left'; g.fillText('Mise à jour', 50, 430);
    g.fillStyle = '#e5e7eb'; roundRect(g, 40, 450, W - 80, 26, 13); g.fill();
    g.fillStyle = (o.upd ?? 0) >= 1 ? '#1fa855' : '#4e4796'; roundRect(g, 40, 450, Math.max(26, (W - 80) * (o.upd ?? 0)), 26, 13); g.fill();
    g.fillStyle = '#6b7280'; g.font = `500 22px ${FONT}`; g.fillText((o.upd ?? 0) >= 1 ? '✓ Version 4.2.1 installée' : `${Math.round((o.upd ?? 0) * 100)} %`, 50, 510);
    // remote access toggle
    g.fillStyle = '#111'; g.font = `600 28px ${FONT}`; g.fillText('Accès à distance', 50, 620);
    g.fillStyle = '#6b7280'; g.font = `400 21px ${FONT}`; g.fillText('Voir la caméra hors de la maison', 50, 655);
    const on = o.remote ?? true, k = o.toggleK ?? (on ? 1 : 0);
    g.fillStyle = on ? '#1fa855' : '#c4c8cf'; roundRect(g, W - 150, 590, 100, 56, 28); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(W - 122 + 44 * k, 618, 23, 0, 7); g.fill();
    g.fillStyle = '#111'; g.font = `600 28px ${FONT}`; g.fillText('UPnP', 50, 760); g.fillStyle = '#c4c8cf'; roundRect(g, W - 150, 730, 100, 56, 28); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(W - 122, 758, 23, 0, 7); g.fill();
  } else if (o.mode === 'share') {
    appHeader(g, 'Partager');
    g.fillStyle = '#f3f4f6'; roundRect(g, 40, 210, W - 80, 230, 20); g.fill();
    g.fillStyle = '#1b1e25'; roundRect(g, 60, 230, 160, 190, 12); g.fill(); g.fillStyle = '#f7b928'; g.font = `800 40px ${FONT}`; g.textAlign = 'center'; g.fillText('▶', 140, 340);
    g.fillStyle = '#111'; g.textAlign = 'left'; g.font = `700 26px ${FONT}`; g.fillText('Progma Academy', 240, 290); g.fillStyle = '#6b7280'; g.font = `500 22px ${FONT}`; g.fillText('La caméra de ta maison…', 240, 330);
    const names = ['Yassine', 'Maman', 'Sara', 'Hamza', 'Famille'], cols = ['#e76f51', '#2a9d8f', '#e9c46a', '#264653', '#4e4796'];
    names.forEach((nm, i) => { const x = 85 + i * 92; g.fillStyle = cols[i]; g.beginPath(); g.arc(x, 540, 36, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = `700 28px ${FONT}`; g.textAlign = 'center'; g.fillText(nm[0], x, 550); g.fillStyle = '#111'; g.font = `500 18px ${FONT}`; g.fillText(nm, x, 600);
      if ((o.sent ?? 0) > i) { g.fillStyle = '#1fa855'; g.beginPath(); g.arc(x + 26, 515, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 16px ${FONT}`; g.fillText('✓', x + 26, 521); } });
  }
  ph.userData.redraw();
}

// ---------- WhatsApp-style scam screens (generic UI, no logos) ----------
// fake "vote for me" contest page asking for a code
export function voteSite(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#fff7ed'); statusBar(g, '#111');
  g.fillStyle = '#eef0f3'; roundRect(g, 20, 70, W - 40, 56, 28); g.fill();
  g.direction = 'ltr'; g.textAlign = 'center'; g.fillStyle = '#c0392b'; g.font = `600 22px ${FONT}`; g.fillText('⚠ vote-concours-2026.top', W / 2, 106);
  g.fillStyle = '#f59e0b'; roundRect(g, 30, 150, W - 60, 230, 24); g.fill();
  g.fillStyle = '#fff'; g.font = `800 44px ${FONT}`; g.fillText('🏆 CONCOURS', W / 2, 225); g.font = `600 26px ${FONT}`; g.fillText('Vote pour Sara !', W / 2, 275);
  g.font = `500 20px ${FONT}`; g.fillText('Gagne un iPhone 17', W / 2, 320);
  g.fillStyle = '#111'; g.font = `700 28px ${FONT}`; g.fillText('Confirme ton vote', W / 2, 450);
  g.fillStyle = '#555'; g.font = `400 21px ${FONT}`; g.fillText('Entre le code reçu sur WhatsApp', W / 2, 490);
  const code = o.code ?? ''; const cells = 8;
  for (let i = 0; i < cells; i++) { const x = 46 + i * 58 + (i >= 4 ? 12 : 0); g.fillStyle = '#f3f4f6'; roundRect(g, x, 530, 50, 70, 10); g.fill();
    if (code[i]) { g.fillStyle = '#111'; g.font = `700 34px monospace`; g.fillText(code[i], x + 25, 578); } }
  g.fillStyle = '#16a34a'; roundRect(g, 60, 650, W - 120, 84, 42); g.fill(); g.fillStyle = '#fff'; g.font = `700 30px ${FONT}`; g.fillText('VOTER ✓', W / 2, 703);
  g.direction = 'rtl'; ph.userData.redraw();
}
// WhatsApp "link with phone number" code screen
export function pairCode(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#0b141a'); statusBar(g);
  g.fillStyle = '#e9edef'; g.textAlign = 'center'; g.direction = 'ltr'; g.font = `700 32px ${FONT}`; g.fillText('Associer un appareil', W / 2, 180);
  g.fillStyle = '#8696a0'; g.font = `400 22px ${FONT}`; g.fillText('Code de connexion', W / 2, 230);
  const code = o.code ?? 'K7Q2-9MXA';
  g.fillStyle = '#1f2c34'; roundRect(g, 50, 280, W - 100, 120, 20); g.fill(); g.fillStyle = '#25d366'; g.font = `800 56px monospace`; g.fillText(code, W / 2, 360);
  g.fillStyle = '#8696a0'; g.font = `400 20px ${FONT}`; g.fillText('Un nouvel appareil va être associé', W / 2, 450); g.fillText('à votre compte', W / 2, 480);
  if (o.linked) { g.fillStyle = '#25d366'; g.beginPath(); g.arc(W / 2, 600, 60, 0, 7); g.fill(); g.strokeStyle = '#0b141a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(W / 2 - 26, 600); g.lineTo(W / 2 - 6, 620); g.lineTo(W / 2 + 30, 580); g.stroke();
    g.fillStyle = '#e9edef'; g.font = `700 26px ${FONT}`; g.fillText('Appareil associé', W / 2, 710); }
  g.direction = 'rtl'; ph.userData.redraw();
}
// Linked devices list. o.unknown shows the hacker's PC; o.removed strikes it out
export function linkedDevices(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#0b141a'); statusBar(g);
  g.fillStyle = '#1f2c34'; g.fillRect(0, 0, W, 150); statusBar(g);
  g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = '#e9edef'; g.font = `700 32px ${FONT}`; g.fillText('Appareils connectés', 40, 120);
  g.fillStyle = '#8696a0'; g.font = `500 21px ${FONT}`; g.fillText('Statut des appareils', 40, 210);
  const row = (y, name, sub, col, hi) => { if (hi) { g.fillStyle = hi; roundRect(g, 20, y - 10, W - 40, 110, 16); g.fill(); }
    g.fillStyle = col; roundRect(g, 40, y + 6, 70, 70, 14); g.fill(); g.fillStyle = '#e9edef'; g.font = `600 27px ${FONT}`; g.fillText(name, 130, y + 36); g.fillStyle = '#8696a0'; g.font = `400 20px ${FONT}`; g.fillText(sub, 130, y + 70); };
  row(240, 'Chrome (Ahmed-PC)', 'Actif il y a 2 jours', '#2a3942');
  if (o.unknown !== false && !o.removed) row(370, 'Windows · Inconnu', 'Actif maintenant · Casablanca ?', '#e5484d', 'rgba(229,72,77,.18)');
  if (o.removed) { g.fillStyle = '#25d366'; g.font = `700 24px ${FONT}`; g.fillText('✓ Appareil déconnecté', 40, 420); }
  if (o.unknown !== false && !o.removed && o.menu) { g.fillStyle = '#233138'; roundRect(g, 60, 500, W - 120, 120, 16); g.fill(); g.fillStyle = '#ff6b6b'; g.font = `700 30px ${FONT}`; g.textAlign = 'center'; g.fillText('Déconnecter', W / 2, 572); }
  g.direction = 'rtl'; ph.userData.redraw();
}
// call log with missed calls
export function missedCalls(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#ffffff'); statusBar(g, '#111');
  g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = '#111'; g.font = `700 40px ${FONT}`; g.fillText('Appels', 40, 150);
  const names = ['Yassine', 'Maman', 'Sara', 'Hamza', 'Khalid', 'Tonton'].slice(0, o.n ?? 6);
  names.forEach((nm, i) => { const y = 200 + i * 110; g.fillStyle = ['#e76f51', '#2a9d8f', '#e9c46a', '#264653', '#4e4796', '#8d5524'][i]; g.beginPath(); g.arc(80, y + 45, 34, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = `700 26px ${FONT}`; g.textAlign = 'center'; g.fillText(nm[0], 80, y + 55); g.textAlign = 'left';
    g.fillStyle = '#e5484d'; g.font = `600 28px ${FONT}`; g.fillText(nm, 140, y + 40); g.fillStyle = '#6b7280'; g.font = `400 20px ${FONT}`; g.fillText('↙ Appel manqué · 14:' + String(10 + i * 4).padStart(2, '0'), 140, y + 74); });
  g.direction = 'rtl'; ph.userData.redraw();
}
// outgoing/incoming call screen
export function callScreen(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#1b2a3a'); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#24384d'); gr.addColorStop(1, '#0f1720'); g.fillStyle = gr; g.fillRect(0, 0, W, H); statusBar(g);
  g.fillStyle = '#e9c46a'; g.beginPath(); g.arc(W / 2, 330, 110, 0, 7); g.fill(); g.fillStyle = '#1b2a3a'; g.font = `800 90px ${FONT}`; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText((o.name ?? 'Ahmed')[0], W / 2, 362);
  g.fillStyle = '#fff'; g.font = `700 44px ${FONT}`; g.fillText(o.name ?? 'Ahmed', W / 2, 520); g.fillStyle = '#b8c4cf'; g.font = `400 26px ${FONT}`; g.fillText(o.status ?? 'Appel en cours…', W / 2, 570);
  g.fillStyle = '#e5484d'; g.beginPath(); g.arc(W / 2, 950, 52, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 40px ${FONT}`; g.fillText('✕', W / 2, 965);
  g.direction = 'rtl'; ph.userData.redraw();
}

// Generic bank app. o.state: 'loading' (spinner, k = phase) | 'error'
export function bankApp(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#f4f6fa'); g.fillStyle = '#0f3d2e'; g.fillRect(0, 0, W, 260); statusBar(g);
  g.direction = 'ltr'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `800 40px ${FONT}`; g.fillText('Ma Banque', W / 2, 150); g.font = `400 22px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('Solde disponible', W / 2, 200);
  g.fillStyle = '#e1e5ea'; roundRect(g, 140, 215, 260, 30, 10); g.fill();
  if (o.state === 'error') { g.fillStyle = '#e5484d'; g.beginPath(); g.arc(W / 2, 520, 70, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 80px ${FONT}`; g.fillText('!', W / 2, 548);
    g.fillStyle = '#111'; g.font = `700 30px ${FONT}`; g.fillText('Service indisponible', W / 2, 660); g.fillStyle = '#6b7280'; g.font = `400 22px ${FONT}`; g.fillText('Réessayez plus tard', W / 2, 700); }
  else { const k = o.k ?? 0; g.strokeStyle = '#d6dbe2'; g.lineWidth = 14; g.beginPath(); g.arc(W / 2, 540, 70, 0, 7); g.stroke(); g.strokeStyle = '#0f3d2e'; g.lineCap = 'round'; g.beginPath(); g.arc(W / 2, 540, 70, k * 6.28, k * 6.28 + 1.8); g.stroke();
    g.fillStyle = '#6b7280'; g.font = `500 26px ${FONT}`; g.fillText('Connexion…', W / 2, 680); }
  g.direction = 'rtl'; ph.userData.redraw();
}
// "Update available" popup over a home screen. o.press: 'later' highlights "Plus tard"
export function updatePopup(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#2b3a55'); const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#3a4f7a'); gr.addColorStop(1, '#1d2740'); g.fillStyle = gr; g.fillRect(0, 0, W, H); statusBar(g);
  for (let i = 0; i < 16; i++) { g.fillStyle = ['#e76f51', '#2a9d8f', '#e9c46a', '#4e4796'][i % 4]; roundRect(g, 50 + (i % 4) * 115, 120 + Math.floor(i / 4) * 140, 90, 90, 22); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; roundRect(g, 40, 380, W - 80, 360, 28); g.fill(); g.direction = 'ltr'; g.textAlign = 'center';
  g.fillStyle = '#111'; g.font = `700 32px ${FONT}`; g.fillText('Mise à jour disponible', W / 2, 460); g.fillStyle = '#555'; g.font = `400 22px ${FONT}`; g.fillText('Correctifs de sécurité importants', W / 2, 505);
  g.fillStyle = o.press === 'later' ? '#d6dbe2' : '#eef0f3'; roundRect(g, 70, 580, 190, 80, 18); g.fill(); g.fillStyle = '#333'; g.font = `600 24px ${FONT}`; g.fillText('Plus tard', 165, 630);
  g.fillStyle = '#1f6feb'; roundRect(g, 280, 580, 190, 80, 18); g.fill(); g.fillStyle = '#fff'; g.fillText('Installer', 375, 630);
  g.direction = 'rtl'; ph.userData.redraw();
}
// Settings toggle list. o.on = which toggles are on (0..4)
export function securitySettings(ph, o = {}) {
  const g = ph.userData.ctx; base(g, '#f2f2f7'); statusBar(g, '#111'); g.direction = 'ltr'; g.textAlign = 'left';
  g.fillStyle = '#111'; g.font = `800 40px ${FONT}`; g.fillText('Réglages', 40, 150);
  const rows = ['Mises à jour auto', 'Double authentification (2FA)', 'Mots de passe uniques', 'Verrouillage écran']; const on = o.on ?? 0;
  rows.forEach((r, i) => { const y = 200 + i * 120; g.fillStyle = '#fff'; roundRect(g, 24, y, W - 48, 100, 18); g.fill(); g.fillStyle = '#111'; g.font = `500 24px ${FONT}`; g.fillText(r, 50, y + 60);
    const a = i < on; g.fillStyle = a ? '#34c759' : '#d1d1d6'; roundRect(g, W - 140, y + 28, 92, 46, 23); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(a ? W - 71 : W - 117, y + 51, 19, 0, 7); g.fill(); });
  g.direction = 'rtl'; ph.userData.redraw();
}
