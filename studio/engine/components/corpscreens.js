// components/corpscreens.js — office computer screens (canvas 1024×672): work desktop, mail inbox + phishing email,
// fake login portal, Ransomware lock screen, attacker console, SOC dashboards. All generic (no real brands).
import { FONT, roundRect } from '../kit3d.js';
const W = 1024, H = 672;
const reset = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.direction = 'ltr'; g.textAlign = 'left'; g.shadowBlur = 0; };

function taskbar(g) { g.fillStyle = '#1b1f27'; g.fillRect(0, H - 44, W, 44); ['#4a90e2', '#f7b928', '#1fa855', '#e5484d'].forEach((c, i) => { g.fillStyle = c; roundRect(g, 20 + i * 52, H - 36, 30, 28, 6); g.fill(); });
  g.fillStyle = '#cfd3da'; g.font = `500 18px ${FONT}`; g.textAlign = 'right'; g.fillText('09:12', W - 20, H - 16); g.textAlign = 'left'; }
function win(g, x, y, w, h, title, bar = '#2d3a55') { g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 18; g.fillRect(x, y, w, h); g.shadowBlur = 0;
  g.fillStyle = bar; g.fillRect(x, y, w, 38); g.fillStyle = '#fff'; g.font = `600 18px ${FONT}`; g.fillText(title, x + 16, y + 25); }

// Ordinary work screen (spreadsheet + chart). Used on every crowd monitor.
export function workDesktop(g, o = {}) {
  reset(g); g.fillStyle = o.bg ?? '#2b4f7a'; g.fillRect(0, 0, W, H);
  win(g, 30, 26, 610, 560, 'Ventes_2026.xlsx', '#1f7a46');
  g.strokeStyle = '#dde2e8'; g.lineWidth = 1; for (let r = 0; r < 16; r++) { g.beginPath(); g.moveTo(30, 90 + r * 31); g.lineTo(640, 90 + r * 31); g.stroke(); }
  for (let c = 0; c < 6; c++) { g.beginPath(); g.moveTo(30 + c * 102, 64); g.lineTo(30 + c * 102, 586); g.stroke(); }
  g.fillStyle = '#8a93a0'; for (let r = 0; r < 15; r++) for (let c = 0; c < 5; c++) g.fillRect(42 + c * 102, 100 + r * 31, 40 + ((r * 7 + c * 13) % 40), 9);
  win(g, 660, 26, 340, 300, 'Tableau de bord', '#3a3f8f');
  [120, 180, 90, 210, 160, 240].forEach((h, i) => { g.fillStyle = i === 5 ? '#f7b928' : '#4e4796'; g.fillRect(690 + i * 50, 300 - h, 32, h); });
  win(g, 660, 346, 340, 240, 'Messages', '#4a90e2'); g.fillStyle = '#c4cad3'; for (let i = 0; i < 5; i++) g.fillRect(680, 404 + i * 34, 220 + (i * 37) % 80, 12);
  taskbar(g);
}

