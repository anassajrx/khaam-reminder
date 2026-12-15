// Scenes shared by every reel: the two closing lines (comment SAFE, follow) and helpers for the SAFE TIP scene.
import { C, FONTS } from './config.js';
import * as K from './kit.js';
const { clamp, lerp, ease, out, back, rr, dot } = K;

function keyboard(g, x, y, w, pressed) {   // pressed: set of letters lit now
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], kw = w / 10.4, kh = kw * 1.18;
  rr(g, x - 20, y - 20, w + 40, kh * 4 + 40 + 20, 26); g.fillStyle = '#1B2230'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#3A4458'; g.stroke();
  rows.forEach((r, ri) => { const off = ri * kw * .45; [...r].forEach((ch, ci) => { const kx = x + off + ci * kw * 1.04, ky = y + ri * kh * 1.08, on = pressed.has(ch);
    rr(g, kx, ky + (on ? 4 : 0), kw * .94, kh * .92, 10); g.fillStyle = on ? C.green : '#2E3748'; g.fill(); if (!on) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(kx + 4, ky + kh * .84, kw * .94 - 8, 5); }
    g.font = `700 ${kw * .42}px ${FONTS.ui}`; g.fillStyle = on ? '#052812' : '#DCE3EE'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, kx + kw * .47, ky + kh * .46 + (on ? 4 : 0)); }); });
  const sy = y + 3 * kh * 1.08; rr(g, x + kw * 2, sy, kw * 6.2, kh * .92, 10); g.fillStyle = '#2E3748'; g.fill();
}
export const COMMON = {
  blank: { draw() { } },
  // "كتب SAFE فالcomments، ونصيفط ليك checklist …"
  comment: {
    mood: 'green', fx: [['SAFE', 'type'], ['SAFE', 'type', .14], ['SAFE', 'type', .28], ['SAFE', 'type', .42], ['SAFE', 'pop', .62], ['checklist', 'ding']],
    anass: c => ({ x: 860, y: 1330, s: .58, pose: 'point', face: -1 }),
    draw(c) { const { g, lt, W, k } = c;
      const tS = W('SAFE', -.1, .1), typed = Math.floor(clamp((lt - tS) / .56) * 4), sent = lt > tS + .62;
      const pk = out(clamp(lt / .4)); g.save(); g.translate(0, (1 - pk) * 160); g.globalAlpha = pk;
      // comment sheet
      const x = 80, y = 330, w = 760, h = 560; K.panel(g, x, y, w, h, { fill: '#F6F8FB', edge: '#C9D2DE', r: 36, lw: 5 });
      K.text(g, 'Comments', x + w / 2, y + 56, 42, '#1C2230', { w: 800 }); g.fillStyle = '#E1E6EE'; g.fillRect(x + 30, y + 96, w - 60, 3);
      const rows = [['#FFC93C', 'SAFE'], ['#4DA3FF', 'SAFE'], ['#FF6B8A', 'SAFE']].slice(0, 2 + (sent ? 1 : 0));
      rows.forEach(([col, txt], i) => { const ry = y + 150 + i * 96, isMe = sent && i === 2, kk = isMe ? back(clamp((lt - tS - .62) / .35)) : 1;
        g.save(); g.translate(x + 70, ry); g.scale(kk, kk); dot(g, 0, 0, 32, isMe ? C.anassSuit : col); if (isMe) { dot(g, 0, -6, 13, '#fff'); }
        K.text(g, isMe ? 'you' : ['amine_dev', 'salma.tech'][i], 54, -16, 26, '#5B6477', { align: 'left', w: 600 }); K.text(g, 'SAFE', 54, 18, 36, '#1C2230', { align: 'left', w: 800 }); g.restore(); });
      // input field
      const iy = y + h - 120; rr(g, x + 30, iy, w - 60, 84, 42); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = typed && !sent ? C.green2 : '#C9D2DE'; g.stroke();
      K.text(g, sent ? 'Add a comment…' : typed ? 'SAFE'.slice(0, typed) + (Math.floor(c.t * 3) % 2 ? '|' : '') : 'Add a comment…', x + 70, iy + 42, 38, typed && !sent ? '#1C2230' : '#98A2B3', { align: 'left', w: 700 });
      rr(g, x + w - 140, iy + 10, 96, 64, 32); g.fillStyle = typed === 4 && !sent ? C.green2 : '#C9D2DE'; g.fill(); K.text(g, 'Post', x + w - 92, iy + 43, 26, '#fff', { w: 800 });
      g.restore();
      // keyboard
      const kb = out(clamp((lt - tS + .5) / .35)); if (kb > 0) { g.save(); g.translate(0, (1 - kb) * 300); const now = new Set(); const li = Math.floor((lt - tS) / .14); if (li >= 0 && li < 4) now.add('SAFE'[li]); keyboard(g, 70, 950, 640, now); g.restore(); }
      // checklist card
      const ck = c.pop('checklist', .45); if (ck > 0) { g.save(); g.translate(430, 760); g.scale(ck, ck); g.rotate(-.06);
        K.panel(g, -170, -190, 340, 380, { fill: '#fff', edge: C.ink, r: 22, lw: 6 }); K.text(g, 'CHECKLIST', 0, -140, 36, '#0B3A1E', { w: 900 });
        ['PC', 'Phone', 'Updates', 'Backup'].forEach((it, i) => { K.checkbox(g, -110, -70 + i * 66, clamp((c.lt - c.W('checklist') - .3 - i * .18) / .2)); K.text(g, it, -70, -70 + i * 66, 34, '#1C2230', { align: 'left', w: 700 }); });
        K.shield(g, 130, 150, 44, C.green2, C.ink); g.restore(); }
    },
  },
  // "ودير ليا follow، باش ما يفوتكش الـvirus الجاي."
  follow: {
    noCuts: false, fx: [['follow', 'click', .1], ['follow', 'pop', .25], ['الجاي', 'glitch']],
    anass: c => ({ x: 790, y: 1330, s: .62, pose: 'wave', face: -1 }),
    draw(c) { const { g, lt, W } = c;
      const tF = W('follow', .1, .2), pressed = lt > tF; const pk = back(clamp(lt / .4));
      g.save(); g.translate(470, 560); g.scale(pk, pk);
      // profile card
      K.panel(g, -360, -230, 720, 460, { fill: '#0F1A14', edge: C.green, r: 40, lw: 5 });
      dot(g, 0, -110, 86, '#1F2A24'); g.lineWidth = 6; g.strokeStyle = C.green; g.stroke(); g.save(); g.beginPath(); g.arc(0, -110, 82, 0, Math.PI * 2); g.clip();
      K.stick(g, 'anass', { x: 0, y: 95, s: .42, face: 1, mouth: 'grin', eyes: 'happy', arms: [[-20, -10], [20, 10]] }); g.restore();
      K.text(g, '@anass.savvy', 0, 20, 44, C.white, { w: 800 });
      const bs = pressed ? 1 - .1 * Math.sin(Math.PI * clamp((lt - tF) / .25)) : 1 + .05 * Math.sin(c.t * 8);
      g.save(); g.translate(0, 130); g.scale(bs, bs); rr(g, -230, -52, 460, 104, 52);
      if (!pressed) { const gr = g.createLinearGradient(-230, 0, 230, 0); gr.addColorStop(0, '#2F7BFF'); gr.addColorStop(1, '#7A5CFF'); g.fillStyle = gr; } else g.fillStyle = '#2E3748';
      g.shadowColor = pressed ? 'transparent' : 'rgba(80,120,255,.8)'; g.shadowBlur = 30; g.fill(); g.shadowBlur = 0;
      K.text(g, pressed ? 'Following' : '+ Follow', 0, 3, 52, '#fff', { w: 900 }); g.restore();
      g.restore();
      if (!pressed || lt - tF < .5) { const fk = ease(clamp(lt / Math.max(.4, tF))); K.finger(g, lerp(700, 480, fk), lerp(1050, 700, fk), 1.1, pressed ? clamp(1 - (lt - tF) / .4) : 0, -.25); }
      // the next virus waiting (a dark silhouette with a question mark)
      const nk = c.pop('الجاي', .5); if (nk > 0) { g.save(); g.translate(250, 1080); g.scale(nk, nk); g.globalAlpha = clamp(nk);
        dot(g, 0, 0, 95, '#14231B'); g.lineWidth = 6; g.strokeStyle = C.red; g.setLineDash([14, 10]); g.stroke(); g.setLineDash([]);
        K.text(g, '?', 0, 6, 130, C.red, { w: 900, font: FONTS.ui }); K.text(g, 'NEXT', 0, 132, 34, C.red, { w: 900, font: FONTS.mono }); g.restore(); }
    },
    glitch: c => { const x = c.lt - c.W('الجاي'); return x > 0 && x < .35 ? .8 : 0; },
  },
};
// a "SAFE TIP" frame: green badge on top; returns nothing. Call at the start of the scene's draw.
export function safeHeader(c, y = 410) { K.safeBadge(c.g, 470, y, clamp(c.lt / .4), c.t); }
