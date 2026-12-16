// find-skills reel (9:16, 1080x1920, 30 fps). renderAt(t) depends only on t.
// timing.json = script words with start/end (hand-fixed Whisper medium), env.json = voice RMS per frame (mouths).
// Scenes 1-2 full frame; scenes 3-10 split: top screen panel (y 170..850), caption line (y 905), Anass + Simo below (feet y 1505).
import { C, FONTS } from './lib/config.js';
import * as K from './lib/kit.js';
import * as A from './lib/apps.js';
const { clamp, lerp, ease, out, back, rnd, rr, dot, line } = K;
const TAU = Math.PI * 2;
export const strip = w => w.replace(/[ً-ْـ،.…؟?:!,"«»'’]/g, '').toLowerCase();
const PANEL = { x: 46, y: 168, w: 988, h: 684 };
const CAP = { y: 926, size: 58 };
const GOLD = '#FFC94A';
// minimalist background: one flat muted purple with a very soft lift in the middle (no grid, no glow, no vignette)
let BGC = null; function bgMin(g, mk) { if (!BGC) { BGC = mk(1080, 1920); const q = BGC.getContext('2d'); const gr = q.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#F6F1E8'); gr.addColorStop(1, '#EDE5D8'); q.fillStyle = gr; q.fillRect(0, 0, 1080, 1920);
  q.strokeStyle = 'rgba(120,95,70,.07)'; q.lineWidth = 1.5; for (let x = 0; x <= 1080; x += 54) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 1920); q.stroke(); } for (let y = 0; y <= 1920; y += 54) { q.beginPath(); q.moveTo(0, y); q.lineTo(1080, y); q.stroke(); } }
  g.drawImage(BGC, 0, 0); }
const Z = (g, x, y, w, h, z, fn) => { g.save(); g.translate(x, y); g.scale(z, z); fn(0, 0, w / z, h / z); g.restore(); };

// ---------------------------------------------------------------- Morocco (stylised outline, lon/lat)
const MA = [[-5.8, 35.8], [-4.4, 35.2], [-2.9, 35.3], [-2.2, 35.1], [-1.75, 34.7], [-1.7, 33.3], [-1.2, 32.3], [-2.5, 32.0], [-3.7, 31.4], [-5.2, 29.9], [-6.6, 29.5], [-8.7, 28.7], [-8.7, 27.7], [-8.7, 25.9], [-12.0, 25.9],
  [-12.0, 23.5], [-13.1, 22.8], [-13.0, 21.35], [-17.0, 21.35], [-16.6, 22.3], [-16.0, 23.7], [-14.8, 25.2], [-14.4, 26.2], [-13.2, 27.6], [-11.5, 28.2], [-10.0, 29.3], [-9.7, 30.5], [-9.8, 31.5], [-8.5, 33.2], [-6.8, 34.1], [-6.2, 35.4]];
function morocco(g, cx, cy, sc, k, t) {
  const P = ([lo, la]) => [cx + (lo + 9.1) * sc, cy - (la - 28.6) * sc * 1.1];
  g.save(); g.globalAlpha = clamp(k * 2); g.beginPath(); MA.forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
  g.fillStyle = '#26242A'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#D97757'; g.stroke();
  // faint dots inside
  g.save(); g.clip(); g.fillStyle = 'rgba(217,119,87,.16)'; for (let x = cx - 10 * sc; x < cx + 10 * sc; x += 22) for (let y = cy - 9 * sc; y < cy + 9 * sc; y += 22) g.fillRect(x, y, 4, 4); g.restore();
  // only three lights
  [[-7.6, 33.6, 0], [-8.0, 31.6, .25], [-5.8, 35.7, .5]].forEach(([lo, la, d]) => { const [x, y] = P([lo, la]); const kk = back(clamp((k - .25 - d) / .3)); if (kk <= 0) return;
    const pul = .7 + .3 * Math.sin(t * 7 + d * 9); g.save(); g.globalAlpha = clamp(kk); const gr = g.createRadialGradient(x, y, 0, x, y, 30 * kk); gr.addColorStop(0, `rgba(255,214,90,${pul})`); gr.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = gr; g.fillRect(x - 40, y - 40, 80, 80);
    dot(g, x, y, 6 * kk, '#FFF3C4'); g.restore(); });
  g.restore();
}

// ---------------------------------------------------------------- props
function phoneProp(g, x, y, s, rot = 0, glow = 1, scr = null) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rr(g, -28, -52, 56, 104, 11); g.fillStyle = '#121216'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  rr(g, -23, -46, 46, 92, 7); const gr = g.createLinearGradient(0, -46, 0, 46); gr.addColorStop(0, `rgba(240,180,143,${.6 + .4 * glow})`); gr.addColorStop(1, `rgba(217,119,87,${.7 + .3 * glow})`); g.fillStyle = gr; g.fill();
  if (scr) scr(g); else { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-20 + j * 14, -38 + i * 22, 12, 19); } }
  g.restore();
}
function couch(g, cx, y, w) {
  g.save(); const h = 170; rr(g, cx - w / 2, y - h, w, h, 34); g.fillStyle = '#C98F6E'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
  rr(g, cx - w / 2 + 50, y - 40, w - 100, 70, 18); g.fillStyle = '#D9A587'; g.fill(); g.stroke();
  for (const d of [-1, 1]) { rr(g, cx + d * (w / 2 - 30) - 45, y - 110, 90, 150, 30); g.fillStyle = '#B87C5C'; g.fill(); g.stroke(); }
  g.fillStyle = C.ink; g.fillRect(cx - w / 2 + 60, y + 30, 18, 30); g.fillRect(cx + w / 2 - 78, y + 30, 18, 30);
  g.restore();
}
function dmBubble(g, x, y, s, rot = 0, txt = 'skill', col = '#3797F0') {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10;
  rr(g, -70, -30, 140, 60, 30); g.fillStyle = col; g.fill(); g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
  g.beginPath(); g.moveTo(-40, 26); g.lineTo(-58, 44); g.lineTo(-20, 28); g.fillStyle = col; g.fill(); A.icSend(g, -38, 0, .9, '#fff'); A.T(g, txt, 4, 1, 24, '#fff', { w: 800 }); g.restore();
}
function skillCard(g, x, y, s, o = {}) {   // the glowing gold skill card
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot ?? 0);
  if (o.glow ?? 1) { const gr = g.createRadialGradient(0, 0, 40, 0, 0, 330); gr.addColorStop(0, `rgba(255,201,74,${.55 * (o.glow ?? 1)})`); gr.addColorStop(1, 'rgba(255,201,74,0)'); g.fillStyle = gr; g.fillRect(-340, -340, 680, 680);
    g.save(); g.globalAlpha = .25 * (o.glow ?? 1); g.rotate((o.t ?? 0) * .4); for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(-22, -320); g.lineTo(22, -320); g.closePath(); g.fillStyle = GOLD; g.fill(); } g.restore(); }
  g.shadowColor = 'rgba(255,190,60,.9)'; g.shadowBlur = 40; rr(g, -170, -115, 340, 230, 26); const gr = g.createLinearGradient(-170, -115, 170, 115); gr.addColorStop(0, '#2A1A05'); gr.addColorStop(1, '#120B02'); g.fillStyle = gr; g.fill(); g.shadowBlur = 0;
  g.lineWidth = 6; g.strokeStyle = GOLD; g.stroke();
  // sparkle icon
  g.save(); g.translate(-112, -58); g.fillStyle = GOLD; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 9 : 28, a = i * Math.PI / 4; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.closePath(); g.fill(); g.restore();
  A.T(g, 'SKILL', -72, -58, 30, GOLD, { w: 800, font: FONTS.mono });
  A.T(g, o.name ?? '• • • • • •', -138, 4, o.name ? 40 : 34, '#FFF4D6', { w: 800, font: FONTS.mono, maxW: 290 });
  A.T(g, o.sub ?? 'for Claude', -138, 62, 22, '#C9A65A', { w: 600 });
  g.restore();
}
function magnifier(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.fillStyle = 'rgba(180,230,255,.18)'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#E8E8F0'; g.stroke(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
  line(g, [[42, 42], [100, 100]], 22, C.ink); line(g, [[44, 44], [98, 98]], 14, '#8B5A34'); g.restore(); }
