/* «تذكير خام»: the places. Each place is painted in SVG by code, in layers (sky, far, mid, near, weather), in the light of
 * one time of day. Nothing here is a picture: every shape is drawn from numbers and a seed.
 *
 *   const P = World.place(svgGroup, { place, time, idx, figure, events, t0, t1 });
 *     -> { layers: [{ g, p }], spot: { x, y, s, face }, tick(t, ev) }
 *   P.spot: where the figure stands or sits (x, y on the ground, s = scale, face = 1 right / -1 left)
 *   P.tick(t, ev): moves what lives in the place (rain, birds, lamps, fronds...) at film time t; ev holds the
 *   events' progress 0..1 by name (clouds, rain, wind, lightning, dawn, lanterns, sun, glint).
 *
 * Places: roofs سطوح · doorstep عتبة بيت · well بير بين النخل · souq سوق قديم · road طريق في البر · plain ساحة مفتوحة
 * Times:  dusk مغرب · night ليل · morning صبح · noon ظهر · afternoon عصر · dawn فجر
 */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const W = 1080, H = 1920;
  const el = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a || {}) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const G = (p, a) => el("g", a, p);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, u) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
  const f1 = (x) => x.toFixed(1);

  // ---- the light of each time of day ----
  const TIMES = {
    dusk: { sky: ["#1E1840", "#4B2F63", "#A2506F", "#EE9A68", "#F7C27E"], sun: "#FFC27A", sunY: 1215, sunX: 700, glow: 0.95, haze: "#C47A75",
      far: "#6B4566", mid: "#4A2E4C", near: "#2B1B2F", ground: ["#4A2E3E", "#22141F"], wall: "#7A4E58", wallDark: "#4A2C3A", rim: "#FFB679", lamp: "#FFC37A", stars: 0.5, cloud: "#B06A7A", cloudLit: "#F4A98A", dark: 0.0 },
    night: { sky: ["#050A18", "#0A1530", "#13234A", "#1F3160", "#2A3C6C"], sun: "#9FB5E8", sunY: 640, sunX: 260, glow: 0.35, haze: "#2A3B66",
      far: "#1B2747", mid: "#141D38", near: "#0B1124", ground: ["#18203A", "#080C18"], wall: "#2C3452", wallDark: "#171D33", rim: "#9DB2E6", lamp: "#FFB45E", stars: 1, cloud: "#26324F", cloudLit: "#3A4A70", dark: 0.0 },
    morning: { sky: ["#5E9ED2", "#86BCE3", "#B6D7EC", "#E8E8DC", "#F6E3BF"], sun: "#FFF4D2", sunY: 760, sunX: 250, glow: 0.9, haze: "#D7E3E4",
      far: "#A7BFBF", mid: "#7C9A80", near: "#465E44", ground: ["#E2C08E", "#B98E5C"], wall: "#D8B386", wallDark: "#A8825E", rim: "#FFF1CF", lamp: "#FFE2A0", stars: 0, cloud: "#FFFFFF", cloudLit: "#FFF6E4", dark: 0.0 },
    noon: { sky: ["#3E8FD0", "#5FA8DE", "#8CC4E9", "#C4E1F0", "#EEF3EC"], sun: "#FFFDF0", sunY: 520, sunX: 300, glow: 0.85, haze: "#DCE8EA",
      far: "#CDB99A", mid: "#C29F72", near: "#8E6C4A", ground: ["#E8CE9F", "#C9A472"], wall: "#D9B583", wallDark: "#A47E55", rim: "#FFFFFF", lamp: "#FFE7A8", stars: 0, cloud: "#FFFFFF", cloudLit: "#FFFFFF", dark: 0.0 },
    afternoon: { sky: ["#4F7FB6", "#7C9CC2", "#C7AE97", "#EDBB82", "#F8C77E"], sun: "#FFD58C", sunY: 980, sunX: 820, glow: 1.0, haze: "#E3B58C",
      far: "#B88A6C", mid: "#93684D", near: "#5F3F2D", ground: ["#D9A570", "#A8724A"], wall: "#C99068", wallDark: "#8A5A3E", rim: "#FFCB86", lamp: "#FFD48A", stars: 0, cloud: "#F3C9A0", cloudLit: "#FFE2B8", dark: 0.0 },
    dawn: { sky: ["#152747", "#34477A", "#8A6A8C", "#D68E72", "#F6C48A"], sun: "#FFD9A0", sunY: 1205, sunX: 560, glow: 1.0, haze: "#B98C8E",
      far: "#4E4868", mid: "#373051", near: "#231E36", ground: ["#3A3048", "#1A1626"], wall: "#6A5470", wallDark: "#3C3048", rim: "#F6C28C", lamp: "#FFC98A", stars: 0.25, cloud: "#8C6C8E", cloudLit: "#F2B08E", dark: 0.0 },
  };

  let gid = 0;
  const uid = (s) => s + "-" + (++gid);

  function defs(svg) { let d = svg.querySelector("defs"); if (!d) d = el("defs", {}, svg.ownerSVGElement || svg); return d; }
  function linear(svg, stops, x1, y1, x2, y2, units) {
    const id = uid("lg"), g = el("linearGradient", { id, x1, y1, x2, y2, gradientUnits: units || "objectBoundingBox" }, defs(svg));
    stops.forEach((s, i) => el("stop", { offset: Array.isArray(s) ? s[0] : i / (stops.length - 1), "stop-color": Array.isArray(s) ? s[1] : s, "stop-opacity": Array.isArray(s) && s[2] != null ? s[2] : 1 }, g));
    return "url(#" + id + ")";
  }
  function radial(svg, stops, cx, cy, r) {
    const id = uid("rg"), g = el("radialGradient", { id, cx, cy, r, gradientUnits: "userSpaceOnUse" }, defs(svg));
    stops.forEach((s) => el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] == null ? 1 : s[2] }, g));
    return "url(#" + id + ")";
  }

  // ---- shared painters ----
  function sky(g, T, svg) {
    el("rect", { x: -200, y: -300, width: W + 400, height: H + 600, fill: linear(svg, [[0, T.sky[0]], [0.28, T.sky[1]], [0.5, T.sky[2]], [0.62, T.sky[3]], [0.68, T.sky[4]], [1, T.sky[4]]], 0, 0, 0, 1) }, g);
    const glow = el("circle", { cx: T.sunX, cy: T.sunY, r: 900, fill: radial(svg, [[0, T.sun, 0.75 * T.glow], [0.18, T.sun, 0.35 * T.glow], [0.55, T.sun, 0.08 * T.glow], [1, T.sun, 0]], T.sunX, T.sunY, 900) }, g);
    return glow;
  }
  function stars(g, T, seed, n) {
    if (!T.stars) return [];
    const r = rng(seed), out = [];
    for (let i = 0; i < n; i++) {
      const s = el("circle", { cx: f1(r() * W), cy: f1(80 + r() * 900), r: f1(0.8 + r() * 1.8), fill: "#FFF6E2", opacity: 0 }, g);
      out.push({ s, base: (0.3 + r() * 0.7) * T.stars, ph: r() * 6.28, sp: 0.8 + r() * 2.2 });
    }
    return out;
  }
  function moon(g, x, y, r, color) {
    el("circle", { cx: x, cy: y, r: r * 5, fill: color, opacity: 0.06 }, g);
    el("circle", { cx: x, cy: y, r: r * 2.4, fill: color, opacity: 0.08 }, g);
    // a thin crescent: one circle less another
    el("path", { d: `M${x} ${y - r} A${r} ${r} 0 1 0 ${x} ${y + r} A${r * 0.82} ${r * 0.82} 0 1 1 ${x} ${y - r} Z`, fill: "#FFF3D6", opacity: 0.95, transform: `rotate(-28 ${x} ${y})` }, g);
  }
  // a ridge of hills or dunes from x -200 to W+200
  function ridge(g, y, amp, seed, fill, step, sharp) {
    const r = rng(seed); let d = `M-240 ${H + 400} L-240 ${y}`; let x = -240, yy = y;
    while (x < W + 240) { const nx = x + (step || 160) * (0.6 + r() * 0.8), ny = y - r() * amp; const cx = (x + nx) / 2; d += sharp ? ` L${f1(cx)} ${f1(ny)} L${f1(nx)} ${f1(y - r() * amp * 0.3)}` : ` Q${f1(cx)} ${f1(Math.min(yy, ny) - amp * 0.3)} ${f1(nx)} ${f1(ny)}`; x = nx; yy = ny; }
    d += ` L${W + 240} ${H + 400} Z`;
    return el("path", { d, fill }, g);
  }
  // Najdi mud houses: blocks with stepped triangular merlons, small windows (some lit); returns the lit windows
  function houses(g, x0, x1, base, hmin, hmax, seed, fill, opts) {
    const r = rng(seed), lit = [], o = opts || {};
    let x = x0;
    while (x < x1) {
      const w = (o.wmin || 90) + r() * ((o.wmax || 200) - (o.wmin || 90)), h = hmin + r() * (hmax - hmin), top = base - h;
      const hg = G(g);
      el("rect", { x: f1(x), y: f1(top), width: f1(w + 1), height: f1(h + 400), fill }, hg);
      // merlons
      const mw = o.merlon || 16;
      if (o.merlons !== false) for (let mx = x + 4; mx < x + w - mw; mx += mw * 1.6) el("path", { d: `M${f1(mx)} ${f1(top + 1)} L${f1(mx + mw / 2)} ${f1(top - mw * 0.9)} L${f1(mx + mw)} ${f1(top + 1)} Z`, fill }, hg);
      if (o.rim) el("rect", { x: f1(x), y: f1(top), width: f1(w + 1), height: 3, fill: o.rim, opacity: o.rimOp || 0.45 }, hg);
      if (o.shade) el("rect", { x: f1(x + w * 0.72), y: f1(top), width: f1(w * 0.28 + 1), height: f1(h + 400), fill: "#000", opacity: o.shade }, hg);
      if (o.band) el("rect", { x: f1(x), y: f1(top + 10), width: f1(w + 1), height: 6, fill: "#000", opacity: 0.12 }, hg);
      // windows
      const nw = Math.max(1, Math.floor(w / (o.winGap || 60)));
      for (let i = 0; i < nw; i++) if (r() < (o.winChance == null ? 0.55 : o.winChance)) {
        const wx = x + (w / nw) * (i + 0.5) - (o.win || 9), wy = top + (o.winY || 0.28) * h + r() * h * 0.25, ww = (o.win || 9) * 2, wh = (o.win || 9) * 2.4;
        if (wy + wh > base - 8) continue;
        const on = r() < (o.litChance == null ? 0.5 : o.litChance);
        const win = el("rect", { x: f1(wx), y: f1(wy), width: f1(ww), height: f1(wh), rx: 2, fill: on ? o.lamp || "#FFC37A" : "#000", opacity: on ? 0.95 : 0.35 }, hg);
        if (on) { lit.push({ e: win, ph: r() * 6, glow: o.glowFn ? o.glowFn(wx + ww / 2, wy + wh / 2) : null }); }
      }
      x += w + (r() < 0.25 ? 8 + r() * 20 : -2);
    }
    return lit;
  }
  function minaret(g, x, base, h, fill) {
    const w = h * 0.09;
    el("path", { d: `M${x - w / 2} ${base} L${x - w * 0.42} ${base - h * 0.62} L${x + w * 0.42} ${base - h * 0.62} L${x + w / 2} ${base} Z`, fill }, g);
    el("rect", { x: x - w * 0.8, y: base - h * 0.66, width: w * 1.6, height: h * 0.05, fill }, g);
    el("rect", { x: x - w * 0.32, y: base - h * 0.86, width: w * 0.64, height: h * 0.22, fill }, g);
    el("path", { d: `M${x - w * 0.42} ${base - h * 0.86} Q${x} ${base - h * 1.02} ${x + w * 0.42} ${base - h * 0.86} Z`, fill }, g);
    el("rect", { x: x - 1.5, y: base - h * 1.06, width: 3, height: h * 0.07, fill }, g);
  }
  // a date palm: curved trunk + fronds; returns the crown group so it can sway
  function palm(g, x, base, h, trunk, frond, seed, lean) {
    const r = rng(seed), L = lean || 0, topX = x + L * h * 0.25, topY = base - h;
    const pg = G(g);
    let d = `M${x - h * 0.03} ${base} Q${x + L * h * 0.08} ${base - h * 0.55} ${topX - h * 0.018} ${topY} L${topX + h * 0.018} ${topY} Q${x + L * h * 0.08 + h * 0.04} ${base - h * 0.55} ${x + h * 0.03} ${base} Z`;
    el("path", { d, fill: trunk }, pg);
    for (let k = 1; k < 12; k++) { const u = k / 12, yy = base - h * u, xx = x + L * h * 0.25 * u * u; el("path", { d: `M${f1(xx - h * 0.026)} ${f1(yy)} l${f1(h * 0.052)} ${f1(-h * 0.012)}`, stroke: "#000", "stroke-opacity": 0.18, "stroke-width": 2 }, pg); }
    const crown = G(pg, { transform: `translate(${f1(topX)} ${f1(topY)})` });
    const inner = G(crown);
    const n = 11;
    for (let i = 0; i < n; i++) {
      const a = -180 + (i / (n - 1)) * 180 + (r() - 0.5) * 14, len = h * (0.34 + r() * 0.16), droop = 0.35 + r() * 0.35;
      const rad = (a * Math.PI) / 180, ex = Math.cos(rad) * len, ey = Math.sin(rad) * len * 0.55 + len * droop * Math.abs(Math.cos(rad));
      const mx = Math.cos(rad) * len * 0.55, my = Math.sin(rad) * len * 0.5 - len * 0.12;
      el("path", { d: `M0 0 Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)} Q${f1(mx * 0.9)} ${f1(my + len * 0.1)} 0 ${f1(len * 0.04)} Z`, fill: frond }, inner);
      el("path", { d: `M0 0 Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}`, stroke: "#000", "stroke-opacity": 0.22, "stroke-width": 2, fill: "none" }, inner);
    }
    el("ellipse", { cx: 0, cy: h * 0.03, rx: h * 0.045, ry: h * 0.035, fill: trunk }, inner);
    return { crown: inner, ph: r() * 6.28, amp: 1.5 + r() * 1.5 };
  }
  function cloud(g, x, y, w, fill, lit, seed, op) {
    const r = rng(seed), cg = G(g, { opacity: op == null ? 1 : op });
    const n = 5 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) { const cx = x + (i / (n - 1) - 0.5) * w * 0.8, rr = w * (0.13 + r() * 0.12) * (1 - Math.abs(i / (n - 1) - 0.5)); el("circle", { cx: f1(cx), cy: f1(y - rr * 0.35), r: f1(rr), fill }, cg); }
    el("rect", { x: f1(x - w * 0.45), y: f1(y - w * 0.06), width: f1(w * 0.9), height: f1(w * 0.1), rx: f1(w * 0.05), fill }, cg);
    if (lit) for (let i = 0; i < n; i++) { const cx = x + (i / (n - 1) - 0.5) * w * 0.8, rr = w * 0.08; el("ellipse", { cx: f1(cx), cy: f1(y + w * 0.035), rx: f1(rr * 1.6), ry: f1(rr * 0.35), fill: lit, opacity: 0.55 }, cg); }
    return cg;
  }
  // a hanging or standing lantern: frame + glass + flame + glow; light(0..1) turns it on
  function lantern(g, x, y, s, T, svg) {
    const lg = G(g, { transform: `translate(${x} ${y}) scale(${s})` });
    const glow = el("circle", { cx: 0, cy: 0, r: 120, fill: radial(svg, [[0, T.lamp, 0.55], [0.35, T.lamp, 0.18], [1, T.lamp, 0]], 0, 0, 120), opacity: 0 }, lg);
    el("path", { d: "M-14 -26 L14 -26 L18 22 L-18 22 Z", fill: "#2A1E18" }, lg);
    const glass = el("path", { d: "M-10 -20 L10 -20 L13 17 L-13 17 Z", fill: "#3A2A20" }, lg);
    const flame = el("ellipse", { cx: 0, cy: 3, rx: 5, ry: 9, fill: "#FFF0C0", opacity: 0 }, lg);
    el("path", { d: "M-18 -26 L0 -40 L18 -26 Z", fill: "#2A1E18" }, lg);
    el("rect", { x: -20, y: 21, width: 40, height: 6, rx: 2, fill: "#2A1E18" }, lg);
    el("path", { d: "M0 -40 L0 -52", stroke: "#2A1E18", "stroke-width": 3 }, lg);
    return { glow, glass, flame, lamp: T.lamp, light(v, t, ph) {
      const fl = 0.9 + 0.1 * Math.sin(t * 13 + ph) * Math.sin(t * 7.3 + ph * 2);
      glow.setAttribute("opacity", f1(v * fl * 10) / 10);
      flame.setAttribute("opacity", (v * 0.95).toFixed(2));
      flame.setAttribute("ry", f1(9 * (0.85 + 0.15 * fl)));
      glass.setAttribute("fill", v > 0.02 ? mix("#3A2A20", T.lamp, v * 0.85) : "#3A2A20");
    } };
  }
  function birds(g, n, seed, color, y0, y1) {
    const r = rng(seed), out = [];
    for (let i = 0; i < n; i++) { const b = el("path", { d: "", fill: "none", stroke: color, "stroke-width": 3.2, "stroke-linecap": "round", "stroke-linejoin": "round" }, g); out.push({ b, x0: -100 - r() * 500, y: y0 + r() * (y1 - y0), sp: 70 + r() * 60, ph: r() * 6.28, s: 0.7 + r() * 0.6, dir: 1 }); }
    return out;
  }
  function tickBirds(list, t) {
    for (const b of list) {
      const x = b.x0 + (t * b.sp) % 1700, y = b.y + Math.sin(t * 0.9 + b.ph) * 18, f = Math.sin(t * 9 + b.ph), w = 16 * b.s, k = 7 * b.s * f;
      b.b.setAttribute("d", `M${f1(x - w)} ${f1(y - k)} Q${f1(x - w / 2)} ${f1(y - k * 0.4 - 3)} ${f1(x)} ${f1(y)} Q${f1(x + w / 2)} ${f1(y - k * 0.4 - 3)} ${f1(x + w)} ${f1(y - k)}`);
    }
  }
  // rain: a few pattern layers sliding down at an angle
  function rainLayers(g, svg, specs) {
    const out = [];
    for (const sp of specs) {
      const id = uid("rain"), pat = el("pattern", { id, width: sp.tile, height: sp.tile, patternUnits: "userSpaceOnUse" }, defs(svg));
      const r = rng(sp.seed);
      for (let i = 0; i < sp.n; i++) { const x = r() * sp.tile, y = r() * sp.tile, l = sp.len * (0.6 + r() * 0.8); for (const dy of [0, -sp.tile]) el("line", { x1: f1(x), y1: f1(y + dy), x2: f1(x - l * 0.12), y2: f1(y + dy + l), stroke: sp.color, "stroke-width": sp.w, "stroke-linecap": "round", opacity: f1((0.35 + r() * 0.65) * 10) / 10 }, pat); }
      const rect = el("rect", { x: -300, y: -300, width: W + 600, height: H + 600, fill: `url(#${id})`, opacity: sp.op }, g);
      out.push({ pat, rect, sp });
    }
    return out;
  }
  function tickRain(list, t, amount) {
    for (const L of list) {
      const y = (t * L.sp.speed) % L.sp.tile, x = (-t * L.sp.speed * 0.12) % L.sp.tile;
      L.pat.setAttribute("patternTransform", `translate(${f1(x)} ${f1(y)})`);
      const v = L.sp.from == null ? 1 : clamp((amount - L.sp.from) / Math.max(0.01, 1 - L.sp.from), 0, 1);
      L.rect.setAttribute("opacity", (L.sp.op * (L.sp.from == null ? 0.6 + 0.4 * amount : v)).toFixed(3));
    }
  }
  function motes(g, n, seed, color, box) {
    const r = rng(seed), out = [];
    for (let i = 0; i < n; i++) out.push({ e: el("circle", { r: f1(1.2 + r() * 2.4), fill: color, opacity: 0 }, g), x: box[0] + r() * (box[2] - box[0]), y: box[1] + r() * (box[3] - box[1]), ph: r() * 6.28, sp: 6 + r() * 14, box });
    return out;
  }
  function tickMotes(list, t, k) {
    for (const m of list) {
      const x = m.x + Math.sin(t * 0.4 + m.ph) * 30 + t * m.sp * 0.6, y = m.y + Math.cos(t * 0.33 + m.ph) * 24 - t * m.sp * 0.25;
      const bw = m.box[2] - m.box[0];
      m.e.setAttribute("cx", f1(m.box[0] + (((x - m.box[0]) % bw) + bw) % bw)); m.e.setAttribute("cy", f1(y));
      m.e.setAttribute("opacity", ((0.35 + 0.35 * Math.sin(t * 1.3 + m.ph)) * (k == null ? 1 : k)).toFixed(2));
    }
  }
  function groundShade(g, svg, T, y) {
    el("rect", { x: -300, y, width: W + 600, height: H - y + 400, fill: linear(svg, [T.ground[0], T.ground[1]], 0, 0, 0, 1) }, g);
  }
  function haze(g, svg, color, y, h, op) { return el("rect", { x: -300, y: y - h / 2, width: W + 600, height: h, fill: linear(svg, [[0, color, 0], [0.5, color, op], [1, color, 0]], 0, 0, 0, 1) }, g); }

  // ---- the places ----
  const PLACES = {};

  // سطوح طين على المغرب: rooftops over an old town, a far minaret, lanterns that light one by one
  PLACES.roofs = function (L, T, svg, o) {
    const base = 1290;
    const glow = sky(L.sky, T, svg);
    const st = stars(L.sky, T, 11, 60);
    moon(L.sky, 860, 560, 26, T.sun === "#FFC27A" ? "#FFE6B8" : "#FFF3D6");
    const cl = [cloud(L.sky, 300, 980, 420, T.cloud, T.cloudLit, 3, 0.55), cloud(L.sky, 880, 900, 340, T.cloud, T.cloudLit, 4, 0.45)];
    haze(L.far, svg, T.haze, 1150, 220, 0.55);
    ridge(L.far, 1205, 40, 7, T.far, 220);
    houses(L.far, -200, W + 200, 1215, 40, 90, 21, mix(T.far, T.mid, 0.3), { merlon: 9, winChance: 0.4, litChance: 0.7, win: 4, winGap: 40, lamp: T.lamp });
    minaret(L.far, 772, 1222, 330, mix(T.far, T.mid, 0.45));
    haze(L.far, svg, T.haze, 1215, 70, 0.4);
    const lit1 = houses(L.mid, -200, W + 200, 1330, 110, 230, 33, T.mid, { merlon: 14, shade: 0.12, band: true, win: 7, winGap: 55, litChance: 0.35, lamp: T.lamp, rim: T.rim, rimOp: 0.4 });
    // the near roof: a parapet with merlons across the bottom, a water spout, a cloth on a line
    const nr = G(L.near);
    el("rect", { x: -300, y: 1520, width: W + 600, height: 800, fill: T.near }, nr);
    for (let x = -280; x < W + 280; x += 58) el("path", { d: `M${x} 1521 L${x + 18} 1488 L${x + 36} 1521 Z`, fill: T.near }, nr);
    el("rect", { x: -300, y: 1540, width: W + 600, height: 10, fill: "#000", opacity: 0.18 }, nr);
    el("rect", { x: -300, y: 1640, width: W + 600, height: 300, fill: linear(svg, [[0, T.ground[0]], [1, T.ground[1]]], 0, 0, 0, 1) }, nr);
    el("path", { d: "M-300 1640 L1380 1640", stroke: T.rim, "stroke-opacity": 0.25, "stroke-width": 3 }, nr);
    el("path", { d: "M-300 1521 L1380 1521", stroke: T.rim, "stroke-opacity": 0.35, "stroke-width": 3 }, nr);
    const pools = [250, 835].map((x) => el("ellipse", { cx: x, cy: 1675, rx: 300, ry: 60, fill: radial(svg, [[0, T.lamp, 0.55], [1, T.lamp, 0]], x, 1675, 300), opacity: 0 }, nr));
    for (const [x, s] of [[110, 1], [990, 0.85]]) { const jg = G(nr, { transform: `translate(${x} 1700) scale(${s})` }); el("ellipse", { cx: 0, cy: -46, rx: 44, ry: 52, fill: mix(T.near, "#8A4E30", 0.45) }, jg); el("rect", { x: -16, y: -112, width: 32, height: 22, rx: 4, fill: mix(T.near, "#7A4428", 0.45) }, jg); el("ellipse", { cx: 14, cy: -60, rx: 12, ry: 30, fill: T.rim, opacity: 0.18 }, jg); }
    const fp = palm(nr, -40, 2050, 1150, mix(T.near, "#000000", 0.45), mix(T.near, "#000000", 0.4), 501, 0.3);
    // lanterns: on the mid houses' roofs and the near parapet, lit one by one on the event
    const lamps = [];
    const spots = [[150, 1210, 0.8], [395, 1185, 0.75], [610, 1240, 0.8], [905, 1200, 0.8], [250, 1450, 1.25], [835, 1452, 1.3]];
    for (const [x, y, s] of spots) lamps.push(lantern(y > 1400 ? nr : L.mid, x, y, s, T, svg));
    const bl = birds(L.far, 5, 91, mix(T.near, "#000000", 0.2), 760, 1000);
    const lightRim = el("rect", { x: -300, y: 1100, width: W + 600, height: 300, fill: linear(svg, [[0, T.sun, 0], [0.6, T.sun, 0.18], [1, T.sun, 0]], 0, 0, 0, 1) }, L.far);
    return {
      spot: { x: 560, y: 1620, s: 1, face: -1 },
      tick(t, ev) {
        for (const s of st) s.s.setAttribute("opacity", (s.base * (0.6 + 0.4 * Math.sin(t * s.sp + s.ph))).toFixed(2));
        cl[0].setAttribute("transform", `translate(${f1(t * 6)} 0)`); cl[1].setAttribute("transform", `translate(${f1(-t * 4)} 0)`);
        const n = lamps.length, k = ev.lanterns == null ? 1 : ev.lanterns; // 0..1 across the lighting
        lamps.forEach((l, i) => l.light(ease((k * n - i) / 0.6), t, i * 1.7));
        pools.forEach((p, j) => p.setAttribute("opacity", (ease((k * n - 4 - j) / 0.6) * (0.9 + 0.1 * Math.sin(t * 11 + j))).toFixed(3)));
        fp.crown.setAttribute("transform", `rotate(${f1(Math.sin(t * 0.8 + fp.ph) * fp.amp)})`);
        glow.setAttribute("opacity", (0.92 + 0.08 * Math.sin(t * 0.7)).toFixed(3));
        lightRim.setAttribute("opacity", "1");
        tickBirds(bl, t);
      },
    };
  };

  // عتبة بيت بالليل: a mud house, a wooden door with a lamp above it, the figure sits on the step; rain
  PLACES.doorstep = function (L, T, svg, o) {
    const base = 1520;
    const glow = sky(L.sky, T, svg);
    const st = stars(L.sky, T, 12, 40);
    const c1 = [cloud(L.sky, 200, 700, 520, T.cloud, T.cloudLit, 5, 0.8), cloud(L.sky, 760, 820, 560, T.cloud, T.cloudLit, 6, 0.75), cloud(L.sky, 520, 560, 460, T.cloud, null, 7, 0.6)];
    const gather = G(L.sky, { opacity: 0 });
    el("rect", { x: -300, y: -300, width: W + 600, height: 1700, fill: linear(svg, [[0, "#03060F", 0.85], [0.7, "#0A1226", 0.6], [1, "#0A1226", 0]], 0, 0, 0, 1) }, gather);
    const c2 = [cloud(gather, -100, 640, 760, mix(T.cloud, "#000000", 0.35), null, 8, 0.95), cloud(gather, 1150, 720, 820, mix(T.cloud, "#000000", 0.3), null, 9, 0.95), cloud(gather, 540, 470, 700, mix(T.cloud, "#000000", 0.45), null, 10, 0.9)];
    haze(L.far, svg, T.haze, 1180, 260, 0.5);
    houses(L.far, -200, W + 200, 1250, 140, 260, 44, T.far, { merlon: 11, win: 6, winGap: 50, winChance: 0.5, litChance: 0.45, lamp: T.lamp });
    haze(L.far, svg, T.haze, 1240, 120, 0.45);
    // the house front, right of centre
    const hx = 420, hw = 760, top = 760;
    const hg = G(L.mid);
    el("rect", { x: hx, y: top, width: hw, height: base - top + 30, fill: linear(svg, [[0, mix(T.wall, "#000000", 0.1)], [1, T.wallDark]], 0, 0, 0, 1) }, hg);
    for (let x = hx + 6; x < hx + hw - 24; x += 38) el("path", { d: `M${x} ${top + 1} L${x + 14} ${top - 26} L${x + 28} ${top + 1} Z`, fill: mix(T.wall, "#000000", 0.1) }, hg);
    const r = rng(77);
    for (let i = 0; i < 26; i++) { const y = top + 40 + r() * (base - top - 60), x = hx + 20 + r() * (hw - 60); el("path", { d: `M${f1(x)} ${f1(y)} l${f1(30 + r() * 70)} ${f1((r() - 0.5) * 4)}`, stroke: "#000", "stroke-opacity": 0.13, "stroke-width": 2 }, hg); }
    el("rect", { x: hx, y: top + 110, width: hw, height: 10, fill: "#000", opacity: 0.16 }, hg);
    // window, lit warm with shutters
    const wx = 900, wy = 930;
    const winGlow = el("circle", { cx: wx + 45, cy: wy + 60, r: 260, fill: radial(svg, [[0, T.lamp, 0.35], [1, T.lamp, 0]], wx + 45, wy + 60, 260) }, hg);
    el("rect", { x: wx - 6, y: wy - 6, width: 102, height: 132, rx: 4, fill: "#2A1B12" }, hg);
    const win = el("rect", { x: wx, y: wy, width: 90, height: 120, rx: 3, fill: T.lamp }, hg);
    el("path", { d: `M${wx + 45} ${wy} L${wx + 45} ${wy + 120} M${wx} ${wy + 60} L${wx + 90} ${wy + 60}`, stroke: "#2A1B12", "stroke-width": 7 }, hg);
    el("path", { d: `M${wx - 40} ${wy - 4} L${wx - 6} ${wy - 4} L${wx - 6} ${wy + 124} L${wx - 40} ${wy + 124} Z`, fill: "#4A3020" }, hg);
    // the door: arch frame, planks, studs; its sill is the top of the step
    const dx = 600, dw = 190, dy = 1120, sill = base - 50, street = base + 28;
    el("path", { d: `M${dx - 26} ${sill} L${dx - 26} ${dy + 20} Q${dx + dw / 2} ${dy - 70} ${dx + dw + 26} ${dy + 20} L${dx + dw + 26} ${sill} Z`, fill: mix(T.wallDark, "#000000", 0.25) }, hg);
    el("path", { d: `M${dx} ${sill} L${dx} ${dy + 26} Q${dx + dw / 2} ${dy - 40} ${dx + dw} ${dy + 26} L${dx + dw} ${sill} Z`, fill: "#5A3A22" }, hg);
    for (let x = dx + 24; x < dx + dw; x += 24) el("path", { d: `M${x} ${dy + 10} L${x} ${sill}`, stroke: "#000", "stroke-opacity": 0.28, "stroke-width": 3 }, hg);
    for (const yy of [dy + 90, dy + 220]) for (let x = dx + 14; x < dx + dw; x += 26) el("circle", { cx: x, cy: yy, r: 3.5, fill: "#D7A85A", opacity: 0.7 }, hg);
    el("circle", { cx: dx + dw - 30, cy: dy + 170, r: 7, fill: "#C99A50" }, hg);
    // the step (threshold), from the sill down to the street
    el("rect", { x: dx - 170, y: sill, width: dw + 260, height: street - sill + 4, rx: 4, fill: mix(T.wall, "#000000", 0.08) }, hg);
    el("rect", { x: dx - 170, y: sill + 34, width: dw + 260, height: 4, fill: "#000", opacity: 0.2 }, hg);
    el("rect", { x: dx - 170, y: sill, width: dw + 260, height: 6, fill: T.rim, opacity: 0.25 }, hg);
    // the lamp above the door
    const lamp = lantern(hg, dx + dw / 2, dy - 80, 1.1, T, svg);
    const lampPool = el("ellipse", { cx: dx + dw / 2, cy: street + 30, rx: 360, ry: 70, fill: radial(svg, [[0, T.lamp, 0.4], [1, T.lamp, 0]], dx + dw / 2, street + 30, 360) }, hg);
    // street, wet
    groundShade(L.near, svg, T, street);
    el("rect", { x: -300, y: street, width: W + 600, height: 4, fill: T.rim, opacity: 0.15 }, L.near);
    const refl = G(L.near);
    for (let i = 0; i < 9; i++) el("rect", { x: dx + dw / 2 - 18 + (i % 3 - 1) * 14, y: base + 70 + i * 26, width: 36 - i * 2.5, height: 7, rx: 3, fill: T.lamp, opacity: 0.32 - i * 0.03 }, refl);
    const rip = [];
    const rr = rng(55);
    for (let i = 0; i < 14; i++) rip.push({ e: el("ellipse", { cx: 0, cy: 0, rx: 0, ry: 0, fill: "none", stroke: "#BFD0F0", "stroke-width": 2, opacity: 0 }, L.near), x: -100 + rr() * (W + 200), y: base + 60 + rr() * 300, ph: rr(), sp: 0.7 + rr() * 0.6 });
    // calm rain (owner 11-25): about 1,050 streaks at its peak on a 1080x1920 frame (was ~3,100), thinner, shorter,
    // slower and fainter, so it reads as a soft night rain, never a storm
    const rain = rainLayers(L.weather, svg, [
      { tile: 300, n: 14, len: 48, w: 1.4, color: "#9DB4E0", op: 0.36, speed: 1000, seed: 1 },
      { tile: 240, n: 14, len: 32, w: 1.1, color: "#7F98C8", op: 0.28, speed: 760, seed: 2 },
      { tile: 300, n: 10, len: 56, w: 1.6, color: "#B9CCF0", op: 0.38, speed: 1250, seed: 3, from: 0.5 },
    ]);
    return {
      spot: { x: dx - 30, y: sill, s: 1, face: -1, seat: true, drop: street - sill },
      tick(t, ev) {
        for (const s of st) s.s.setAttribute("opacity", (s.base * (1 - (ev.clouds || 0)) * (0.6 + 0.4 * Math.sin(t * s.sp + s.ph))).toFixed(2));
        c1.forEach((c, i) => c.setAttribute("transform", `translate(${f1(t * (5 + i * 3) * (i % 2 ? -1 : 1))} 0)`));
        const g2 = ease(ev.clouds || 0);
        gather.setAttribute("opacity", g2.toFixed(3));
        c2[0].setAttribute("transform", `translate(${f1(-260 + 260 * g2 + t * 4)} 0)`); c2[1].setAttribute("transform", `translate(${f1(260 - 260 * g2 - t * 4)} 0)`); c2[2].setAttribute("transform", `translate(0 ${f1(-120 + 120 * g2)})`);
        glow.setAttribute("opacity", (1 - 0.6 * g2).toFixed(3));
        const amount = Math.min(1.5, (0.35 + 0.65 * ease(ev.rain || 0)) * (ev.k || 1));
        tickRain(rain, t, amount);
        lamp.light(1, t, 0.3);
        const fl = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 4.1);
        lampPool.setAttribute("opacity", fl.toFixed(3)); winGlow.setAttribute("opacity", (0.9 + 0.1 * Math.sin(t * 3)).toFixed(3));
        win.setAttribute("fill", mix(T.lamp, "#FFE6B0", 0.2 + 0.2 * Math.sin(t * 2.3)));
        for (const p of rip) { const u = ((t * p.sp + p.ph) % 1); p.e.setAttribute("cx", f1(p.x)); p.e.setAttribute("cy", f1(p.y)); p.e.setAttribute("rx", f1(4 + u * 34)); p.e.setAttribute("ry", f1(1.5 + u * 8)); p.e.setAttribute("opacity", ((1 - u) * 0.35 * amount).toFixed(2)); }
      },
    };
  };

  // بير بين النخل في الصبح: a stone well with a wooden frame and pulley; the figure pulls the bucket up
  PLACES.well = function (L, T, svg, o) {
    const base = 1500;
    const glow = sky(L.sky, T, svg);
    const rays = G(L.sky, { opacity: 0.5 });
    for (let i = 0; i < 9; i++) { const a = -20 + i * 14; el("path", { d: `M${T.sunX} ${T.sunY} L${f1(T.sunX + Math.cos(a * Math.PI / 180) * 1800 - 40)} ${f1(T.sunY + Math.sin(a * Math.PI / 180) * 1800)} L${f1(T.sunX + Math.cos(a * Math.PI / 180) * 1800 + 40)} ${f1(T.sunY + Math.sin(a * Math.PI / 180) * 1800)} Z`, fill: T.sun, opacity: 0.07 }, rays); }
    el("circle", { cx: T.sunX, cy: T.sunY, r: 58, fill: T.sun }, L.sky);
    const cl = [cloud(L.sky, 760, 560, 360, T.cloud, T.cloudLit, 12, 0.85), cloud(L.sky, 180, 980, 280, T.cloud, null, 13, 0.6)];
    haze(L.far, svg, T.haze, 1170, 200, 0.6);
    ridge(L.far, 1215, 50, 17, T.far, 240);
    const farPalms = [];
    for (let i = 0; i < 9; i++) farPalms.push(palm(L.far, -60 + i * 140 + (i % 2) * 40, 1230, 170 + (i % 3) * 40, T.far, T.far, 100 + i, (i % 2 ? 0.2 : -0.15)));
    haze(L.far, svg, T.haze, 1235, 90, 0.5);
    // a low mud wall and mid palms
    el("rect", { x: -300, y: 1255, width: W + 600, height: 90, fill: T.wall }, L.mid);
    el("rect", { x: -300, y: 1255, width: W + 600, height: 8, fill: "#FFFFFF", opacity: 0.25 }, L.mid);
    el("rect", { x: -300, y: 1320, width: W + 600, height: 25, fill: T.wallDark, opacity: 0.6 }, L.mid);
    const midPalms = [palm(L.mid, 60, 1300, 560, "#8A6A48", T.mid, 201, 0.25), palm(L.mid, 960, 1300, 620, "#7E6042", mix(T.mid, T.near, 0.3), 202, -0.2), palm(L.mid, 820, 1300, 430, "#8A6A48", T.mid, 203, 0.15)];
    groundShade(L.mid, svg, T, 1345);
    // grass tufts
    const rg = rng(31);
    for (let i = 0; i < 40; i++) { const x = rg() * W, y = 1360 + rg() * 450, h = 10 + rg() * 22; el("path", { d: `M${f1(x)} ${f1(y)} l-6 ${f1(-h)} M${f1(x)} ${f1(y)} l2 ${f1(-h * 1.2)} M${f1(x)} ${f1(y)} l8 ${f1(-h * 0.9)}`, stroke: mix(T.mid, "#2E4A28", 0.5), "stroke-width": 3, "stroke-linecap": "round" }, L.mid); }
    // the palms' long shadows on the ground
    el("path", { d: "M60 1300 L-200 1560 L-120 1580 L120 1310 Z", fill: "#000", opacity: 0.08 }, L.mid);
    // the well
    const wx = 640, wg = G(L.near);
    el("ellipse", { cx: wx, cy: base + 18, rx: 210, ry: 34, fill: "#000", opacity: 0.18 }, wg);
    el("path", { d: `M${wx - 170} ${base - 150} L${wx - 170} ${base} Q${wx} ${base + 48} ${wx + 170} ${base} L${wx + 170} ${base - 150} Z`, fill: linear(svg, [[0, "#B9A08A"], [0.5, "#CFB79C"], [1, "#9C8470"]], 0, 0, 1, 0) }, wg);
    const sr = rng(9);
    for (let row = 0; row < 4; row++) for (let k = 0; k < 6; k++) { const x = wx - 170 + k * 57 + (row % 2) * 28, y = base - 140 + row * 37; if (x > wx + 150) continue; el("rect", { x: f1(x + 2), y: f1(y + 2), width: 52, height: 32, rx: 6, fill: "none", stroke: "#000", "stroke-opacity": 0.14, "stroke-width": 2 }, wg); }
    el("ellipse", { cx: wx, cy: base - 150, rx: 172, ry: 38, fill: "#D9C3A6" }, wg);
    el("ellipse", { cx: wx, cy: base - 148, rx: 140, ry: 26, fill: "#1E1A16" }, wg);
    const water = el("ellipse", { cx: wx, cy: base - 144, rx: 110, ry: 16, fill: "#2E4A5A", opacity: 0.8 }, wg);
    // frame: two posts, a beam, a pulley
    const frame = G(wg);
    for (const s of [-1, 1]) el("path", { d: `M${wx + s * 150} ${base - 140} L${wx + s * 128} ${base - 470} L${wx + s * 110} ${base - 470} L${wx + s * 128} ${base - 140} Z`, fill: "#6E4A2C" }, frame);
    el("rect", { x: wx - 150, y: base - 492, width: 300, height: 26, rx: 6, fill: "#7A5232" }, frame);
    const wheel = G(frame, { transform: `translate(${wx} ${base - 452})` });
    el("circle", { cx: 0, cy: 0, r: 30, fill: "#5A3A20" }, wheel);
    el("circle", { cx: 0, cy: 0, r: 22, fill: "none", stroke: "#8A6038", "stroke-width": 4 }, wheel);
    for (let k = 0; k < 4; k++) el("path", { d: `M0 0 L${f1(Math.cos(k * 1.57) * 22)} ${f1(Math.sin(k * 1.57) * 22)}`, stroke: "#8A6038", "stroke-width": 4 }, wheel);
    // rope (to the well and to the figure's hands) and the bucket
    const rope = el("path", { d: "", fill: "none", stroke: "#C8A46A", "stroke-width": 5, "stroke-linecap": "round" }, wg);
    const bucket = G(wg);
    el("path", { d: "M-34 -10 L34 -10 L28 46 L-28 46 Z", fill: "#7A5232" }, bucket);
    el("path", { d: "M-34 6 L34 6 M-32 28 L32 28", stroke: "#3A2414", "stroke-width": 4 }, bucket);
    el("path", { d: "M-34 -10 Q0 -54 34 -10", fill: "none", stroke: "#3A2414", "stroke-width": 4 }, bucket);
    el("ellipse", { cx: 0, cy: -10, rx: 34, ry: 8, fill: "#3E6E86" }, bucket);
    const glint = G(bucket, { opacity: 0 });
    for (const [x, y, s] of [[-14, -14, 1], [12, -12, 0.7], [2, -18, 0.5]]) el("path", { d: `M${x} ${y - 16 * s} L${x + 3 * s} ${y - 3 * s} L${x + 16 * s} ${y} L${x + 3 * s} ${y + 3 * s} L${x} ${y + 16 * s} L${x - 3 * s} ${y + 3 * s} L${x - 16 * s} ${y} L${x - 3 * s} ${y - 3 * s} Z`, fill: "#FFFFFF" }, glint);
    const drips = [0, 1, 2].map((i) => el("ellipse", { cx: 0, cy: 0, rx: 3, ry: 5, fill: "#9FD0E8", opacity: 0 }, wg));
    const bl = birds(L.sky, 4, 61, "#3E4A52", 640, 900);
    const mt = motes(L.weather, 26, 4, "#FFF6D8", [0, 900, W, 1700]);
    const fig = { x: wx + 255, y: base + 30 };
    return {
      spot: { x: fig.x, y: fig.y, s: 1, face: -1 },
      hands: null,
      tick(t, ev, figHands) {
        rays.setAttribute("transform", `rotate(${f1(Math.sin(t * 0.25) * 2.5)} ${T.sunX} ${T.sunY})`);
        rays.setAttribute("opacity", (0.45 + 0.1 * Math.sin(t * 0.8)).toFixed(2));
        cl[0].setAttribute("transform", `translate(${f1(-t * 7)} 0)`); cl[1].setAttribute("transform", `translate(${f1(t * 5)} 0)`);
        for (const p of farPalms) p.crown.setAttribute("transform", `rotate(${f1(Math.sin(t * 1.1 + p.ph) * p.amp * 0.6)})`);
        for (const p of midPalms) p.crown.setAttribute("transform", `rotate(${f1(Math.sin(t * 0.9 + p.ph) * p.amp)})`);
        tickBirds(bl, t); tickMotes(mt, t);
        // the bucket rises from the well while the figure pulls; it clears the rim on the event "glint"
        const up = ease(ev.pull == null ? 1 : ev.pull);
        const by = base - 150 + 60 - up * 230, bx = wx;
        bucket.setAttribute("transform", `translate(${bx} ${f1(by)}) rotate(${f1(Math.sin(t * 3) * 3 * up)})`);
        bucket.setAttribute("opacity", by < base - 130 ? 1 : 0);
        const gl = ev.glint || 0;
        glint.setAttribute("opacity", (gl > 0 ? Math.max(0, Math.sin(Math.min(1, gl) * Math.PI)) * (0.7 + 0.3 * Math.sin(t * 20)) : 0).toFixed(2));
        glint.setAttribute("transform", `scale(${f1(0.6 + 0.6 * Math.min(1, gl * 2))})`);
        drips.forEach((d, i) => { const u = (t * 1.4 + i * 0.33) % 1; d.setAttribute("cx", f1(bx - 20 + i * 18)); d.setAttribute("cy", f1(by + 46 + u * 90)); d.setAttribute("opacity", (up > 0.6 ? (1 - u) * 0.8 : 0).toFixed(2)); });
        const hx = figHands ? figHands[0] : fig.x - 60, hy = figHands ? figHands[1] : fig.y - 330;
        rope.setAttribute("d", `M${bx} ${f1(by - 32)} L${bx - 24} ${base - 452} M${wx + 26} ${base - 446} L${f1(hx)} ${f1(hy)}`);
        water.setAttribute("rx", f1(110 + Math.sin(t * 2) * 4));
      },
    };
  };

  // سوق قديم في الظهر: a high wall throws its shade on the street; shops with awnings; a charity box
  PLACES.souq = function (L, T, svg, o) {
    const base = 1520;
    sky(L.sky, T, svg);
    const sunG = G(L.sky);
    el("circle", { cx: 250, cy: 700, r: 300, fill: radial(svg, [[0, T.sun, 0.9], [0.25, T.sun, 0.35], [1, T.sun, 0]], 250, 700, 300) }, sunG);
    el("circle", { cx: 250, cy: 700, r: 54, fill: T.sun }, sunG);
    const sunRays = G(sunG, { opacity: 0.6 });
    for (let i = 0; i < 12; i++) { const a = i * 30; el("path", { d: `M250 700 L${f1(250 + Math.cos(a * Math.PI / 180) * 900 - 30)} ${f1(700 + Math.sin(a * Math.PI / 180) * 900)} L${f1(250 + Math.cos(a * Math.PI / 180) * 900 + 30)} ${f1(700 + Math.sin(a * Math.PI / 180) * 900)} Z`, fill: T.sun, opacity: 0.08 }, sunRays); }
    const cl = [cloud(L.sky, 760, 520, 380, T.cloud, null, 14, 0.9), cloud(L.sky, 980, 760, 300, T.cloud, null, 15, 0.75)];
    haze(L.far, svg, T.haze, 1120, 200, 0.6);
    houses(L.far, -200, W + 200, 1160, 120, 260, 70, T.far, { merlon: 10, winChance: 0.5, litChance: 0, win: 6, winGap: 46 });
    minaret(L.far, 880, 1170, 360, mix(T.far, T.mid, 0.2));
    haze(L.far, svg, T.haze, 1160, 80, 0.5);
    // shops on the right: arched doors, awnings, jars, lamps
    const sh = G(L.mid);
    el("rect", { x: 300, y: 980, width: 1100, height: base - 980 + 20, fill: T.wall }, sh);
    for (let x = 306; x < 1380; x += 40) el("path", { d: `M${x} 981 L${x + 14} 955 L${x + 28} 981 Z`, fill: T.wall }, sh);
    el("rect", { x: 300, y: 1040, width: 1100, height: 8, fill: "#000", opacity: 0.12 }, sh);
    const awn = [], cols = ["#A8423A", "#2F4F7A", "#C9902E"];
    for (let i = 0; i < 3; i++) {
      const x = 380 + i * 260;
      el("path", { d: `M${x} ${base} L${x} 1260 Q${x + 90} 1170 ${x + 180} 1260 L${x + 180} ${base} Z`, fill: "#3A2616" }, sh);
      el("path", { d: `M${x + 14} ${base} L${x + 14} 1268 Q${x + 90} 1196 ${x + 166} 1268 L${x + 166} ${base} Z`, fill: "#1E140C", opacity: 0.85 }, sh);
      const a = el("path", { d: "", fill: cols[i] }, sh);
      const stripes = el("path", { d: "", fill: "none", stroke: "#FFFFFF", "stroke-opacity": 0.35, "stroke-width": 10 }, sh);
      awn.push({ a, stripes, x, ph: i * 1.3 });
      // jars and baskets in front
      el("ellipse", { cx: x + 30, cy: base - 30, rx: 26, ry: 34, fill: "#B0683E" }, sh);
      el("rect", { x: x + 18, y: base - 72, width: 24, height: 12, rx: 3, fill: "#9A5A34" }, sh);
      el("path", { d: `M${x + 120} ${base} L${x + 112} ${base - 44} L${x + 176} ${base - 44} L${x + 168} ${base} Z`, fill: "#C89B5A" }, sh);
    }
    const lamps = [lantern(sh, 520, 1110, 0.8, T, svg), lantern(sh, 780, 1110, 0.8, T, svg)];
    // the high wall on the left and its shade
    const wl = G(L.near);
    el("rect", { x: -300, y: 560, width: 420, height: 1400, fill: linear(svg, [[0, T.wallDark], [1, mix(T.wallDark, "#000000", 0.2)]], 0, 0, 1, 0) }, wl);
    for (let x = -290; x < 100; x += 44) el("path", { d: `M${x} 561 L${x + 16} 530 L${x + 32} 561 Z`, fill: T.wallDark }, wl);
    for (let y = 620; y < 1500; y += 70) el("path", { d: `M-300 ${y} L120 ${y}`, stroke: "#000", "stroke-opacity": 0.08, "stroke-width": 3 }, wl);
    el("rect", { x: 110, y: 560, width: 10, height: 1400, fill: T.rim, opacity: 0.3 }, wl);
    groundShade(L.mid, svg, T, base);
    const shade = el("path", { d: "", fill: "#3A3458", opacity: 0.5 }, L.mid);
    // the charity box on a post
    const bx = 860, box = G(L.near);
    el("rect", { x: bx - 12, y: base - 250, width: 24, height: 260, fill: "#5A3A22" }, box);
    el("rect", { x: bx - 64, y: base - 330, width: 128, height: 96, rx: 8, fill: "#7A4A26" }, box);
    el("rect", { x: bx - 64, y: base - 330, width: 128, height: 14, rx: 6, fill: "#9A6438" }, box);
    el("rect", { x: bx - 30, y: base - 312, width: 60, height: 8, rx: 4, fill: "#1E140C" }, box);
    el("rect", { x: bx - 50, y: base - 290, width: 100, height: 40, rx: 4, fill: "none", stroke: "#D9A850", "stroke-width": 3, opacity: 0.8 }, box);
    const coin = el("circle", { cx: bx, cy: base - 360, r: 9, fill: "#F2C46D", opacity: 0 }, box);
    const pig = [];
    const pr = rng(44);
    for (let i = 0; i < 4; i++) pig.push({ e: el("path", { d: "", fill: "none", stroke: "#5A5A6E", "stroke-width": 3.5, "stroke-linecap": "round" }, L.mid), x: 420 + pr() * 600, y: 975, ph: pr() * 6 });
    const mt = motes(L.weather, 30, 6, "#FFF8E0", [260, 700, W, 1600]);
    return {
      spot: { x: 300, y: base + 40, s: 1, face: 1, walkTo: bx - 178 }, // close enough that the bent arm's hand is over the slot
      tick(t, ev) {
        const sun = ease(ev.sun || 0);
        sunG.setAttribute("transform", `translate(0 ${f1(340 - 340 * sun)})`);
        sunRays.setAttribute("transform", `rotate(${f1(t * 4)} 250 700)`);
        cl[0].setAttribute("transform", `translate(${f1(-t * 6)} 0)`); cl[1].setAttribute("transform", `translate(${f1(-t * 3)} 0)`);
        // the shade covers the street until the sun clears the wall
        const reach = 1200 - 900 * sun;
        shade.setAttribute("d", `M-300 ${base} L${f1(reach)} ${base} L${f1(reach + 260)} 2300 L-300 2300 Z`);
        shade.setAttribute("opacity", (0.55 - 0.25 * sun).toFixed(3));
        for (const w of awn) {
          const k = Math.sin(t * 2.4 + w.ph) * 7, x = w.x;
          w.a.setAttribute("d", `M${x - 20} 1200 L${x + 200} 1200 L${x + 214} ${f1(1290 + k)} Q${x + 160} ${f1(1302 - k)} ${x + 97} ${f1(1290 + k)} Q${x + 40} ${f1(1302 - k)} ${x - 34} ${f1(1290 + k)} Z`);
          w.stripes.setAttribute("d", `M${x + 30} 1204 L${x + 22} ${f1(1290 + k)} M${x + 90} 1204 L${x + 90} ${f1(1292)} M${x + 150} 1204 L${x + 158} ${f1(1290 - k)}`);
        }
        lamps.forEach((l, i) => l.light(0.35, t, i));
        const gv = ev.give || 0;
        coin.setAttribute("opacity", gv > 0 && gv < 1 ? "1" : "0");
        coin.setAttribute("cy", f1(base - 356 + 40 * ease(gv))); // from the hand into the slot
        pig.forEach((p, i) => { const fly = sun > 0.2 ? (t - (ev.sunAt || t)) * 160 : 0; const x = p.x + fly * (i % 2 ? 1 : -0.6), y = p.y - fly * 0.6 + Math.sin(t * 3 + p.ph) * (fly ? 6 : 1.5), f = fly ? 9 * Math.sin(t * 16 + p.ph) : 0; p.e.setAttribute("d", fly ? `M${f1(x - 14)} ${f1(y - f)} Q${f1(x - 6)} ${f1(y - 4)} ${f1(x)} ${f1(y)} Q${f1(x + 6)} ${f1(y - 4)} ${f1(x + 14)} ${f1(y - f)}` : `M${f1(x - 10)} ${f1(y)} Q${f1(x)} ${f1(y - 14)} ${f1(x + 12)} ${f1(y - 2)}`); });
        tickMotes(mt, t, 0.4 + 0.6 * sun);
      },
    };
  };

  // طريق في البر العصر: dunes, a lone tree bent by the wind, flying papers and sand; the figure walks with a sack
  PLACES.road = function (L, T, svg, o) {
    const base = 1540;
    const glow = sky(L.sky, T, svg);
    el("circle", { cx: T.sunX, cy: T.sunY, r: 62, fill: T.sun }, L.sky);
    const streaks = G(L.sky);
    const sr = rng(88), cls = [];
    for (let i = 0; i < 7; i++) cls.push({ e: el("rect", { x: 0, y: f1(420 + sr() * 600), width: f1(260 + sr() * 420), height: f1(10 + sr() * 18), rx: 12, fill: T.cloudLit, opacity: f1((0.25 + sr() * 0.35) * 100) / 100 }, streaks), x: sr() * 1400 - 200, sp: 30 + sr() * 50 });
    haze(L.far, svg, T.haze, 1200, 260, 0.6);
    ridge(L.far, 1250, 90, 27, T.far, 300);
    haze(L.far, svg, T.haze, 1270, 120, 0.5);
    ridge(L.mid, 1340, 70, 29, T.mid, 340);
    // the tree
    const tree = G(L.mid, { transform: "translate(180 1330)" });
    el("path", { d: "M-10 0 Q-6 -120 10 -200 Q22 -250 60 -270 L64 -262 Q30 -240 22 -196 Q8 -120 12 0 Z", fill: "#4A3424" }, tree);
    el("path", { d: "M12 -150 Q60 -190 120 -200 L122 -194 Q64 -180 16 -140 Z", fill: "#4A3424" }, tree);
    const crown = G(tree, { transform: "translate(40 -270)" });
    for (const [x, y, rx, ry] of [[-60, 0, 120, 34], [40, -14, 110, 30], [110, 40, 90, 26], [-20, 30, 100, 24]]) el("ellipse", { cx: x, cy: y, rx, ry, fill: mix(T.mid, "#3E5A30", 0.55) }, crown);
    groundShade(L.near, svg, T, 1380);
    // road tracks
    el("path", { d: `M-300 ${base + 40} Q540 ${base - 10} 1380 ${base + 60}`, stroke: "#000", "stroke-opacity": 0.1, "stroke-width": 26, fill: "none" }, L.near);
    el("path", { d: `M-300 ${base + 140} Q540 ${base + 90} 1380 ${base + 170}`, stroke: "#000", "stroke-opacity": 0.08, "stroke-width": 22, fill: "none" }, L.near);
    const rr = rng(66);
    for (let i = 0; i < 18; i++) { const x = rr() * W, y = 1400 + rr() * 500; el("ellipse", { cx: f1(x), cy: f1(y), rx: f1(8 + rr() * 16), ry: f1(4 + rr() * 6), fill: "#000", opacity: 0.12 }, L.near); }
    // sand streaks and flying papers
    const sand = [], papers = [];
    for (let i = 0; i < 24; i++) sand.push({ e: el("path", { d: "", stroke: "#F6D9A8", "stroke-width": 2.2, "stroke-linecap": "round", opacity: 0 }, L.weather), x: rr() * W, y: 1100 + rr() * 800, l: 40 + rr() * 90, sp: 500 + rr() * 500, ph: rr() });
    for (let i = 0; i < 9; i++) { const pg = G(L.weather); el("path", { d: "M-22 -28 L22 -28 L22 28 L-22 28 Z", fill: "#F4EBD8" }, pg); el("path", { d: "M-14 -14 L14 -14 M-14 -4 L14 -4 M-14 6 L8 6", stroke: "#8A7A66", "stroke-width": 2 }, pg); papers.push({ g: pg, ph: rr(), y: 900 + rr() * 700, sp: 0.35 + rr() * 0.35, s: 0.7 + rr() * 0.6, rot: rr() * 360 }); }
    return {
      spot: { x: 420, y: base + 30, s: 1, face: 1, walk: true },
      tick(t, ev) {
        const wind = Math.min(1.6, (0.4 + 0.6 * ease(ev.wind || 0)) * (ev.k || 1));
        for (const c of cls) { const x = ((c.x + t * c.sp * (1 + wind)) % 1600) - 300; c.e.setAttribute("x", f1(-x + 900)); }
        crown.setAttribute("transform", `translate(40 -270) rotate(${f1(-4 - 6 * wind + Math.sin(t * 3.1) * 3 * wind)}) skewX(${f1(-6 * wind)})`);
        for (const s of sand) { const u = (t * s.sp / 1400 + s.ph) % 1, x = W + 100 - u * (W + 300), y = s.y + Math.sin(u * 6 + s.ph * 6) * 20; s.e.setAttribute("d", `M${f1(x)} ${f1(y)} l${f1(s.l * wind)} ${f1(2)}`); s.e.setAttribute("opacity", (Math.sin(u * Math.PI) * 0.6 * wind).toFixed(2)); }
        papers.forEach((p, i) => {
          const burst = ev.wind || 0, u = (t * p.sp * (0.6 + wind) + p.ph) % 1;
          const x = W + 120 - u * (W + 360), y = p.y - u * 260 * wind + Math.sin(t * 2.4 + i) * 40;
          p.g.setAttribute("transform", `translate(${f1(x)} ${f1(y)}) rotate(${f1(p.rot + t * 220 * (i % 2 ? 1 : -1))}) scale(${f1(p.s)} ${f1(p.s * (0.5 + 0.5 * Math.abs(Math.sin(t * 5 + i))))})`);
          p.g.setAttribute("opacity", (i < 3 ? 0.9 : clamp(burst * 2 - (i - 3) * 0.15, 0, 0.9)).toFixed(2));
        });
        glow.setAttribute("opacity", (0.95 + 0.05 * Math.sin(t)).toFixed(3));
      },
    };
  };

  // ساحة مفتوحة: an open plain at the edge of town; long shadows reach for the figure until the dawn melts them
  PLACES.plain = function (L, T, svg, o) {
    const base = 1500;
    const glow = sky(L.sky, T, svg);
    const st = stars(L.sky, T, 13, 70);
    const rays = G(L.sky, { opacity: 0 });
    for (let i = 0; i < 11; i++) { const a = -175 + i * 17; el("path", { d: `M${T.sunX} ${T.sunY} L${f1(T.sunX + Math.cos(a * Math.PI / 180) * 1600 - 36)} ${f1(T.sunY + Math.sin(a * Math.PI / 180) * 1600)} L${f1(T.sunX + Math.cos(a * Math.PI / 180) * 1600 + 36)} ${f1(T.sunY + Math.sin(a * Math.PI / 180) * 1600)} Z`, fill: T.sun, opacity: 0.09 }, rays); }
    const sunDisc = el("circle", { cx: T.sunX, cy: T.sunY + 120, r: 72, fill: T.sun, opacity: T === TIMES.dawn ? 1 : 0 }, L.sky);
    const cl = [cloud(L.sky, 260, 900, 420, T.cloud, T.cloudLit, 16, 0.7), cloud(L.sky, 860, 760, 380, T.cloud, T.cloudLit, 17, 0.6)];
    haze(L.far, svg, T.haze, 1170, 260, 0.6);
    ridge(L.far, 1225, 60, 37, T.far, 260);
    houses(L.far, 520, W + 200, 1240, 50, 110, 39, mix(T.far, T.mid, 0.35), { merlon: 8, winChance: 0.45, litChance: 0.6, win: 4, winGap: 36, lamp: T.lamp });
    minaret(L.far, 700, 1245, 300, mix(T.far, T.mid, 0.45));
    haze(L.far, svg, T.haze, 1245, 90, 0.5);
    const mp = [palm(L.mid, 90, 1330, 380, T.mid, T.mid, 301, 0.2), palm(L.mid, 980, 1320, 330, T.mid, T.mid, 302, -0.25)];
    ridge(L.mid, 1320, 30, 41, T.mid, 200);
    groundShade(L.near, svg, T, 1360);
    const mist = haze(L.near, svg, T.haze, 1380, 140, 0.35);
    // the long shadows: dark tapering shapes from the left edge toward the figure
    const sh = [];
    for (let i = 0; i < 4; i++) sh.push(el("path", { d: "", fill: "#05060C", opacity: 0 }, L.near));
    const bl = birds(L.sky, 5, 71, "#2A2236", 700, 1000);
    return {
      spot: { x: 700, y: base + 40, s: 1, face: -1, lift: true },
      tick(t, ev, _h, mode) {
        for (const s of st) s.s.setAttribute("opacity", (s.base * (0.6 + 0.4 * Math.sin(t * s.sp + s.ph))).toFixed(2));
        cl[0].setAttribute("transform", `translate(${f1(t * 6)} 0)`); cl[1].setAttribute("transform", `translate(${f1(-t * 5)} 0)`);
        for (const p of mp) p.crown.setAttribute("transform", `rotate(${f1(Math.sin(t * 0.9 + p.ph) * p.amp)})`);
        mist.setAttribute("transform", `translate(${f1(Math.sin(t * 0.3) * 60)} 0)`);
        const dawn = ease(ev.dawn || 0), reach = ease(ev.shadows == null ? 1 : ev.shadows);
        sh.forEach((e, i) => {
          const y = base + 10 + i * 46, len = (640 + i * 40) * reach * (1 - dawn * 0.85), w = 26 + i * 10;
          e.setAttribute("d", `M-200 ${f1(y - w)} L${f1(-200 + len)} ${f1(y - 4)} Q${f1(-180 + len)} ${f1(y)} ${f1(-200 + len)} ${f1(y + 4)} L-200 ${f1(y + w)} Z`);
          e.setAttribute("opacity", (0.55 * (1 - dawn)).toFixed(3));
        });
        if (mode === "dawn") { const cy = T.sunY + 120 - 230 * dawn; sunDisc.setAttribute("cy", f1(cy)); rays.setAttribute("opacity", (dawn * 0.95).toFixed(3)); rays.setAttribute("transform", `translate(0 ${f1(cy - T.sunY)}) rotate(${f1(Math.sin(t * 0.3) * 3)} ${T.sunX} ${T.sunY})`); tickBirds(bl, t); }
        glow.setAttribute("opacity", "1");
      },
    };
  };


  // ===== v2 places: new scenes, same light, same hand =====
  // the lay cycle: shared by the place (the brick) and the figure (the pose). One brick every PERIOD seconds from t0.
  const LAY = { period: 2.6, start: 0.15 };
  function layCycle(t, t0) { const x = (t - (t0 || 0) - LAY.start) / LAY.period; return { c: Math.max(0, Math.floor(x)), p: x < 0 ? 0 : x - Math.floor(x) }; }

  // بناء جدار طين في الظهر: a half-built mud-brick wall, a palm-trunk scaffold, a pile of bricks; he lays one brick after another
  PLACES.build = function (L, T, svg, o) {
    const base = 1600;
    const glow = sky(L.sky, T, svg);
    el("circle", { cx: T.sunX, cy: T.sunY, r: 60, fill: T.sun }, L.sky);
    const cl = [cloud(L.sky, 780, 700, 380, T.cloud, T.cloudLit, 41, 0.85), cloud(L.sky, 200, 1000, 300, T.cloud, null, 42, 0.6)];
    haze(L.far, svg, T.haze, 1180, 220, 0.6);
    ridge(L.far, 1225, 45, 43, T.far, 240);
    houses(L.far, -200, W + 200, 1250, 50, 120, 44, mix(T.far, T.wall, 0.4), { merlon: 9, win: 5, winGap: 44, winChance: 0.5, litChance: 0, shade: 0.08 });
    minaret(L.far, 180, 1255, 300, mix(T.far, T.mid, 0.3));
    haze(L.far, svg, T.haze, 1255, 80, 0.5);
    const mp = [palm(L.mid, 80, 1330, 420, "#8A6A48", mix(T.mid, "#5E7A50", 0.5), 401, 0.2)];
    groundShade(L.mid, svg, T, 1300);
    const rg = rng(45);
    for (let i = 0; i < 30; i++) { const x = rg() * W, y = 1320 + rg() * 520; el("ellipse", { cx: f1(x), cy: f1(y), rx: f1(6 + rg() * 14), ry: f1(2 + rg() * 3), fill: "#000", opacity: 0.06 }, L.mid); }
    // the wall: stepped top (the courses he has not laid yet), mud plaster, brick joints
    const wx = 600, steps = [[wx, 1150], [800, 1150], [800, 1080], [960, 1080], [960, 1010], [W + 300, 1010]];
    const wg = G(L.near);
    el("ellipse", { cx: 900, cy: base + 10, rx: 460, ry: 30, fill: "#000", opacity: 0.12 }, wg);
    el("path", { d: `M${wx} ${base} ` + steps.map((p) => `L${p[0]} ${p[1]}`).join(" ") + ` L${W + 300} ${base} Z`, fill: linear(svg, [[0, T.wall], [1, T.wallDark]], 0, 0, 0, 1) }, wg);
    el("path", { d: `M${wx} ${base} L${wx} 1150 L${wx + 26} 1150 L${wx + 26} ${base} Z`, fill: T.wallDark, opacity: 0.8 }, wg);
    for (let row = 0; row * 36 + 1150 < base; row++) {
      const y = 1150 + row * 36;
      el("path", { d: `M${wx} ${y} L${W + 300} ${y}`, stroke: T.wallDark, "stroke-width": 3, opacity: 0.5 }, wg);
      for (let x = wx + (row % 2 ? 0 : 36); x < W + 300; x += 72) el("path", { d: `M${x} ${y} l0 36`, stroke: T.wallDark, "stroke-width": 3, opacity: 0.4 }, wg);
    }
    for (const [x0, x1, y0, y1] of [[800, 960, 1080, 1150], [960, W + 300, 1010, 1150]]) for (let y = y0; y < y1; y += 36) { el("path", { d: `M${x0} ${y} L${x1} ${y}`, stroke: T.wallDark, "stroke-width": 3, opacity: 0.5 }, wg); for (let x = x0 + ((y / 36) % 2 ? 0 : 36); x < x1; x += 72) el("path", { d: `M${x} ${y} l0 36`, stroke: T.wallDark, "stroke-width": 3, opacity: 0.4 }, wg); }
    el("path", { d: `M${wx} 1150 L800 1150 L800 1080 L960 1080 L960 1010 L${W + 300} 1010`, fill: "none", stroke: T.rim, "stroke-width": 4, opacity: 0.6 }, wg);
    // the scaffold: two palm trunks and a crossbar, rope lashings
    for (const [x0, x1, top] of [[860, 850, 880], [1040, 1050, 840]]) el("path", { d: `M${x0 - 9} ${base} L${x1 - 7} ${top} L${x1 + 7} ${top} L${x0 + 9} ${base} Z`, fill: "#7A5634" }, wg);
    el("path", { d: "M830 930 L1080 915", stroke: "#6A4A2C", "stroke-width": 16, "stroke-linecap": "round" }, wg);
    for (const x of [852, 1046]) el("path", { d: `M${x - 10} 918 l20 14 M${x - 10} 932 l20 -14`, stroke: "#C8A46A", "stroke-width": 4 }, wg);
    // the bricks: one course being laid on the first step, the pile at his feet
    const brick = (g, x, y, op) => { const b = G(g, { transform: `translate(${x} ${y})`, opacity: op == null ? 1 : op }); el("rect", { x: -33, y: -17, width: 66, height: 34, rx: 3, fill: "#B98A5C" }, b); el("rect", { x: -33, y: -17, width: 66, height: 8, rx: 3, fill: "#D8AE7E" }, b); el("path", { d: "M-24 6 L-2 4 M8 -2 L26 0", stroke: "#8A6040", "stroke-width": 2.5 }, b); return b; };
    const slots = [[637, 1133], [705, 1133], [770, 1133]].map(([x, y]) => brick(wg, x, y, 0));
    const pg = G(L.near);
    const px = 545, py = base - 6;
    el("ellipse", { cx: px, cy: py + 8, rx: 110, ry: 16, fill: "#000", opacity: 0.16 }, pg);
    for (let row = 0; row < 4; row++) for (let k = 0; k < 3 - (row > 1 ? 1 : 0); k++) brick(pg, px - 66 + k * 68 + (row % 2) * 34, py - 17 - row * 34);
    const topBrick = brick(pg, px - 32 + 34, py - 17 - 4 * 34);
    const held = brick(L.weather, 0, 0, 0);
    const dust = [];
    const rd = rng(46);
    for (let i = 0; i < 9; i++) dust.push({ e: el("circle", { r: 10, fill: "#F3E2C4", opacity: 0 }, L.weather), a: rd() * Math.PI * 2, sp: 30 + rd() * 50, r: 10 + rd() * 16 });
    const mt = motes(L.weather, 18, 47, "#FFF6D8", [0, 800, W, 1600]);
    const bl = birds(L.sky, 3, 48, "#4A5A6A", 600, 860);
    return {
      spot: { x: 400, y: base, s: 1.12, face: 1 },
      tick(t, ev, hands) {
        cl[0].setAttribute("transform", `translate(${f1(-t * 6)} 0)`); cl[1].setAttribute("transform", `translate(${f1(t * 4)} 0)`);
        for (const p of mp) p.crown.setAttribute("transform", `rotate(${f1(Math.sin(t * 0.9 + p.ph) * p.amp)})`);
        tickBirds(bl, t); tickMotes(mt, t, 0.7);
        const { c, p } = layCycle(t, o.t0);
        // laid bricks: one per finished cycle (and the one landing now)
        slots.forEach((s, i) => s.setAttribute("opacity", i < c || (i === c && p >= 0.62) ? 1 : 0));
        topBrick.setAttribute("opacity", p < 0.2 || c >= slots.length ? 1 : 0);
        let hx = null, hy = null;
        if (c < slots.length && p >= 0.2 && p < 0.62 && hands) { hx = hands[0] + 22; hy = hands[1] - 18; }
        else if (c < slots.length && p >= 0.62 && p < 0.7 && hands) { const k = ease((p - 0.62) / 0.08); const [sx, sy] = [[637, 1133], [705, 1133], [770, 1133]][c]; hx = hands[0] + 22 + (sx - hands[0] - 22) * k; hy = hands[1] - 18 + (sy - hands[1] + 18) * k; }
        held.setAttribute("opacity", hx != null ? 1 : 0);
        if (hx != null) held.setAttribute("transform", `translate(${f1(hx)} ${f1(hy)})`);
        // a puff of dust where the brick lands
        const dp = p >= 0.62 && c < slots.length ? (p - 0.62) / 0.3 : 1, [dx, dy] = [[637, 1133], [705, 1133], [770, 1133]][Math.min(c, 2)];
        for (const d of dust) { const k = clamp(dp, 0, 1); d.e.setAttribute("cx", f1(dx + Math.cos(d.a) * d.sp * k * 1.4)); d.e.setAttribute("cy", f1(dy + 10 - Math.abs(Math.sin(d.a)) * d.sp * k)); d.e.setAttribute("r", f1(d.r * (0.6 + k))); d.e.setAttribute("opacity", (dp < 1 ? 0.55 * (1 - k) : 0).toFixed(2)); }
        glow.setAttribute("opacity", "1");
      },
    };
  };

  // واحة العصر: a tall palm and a young palm, both carrying dates; he rests his hand on the young one; the dates glow
  PLACES.oasis = function (L, T, svg, o) {
    const base = 1560;
    const glow = sky(L.sky, T, svg);
    el("circle", { cx: T.sunX, cy: T.sunY, r: 70, fill: mix(T.sun, "#FFFFFF", 0.3) }, L.sky);
    const cl = [cloud(L.sky, 260, 820, 360, T.cloud, T.cloudLit, 51, 0.7)];
    haze(L.far, svg, T.haze, 1200, 260, 0.6);
    const farPalms = [];
    for (let i = 0; i < 10; i++) farPalms.push(palm(L.far, -40 + i * 125 + (i % 2) * 30, 1265, 180 + (i % 3) * 50, mix(T.far, T.haze, 0.2), mix(T.far, T.haze, 0.2), 500 + i, i % 2 ? 0.15 : -0.12));
    haze(L.far, svg, T.haze, 1265, 90, 0.55);
    groundShade(L.mid, svg, T, 1260);
    el("path", { d: "M-300 1380 Q300 1340 600 1370 T1380 1350 L1380 1420 L-300 1440 Z", fill: "#8A9A5A", opacity: 0.45 }, L.mid);
    const rg = rng(52);
    for (let i = 0; i < 45; i++) { const x = rg() * W, y = 1370 + rg() * 420, h = 10 + rg() * 20; el("path", { d: `M${f1(x)} ${f1(y)} l-6 ${f1(-h)} M${f1(x)} ${f1(y)} l2 ${f1(-h * 1.2)} M${f1(x)} ${f1(y)} l8 ${f1(-h * 0.9)}`, stroke: mix(T.mid, "#4E6A30", 0.5), "stroke-width": 3, "stroke-linecap": "round" }, L.mid); }
    // long shadows toward the left (the sun is low on the right)
    el("path", { d: `M300 ${base} L-260 ${base + 70} L-260 ${base + 110} L312 ${base + 14} Z`, fill: "#3A2418", opacity: 0.3 }, L.near);
    el("path", { d: `M830 ${base} L560 ${base + 46} L560 ${base + 66} L838 ${base + 12} Z`, fill: "#3A2418", opacity: 0.3 }, L.near);
    const dark = mix(T.near, "#000000", 0.15);
    const tall = palm(L.near, 300, base, 860, "#6E4A32", dark, 601, 0.12);
    const young = palm(L.near, 830, base, 330, "#7A5436", mix(T.near, "#3A5A2A", 0.25), 602, -0.05);
    // date bunches hang from each crown; a glow behind them for the event
    const bunches = [];
    for (const [P, s] of [[tall, 1.25], [young, 0.8]]) for (const sx of [-1, 1]) {
      const bg = G(P.crown, { transform: `translate(${f1(sx * 30 * s)} ${f1(20 * s)}) scale(${s})` });
      const gl = el("circle", { cx: 0, cy: 50, r: 70, fill: radial(svg, [[0, "#FFD58C", 0.9], [1, "#FFD58C", 0]], 0, 50, 70), opacity: 0 }, bg);
      el("path", { d: "M0 -14 Q4 10 0 22", stroke: "#C98A3A", "stroke-width": 4, fill: "none" }, bg);
      const dots = [];
      for (let j = 0; j < 24; j++) { const rr = j / 24, a = j * 2.4; dots.push(el("ellipse", { cx: f1(Math.cos(a) * 24 * (1 - rr * 0.55)), cy: f1(22 + rr * 86 + Math.sin(a) * 5), rx: 6.5, ry: 8, fill: "#D9772E", stroke: "#7A3A14", "stroke-opacity": 0.35, "stroke-width": 1.5 }, bg)); }
      bunches.push({ gl, dots, ph: bunches.length });
    }
    const bl = birds(L.sky, 5, 53, "#5F3F2D", 700, 950);
    const mt = motes(L.weather, 30, 54, "#FFE2A8", [0, 700, W, 1700]);
    return {
      spot: { x: 600, y: base + 8, s: 1.12, face: 1, reach: [790, 1260] },
      tick(t, ev) {
        cl[0].setAttribute("transform", `translate(${f1(t * 5)} 0)`);
        for (const p of farPalms) p.crown.setAttribute("transform", `rotate(${f1(Math.sin(t * 1.1 + p.ph) * p.amp * 0.6)})`);
        tall.crown.setAttribute("transform", `rotate(${f1(Math.sin(t * 0.8 + tall.ph) * tall.amp * 0.7)})`);
        young.crown.setAttribute("transform", `rotate(${f1(Math.sin(t * 1.1 + young.ph) * young.amp)})`);
        const k = ease(ev.dates || 0);
        for (const b of bunches) { b.gl.setAttribute("opacity", (k * (0.75 + 0.25 * Math.sin(t * 3 + b.ph))).toFixed(2)); b.dots.forEach((d, j) => d.setAttribute("fill", mix("#D9772E", "#FFC060", k * (0.5 + 0.5 * Math.sin(t * 4 + j))))); }
        tickBirds(bl, t); tickMotes(mt, t, 0.6 + 0.6 * k);
        glow.setAttribute("opacity", (0.95 + 0.05 * Math.sin(t * 0.7)).toFixed(3));
      },
    };
  };

  // فلج ومزرعة في الصبح: mountains, a mud tower, green plots, a falaj running down to the front; he plants a seedling
  PLACES.falaj = function (L, T, svg, o) {
    const base = 1640;
    const glow = sky(L.sky, T, svg);
    el("circle", { cx: T.sunX + 560, cy: T.sunY - 40, r: 54, fill: T.sun }, L.sky);
    const cl = [cloud(L.sky, 300, 640, 340, T.cloud, T.cloudLit, 61, 0.85), cloud(L.sky, 900, 860, 260, T.cloud, null, 62, 0.6)];
    ridge(L.far, 1180, 260, 63, mix(T.far, "#8FA6B8", 0.5), 200, true);
    ridge(L.far, 1230, 150, 64, mix(T.far, "#7A92A0", 0.4), 170, true);
    haze(L.far, svg, T.haze, 1230, 140, 0.55);
    const tw = G(L.far);
    el("rect", { x: 150, y: 1140, width: 56, height: 120, fill: T.wall }, tw);
    for (let x = 150; x < 206; x += 14) el("path", { d: `M${x} 1141 l7 -14 l7 14 Z`, fill: T.wall }, tw);
    el("rect", { x: 172, y: 1170, width: 10, height: 16, fill: "#000", opacity: 0.35 }, tw);
    const fp = [];
    for (let i = 0; i < 7; i++) fp.push(palm(L.mid, 380 + i * 110 + (i % 2) * 20, 1290, 150 + (i % 3) * 50, "#7A6A50", "#5E7A50", 700 + i, i % 2 ? 0.15 : -0.1));
    groundShade(L.mid, svg, T, 1280);
    el("path", { d: "M-300 1320 L470 1300 L430 1440 L-300 1460 Z", fill: "#7E9F5A" }, L.mid);
    el("path", { d: "M650 1300 L1380 1310 L1380 1470 L700 1450 Z", fill: "#6C8F4C" }, L.mid);
    const rg = rng(65);
    for (let i = 0; i < 70; i++) { const x = -100 + rg() * 1300, y = 1310 + rg() * 140; if (x < 440 || x > 690) el("path", { d: `M${f1(x)} ${f1(y)} l-5 -16 M${f1(x)} ${f1(y)} l6 -14`, stroke: "#4E7038", "stroke-width": 3 }, L.mid); }
    // the falaj: a mud channel from the back to the front, water running in it
    const cg = G(L.near);
    const bank = "M520 1290 Q500 1430 420 1570 Q360 1690 300 1960 L440 1960 Q480 1720 530 1590 Q600 1430 572 1290 Z";
    el("path", { d: bank, fill: "#9C7650" }, cg);
    el("path", { d: "M534 1290 Q514 1430 440 1570 Q384 1690 330 1960 L410 1960 Q452 1720 510 1590 Q580 1430 558 1290 Z", fill: linear(svg, [[0, "#A8D2E6"], [1, "#4E8FB0"]], 0, 0, 0, 1) }, cg);
    const flow = el("path", { d: "M546 1290 Q526 1430 462 1570 Q410 1690 370 1960", fill: "none", stroke: "#FFFFFF", "stroke-width": 5, "stroke-dasharray": "14 46", "stroke-linecap": "round", opacity: 0.7 }, cg);
    const flow2 = el("path", { d: "M540 1290 Q518 1430 450 1570 Q396 1690 352 1960", fill: "none", stroke: "#DDF0FA", "stroke-width": 3, "stroke-dasharray": "8 60", "stroke-linecap": "round", opacity: 0.6 }, cg);
    // a small cut from the channel to the seedling's basin; the water reaches it on «sprout»
    const sx = 566, sy = base - 6;
    el("path", { d: `M478 1560 Q${sx - 10} ${sy - 30} ${sx} ${sy - 8}`, stroke: "#7A5634", "stroke-width": 16, fill: "none", "stroke-linecap": "round" }, cg);
    const cut = el("path", { d: `M478 1560 Q${sx - 10} ${sy - 30} ${sx} ${sy - 8}`, stroke: "#6FB6D6", "stroke-width": 8, fill: "none", "stroke-linecap": "round", "stroke-dasharray": "200", "stroke-dashoffset": "200" }, cg);
    el("ellipse", { cx: sx, cy: sy, rx: 70, ry: 16, fill: "#7A5634" }, cg);
    const basin = el("ellipse", { cx: sx, cy: sy, rx: 56, ry: 10, fill: "#6FB6D6", opacity: 0 }, cg);
    // the seedling: a stem, two leaves, a new leaf that opens
    const sd = G(cg, { transform: `translate(${sx} ${sy - 4})` });
    const halo = el("circle", { cx: 0, cy: -70, r: 90, fill: radial(svg, [[0, "#F2C46D", 0.55], [1, "#F2C46D", 0]], sx, sy - 74, 90), opacity: 0 }, sd);
    halo.setAttribute("fill", radial(svg, [[0, "#F2C46D", 0.55], [1, "#F2C46D", 0]], 0, -70, 90));
    const stem = el("path", { d: "M0 0 L0 -96", stroke: "#4E7038", "stroke-width": 8, "stroke-linecap": "round" }, sd);
    el("path", { d: "M0 -40 Q-56 -60 -70 -100 Q-14 -92 0 -50 Z", fill: "#6FAE4A" }, sd);
    el("path", { d: "M0 -56 Q54 -84 76 -112 Q66 -60 2 -64 Z", fill: "#5E9E3C" }, sd);
    const leaf = el("path", { d: "M0 -94 Q-16 -130 0 -160 Q18 -128 2 -94 Z", fill: "#8CCB5A" }, sd);
    const bl = birds(L.sky, 4, 66, "#3E4A52", 620, 880);
    const mt = motes(L.weather, 20, 67, "#FFF6D8", [0, 900, W, 1700]);
    return {
      spot: { x: 800, y: base - 104, s: 1.05, face: -1, seat: true, drop: 104 },
      tick(t, ev) {
        cl[0].setAttribute("transform", `translate(${f1(-t * 6)} 0)`); cl[1].setAttribute("transform", `translate(${f1(t * 4)} 0)`);
        for (const p of fp) p.crown.setAttribute("transform", `rotate(${f1(Math.sin(t * 1.0 + p.ph) * p.amp * 0.7)})`);
        flow.setAttribute("stroke-dashoffset", f1(-t * 160)); flow2.setAttribute("stroke-dashoffset", f1(-t * 210));
        const k = ease(ev.sprout || 0), w = ease(clamp((ev.sprout || 0) * 1.6, 0, 1));
        cut.setAttribute("stroke-dashoffset", f1(200 * (1 - w)));
        basin.setAttribute("opacity", (0.85 * ease(clamp((ev.sprout || 0) * 2 - 0.5, 0, 1))).toFixed(2));
        leaf.setAttribute("transform", `translate(0 ${f1(-94)}) scale(${(0.15 + 0.85 * k).toFixed(3)}) translate(0 ${f1(94)})`);
        stem.setAttribute("d", `M0 0 L0 ${f1(-80 - 16 * k)}`);
        halo.setAttribute("opacity", (k * (1 - 0.6 * clamp((ev.sprout || 0) - 0.6, 0, 1))).toFixed(2));
        sd.setAttribute("transform", `translate(${sx} ${sy - 4}) rotate(${f1(Math.sin(t * 1.7) * 2)})`);
        tickBirds(bl, t); tickMotes(mt, t, 0.6);
        glow.setAttribute("opacity", "1");
      },
    };
  };

  // كثيب قبل الفجر: a high dune, a long lit face and a shade face; he climbs to the crest; the sun breaks behind it
  PLACES.dune = function (L, T, svg, o) {
    const glow = sky(L.sky, T, svg);
    const st = stars(L.sky, T, 71, 80);
    const rays = G(L.sky, { opacity: 0 });
    for (let i = 0; i < 12; i++) { const a = -180 + (i + 0.5) * 15; el("path", { d: `M${T.sunX} ${T.sunY} L${f1(T.sunX + Math.cos(a * Math.PI / 180) * 1700 - 40)} ${f1(T.sunY + Math.sin(a * Math.PI / 180) * 1700)} L${f1(T.sunX + Math.cos(a * Math.PI / 180) * 1700 + 40)} ${f1(T.sunY + Math.sin(a * Math.PI / 180) * 1700)} Z`, fill: T.sun, opacity: 0.08 }, rays); }
    const sunDisc = el("circle", { cx: 760, cy: 1440, r: 80, fill: mix(T.sun, "#FFE2B0", 0.5), opacity: T === TIMES.dawn ? 1 : 0 }, L.sky);
    const cl = [cloud(L.sky, 280, 860, 400, T.cloud, T.cloudLit, 72, 0.55)];
    el("path", { d: "M-300 1330 Q200 1250 420 1310 T860 1280 T1380 1310 L1380 1600 L-300 1500 Z", fill: mix(T.far, T.haze, 0.25) }, L.far);
    haze(L.far, svg, T.haze, 1340, 120, 0.4);
    el("path", { d: "M-300 1420 Q260 1350 520 1400 T1380 1390 L1380 1700 L-300 1700 Z", fill: T.mid }, L.mid);
    // the big dune
    const cx = 640, cy = 1400;
    const ridgeD = `M-300 1770 Q260 1530 ${cx - 40} ${cy + 6} Q${cx} ${cy - 4} ${cx + 30} ${cy + 2} Q${cx + 300} ${cy + 70} 1380 1460`;
    el("path", { d: `${ridgeD} L1380 2100 L-300 2100 Z`, fill: linear(svg, [[0, mix(T.ground[0], T.rim, 0.45)], [1, T.ground[1]]], 0, 0, 0, 1) }, L.near);
    el("path", { d: `M-300 1770 Q260 1530 ${cx - 40} ${cy + 6} Q${cx} ${cy - 4} ${cx + 30} ${cy + 2} Q${cx - 10} ${cy + 180} ${cx - 120} ${cy + 330} Q${cx - 260} ${cy + 520} ${cx - 240} 2100 L-300 2100 Z`, fill: linear(svg, [[0, mix(T.ground[0], T.near, 0.35)], [1, mix(T.ground[1], T.near, 0.5)]], 0, 0, 0, 1) }, L.near);
    el("path", { d: ridgeD, fill: "none", stroke: T.rim, "stroke-width": 5, opacity: 0.7 }, L.near);
    for (let k = 0; k < 12; k++) el("path", { d: `M${cx + 30 + k * 44} ${1590 + k * 34} q40 -10 80 -2`, stroke: T.rim, "stroke-width": 3, opacity: 0.2, fill: "none" }, L.near);
    // the climb follows the ridge from the lower left to the crest (a quadratic: P0, C, P1)
    const P0 = [-300, 1770], C = [260, 1530], P1 = [cx - 40, cy + 6];
    const at = (u) => [(1 - u) * (1 - u) * P0[0] + 2 * (1 - u) * u * C[0] + u * u * P1[0], (1 - u) * (1 - u) * P0[1] + 2 * (1 - u) * u * C[1] + u * u * P1[1]];
    const U0 = 0.62;
    const prints = [];
    for (let k = 0; k < 16; k++) { const u = U0 * 0.85 + (1 - U0 * 0.85) * (k / 16), p = at(u); prints.push({ u, e: el("ellipse", { cx: f1(p[0] + (k % 2) * 10 - 5), cy: f1(p[1] + 6 + (k % 2) * 4), rx: 8, ry: 3, fill: "#1A1626", opacity: 0 }, L.near) }); }
    // sand streaming off the crest in the wind
    const sand = [];
    const rs = rng(73);
    for (let i = 0; i < 36; i++) sand.push({ e: el("path", { d: "", stroke: mix(T.rim, "#FFFFFF", 0.2), "stroke-width": f1(1.5 + rs() * 2), "stroke-linecap": "round", fill: "none", opacity: 0 }, L.weather), ph: rs(), sp: 0.5 + rs() * 0.7, dy: rs() * 50 });
    const bl = birds(L.sky, 5, 74, "#2A2236", 760, 1000);
    return {
      spot: { x: cx - 30, y: cy + 4, s: 0.72, face: 1, path: (u) => at(U0 + (1 - U0) * u) },
      tick(t, ev, _h, mode, figU) {
        for (const s of st) s.s.setAttribute("opacity", (s.base * (1 - 0.8 * (ev.dawn || 0)) * (0.6 + 0.4 * Math.sin(t * s.sp + s.ph))).toFixed(2));
        cl[0].setAttribute("transform", `translate(${f1(t * 5)} 0)`);
        const dawn = ease(ev.dawn || 0);
        if (mode === "dawn") { const y = 1440 - 190 * dawn; sunDisc.setAttribute("cy", f1(y)); rays.setAttribute("opacity", (dawn * 0.95).toFixed(3)); rays.setAttribute("transform", `translate(${f1(760 - T.sunX)} ${f1(y - T.sunY)}) rotate(${f1(Math.sin(t * 0.3) * 3)} ${T.sunX} ${T.sunY})`); tickBirds(bl, t); }
        const fu = figU == null ? 1 : figU;
        for (const p of prints) p.e.setAttribute("opacity", ((U0 + (1 - U0) * fu) > p.u + 0.01 ? 0.5 : 0).toFixed(2));
        for (const s of sand) { const u = (t * s.sp + s.ph) % 1, x = cx + 20 + u * 420, y = cy + 4 + u * 60 - s.dy * u - Math.sin(u * 3) * 10; s.e.setAttribute("d", `M${f1(x)} ${f1(y)} l${f1(26 + 30 * u)} ${f1(2 - 6 * u)}`); s.e.setAttribute("opacity", (Math.sin(u * Math.PI) * 0.45).toFixed(2)); }
        glow.setAttribute("opacity", "1");
      },
    };
  };

  // build one place in one light, into a fresh group with its five layers
  function place(root, opt) {
    const T = TIMES[opt.time] || TIMES.night;
    const svg = root.ownerSVGElement || root;
    const g = G(root, { "data-place": opt.place + "-" + opt.time });
    const L = { sky: G(g), far: G(g), mid: G(g), near: G(g), actors: null, weather: null };
    L.actors = G(g); L.weather = G(g);
    const P = (PLACES[opt.place] || PLACES.plain)(L, T, svg, opt);
    P.g = g; P.T = T;
    P.layers = [{ g: L.sky, p: 0.25 }, { g: L.far, p: 0.55 }, { g: L.mid, p: 0.8 }, { g: L.near, p: 1 }, { g: L.actors, p: 1 }, { g: L.weather, p: 1.15 }];
    P.actors = L.actors;
    return P;
  }

  window.World = { place, TIMES, PLACES: Object.keys(PLACES), mix, rng, W, H, linear, radial, el, layCycle };
})();