const INBOX = [
  ['Service IT', 'Action requise : votre mot de passe expire aujourd\'hui', '09:11', true],
  ['RH', 'Planning des congés', '08:47'], ['Comptabilité', 'Factures du mois', '08:30'], ['Direction', 'Réunion 14h', 'Hier'], ['Support', 'Ticket #4471 fermé', 'Hier'], ['Marketing', 'Nouvelle campagne', 'Lun.'],
];
// Mail client. o.open = show the phishing email; o.hover = highlight the button (0..1); o.newMail = 0..1 slide-in of the first row
export function mailInbox(g, o = {}) {
  reset(g); g.fillStyle = '#f3f5f8'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1f3b66'; g.fillRect(0, 0, W, 56); g.fillStyle = '#fff'; g.font = `700 24px ${FONT}`; g.fillText('Messagerie', 24, 37);
  g.fillStyle = 'rgba(255,255,255,.18)'; roundRect(g, 260, 12, 460, 32, 16); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `400 17px ${FONT}`; g.fillText('Rechercher', 280, 34);
  g.fillStyle = '#e6eaf0'; g.fillRect(0, 56, 200, H - 56);
  ['Boîte de réception', 'Envoyés', 'Brouillons', 'Archive'].forEach((t, i) => { if (!i) { g.fillStyle = '#cfd8e6'; g.fillRect(0, 70, 200, 40); } g.fillStyle = '#1b2230'; g.font = `${i ? 400 : 700} 18px ${FONT}`; g.fillText(t, 18, 96 + i * 44); });
  g.fillStyle = '#4e4796'; roundRect(g, 160, 76, 30, 26, 13); g.fill(); g.fillStyle = '#fff'; g.font = `700 15px ${FONT}`; g.fillText('1', 170, 95);
  const lx = 200, lw = o.open ? 330 : W - 200;
  INBOX.forEach(([from, sub, t, phish], i) => {
    let y = 64 + i * 78; if (phish && o.newMail !== undefined) y -= (1 - o.newMail) * 70;
    g.fillStyle = phish ? (o.open ? '#dfe8fb' : '#fff8e1') : '#fff'; g.fillRect(lx, y, lw, 74); g.fillStyle = '#e1e5ea'; g.fillRect(lx, y + 74, lw, 2);
    if (phish) { g.fillStyle = '#4e4796'; g.fillRect(lx, y, 6, 74); }
    g.fillStyle = '#1b2230'; g.font = `${phish ? 700 : 600} 19px ${FONT}`; g.fillText(from, lx + 22, y + 30);
    g.fillStyle = '#7a8391'; g.font = `400 15px ${FONT}`; g.textAlign = 'right'; g.fillText(t, lx + lw - 16, y + 30); g.textAlign = 'left';
    g.fillStyle = phish ? '#1b2230' : '#5a6372'; g.font = `${phish ? 600 : 400} 16px ${FONT}`; g.save(); g.beginPath(); g.rect(lx, y, lw - 10, 74); g.clip(); g.fillText(sub, lx + 22, y + 56); g.restore();
  });
  if (!o.open) return;
  const x = 540, w = W - 560; g.fillStyle = '#fff'; g.fillRect(x - 10, 56, w + 30, H - 56);
  g.fillStyle = '#1b2230'; g.font = `700 22px ${FONT}`; g.fillText('Action requise : votre mot de', x + 10, 100); g.fillText('passe expire aujourd\'hui', x + 10, 130);
  g.fillStyle = '#4e4796'; g.beginPath(); g.arc(x + 32, 182, 22, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `700 20px ${FONT}`; g.fillText('IT', x + 22, 189);
  g.fillStyle = '#1b2230'; g.font = `700 17px ${FONT}`; g.fillText('Service IT', x + 66, 176);
  g.fillStyle = o.revealFrom ? '#c62828' : '#7a8391'; g.font = `400 14px ${FONT}`; g.fillText('<support@entreprise-ma.secure-login.net>', x + 66, 198);
  if (o.revealFrom) { g.strokeStyle = '#c62828'; g.lineWidth = 3; roundRect(g, x + 60, 182, 300, 24, 6); g.stroke(); }
  g.fillStyle = '#333'; g.font = `400 17px ${FONT}`;
  ['Bonjour,', 'Votre mot de passe expire dans 2 heures.', 'Pour éviter la suspension de votre compte,', 'mettez-le à jour maintenant :'].forEach((l, i) => g.fillText(l, x + 10, 250 + i * 30));
  const hv = o.hover ?? 0; g.fillStyle = hv > 0.5 ? '#1a56c7' : '#1f6feb'; roundRect(g, x + 10, 384, 260, 54, 8); g.fill();
  g.fillStyle = '#fff'; g.font = `700 19px ${FONT}`; g.fillText('Mettre à jour', x + 76, 418);
  g.fillStyle = '#9aa1ab'; g.font = `400 14px ${FONT}`; g.fillText('Équipe Informatique', x + 10, 480);
}

// Fake login page. o.typed = 0..1 (email then password); o.warn = red URL
export function fakePortal(g, o = {}) {
  reset(g); g.fillStyle = '#eef1f6'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#202329'; g.fillRect(0, 0, W, 60); g.fillStyle = '#2c3038'; roundRect(g, 90, 14, W - 120, 32, 16); g.fill();
  g.fillStyle = o.warn ? '#ff8a80' : '#c9ced6'; g.font = `500 17px ${FONT}`; g.fillText((o.warn ? '⚠ ' : '🔒 ') + 'portail-entreprise-ma.secure-login.net/connexion', 110, 36);
  if (o.warn) { g.strokeStyle = '#ff5252'; g.lineWidth = 3; roundRect(g, 88, 12, W - 116, 36, 18); g.stroke(); }
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(24 + i * 20, 30, 7, 0, 7); g.fill(); });
  const bx = 287, by = 110, bw = 450, bh = 470; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.15)'; g.shadowBlur = 24; roundRect(g, bx, by, bw, bh, 14); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#1f3b66'; roundRect(g, bx + bw / 2 - 32, by + 30, 64, 64, 14); g.fill(); g.fillStyle = '#fff'; g.font = `800 30px ${FONT}`; g.textAlign = 'center'; g.fillText('E', bx + bw / 2, by + 74);
  g.fillStyle = '#1b2230'; g.font = `700 26px ${FONT}`; g.fillText('Portail Employé', bx + bw / 2, by + 140);
  g.fillStyle = '#7a8391'; g.font = `400 16px ${FONT}`; g.fillText('Connectez-vous pour continuer', bx + bw / 2, by + 170); g.textAlign = 'left';
  const k = o.typed ?? 0; const email = 'k.amrani@entreprise.ma', pass = '••••••••••';
  const e = email.slice(0, Math.floor(Math.min(1, k * 2) * email.length)), p = pass.slice(0, Math.floor(Math.max(0, k * 2 - 1) * pass.length));
  [['Adresse e-mail', e, by + 200], ['Mot de passe', p, by + 290]].forEach(([lbl, val, y], i) => {
    g.fillStyle = '#5a6372'; g.font = `500 15px ${FONT}`; g.fillText(lbl, bx + 40, y + 14);
    g.strokeStyle = (i === 0 ? k < 0.5 : k >= 0.5) && k < 1 ? '#1f6feb' : '#cdd3dc'; g.lineWidth = 2; roundRect(g, bx + 40, y + 24, bw - 80, 48, 8); g.stroke();
    g.fillStyle = '#1b2230'; g.font = `500 19px ${FONT}`; g.fillText(val, bx + 56, y + 56);
  });
  g.fillStyle = o.press ? '#163f8f' : '#1f6feb'; roundRect(g, bx + 40, by + 395, bw - 80, 50, 8); g.fill(); g.fillStyle = '#fff'; g.font = `700 19px ${FONT}`; g.textAlign = 'center'; g.fillText('Se connecter', bx + bw / 2, by + 427); g.textAlign = 'left';
}