function puzzle(g, x, y, s, col, label) { g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-40, -40); g.lineTo(-10, -40); g.arc(0, -40, 12, Math.PI, 0); g.lineTo(40, -40); g.lineTo(40, -10); g.arc(40, 0, 12, -Math.PI / 2, Math.PI / 2); g.lineTo(40, 40); g.lineTo(-40, 40); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); if (label) A.T(g, label, 0, 2, 17, '#111', { align: 'center', w: 800, font: FONTS.mono, maxW: 76 }); g.restore(); }
function brain(g, x, y, s, glow, t) { g.save(); g.translate(x, y); g.scale(s, s);
  const gr = g.createRadialGradient(0, 0, 20, 0, 0, 230); gr.addColorStop(0, `rgba(217,119,87,${.5 * glow})`); gr.addColorStop(1, 'rgba(217,119,87,0)'); g.fillStyle = gr; g.fillRect(-240, -240, 480, 480);
  g.beginPath(); const L = [[-100, 10], [-110, -40], [-80, -85], [-30, -105], [20, -100], [70, -90], [105, -50], [110, 0], [95, 45], [55, 75], [0, 70], [-50, 80], [-90, 55]];
  L.forEach(([px, py], i) => { const [qx, qy] = L[(i + 1) % L.length]; const mx = (px + qx) / 2 * 1.18, my = (py + qy) / 2 * 1.18; i ? g.quadraticCurveTo(px, py, mx, my) : g.moveTo(mx, my); }); g.closePath();
  g.fillStyle = '#F2A08A'; g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke();
  g.lineWidth = 5; g.strokeStyle = 'rgba(120,40,40,.55)'; g.beginPath(); g.moveTo(0, -95); g.bezierCurveTo(-15, -50, 15, -10, 0, 60); g.stroke(); g.beginPath(); g.moveTo(-70, -40); g.quadraticCurveTo(-40, -20, -60, 20); g.stroke(); g.beginPath(); g.moveTo(70, -45); g.quadraticCurveTo(40, -10, 65, 25); g.stroke();
  g.beginPath(); g.moveTo(-10, 75); g.lineTo(-14, 115); g.lineTo(14, 115); g.lineTo(10, 75); g.fillStyle = '#F2A08A'; g.fill(); g.stroke();
  g.restore(); }
function freeStamp(g, x, y, k) { K.stamp(g, x, y, 'FREE', '#39FF88', k, -.12, 130); }
const SKILLS_WALL = ['stripe-payments', 'nextjs-app', 'supabase-auth', 'tailwind-ui', 'webhooks', 'seo-audit', 'react-forms', 'email-send', 'pdf-tools', 'test-writer', 'i18n', 'analytics'];
const RESULTS = [{ name: 'stripe-payments', by: 'Checkout, subscriptions, refunds', installs: '18.4K' }, { name: 'stripe-webhooks', by: 'Verify and handle Stripe events', installs: '9.7K' },
  { name: 'checkout-ui', by: 'Payment forms that convert', installs: '6.2K' }, { name: 'nextjs-app-router', by: 'App Router patterns', installs: '41.0K' }, { name: 'supabase-auth', by: 'Auth and row level security', installs: '22.3K' },
  { name: 'tailwind-ui', by: 'Clean UI with Tailwind', installs: '35.8K' }, { name: 'seo-audit', by: 'Meta tags, sitemaps, speed', installs: '12.1K' }, { name: 'email-send', by: 'Transactional emails', installs: '8.9K' }];

