// Renders the overlay layer from a plain spec. [word] in any string = gold word.
import { toScreen } from './kit3d.js';

export const SHIELD_SVG = `<svg viewBox="0 0 24 24"><path fill="#1b1e24" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm0 6a3 3 0 0 1 3 3v1h.5c.3 0 .5.2.5.5v4c0 .3-.2.5-.5.5h-7a.5.5 0 0 1-.5-.5v-4c0-.3.2-.5.5-.5H9v-1a3 3 0 0 1 3-3Zm0 1.5c-.8 0-1.5.7-1.5 1.5v1h3v-1c0-.8-.7-1.5-1.5-1.5Z"/></svg>`;

const gold = s => String(s).replace(/\[([^\]]+)\]/g, '<b>$1</b>');

export function drawUI(el, spec, ctx = {}) {
  const { camera, W = 1080, H = 1920, brand = 'سايبر بالدارجة' } = ctx;
  let h = '';
  if (spec.end) {
    h += `<div class="endcard"><div class="badge">${SHIELD_SVG}</div><h1>${brand}</h1>
      <div class="cta">${spec.end.cta}</div><p>${gold(spec.end.sub)}</p></div>`;
    el.innerHTML = h; return;
  }
  h += `<div class="logo"><i>${SHIELD_SVG}</i>${brand}</div>`;
  if (spec.title) h += `<div class="title">${gold(spec.title).replace(/\n/g, '<br>')}</div>`;
  if (spec.chip) h += `<div class="chip ${spec.chip.kind}"><i>${spec.chip.kind === 'red' ? '✕' : '✓'}</i><small>${spec.chip.label}</small>${spec.chip.text}</div>`;
  if (spec.stat) h += `<div class="stat" style="${spec.stat.top ? `top:${spec.stat.top}px` : ''}"><div class="n">${spec.stat.n}</div><div class="s">${spec.stat.s}</div></div>`;
  let lines = '';
  for (const t of spec.tags || []) {
    const p = toScreen(t.at, camera, W, H); const dy = t.dy ?? -110, dx = t.dx ?? 0;
    lines += `<line x1="${p.x}" y1="${p.y}" x2="${p.x + dx}" y2="${p.y + dy}" stroke="#fff" stroke-width="4"/><circle cx="${p.x}" cy="${p.y}" r="9" fill="#fff" stroke="#2d5ec9" stroke-width="4"/>`;
    h += `<div class="tag ${t.cls || ''}" style="left:${p.x + dx}px;top:${p.y + dy + 4}px">${gold(t.text)}</div>`;
  }
  if (lines) h = `<svg class="lines">${lines}</svg>` + h;
  if (spec.cap) h += `<div class="cap" style="${spec.capTop ? `top:${spec.capTop}px` : ''}">${gold(spec.cap)}</div>`;
  el.innerHTML = h;
}