// Ransomware lock screen. o.t = seconds (timer + pulse)
export function ransomScreen(g, o = {}) {
  reset(g); const t = o.t ?? 0; g.fillStyle = '#120405'; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 560); gr.addColorStop(0, `rgba(190,20,30,${0.55 + 0.15 * Math.sin(t * 5)})`); gr.addColorStop(1, 'rgba(40,0,0,.2)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // padlock
  const cx = W / 2, cy = 190; g.strokeStyle = '#fff'; g.lineWidth = 18; g.beginPath(); g.arc(cx, cy - 20, 46, Math.PI, 0); g.lineTo(cx + 46, cy + 10); g.moveTo(cx - 46, cy - 20); g.lineTo(cx - 46, cy + 10); g.stroke();
  g.fillStyle = '#fff'; roundRect(g, cx - 72, cy + 4, 144, 104, 14); g.fill(); g.fillStyle = '#b3121b'; g.beginPath(); g.arc(cx, cy + 46, 14, 0, 7); g.fill(); g.fillRect(cx - 6, cy + 50, 12, 30);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 46px ${FONT}`; g.fillText('VOS FICHIERS SONT CHIFFRÉS', cx, 380);
  g.fillStyle = '#ffd2d2'; g.font = `500 22px ${FONT}`; g.fillText('Payez pour récupérer la clé de déchiffrement.', cx, 425);
  const s = Math.max(0, 47 * 3600 + 59 * 60 + 59 - Math.floor(t)); const hh = String(Math.floor(s / 3600)).padStart(2, '0'), mm = String(Math.floor(s / 60) % 60).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
  g.fillStyle = 'rgba(0,0,0,.45)'; roundRect(g, cx - 180, 460, 360, 84, 12); g.fill(); g.fillStyle = '#ff4d4d'; g.font = `700 54px monospace`; g.fillText(`${hh}:${mm}:${ss}`, cx, 522);
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `500 17px ${FONT}`; g.fillText('Temps restant avant suppression', cx, 580); g.textAlign = 'left';
}

// File explorer with files getting locked. o.k = 0..1 portion locked
export function lockedFiles(g, o = {}) {
  reset(g); const k = o.k ?? 1; g.fillStyle = '#f3f5f8'; g.fillRect(0, 0, W, H); g.fillStyle = '#e6eaf0'; g.fillRect(0, 0, W, 54); g.fillStyle = '#1b2230'; g.font = `600 20px ${FONT}`; g.fillText('Documents partagés', 24, 35);
  const names = ['Clients.xlsx', 'Contrats.pdf', 'Paie_2026.xlsx', 'Factures.zip', 'Projet_A.docx', 'Base_clients.db', 'Stock.xlsx', 'Rapport.pdf', 'RH.docx', 'Plans.dwg', 'Budget.xlsx', 'Backup.zip'];
  names.forEach((n, i) => { const x = 40 + (i % 6) * 162, y = 90 + Math.floor(i / 6) * 270; const locked = i / names.length < k;
    g.fillStyle = locked ? '#b3121b' : '#4a90e2'; roundRect(g, x + 25, y, 100, 128, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 95, y, 30, 30);
    if (locked) { g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(x + 75, y + 56, 16, Math.PI, 0); g.stroke(); g.fillStyle = '#fff'; roundRect(g, x + 51, y + 56, 48, 40, 6); g.fill(); }
    g.fillStyle = locked ? '#b3121b' : '#1b2230'; g.font = `500 15px ${FONT}`; g.textAlign = 'center'; g.fillText(locked ? n.split('.')[0] + '.locked' : n, x + 75, y + 160); g.textAlign = 'left'; });
}

// Attacker console: login received + machines found (illustrative, no real commands). o.n = rows visible
export function attackerConsole(g, o = {}) {
  reset(g); g.fillStyle = '#07090d'; g.fillRect(0, 0, W, H); const n = o.n ?? 99;
  g.fillStyle = '#12161d'; g.fillRect(0, 0, W, 44); g.fillStyle = '#8b949e'; g.font = `600 17px monospace`; g.fillText('session — accès obtenu', 18, 28);
  const L = [['#7ee787', '[+] Identifiants reçus'], ['#e6edf3', '    user : k.amrani@entreprise.ma'], ['#e6edf3', '    pass : ●●●●●●●●●●'], ['#f7b928', '[+] Connexion au réseau de l\'entreprise… OK'],
    ['#79c0ff', '[*] Recherche des machines…'], ['#e6edf3', '    PC-014   PC-022   PC-031   PC-047'], ['#e6edf3', '    SRV-FICHIERS   SRV-BDD   SRV-MAIL'], ['#ff7b72', '[!] Faille trouvée → droits admin']];
  L.slice(0, n).forEach(([c, t], i) => { g.fillStyle = c; g.font = `500 22px monospace`; g.fillText(t, 26, 92 + i * 52); });
}

// SOC: big wall dashboard (2048×640) and analyst desk screen (1024×672). Blue, calm.
export function socWall(g, o = {}) {
  reset(g); const w = g.canvas.width, h = g.canvas.height; g.fillStyle = '#071226'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#4fc3ff'; g.font = `700 40px ${FONT}`; g.fillText('SECURITY OPERATIONS CENTER', 40, 64);
  // world-ish map dots
  for (let i = 0; i < 420; i++) { const x = 60 + (i * 97) % 1000, y = 110 + ((i * 53) % 470); g.fillStyle = 'rgba(79,195,255,.25)'; g.fillRect(x, y, 6, 6); }
  [[300, 260], [520, 330], [760, 220], [880, 420]].forEach(([x, y], i) => { g.strokeStyle = i === 2 ? '#ff5252' : '#4fc3ff'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 22, 0, 7); g.stroke(); });
  // panels
  [['Alertes', '3', '#ff5252'], ['Bloquées', '1 284', '#1fa855'], ['Endpoints', '412', '#4fc3ff']].forEach(([t, n, c], i) => { const x = 1140 + i * 300, y = 110;
    g.fillStyle = '#0d1d3a'; roundRect(g, x, y, 270, 170, 14); g.fill(); g.fillStyle = '#9fb3d1'; g.font = `500 26px ${FONT}`; g.fillText(t, x + 20, y + 44); g.fillStyle = c; g.font = `800 64px ${FONT}`; g.fillText(n, x + 20, y + 130); });
  g.fillStyle = '#0d1d3a'; roundRect(g, 1140, 310, 870, 290, 14); g.fill(); g.strokeStyle = '#4fc3ff'; g.lineWidth = 4; g.beginPath();
  for (let i = 0; i <= 40; i++) { const x = 1170 + i * 20.5, y = 520 - 120 * Math.abs(Math.sin(i * 0.45)) * (i > 30 ? 1.8 : 1); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
}
export function socDesk(g) {
  reset(g); g.fillStyle = '#0a1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#4fc3ff'; g.font = `700 24px ${FONT}`; g.fillText('Alertes en temps réel', 24, 44);
  [['#ff5252', 'Connexion suspecte — PC-014'], ['#f7b928', 'E-mail signalé : phishing'], ['#1fa855', 'Menace bloquée'], ['#1fa855', 'Mise à jour appliquée'], ['#4fc3ff', 'Analyse du réseau…']].forEach(([c, t], i) => {
    g.fillStyle = '#10203f'; roundRect(g, 24, 74 + i * 104, W - 48, 88, 10); g.fill(); g.fillStyle = c; g.fillRect(24, 74 + i * 104, 8, 88); g.fillStyle = '#e6edf3'; g.font = `500 24px ${FONT}`; g.fillText(t, 56, 128 + i * 104); });
}

// Generic official security alert (no agency logo). o.tag = tool name
export function alertScreen(g, o = {}) {
  reset(g); g.fillStyle = '#0b1220'; g.fillRect(0, 0, W, H); g.fillStyle = '#b3121b'; g.fillRect(0, 0, W, 110);
  g.fillStyle = '#fff'; g.font = `800 50px ${FONT}`; g.fillText('⚠ ALERTE FLASH', 40, 72); g.font = `500 22px ${FONT}`; g.textAlign = 'right'; g.fillText('TLP: CLEAR', W - 40, 66); g.textAlign = 'left';
  g.fillStyle = '#e6edf3'; g.font = `700 40px ${FONT}`; g.fillText('Outil de piratage autonome :', 40, 200); g.fillStyle = '#ff6b6b'; g.font = `800 92px ${FONT}`; g.fillText(o.tag ?? 'ARTEX', 40, 310);
  g.fillStyle = '#9fb3d1'; g.font = `400 26px ${FONT}`; ['Basé sur l\'IA · open source', 'Trouve et exploite les failles seul', 'Cibles : banques, entreprises'].forEach((l, i) => g.fillText('• ' + l, 40, 400 + i * 50));
}
// Expert reading code for months: dense code wall. o.hl = highlighted line
export function codeScreen(g, o = {}) {
  reset(g); g.fillStyle = '#0d1117'; g.fillRect(0, 0, W, H); g.font = `500 17px monospace`;
  const cols = ['#79c0ff', '#ff7b72', '#d2a8ff', '#7ee787', '#e6edf3', '#8b949e'];
  for (let i = 0; i < 30; i++) { g.fillStyle = '#484f58'; g.fillText(String(1200 + i + (o.off ?? 0)), 14, 26 + i * 21.6); let x = 70;
    for (let j = 0; j < 4 + ((i * 7) % 5); j++) { const w = 30 + ((i * 13 + j * 29) % 110); g.fillStyle = cols[(i + j) % cols.length]; g.fillRect(x, 14 + i * 21.6, w, 10); x += w + 12; } }
  if (o.hl !== undefined) { g.strokeStyle = '#ff3b30'; g.lineWidth = 3; g.strokeRect(60, 8 + o.hl * 21.6, 600, 22); }
}
// The AI tool console: target given, flaws found by itself. o.n = rows visible
export function aiConsole(g, o = {}) {
  reset(g); g.fillStyle = '#05070b'; g.fillRect(0, 0, W, H); const n = o.n ?? 99;
  g.fillStyle = '#4fe3ff'; g.font = `800 34px monospace`; g.fillText('ARTEX', 26, 54); g.fillStyle = '#8b949e'; g.font = `500 18px monospace`; g.fillText('agent IA · mode autonome', 170, 50);
  const L = [['#e6edf3', 'Cible  > banque-exemple.com'], ['#79c0ff', '[agent 1..400] lancés'], ['#f7b928', '[+] faille trouvée  #1'], ['#f7b928', '[+] faille trouvée  #2'], ['#f7b928', '[+] faille trouvée  #3'], ['#ff7b72', '[!] accès obtenu'], ['#7ee787', 'Temps : 00:04:12']];
  L.slice(0, n).forEach(([c, t], i) => { g.fillStyle = c; g.font = `600 26px monospace`; g.fillText(t, 26, 120 + i * 62); });
}
// Wall calendar page (256×300 canvas): month name, big
export function calendarPage(g, month) {
  reset(g); const w = g.canvas.width, h = g.canvas.height; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3121b'; g.fillRect(0, 0, w, 70);
  g.fillStyle = '#fff'; g.font = `800 34px ${FONT}`; g.textAlign = 'center'; g.fillText(month, w / 2, 48);
  g.fillStyle = '#333'; g.font = `500 18px ${FONT}`; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 30 + (i % 7) * 33, 105 + Math.floor(i / 7) * 40);
}