// ================================================================ scenes (one per script line)
// c: { g, t, lt, d, W(q,off) word start (local), k(q,dur,off) 0..1, pop(), screen(fn), anass(P), simo(P), shake(a), flash(a), mouthA, mouthS }
const SCENES = [
  // 1 — Simo on the couch, saving reels, commenting "skill", 200 DMs, buried, then throws his arms up
  { full: true, fx: [['ساط', 'boom', -.02], ['save', 'tap'], ['save', 'ping', .25], ['reel', 'tap'], ['reel', 'ping', .2], ['لكل', 'tap'], ['comment', 'type'], ['comment', 'ping', .45], ['على', 'type', .1], ['skill', 'pop', .15],
      ['كل', 'tap', .1], ['وعندي', 'ping'], ['ميتين', 'count'], ['ميتين', 'ping', .3], ['skill', 'ping', .2, 2], ['فالـDM', 'ping'], ['فالـDM', 'pop', .25], ['وما', 'slam', .05], ['خدمت', 'crash']],
    draw(c) {
      const { g, lt, W } = c; const tSave = W('ساط'), tCom = W('كنكتب') - .1, tDM = W('وعندي') - .05, tUp = W('وما'), tFall = W('خدمت');
      couch(g, 540, 1420, 780);
      // the IG screen at the top, as a big phone screen
      const sx = 170, sy = 190, sw = 740, sh = 650, ent = out(clamp(lt / .35));
      g.save(); g.translate(0, (1 - ent) * -120); g.globalAlpha = clamp(ent * 2);
      g.shadowColor = 'rgba(60,40,20,.3)'; g.shadowBlur = 50; g.shadowOffsetY = 20; rr(g, sx - 14, sy - 14, sw + 28, sh + 28, 46); g.fillStyle = '#0C0C10'; g.fill(); g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = '#4B4458'; g.stroke();
      g.save(); A.clipBox(g, sx, sy, sw, sh, 34);
      if (lt < tCom) { const n = 3 + Math.floor(clamp((lt - .1) / (tCom - .3)) * 12), frac = ((lt - .1) / (tCom - .3) * 12) % 1; Z(g, sx, sy, sw, sh, 1.3, (a, b, ww, hh) => A.igSaved(g, a, b, ww, hh, { n, pop: clamp(frac * 2.5), scroll: Math.max(0, (Math.ceil(n / 3) - 2) * 286) }));
        // bookmark tap toast
        const bk = (lt * 4.6) % 1; g.save(); g.globalAlpha = clamp(1 - bk) * .9; A.icBookmark(g, sx + sw / 2, sy + sh / 2, 3 + bk * 1.2, '#fff', true); g.restore(); }
      else if (lt < tDM) { Z(g, sx, sy, sw, sh, 1.3, (a, b, ww, hh) => A.igSaved(g, a, b, ww, hh, { n: 15, scroll: 286 * 2 })); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(sx, sy, sw, sh);
        const cl = lt - tCom, cyc = 1.15 / 3, i = Math.floor(cl / cyc), ph = (cl % cyc) / cyc; const rows = [{ u: 'ai.tools', c: 'skill', col: '#4DA3FF' }, { u: 'dev.daily', c: 'skill', col: '#39C27A' }, { u: 'simo.saves', c: 'skill', col: '#E8743B' }, { u: 'simo.saves', c: 'skill', col: '#E8743B' }, { u: 'simo.saves', c: 'skill', col: '#E8743B' }];
        const shown = rows.slice(0, 2 + Math.min(3, i)).map((r, j) => ({ ...r, k: j < 2 ? 1 : clamp((cl - (j - 2) * cyc - cyc * .75) / .15) }));
        const sk = out(clamp(cl / .25)); g.save(); g.translate(0, (1 - sk) * 400); Z(g, sx, sy + 130, sw, sh - 130, 1.3, (a, b, ww, hh) => A.igComments(g, a, b, ww, hh, shown.slice(-4), { input: i < 3 ? A.typed('skill', ph / .7) : '', caret: true, post: ph > .72 })); g.restore(); }
      else { const dk = lt - tDM, cnt = Math.round(lerp(3, 200, ease(clamp(dk / (W('فالـDM') - tDM + .3))))); const names = ['ai.tools', 'dev.daily', 'code.with.ali', 'tech.maroc', 'build.fast', 'prompt.lab', 'agent.hub', 'skill.drop'];
        const rows = names.map((u, j) => ({ u, col: ['#4DA3FF', '#39C27A', '#FF6B8A', '#FFC23D', '#B07CFF', '#2DD4BF', '#FF8A4C', '#7A9CFF'][j], msg: 'Here is your skill 👉 link', story: j % 3 === 0, k: clamp((dk - j * .12) / .2) }));
        Z(g, sx, sy, sw, sh, 1.3, (a, b, ww, hh) => A.igDMs(g, a, b, ww, hh, rows.map(r => ({ ...r, msg: 'Sent you the skill link' })), { count: cnt, bump: (dk * 6) % 1 < .3 ? 1 : 0, req: Math.min(99, cnt), scroll: Math.max(0, dk - 1.2) * 60 })); }
      g.restore(); g.restore();
      // DM bubbles fly out of the screen and pile up on Simo, then fall when he throws his arms up
      const pileN = Math.floor(clamp((lt - tDM - .2) / (tUp - tDM - .3)) * 26);
      for (let i = 0; i < 26; i++) { const born = tDM + .2 + i * (tUp - tDM - .3) / 26; if (lt < born) continue; const r1 = rnd(i * 3.1), r2 = rnd(i * 7.7);
        const px = 540 + (r1 - .5) * 420, py = 1340 - Math.floor(i / 5) * 62 - r2 * 30; const fk = out(clamp((lt - born) / .35));
        let x = lerp(540 + (r2 - .5) * 300, px, fk), y = lerp(760, py, fk), rot = (r1 - .5) * .9;
        if (lt > tFall) { const ft = lt - tFall - r2 * .12; if (ft > 0) { x += (r1 - .5) * 900 * ft; y += -500 * ft + 2600 * ft * ft; rot += (r2 - .5) * 6 * ft; } }
        dmBubble(g, x, y, .95, rot, 'skill', ['#3797F0', '#A23CCB', '#F24E6E'][i % 3]); }
      // Simo
      const up = lt > tUp; const tap = Math.sin(lt * 26) > .2 ? 1 : 0;
      const arms = up ? [[-158 - 8 * Math.sin(lt * 20), -150], [158 + 8 * Math.sin(lt * 20), 150]] : [[-35, 70 + tap * 6], [40, 95]];
      c.simo({ x: 540, y: 1520, s: 1.0, face: 1, sit: true, arms, eyes: up ? 'wide' : 'half', bags: true, mouth: c.mouthS, brows: up ? [-14, -14] : [8, 8], look: up ? [0, -6] : [6, 10],
        phone: up ? { x: 140, y: -520, rot: .6 } : 'hand', front: lt > tDM && lt < tFall });
      if (lt > tFall && lt < tFall + .35) c.shake(14 * (1 - (lt - tFall) / .35));
      // DM counter badge flying off the phone
      if (lt > tDM && lt < tFall + .4) { const cnt = Math.round(lerp(3, 200, ease(clamp((lt - tDM) / (W('فالـDM') - tDM + .3))))), b = 1 + .12 * Math.sin(lt * 30);
        g.save(); g.translate(850, 1090); g.scale(b, b); dot(g, 0, 0, 70, '#FF3040'); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); A.T(g, String(cnt), 0, 4, cnt >= 100 ? 54 : 64, '#fff', { align: 'center', w: 900 }); A.icSend(g, -84, -44, 1.4, '#fff'); g.restore(); }
    } },
  // 2 — Anass walks in laughing, pats Simo's shoulder, takes the phone
  { full: true, fx: [['قديم', 'laugh', -.05], ['نتا', 'pat', .05], ['اصاحبي', 'grab', .15]],
    draw(c) { const { g, lt, d } = c; couch(g, 540, 1420, 780);
      const tPat = c.W('نتا') - .02, tGrab = c.W('اصاحبي') + .15; const walk = clamp(lt / .4), ax = lerp(1200, 760, out(walk)), stepA = walk < 1 ? Math.sin(lt * 24) * 26 : 0;
      const patting = lt > tPat && lt < tGrab; const grabbed = lt > tGrab;
      c.simo({ x: 420, y: 1520, s: 1.0, face: 1, sit: true, arms: grabbed ? [[-35, 70], [70, 140]] : [[-35, 70], [40, 95]], eyes: grabbed ? 'wide' : 'half', bags: true, mouth: grabbed ? 'o' : 0, look: [10, -4], phone: grabbed ? null : 'hand' });
      const laugh = lt < tPat + .2; const shakeY = laugh ? Math.abs(Math.sin(lt * 22)) * 8 : 0;
      c.anass({ x: ax, y: 1505 + shakeY * 0, s: .98, face: -1, legs: [[-stepA * .6 - 6, -stepA * .3], [stepA * .6 + 6, stepA * .3]], lean: laugh ? -8 : 4,
        arms: patting ? [[-20, 40], [-118, -96 + Math.sin(lt * 30) * 10]] : grabbed ? [[-20, 40], [-150, -175]] : [[-30, 60], [30, 120]], eyes: laugh ? 'happy' : 'n', mouth: laugh ? 'grin' : c.mouthA, bob: -shakeY,
        phone: grabbed ? 'hand' : null });
      if (laugh && lt > .1) { g.save(); g.globalAlpha = clamp((lt - .1) / .15) * clamp((tPat + .3 - lt) / .2); K.bigText(g, 'هههه', 860, 990, 70, '#D97757', { maxW: 300, stroke: '#FFFFFF' }); g.restore(); }
    } },
  // 3 — a gold skill card rises from the phone; then Morocco with only three lights
  { fx: [['كاين', 'rise'], ['أقوى', 'sparkle'], ['لـClaude', 'pop'], ['شفتها', 'sparkle', .1], ['والمشكل', 'whoosh', -.05], ['والمشكل', 'pop', .2], ['قليل', 'ding', .1], ['عارفينها', 'ding', .1], ['فالمغرب', 'ding']],
    screen(c, x, y, w, h) { const { g, lt, W } = c; const tMap = W('والمشكل');
      if (lt < tMap) { // phone in a hand at the bottom of the panel, card rising out of it
        phoneProp(g, x + w / 2, y + h - 40, 3.2, 0, 1); const rk = out(clamp((lt - .15) / .8)); const gl = .4 + .6 * clamp((lt - W('أقوى')) / .3);
        skillCard(g, x + w / 2, lerp(y + h - 60, y + h * .44, rk), lerp(.3, 1.2, rk), { glow: gl, t: c.t, rot: Math.sin(c.t * 2) * .03 });
        const ck = c.pop('لـClaude', .35); if (ck > 0) { g.save(); g.translate(x + w - 190, y + 120); g.scale(ck, ck); rr(g, -130, -38, 260, 76, 38); g.fillStyle = '#D97757'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); A.T(g, 'for Claude', 0, 2, 32, '#fff', { align: 'center', w: 800 }); g.restore(); }
        const sk = c.pop('شفتها', .4); if (sk > 0) { g.save(); g.translate(x + 170, y + 130); g.scale(sk, sk); g.rotate(-.12); rr(g, -110, -50, 220, 100, 22); g.fillStyle = GOLD; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); A.T(g, '#1', 0, 4, 62, '#2A1A05', { align: 'center', w: 900 }); g.restore();
          for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + c.t, r = 330 + 20 * Math.sin(c.t * 5 + i); A.T(g, '✦', x + w / 2 + Math.cos(a) * r, y + h * .44 + Math.sin(a) * r * .55, 30, GOLD, { align: 'center', font: 'DejaVu Sans' }); } }
      } else { const mk = clamp((lt - tMap) / .3); const qk = c.pop('والمشكل', .35, .05);
        g.save(); g.translate(x + w / 2, y + h / 2); g.scale(lerp(1.4, 1, out(mk)), lerp(1.4, 1, out(mk))); g.translate(-x - w / 2, -y - h / 2);
        morocco(g, x + w * .52, y + h * .52, 38, clamp((lt - tMap) / 1.6), c.t); g.restore();
        if (qk > 0 && lt < W('قليل') + .1) { g.save(); g.translate(x + w / 2, y + h / 2); g.scale(qk, qk); K.bigText(g, '؟', 0, 0, 300, '#FFD23F', { glow: '#FFD23F' }); g.restore(); }
        const nk = c.pop('عارفينها', .4); if (nk > 0) { g.save(); g.translate(x + w - 170, y + 130); g.scale(nk, nk); rr(g, -120, -48, 240, 96, 20); g.fillStyle = '#26242A'; g.fill(); g.lineWidth = 4; g.strokeStyle = GOLD; g.stroke(); A.T(g, 'only 3', 0, 2, 42, GOLD, { align: 'center', w: 800 }); g.restore(); }
      } },
    chars(c) { const { lt, W } = c; const shrug = lt > W('والمشكل') && lt < W('قليل') + .4;
      c.anass({ pose: lt > W('قليل') ? 'point' : 'talk' }); c.simo({ eyes: lt > W('أقوى') && lt < W('والمشكل') ? 'wide' : 'half', arms: shrug ? [[-60, -150], [60, 150]] : null, mouth: shrug ? 'o' : 0 }); } },
  // 4 — the engineer (badge "Vercel") at his laptop, then a magnifier sweeping a wall of skill cards
  { fx: [['صاوبها', 'type'], ['engineer', 'pop'], ['فـVercel', 'pop', .1], ['وكتلقى', 'whoosh', -.05], ['أي', 'tick'], ['skill', 'tick'], ['محتاجها', 'ding', .1]],
    screen(c, x, y, w, h) { const { g, lt, W } = c; const tWall = W('وكتلقى') - .05;
      if (lt < tWall) { const z = lerp(1.0, 1.12, lt / tWall); g.save(); g.translate(x + w / 2, y + h * .6); g.scale(z, z); g.translate(-x - w / 2, -y - h * .6);
        // desk + laptop + engineer
        g.fillStyle = '#26242A'; g.fillRect(x, y + h * .78, w, h * .22); rr(g, x + 120, y + h * .66, w - 240, 26, 8); g.fillStyle = '#6B4B2E'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
        c.fig('engineer', { x: x + w * .34, y: y + h * .95, s: .62, face: 1, arms: [[-60 + Math.sin(c.t * 22) * 6, -110], [60 - Math.sin(c.t * 19) * 6, 105]], eyes: 'n', mouth: 'smirk', look: [8, 6] });
        // laptop (from behind, glowing)
        g.save(); g.translate(x + w * .62, y + h * .66); rr(g, -150, -190, 300, 190, 12); g.fillStyle = '#C9CDD4'; g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); dot(g, 0, -95, 16, '#fff'); g.restore();
        const bk = c.pop('فـVercel', .35, -.05); if (bk > 0) { g.save(); g.translate(x + w * .34 + 4, y + h * .64); g.scale(bk, bk); rr(g, -62, -24, 124, 48, 8); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); A.T(g, 'Vercel', 0, 2, 24, '#000', { align: 'center', w: 800 }); g.restore(); }
        const ek = c.pop('engineer', .35); if (ek > 0) { g.save(); g.translate(x + 180, y + 110); g.scale(ek, ek); rr(g, -140, -40, 280, 80, 40); g.fillStyle = '#fff'; g.fill(); A.T(g, 'engineer', 0, 2, 36, '#111', { align: 'center', w: 800, font: FONTS.mono }); g.restore(); }
        g.restore(); }
      else { const lk = lt - tWall; const cols = 4, cw = (w - 100) / cols, ch = 118;
        SKILLS_WALL.forEach((n, i) => { const r = Math.floor(i / cols), cc = i % cols, bx = x + 50 + cc * cw, by = y + 70 + r * (ch + 24); const kk = back(clamp((lk - i * .03) / .3)); if (kk <= 0) return;
          const hit = n === 'stripe-payments' && lt > W('محتاجها'); g.save(); g.translate(bx + cw / 2, by + ch / 2); g.scale(kk * (hit ? 1.12 : 1), kk * (hit ? 1.12 : 1));
          rr(g, -cw / 2 + 8, -ch / 2, cw - 16, ch, 16); g.fillStyle = hit ? '#123D25' : '#2A2830'; g.fill(); g.lineWidth = hit ? 6 : 3; g.strokeStyle = hit ? '#39FF88' : '#4A4650'; g.stroke();
          A.T(g, 'SKILL', -cw / 2 + 30, -26, 16, hit ? '#39FF88' : '#D97757', { w: 800, font: FONTS.mono }); A.T(g, n, -cw / 2 + 30, 14, 22, '#fff', { w: 700, font: FONTS.mono, maxW: cw - 56 }); g.restore(); });
        // magnifier path: sweeps left-right across rows, ends on the stripe card (index 0)
        const p = clamp(lk / (W('محتاجها') - tWall + .1)); const pts = [[x + w * .85, y + 470], [x + w * .2, y + 470], [x + w * .8, y + 330], [x + w * .25, y + 190], [x + 50 + cw / 2, y + 70 + ch / 2]];
        const seg = Math.min(3, Math.floor(p * 4)), u = ease(p * 4 - seg); const mx = lerp(pts[seg][0], pts[seg + 1][0], u), my = lerp(pts[seg][1], pts[seg + 1][1], u);
        magnifier(g, mx, my, 1.25); }
    },
    chars(c) { c.anass({ pose: c.lt > c.W('وكتلقى') ? 'point' : 'talk' }); c.simo({ eyes: 'half', look: [0, -8] }); } },
  // 5 — "find-skills" stamp slams onto the card
  { noCuts: true, fx: [['find-skills', 'stamp', -.02]],
    screen(c, x, y, w, h) { const { g, lt } = c; const tS = c.W('find-skills') - .02, sk = clamp((lt - tS) / .25);
      skillCard(g, x + w / 2, y + h / 2, 1.55 + .05 * Math.sin(c.t * 3), { glow: 1, t: c.t, name: null, sub: lt > tS + .12 ? 'by a Vercel engineer' : 'for Claude' });
      if (sk > 0) K.stamp(g, x + w / 2, y + h / 2 + 10, 'find-skills', '#39FF88', sk, -.1, 92);
      if (lt > tS && lt < tS + .3) c.shake(16 * (1 - (lt - tS) / .3)); if (lt > tS) c.flash(clamp(1 - (lt - tS) / .2) * .45); },
    chars(c) { const after = c.lt > c.W('find-skills'); c.anass({ pose: 'point', mouth: after ? 'grin' : c.mouthA }); c.simo({ eyes: after ? 'wide' : 'half', mouth: after ? 'o' : 0 }); } },
  // 6 — Claude Code-style terminal: the prompt types "add Stripe payments to my app"
  { fx: [['كتقول', 'pop'], ['زيد', 'type'], ['ليا', 'type'], ['Stripe', 'type'], ['payments', 'type'], ['فالـapp', 'type'], ['ديالي', 'type'], ['ديالي', 'click', .3]],
    screen(c, x, y, w, h) { const { g, lt, W } = c; const tTy = W('زيد') - .1, tEnd = W('ديالي') + .3; const ent = out(clamp(lt / .35));
      g.save(); g.translate(x + w / 2, y + h / 2); g.scale(lerp(.85, 1, ent), lerp(.85, 1, ent)); g.translate(-x - w / 2, -y - h / 2); g.globalAlpha = clamp(ent * 2);
      const tx = 'add Stripe payments to my app'; const inp = A.typed(tx, (lt - tTy) / (tEnd - tTy));
      Z(g, x + 10, y + 10, w - 20, h - 20, 1.45, (a, b, ww, hh) => A.ccTerm(g, a, b, ww, hh, [{ t: 'Tip: describe what you want to build', kind: 'text', col: A.CC.dim, scale: .85 }], { input: inp, caret: true, t: c.t, hint: lt > tTy ? 'enter to send' : '? for shortcuts' }));
      g.restore();
      const hk = c.pop('مثلا', .3); if (hk > 0 && lt < tTy + .4) { g.save(); g.globalAlpha = clamp(tTy + .4 - lt); A.T(g, 'شنو بغيتي تصاوب؟', x + w / 2, y + h * .5, 56, '#FFD23F', { align: 'center', w: 800, font: FONTS.ar }); g.restore(); } },
    chars(c) { c.anass({ pose: c.lt > c.W('زيد') ? 'type' : 'talk' }); c.simo({ eyes: 'half', look: [0, -8] }); } },
  // 7 — Skill(find-skills) → Bash(npx skills find …) → skills.sh scrolls, 3 results lift → installs, 3 green checks
  { fx: [['Claude', 'click'], ['Claude', 'type', .15], ['فـskills.sh', 'type'], ['كاملة', 'whoosh'], ['كيختار', 'scroll'], ['أحسن', 'pop'], ['skills', 'pop', .1], ['لهاد', 'pop'], ['وكيدير', 'whoosh', -.05], ['install', 'ding'], ['بوحدو', 'ding', -.2], ['بوحدو', 'ding', .25]],
    screen(c, x, y, w, h) { const { g, lt, W } = c; const tPage = W('كاملة') - .02, tInst = W('وكيدير') - .05;
      const tC = [W('install'), W('بوحدو') - .2, W('بوحدو') + .25];
      if (lt < tPage || lt >= tInst) {
        const L = [{ t: 'add Stripe payments to my app', kind: 'prompt' }, { t: 'Skill(find-skills)', kind: 'tool', k: clamp((lt - .15) / .2) }, { t: 'Loaded skill: find-skills', kind: 'out', k: clamp((lt - .45) / .2) },
          { t: 'Bash(npx skills find "stripe payments")', kind: 'tool', type: (lt - W('فـskills.sh') + .2) / .55, k: clamp((lt - W('فـskills.sh') + .2) / .1) }];
        if (lt >= tInst) { L.push({ t: 'Found 3 skills on skills.sh', kind: 'out', col: A.CC.fg }); L.push({ t: 'Bash(npx skills add …)', kind: 'tool', dot: A.CC.orange });
          RESULTS.slice(0, 3).forEach((r, i) => L.push({ kind: 'bar', label: r.name, p: clamp((lt - tInst - .1 - i * .18) / (tC[i] - tInst - .1 - i * .18)), check: clamp((lt - tC[i]) / .3) })); }
        Z(g, x + 10, y + 10, w - 20, h - 20, 1.4, (a, b, ww, hh) => A.ccTerm(g, a, b, ww, hh, L, { welcome: lt < tInst, input: '', caret: true, t: c.t, size: 21 }));
      } else { const pk = lt - tPage, sc = Math.min(1, pk / 1.1) * 0; const hi = [0, 1, 2].map(i => clamp((lt - W('أحسن') - i * .18) / .3));
        const scroll = pk < 1.2 ? 400 * Math.sin(Math.PI * clamp(pk / 1.2)) * (1 - pk / 1.2 * .3) + 250 * ease(clamp(pk / 1.2)) : 250 * (1 - ease(clamp((pk - 1.2) / .35))) + 0;
        Z(g, x + 10, y + 10, w - 20, h - 20, 1.4, (a, b, ww, hh) => A.skillsPage(g, a, b, ww, hh, RESULTS, { query: 'stripe payments', scroll, hi }));
        // motion streaks while it scrolls fast
        if (pk < 1.2) { g.save(); g.globalAlpha = .18 * Math.sin(Math.PI * clamp(pk / 1.2)); for (let i = 0; i < 6; i++) { g.fillStyle = '#D97757'; g.fillRect(x + 40 + i * 160, y + 80, 6, h - 120); } g.restore(); }
      } },
    chars(c) { const chill = c.lt > c.W('وكيدير'); c.anass(chill ? { arms: [[-150, 112], [150, -112]], lean: -6, mouth: c.mouthA, eyes: c.lt > c.W('بوحدو') ? 'happy' : 'n' } : { pose: 'point' });
      c.simo({ eyes: chill ? 'wide' : 'half', look: [0, -10] }); } },
  // 8 — plugin pieces snap into a glowing brain; Simo's jaw drops
  { fx: [['يعني', 'whoosh'], ['Claude', 'snap', .1], ['كيتعلم', 'snap'], ['skills', 'snap'], ['جداد', 'snap'], ['حساب', 'sparkle'], ['الخدمة', 'snap']],
    screen(c, x, y, w, h) { const { g, lt, W } = c;
      Z(g, x + 10, y + 10, w - 20, h - 20, 1.4, (a, b, ww, hh) => A.ccTerm(g, a, b, ww, hh, [{ t: 'Learning new skills for this project…', kind: 'text', col: A.CC.orange, k: clamp(lt / .2) }], { welcome: false, input: '', caret: true, t: c.t, title: 'my-app — claude' }));
      const times = [W('Claude') + .1, W('كيتعلم'), W('skills'), W('جداد'), W('الخدمة')], labels = ['stripe', 'webhooks', 'checkout', 'refunds', 'tests'], cols = ['#4DA3FF', '#39FF88', '#FFC23D', '#FF6B8A', '#B07CFF'];
      const bx = x + w / 2, by = y + h / 2 + 30, nIn = times.filter(t2 => lt > t2 + .3).length; brain(g, bx, by, 1.15 + .04 * Math.sin(c.t * 8) + .04 * nIn, .3 + .14 * nIn, c.t);
      times.forEach((t0, i) => { const k = clamp((lt - t0 + .05) / .35); if (k <= 0) return; const a = i / 5 * TAU - .6, sx2 = bx + Math.cos(a) * 520, sy2 = by + Math.sin(a) * 300;
        const tx2 = bx + Math.cos(a) * 140, ty2 = by + Math.sin(a) * 85; const e = ease(k); puzzle(g, lerp(sx2, tx2, e), lerp(sy2, ty2, e), k >= 1 ? .95 : 1.1, cols[i], labels[i]);
        if (k >= 1 && lt - t0 < .6) { g.save(); g.globalAlpha = 1 - (lt - t0 - .3) / .3; g.beginPath(); g.arc(tx2, ty2, 40 + 80 * (lt - t0 - .3), 0, TAU); g.lineWidth = 6; g.strokeStyle = cols[i]; g.stroke(); g.restore(); } });
      const nk = c.pop('جداد', .35); if (nk > 0) { g.save(); g.translate(x + w - 150, y + 200); g.scale(nk, nk); rr(g, -110, -36, 220, 72, 36); g.fillStyle = '#39FF88'; g.fill(); A.T(g, '+5 skills', 0, 2, 32, '#062A14', { align: 'center', w: 900 }); g.restore(); } },
    chars(c) { const drop = c.lt > c.W('كيتعلم') - .05; c.anass({ pose: 'talk' }); c.simo({ eyes: drop ? 'wide' : 'half', mouth: drop ? 3 : 0, headY: drop ? 6 : 0, brows: drop ? [-12, -12] : [0, 0], phoneDrop: drop ? clamp((c.lt - c.W('كيتعلم')) / .3) : 0 }); } },
  // 9 — FREE stamp, no account, one command (blurred)
  { fx: [['والزوين', 'pop'], ['فابور', 'stamp'], ['بلا', 'buzz', .05], ['account', 'pop', .2], ['وcommand', 'whoosh', -.05], ['وحدة', 'pop'], ['تبدا', 'sparkle']],
    screen(c, x, y, w, h) { const { g, lt, W } = c; const tCmd = W('وcommand') - .05;
      if (lt < tCmd) { // FREE, then a sign-up form crossed out
        const qk = c.pop('والزوين', .35); if (qk > 0 && lt < W('فابور')) { g.save(); g.translate(x + w / 2, y + h / 2); g.scale(qk, qk); K.bigText(g, 'والزوين؟', 0, 0, 120, '#FFD23F', { glow: '#FFD23F' }); g.restore(); }
        const fk = clamp((lt - W('فابور') + .02) / .3); if (fk > 0) { if (lt < W('فابور') + .25) c.shake(10 * (1 - (lt - W('فابور')) / .25)); K.stamp(g, x + w * .3, y + h * .3, 'FREE', '#39FF88', fk, -.14, 120); K.text(g, '$0', x + w * .3, y + h * .3 + 140, 64, '#fff', { w: 900 }); }
        const ak = c.pop('بلا', .35); if (ak > 0) { g.save(); g.translate(x + w * .72, y + h * .55); g.scale(ak, ak); rr(g, -170, -200, 340, 400, 22); g.fillStyle = '#F6F7F9'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
          A.T(g, 'Create account', 0, -150, 28, '#111', { align: 'center', w: 800 }); ['Email', 'Password', 'Card number'].forEach((p, i) => { rr(g, -130, -110 + i * 80, 260, 54, 10); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#C9CDD6'; g.stroke(); A.T(g, p, -112, -83 + i * 80, 20, '#98A2B3'); });
          rr(g, -130, 130, 260, 50, 10); g.fillStyle = '#2A6FDB'; g.fill(); A.T(g, 'Sign up', 0, 155, 22, '#fff', { align: 'center', w: 700 });
          const xk = clamp((lt - W('بلا') - .3) / .25); if (xk > 0) { g.lineWidth = 22; g.lineCap = 'round'; g.strokeStyle = '#FF3B4E'; g.beginPath(); g.moveTo(-190, -220); g.lineTo(lerp(-190, 190, xk), lerp(-220, 220, xk)); g.stroke(); if (xk > .5) { const x2 = clamp(xk * 2 - 1); g.beginPath(); g.moveTo(190, -220); g.lineTo(lerp(190, -190, x2), lerp(-220, 220, x2)); g.stroke(); } }
          g.restore(); }
      } else { const ck = out(clamp((lt - tCmd) / .3));
        g.save(); g.globalAlpha = ck; Z(g, x + 10, y + 10, w - 20, h - 20, 1.4, (a, b, ww, hh) => A.ccTerm(g, a, b, ww, hh, [{ t: 'One command to start:', kind: 'text', col: A.CC.dim }], { welcome: false, input: '', caret: false, t: c.t, title: 'Terminal' })); g.restore();
        // one command line, blurred
        g.save(); g.translate(x + w / 2, y + h * .66); const s2 = back(ck); g.scale(s2, s2); rr(g, -420, -60, 840, 120, 18); g.fillStyle = '#0E0E0E'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#39FF88'; g.stroke();
          A.T(g, '$', -390, 2, 40, '#39FF88', { font: FONTS.mono, w: 700 });
          g.save(); g.filter = 'blur(11px)'; A.T(g, 'npx skills add ••••••/••••• ••••', -350, 2, 40, '#E8E6E3', { font: FONTS.mono, w: 700 }); g.restore();
          for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(200,200,200,${.12 + .1 * rnd(i)})`; rr(g, -340 + i * 78, -16, 64, 32, 10); g.fill(); }
          g.restore();
        const ok = c.pop('وحدة', .35); if (ok > 0) { g.save(); g.translate(x + w / 2, y + h * .36); g.scale(ok, ok); rr(g, -200, -55, 400, 110, 55); g.fillStyle = '#FFD23F'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); A.T(g, '1 command', 0, 3, 52, '#1A1300', { align: 'center', w: 900 }); g.restore(); }
        const lk = c.pop('تبدا', .35); if (lk > 0) { g.save(); g.translate(x + w / 2 + 330, y + h * .66 - 150); g.scale(lk, lk); K.lock(g, 0, 0, .9, 1, '#FFC23D'); g.restore(); }
      } },
    chars(c) { const free = c.lt > c.W('فابور'); c.anass({ pose: c.lt > c.W('وcommand') ? 'point' : free ? 'thumb' : 'talk' }); c.simo({ eyes: free ? 'wide' : 'half', mouth: free ? 'grin' : 0 }); } },
  // 10 — comment "skills", the DM pops; Simo deletes his saved reels in one swipe and smiles; Anass points at the camera
  { noCuts: true, fx: [['كتب', 'type'], ['skills', 'type'], ['فالـcomments', 'click', .1], ['ونصيفط', 'pop'], ['ونصيفط', 'ping', .05], ['الـcommand', 'swipe', .05]],
    screen(c, x, y, w, h) { const { g, lt, W } = c; const tPost = W('فالـcomments') + .1, tDM = W('ونصيفط'), tDel = W('الـcommand') + .05;
      if (lt < tDel) { Z(g, x + 10, y + 10, w - 20, h - 20, 1.35, (a, b, ww, hh) => A.igSaved(g, a, b, ww, hh, { n: 15, scroll: 280 })); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + 10, y + 10, w - 20, h - 20);
        const rows = [{ u: 'reda.dev', c: 'skills', col: '#4DA3FF' }, { u: 'salma.codes', c: 'skills 🔥'.replace(' 🔥', ''), col: '#FF6B8A' }, { u: 'simo.saves', c: 'skills', col: '#E8743B', k: clamp((lt - tPost) / .2) }];
        Z(g, x + 50, y + 100, w - 100, h - 100, 1.32, (a, b, ww, hh) => A.igComments(g, a, b, ww, hh, rows, { input: lt < tPost ? A.typed('skills', (lt - .05) / (tPost - .3)) : '', caret: true, post: lt > tPost - .15 }));
        const dk = c.pop('ونصيفط', .35); if (dk > 0) { g.save(); g.translate(x + w / 2, y + 120); g.scale(dk, dk); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; rr(g, -380, -56, 760, 112, 28); g.fillStyle = 'rgba(38,38,38,.98)'; g.fill(); g.shadowBlur = 0;
          A.avatar(g, -320, 0, 34, '#2B3448', 'A', true); A.T(g, 'anass.savvy', -270, -20, 22, '#fff', { w: 700 }); A.T(g, 'sent you the command 🔓', -270, 16, 22, '#E5E5E5'); dot(g, 350, 0, 9, '#0A84FF'); g.restore(); }
      } else { const dk = clamp((lt - tDel) / .45); Z(g, x + 10, y + 10, w - 20, h - 20, 1.35, (a, b, ww, hh) => A.igSaved(g, a, b, ww, hh, { n: 15, scroll: 280, del: dk, empty: clamp((dk - .7) / .3) }));
        // the swipe finger
        if (dk < 1) K.finger(g, lerp(x + w - 120, x + 120, ease(dk)), y + h * .55, 1.3, 0, -1.4); } },
    chars(c) { const del = c.lt > c.W('الـcommand'); c.anass({ pose: 'point', face: -1, mouth: c.mouthA, x: 330, armsOverride: [[-20, -10], [-60, -150]] });
      c.simo({ eyes: del ? 'happy' : 'half', mouth: del ? 'grin' : 0, arms: del ? [[-35, 70], [70 + 40 * Math.sin(c.lt * 9), 140]] : null, bags: !del }); } },
];

const LINES_WHO = { 1: 'S' };
export async function init(canvas, opt = {}) {
  const mk = opt.mk || ((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; });
  const load = opt.load || (async f => { const r = await fetch('./' + f); if (!r.ok) throw 0; return r.json(); });
  const timing = await load('timing.json'); let env = null; try { env = await load('env.json'); } catch { }
  const words = timing.words.map(w => ({ ...w, t: w.s, te: w.e })); const END = timing.end + .14;
  const lineWords = i => words.filter(w => w.line === i); const NL = SCENES.length;
  const SC = []; for (let i = 1; i <= NL; i++) { const ws = lineWords(i); SC.push({ i, t0: i === 1 ? 0 : ws[0].t - .06, def: SCENES[i - 1] }); }
  SC.forEach((s, j) => s.t1 = j < SC.length - 1 ? SC[j + 1].t0 : END);
  const Wfor = s => (q, off = 0, nth = 1) => { if (typeof q === 'number') return q + off; const qq = strip(q); const ws = lineWords(s.i).filter(x => strip(x.w).includes(qq)); const w = ws[Math.min(nth, ws.length) - 1];
    if (!w && globalThis.WMISS) globalThis.WMISS.add(`L${s.i} ${q}`); return (w ? w.t - s.t0 : (s.t1 - s.t0) * .5) + off; };
  // punch-in cuts every ~1.8 s, snapped to word starts
  const SHOTS = [[1, 0, 0], [1.07, -26, 10], [1.05, 30, 20], [1.09, 10, -8]];
  SC.forEach(s => { s.cuts = [s.t0]; if (s.def.noCuts) return; const d = s.t1 - s.t0, k = Math.ceil(d / 1.7);
    for (let i = 1; i < k; i++) { const want = s.t0 + d * i / k; const w = words.filter(x => x.t > s.t0 + .6 && x.t < s.t1 - .45).sort((a, b) => Math.abs(a.t - want) - Math.abs(b.t - want))[0];
      if (w && w.t - s.cuts.at(-1) > .9) s.cuts.push(w.t - .03); } });
  const talking = (t, who) => words.some(w => w.who === who && t >= w.t - .03 && t <= w.te + .05);
  const mouth = (t, who) => { if (!talking(t, who)) return 0; if (env) { const f = Math.floor(t * env.fps); const v = Math.max(env.rms[f] ?? 0, env.rms[f + 1] ?? 0); return v < env.q[0] ? 1 : v < env.q[1] ? 1 : v < env.q[2] ? 2 : 3; } return [1, 2, 3, 2][Math.floor(t * 12) % 4]; };
  const blink = (t, o = 0) => ((t + o) % 3.1) < .12 ? 1 : 0;

  // ---------- sound events
  const events = [];
  SC.forEach((s, j) => { if (j) events.push({ t: s.t0, type: 'whoosh' }); s.cuts.slice(1).forEach(c => events.push({ t: c, type: 'tick' }));
    const W = Wfor(s); for (const [q, type, off = 0, nth = 1] of s.def.fx ?? []) events.push({ t: s.t0 + W(q, 0, nth) + off, type }); });
  events.push({ t: 0, type: 'cue', v: 'start' }, { t: END, type: 'cue', v: 'end' }); events.sort((a, b) => a.t - b.t);

  const g = canvas.getContext('2d');
  const HB = mk(1080, 1920), HS = mk(1080, 1920), hb = HB.getContext('2d'), hs = HS.getContext('2d');
  function halo(fn, box = [0, 0, 1080, 1920], col = 'rgba(232,214,255,.95)', r = 7) {
    const M = g.getTransform(); const bx = Math.max(0, Math.floor(M.a * box[0] + M.e - 20)), by = Math.max(0, Math.floor(M.d * box[1] + M.f - 20));
    const bw = Math.min(1080 - bx, Math.ceil(box[2] * M.a + 40)), bh = Math.min(1920 - by, Math.ceil(box[3] * M.d + 40)); if (bw <= 0 || bh <= 0) return;
    hb.setTransform(1, 0, 0, 1, 0, 0); hb.clearRect(bx, by, bw, bh); hb.save(); hb.beginPath(); hb.rect(bx, by, bw, bh); hb.clip(); hb.setTransform(M); fn(hb); hb.restore();
    hs.setTransform(1, 0, 0, 1, 0, 0); hs.clearRect(bx, by, bw, bh); hs.drawImage(HB, bx, by, bw, bh, bx, by, bw, bh);
    hs.globalCompositeOperation = 'source-in'; hs.fillStyle = col; hs.fillRect(bx, by, bw, bh); hs.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let a = 0; a < 8; a++) { const dx = Math.cos(a * Math.PI / 4) * r, dy = Math.sin(a * Math.PI / 4) * r; g.drawImage(HS, bx, by, bw, bh, bx + dx, by + dy, bw, bh); }
    g.drawImage(HB, bx, by, bw, bh, bx, by, bw, bh); g.restore();
  }
  const fig = (who, P, t) => { K.stick(g, who, { blink: blink(t, P.x * .01), ...P }); };
  const SPLIT = { anass: { x: 330, y: 1505, s: .8, face: 1 }, simo: { x: 760, y: 1505, s: .78, face: -1 } };
  function anassFig(t, o = {}, split = true) {
    const B = split ? SPLIT.anass : {}; const x = o.x ?? B.x, y = o.y ?? B.y, s = o.s ?? B.s, face = o.face ?? B.face, pose = o.pose;
    const sw = Math.sin(t * 5) * 6; let arms = o.arms ?? [[-25 + sw * .3, -10], [25, 15]], eyes = o.eyes ?? 'n', m = o.mouth ?? mouth(t, 'A');
    if (pose === 'talk') arms = [[-30 + sw, -60], [30 - sw * .5, 70 + sw]];
    if (pose === 'point') arms = [[-20, -10], [face * 112 + sw * .4, face * 118]];
    if (pose === 'thumb') arms = [[-20, -10], [face * 95, face * 170]];
    if (pose === 'type') arms = [[-60 + Math.sin(t * 22) * 6, -100], [60 - Math.sin(t * 19) * 6, 100]];
    if (o.armsOverride) arms = o.armsOverride;
    const hold = o.phone === 'hand' ? (q, h) => phoneProp(q, h[0], h[1] - 30, 1, -.2) : undefined;
    fig('anass', { x, y, s, face, arms, eyes, brows: o.brows, mouth: m, bob: o.bob ?? Math.sin(t * 2.6) * 4, lean: o.lean ?? 0, look: o.look, legs: o.legs, hold }, t);
  }
  function simoFig(t, o = {}, split = true) {
    const B = split ? SPLIT.simo : {}; const x = o.x ?? B.x, y = o.y ?? B.y, s = o.s ?? B.s, face = o.face ?? B.face;
    const tap = Math.sin(t * 24) > .3 ? 6 : 0; let arms = o.arms ?? [[-30, 75 + tap], [40, 100]]; if (face < 0 && !o.arms) arms = [[-40, -100 - tap], [30, -75]];
    let legs = o.legs; if (o.sit) legs = [[face * 88, 0], [face * 80, 4]];
    const ph = o.phone === undefined ? 'hand' : o.phone;
    const hold = ph === 'hand' ? (q, h, h2) => phoneProp(q, (h[0] + h2[0]) / 2 + face * 10, Math.min(h[1], h2[1]) - 46 + (o.phoneDrop ?? 0) * 60, 1, face * .25 + (o.phoneDrop ?? 0) * 1.2) : ph ? (q) => phoneProp(q, ph.x, ph.y, 1, ph.rot ?? 0) : undefined;
    fig('simo', { x, y, s, face, arms, legs, eyes: o.eyes ?? 'half', bags: o.bags ?? true, brows: o.brows ?? [6, 6], mouth: o.mouth ?? mouth(t, 'S'), bob: o.bob ?? Math.sin(t * 2.2 + 1) * 3, look: o.look ?? [face * 4, 8], headY: o.headY, shadowW: o.sit ? 0 : 1, hold }, t);
  }

  // captions: chunks of up to 3 words (break at punctuation), current word yellow
  const chunks = []; for (let i = 1; i <= NL; i++) { const ws = lineWords(i); let cur = []; ws.forEach((w, k) => { cur.push(w); if (/[،…؟?.!:]$/.test(w.w) || cur.length >= 3 || k === ws.length - 1) { chunks.push(cur); cur = []; } }); }
  const capText = w => w.replace(/[،.…:]+$/, '');
  function captions(t) {
    const j = chunks.findIndex((c, i) => t >= c[0].t - .08 && t < (chunks[i + 1]?.[0].t ?? END + 1) - .08); if (j < 0) return; const ws = chunks[j];
    g.save(); g.font = `800 ${CAP.size}px ${FONTS.ar}`; g.textBaseline = 'middle'; const sp = CAP.size * .36; const meas = w => { g.direction = /[\u0600-\u06FF]/.test(w) ? 'rtl' : 'ltr'; return g.measureText(w).width; }; const FW = o => o.txt === 'و' ? `800 ${CAP.size * 1.05}px "DejaVu Sans"` : `800 ${CAP.size}px ${FONTS.ar}`;
    const list = ws.flatMap(o => { const tx = capText(o.w), m = tx.match(/^و([A-Za-z].*)$/); return m ? [{ ...o, txt: 'و' }, { ...o, txt: m[1] }] : [{ ...o, txt: tx }]; }).map(o => { g.font = FW(o); const wd = meas(o.txt); return { ...o, wd }; });
    let tot = list.reduce((a, o) => a + o.wd, 0) + sp * (list.length - 1); const sc0 = Math.min(1, 960 / tot); const order = []; let run = [];
    for (const o of list) { if (/^[A-Za-z0-9.$,'’\-]+$/.test(o.txt)) run.push(o); else { order.push(...run.reverse()); run = []; order.push(o); } } order.push(...run.reverse());
    const ent = back(clamp((t - ws[0].t + .08) / .2)); g.translate(540, CAP.y); g.scale(sc0 * (.8 + .2 * ent), sc0 * (.8 + .2 * ent)); let x = tot / 2;
    g.save(); g.shadowColor = 'rgba(40,25,10,.3)'; g.shadowBlur = 24; g.shadowOffsetY = 8; rr(g, -tot / 2 - 40, -CAP.size * .78, tot + 80, CAP.size * 1.56, CAP.size * .5); g.fillStyle = '#141414'; g.fill(); g.restore();
    for (const o of order) { const cur = t >= o.t - .04 && t < (o.te + .06) || (t >= o.t && o === ws.at(-1)); const cx = x - o.wd / 2; const sc = cur ? 1.08 : 1;
      g.save(); g.font = FW(o); g.translate(cx, 0); g.scale(sc, sc); g.textAlign = 'center'; g.direction = /[\u0600-\u06FF]/.test(o.txt) ? 'rtl' : 'ltr'; g.fillStyle = cur ? '#FFD23F' : t < o.t ? 'rgba(255,255,255,.55)' : '#fff'; g.fillText(o.txt, 0, 0); g.restore(); x -= o.wd + sp; }
    g.restore();
  }

  let SHAKE = 0, FLASH = 0;
  async function renderAt(t) {
    t = clamp(t, 0, END - 1e-3);
    const s = SC.find(x => t >= x.t0 && t < x.t1) || SC.at(-1), lt = t - s.t0, d = s.t1 - s.t0, def = s.def; SHAKE = 0; FLASH = 0;
    const W = Wfor(s), k = (q, dur = .35, off = 0) => clamp((lt - W(q, off)) / dur);
    const c = { g, mk, t, lt, d, s, i: s.i, W, k, pop: (q, dur = .35, off = 0) => back(k(q, dur, off)), K, C, FONTS, mouthA: mouth(t, 'A'), mouthS: mouth(t, 'S'),
      shake: a => { SHAKE = Math.max(SHAKE, a); }, flash: a => { FLASH = Math.max(FLASH, a); }, fig: (who, P) => fig(who, P, t),
      anass: o => anassFig(t, o, !def.full), simo: o => simoFig(t, { ...o, arms: o?.arms ?? undefined }, !def.full) };
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); bgMin(g, mk);
    let ci = 0; s.cuts.forEach((cc, i) => { if (t >= cc) ci = i; }); let [z, ox, oy] = SHOTS[ci % SHOTS.length]; const settle = Math.max(0, 1 - (t - s.cuts[ci]) / .16);
    const ent = clamp(lt / .22);
    if (def.full) {
      if (s.i === 1 && t < .5) z = lerp(1.3, 1, ease(clamp(t / .5)));
      g.save(); const zz = z * (1 + .03 * settle) * lerp(1.06, 1, out(ent)); g.translate(540, 1150); g.scale(zz, zz); g.translate(-540 + ox * .6, -1150 + oy * .4);
      def.draw(c); g.restore();
    } else {
      // split: screen panel on top (its own punch-ins), characters below
      const P = PANEL; g.save(); g.translate(0, (1 - out(ent)) * -40);
      g.shadowColor = 'rgba(60,40,20,.28)'; g.shadowBlur = 60; g.shadowOffsetY = 24; rr(g, P.x, P.y, P.w, P.h, 34); g.fillStyle = '#1B1A1F'; g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
      g.save(); A.clipBox(g, P.x + 3, P.y + 3, P.w - 6, P.h - 6, 27); const zz = z * (1 + .03 * settle) * lerp(1.08, 1, out(ent));
      g.translate(540, P.y + P.h / 2); g.scale(zz, zz); g.translate(-540 + ox * .4, -(P.y + P.h / 2) + oy * .4); def.screen(c, P.x + 14, P.y + 14, P.w - 28, P.h - 28); g.restore();
      g.restore();
      // floor glow under the characters
      
      def.chars(c);
    }
    if (SHAKE > 0) { const sx = (rnd(t * 97) - .5) * SHAKE * 2, sy = (rnd(t * 53 + 1) - .5) * SHAKE * 2; const tmp = mk(1080, 1920); tmp.getContext('2d').drawImage(canvas, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); bgMin(g, mk); g.drawImage(tmp, sx, sy); }
    if (s.i > 1 && lt < .1) FLASH = Math.max(FLASH, .35 * (1 - lt / .1));
    if (FLASH > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = FLASH; g.fillStyle = '#fff'; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    captions(t);
    return true;
  }
  return { duration: END, events, scenes: SC.map(s => ({ id: 'L' + s.i, t0: s.t0, t1: s.t1, cuts: s.cuts })), renderAt };
}
