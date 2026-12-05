// Renders the overlay layer from a plain spec. [word] in any string = gold word.
// Optional ages (seconds since an element appeared) drive pop-in animations, so frames stay deterministic.
import { toScreen } from './kit3d.js';

export const BRAND = {
  name: 'Progma Academy',
  color: '#4e4796',
  logo: (c = '#4e4796') => `<svg viewBox="0 0 512 425"><g fill="none" stroke="${c}" stroke-width="46" stroke-linecap="round" stroke-linejoin="miter">
    <polyline points="232,22 462,160 232,298"/><polyline points="282,126 52,264 282,402"/></g></svg>`,
};

const gold = s => String(s).replace(/\[([^\]]+)\]/g, '<b>$1</b>');
const clamp = x => Math.max(0, Math.min(1, x));
const backOut = x => { const c = 1.7; x = clamp(x) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
// pop-in transform (scale + fade) given age in seconds; undefined age = fully shown
function pop(age, base = 'translateX(-50%)', dur = 0.32) {
  if (age === undefined) return `transform:${base};`;
  const k = clamp(age / dur), s = 0.6 + 0.4 * backOut(k);
  return `transform:${base} scale(${s.toFixed(3)});opacity:${clamp(age / 0.15).toFixed(3)};`;
}

// comment bubble that types its text (age = seconds since it appeared)
function commentBubble(text, age) {
  if (age < 0) return '';
  const n = Math.min(text.length, Math.floor(Math.max(0, age - 0.25) * 12)); const caret = Math.floor(age * 2.5) % 2 ? '|' : '&nbsp;';
  return `<div class="comment" style="${pop(age, '', 0.35)}"><span class="av"></span><span class="txt">${text.slice(0, n)}<i>${caret}</i></span><span class="send">➤</span></div>`;
}

export function drawUI(el, spec, ctx = {}) {
  const { camera, W = 1080, H = 1920, brand = BRAND } = ctx;
  let h = '';
  if (spec.end) {
    const a = spec.end.age ?? 9;
    h += `<div class="endcard" style="opacity:${clamp(a / 0.5)}"><div class="badge" style="${pop(a, '', 0.5)}">${brand.logo(brand.color)}</div>
      <h1 style="${pop(a - 0.2, '', 0.4)}">${brand.name}</h1>
      <div class="cta" style="${pop(a - 0.45, '', 0.4)}">${spec.end.cta}</div>${spec.end.comment ? commentBubble(spec.end.comment, spec.end.commentAge ?? a - 0.9) : ''}<p style="opacity:${clamp((a - 0.7) / 0.3)}">${gold(spec.end.sub)}</p></div>`;
    el.innerHTML = h; return;
  }
  if (spec.cctv) h += `<div class="cctv"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><div class="rec"><b></b>REC · LIVE</div><div class="cam">${spec.cctv.label}</div><div class="time">${spec.cctv.time}</div></div>`;
  h += `<div class="logo"><i>${brand.logo(brand.color)}</i>${brand.name}</div>`;
  if (spec.title) h += `<div class="title" style="${pop(spec.titleAge)}">${gold(spec.title).replace(/\n/g, '<br>')}</div>`;
  if (spec.chip) h += `<div class="chip ${spec.chip.kind}" style="${pop(spec.chip.age)}"><i>${spec.chip.kind === 'red' ? '✕' : '✓'}</i><small>${spec.chip.label}</small>${spec.chip.text}</div>`;
  if (spec.checks) h += `<div class="checks">${spec.checks.map(c => `<div class="ck ${c.done ? 'done' : ''}" style="${pop(c.age, '', 0.3)}"><i>${c.n}</i>${gold(c.text)}</div>`).join('')}</div>`;
  if (spec.stat) h += `<div class="stat" style="${spec.stat.top ? `top:${spec.stat.top}px;` : ''}${pop(spec.stat.age)}"><div class="n">${spec.stat.n}</div><div class="s">${spec.stat.s}</div></div>`;
  let lines = '';
  for (const t of spec.tags || []) {
    const p = toScreen(t.at, camera, W, H); const dy = t.dy ?? -110, dx = t.dx ?? 0;
    const o = t.age === undefined ? 1 : clamp(t.age / 0.2);
    lines += `<g opacity="${o}"><line x1="${p.x}" y1="${p.y}" x2="${p.x + dx}" y2="${p.y + dy}" stroke="#fff" stroke-width="4"/><circle cx="${p.x}" cy="${p.y}" r="9" fill="#fff" stroke="${brand.color}" stroke-width="4"/></g>`;
    h += `<div class="tag ${t.cls || ''}" style="left:${p.x + dx}px;top:${p.y + dy + 4}px;${t.age === undefined ? '' : `transform:translate(-50%,-100%) scale(${(0.6 + 0.4 * backOut(t.age / 0.3)).toFixed(3)});opacity:${o};`}">${gold(t.text)}</div>`;
  }
  if (lines) h = `<svg class="lines">${lines}</svg>` + h;
  if (spec.cap) h += `<div class="cap" style="${spec.capTop ? `top:${spec.capTop}px;` : ''}${pop(spec.capAge, 'translateX(-50%)', 0.22)}">${gold(spec.cap)}</div>`;
  if (spec.flash) h += `<div style="position:absolute;inset:0;background:#fff;opacity:${spec.flash}"></div>`;
  el.innerHTML = h; el.style.setProperty('--brand', brand.color);
}
