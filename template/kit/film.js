/* «تذكير خام»: the film. Draws one frame from time alone, from the plan scripts/build.mjs wrote into window.FILM.
 *   Film.mount(svg, textEl, sourceEl); Film.layout(); Film.renderAt(t);
 *
 * One scene per phrase: its place in its light, the figure doing the scene's action, a slow push, the phrase on top
 * (whole and faint, each word lit on its time in the voice, the gold words staying gold), the events on their words,
 * and a cross-dissolve to the next scene in the pause. Then the source card over the last scene.
 * A verse is shown whole and still: no word-by-word light, no gold.
 */
(function () {
  "use strict";
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const NS = "http://www.w3.org/2000/svg";
  const XF = 0.22; // half the cross-dissolve between scenes, seconds
  const EV_DUR = { dates: 1.2, sprout: 1.4, clouds: 1.3, rain: 0.9, wind: 0.7, lightning: 0.5, dawn: 2.3, lanterns: 0, sun: 1.1, glint: 1.0, give: 0.7, lift: 1.4, shadows: 1.3 };
  let D, svg, textEl, sourceEl, scenes = [];

  function mount(svgEl, tEl, sEl) {
    D = window.FILM; svg = svgEl; textEl = tEl; sourceEl = sEl;
    D.scenes.forEach((S, i) => {
      const g = document.createElementNS(NS, "g"); svg.appendChild(g);
      const A = World.place(g, { place: S.place, time: S.time, idx: i, t0: S.t0, t1: S.t1 });
      const B = S.dawnTo ? World.place(g, { place: S.place, time: S.dawnTo, idx: i, t0: S.t0, t1: S.t1 }) : null;
      const top = document.createElementNS(NS, "g"); g.appendChild(top);
      const fig = D.figure !== "none" && S.action !== "none" ? Figure.create(B ? top : A.actors, D.figure) : null;
      const layers = B ? A.layers.concat(B.layers).concat([{ g: top, p: 1 }]) : A.layers;
      // the phrase on top
      const box = document.createElement("div"); box.className = "line"; box.dir = "rtl";
      const ar = document.createElement("div"); ar.className = "ar";
      ar.innerHTML = S.words.map((w, k) => `<span data-k="${k}" class="${w.gold ? "gold" : ""}">${esc(w.text)}</span>`).join(" ");
      box.appendChild(ar);
      let en = null;
      if (D.bilingual && S.en) { en = document.createElement("div"); en.className = "en"; en.dir = "ltr"; en.textContent = S.en; box.appendChild(en); }
      textEl.appendChild(box);
      const ev = (S.events || []).map((e) => ({ ...e, dur: e.dur != null ? e.dur : EV_DUR[e.type] != null ? EV_DUR[e.type] : 1 }));
      scenes.push({ S, g, A, B, top, fig, layers, box, ar, en, spans: [...ar.children], ev });
    });
    if (D.source) {
      sourceEl.innerHTML = D.source.lines.map((l, i) => `<div class="src${i === D.source.lines.length - 1 ? " gold" : ""}" dir="rtl">${esc(l)}</div>` +
        (D.bilingual && D.source.en && D.source.en[i] ? `<div class="src-en" dir="ltr">${esc(D.source.en[i])}</div>` : "") + (i === 0 && D.source.lines.length > 1 ? `<div class="rule"><i></i><b></b><i></i></div>` : "")).join("");
    }
  }

  // fit each phrase into two lines at most, as big as it goes
  function layout() {
    for (const sc of scenes) {
      let size = Math.round((D.size || 1) * (sc.S.words.length > 5 ? 84 : 96));
      for (; size >= 56; size -= 4) {
        sc.ar.style.fontSize = size + "px";
        const tops = new Set(sc.spans.map((s) => Math.round(s.offsetTop / 10)));
        if (tops.size <= 2) break;
      }
      if (sc.en) {
        let es = 46; sc.en.style.fontSize = es + "px";
        while (sc.en.offsetHeight > es * 1.3 * 2 + 4 && es > 32) { es -= 2; sc.en.style.fontSize = es + "px"; }
      }
    }
  }

  function evAt(sc, t) {
    const o = { k: sc.S.weather || 1 };
    for (const e of sc.ev) {
      if (e.type === "lanterns") { o.lanterns = clamp((t - e.at) / Math.max(0.5, e.span || 2), 0, 1); continue; }
      o[e.type] = clamp((t - e.at) / e.dur, 0, 1);
      if (e.type === "sun") o.sunAt = e.at;
    }
    return o;
  }

  function figState(sc, t, ev, P) {
    const S = sc.S, sp = P.spot, u = clamp((t - S.t0) / Math.max(0.5, S.t1 - S.t0), 0, 1);
    const o = { x: sp.x, y: sp.y, face: sp.face, kind: D.figure, ev, wind: ev.wind != null ? 0.4 + 0.6 * ev.wind : S.place === "road" ? 0.4 : 0 };
    const lightX = S.place === "doorstep" ? sp.x + 120 : P.T.sunX;
    o.rimSide = Math.sign(lightX - sp.x || 1) * sp.face;
    let mode = S.action || "stand";
    if (mode === "sit") { o.drop = sp.drop || 70; if (!sp.seat) { o.drop = 0; mode = "stand"; } }
    if (mode === "walk") { o.walkFrom = sp.x - 150 * sp.face; o.walkTo = sp.x + 150 * sp.face; }
    if (mode === "carry") { o.walkFrom = sp.x - 120 * sp.face; o.walkTo = sp.x + 220 * sp.face; }
    if (mode === "give") {
      const gAt = (sc.ev.find((e) => e.type === "give") || { at: S.t0 + (S.t1 - S.t0) * 0.55 }).at;
      const to = sp.walkTo != null ? sp.walkTo : sp.x + 220 * sp.face, wu = clamp((t - S.t0 + 0.3) / Math.max(0.4, gAt - 0.25 - S.t0 + 0.3), 0, 1);
      if (t < gAt - 0.25) { mode = "walk"; o.walkFrom = sp.x; o.walkTo = to; o.walkU = ease(wu); }
      else { o.x = to; o.giveK = clamp((t - gAt + 0.25) / 0.7, 0, 1); }
    }
    if (mode === "lay") { const lc = World.layCycle(t, S.t0); o.layP = lc.p; o.layDone = lc.c >= 3; }
    if (mode === "plant") o.drop = sp.drop || 104;
    if (mode === "climb" && sp.path) {
      const dAt = (sc.ev.find((e) => e.type === "dawn") || { at: S.t1 - 1 }).at, arrive = Math.max(S.t0 + 0.6, dAt - 0.35);
      const cu = ease(clamp((t - S.t0 + 0.2) / (arrive - S.t0 + 0.2), 0, 1)), p = sp.path(cu);
      o.x = p[0]; o.y = p[1]; o.arrived = cu >= 1; o.liftK = ev.dawn != null ? clamp(ev.dawn * 1.25 - 0.1, 0, 1) : 0; sc.figU = cu;
    }
    if (mode === "lift") o.liftK = ev.dawn != null ? clamp(ev.dawn * 1.25 - 0.1, 0, 1) : ev.lift || 0;
    const st = Figure.stateAt(mode, u, t, o);
    st.light = sc.B ? Figure.lightOf(S.time, S.dawnTo, ease(ev.dawn || 0)) : Figure.lightOf(S.time);
    if (S.place === "souq") { const k = (1 - ease(ev.sun || 0)) * 0.42; for (const key of ["cloth", "skin", "shade", "rim"]) st.light[key] = World.mix(st.light[key], "#6E6E96", k); }
    st.scale = sp.s * (D.figure === "boy" ? 0.7 : 1);
    return st;
  }

  function renderAt(t) {
    if (!D) return;
    const n = scenes.length, src = D.source;
    scenes.forEach((sc, i) => {
      const S = sc.S, a = i === 0 ? -1 : S.t0 - XF, b = i === n - 1 ? D.dur + 1 : scenes[i + 1].S.t0 + XF;
      const on = t >= a && t <= b;
      sc.g.style.display = on ? "" : "none";
      sc.box.style.display = on ? "" : "none";
      if (!on) return;
      sc.g.setAttribute("opacity", i === 0 ? 1 : ease((t - a) / (2 * XF)).toFixed(3));
      const ev = evAt(sc, t);
      // camera: a slow push toward the figure (or the middle), drifting a little
      const P = sc.A, sp = P.spot, u = clamp((t - (S.t0 - XF)) / (S.t1 - S.t0 + 2 * XF), 0, 1);
      const fx = sp ? sp.x : 540, fy = sp ? sp.y - 260 : 1100;
      const cam = Camera.push(u, { fx, fy, z: 1.0, dx: 14, dy: 0 }, { fx, fy, z: S.place === "plain" ? 1.05 : 1.075, dx: -14, dy: S.dawnTo ? -30 : 0 });
      Camera.apply(sc.layers, cam);
      let hands = null;
      if (sc.fig) { const st = figState(sc, t, ev, P); hands = sc.fig.render(st); }
      if (S.place === "well") ev.pull = ev.glint != null ? clamp((t - S.t0 + 0.4) / Math.max(0.6, (sc.ev.find((e) => e.type === "glint") || { at: S.t1 }).at - S.t0 + 0.4), 0, 1) : clamp((t - S.t0) / (S.t1 - S.t0), 0, 1);
      if (S.place === "plain" && ev.shadows == null) ev.shadows = clamp((t - S.t0 + 0.3) / 1.4, 0, 1);
      P.tick(t, ev, hands && hands.near, "base", sc.figU);
      if (sc.B) { sc.B.g.setAttribute("opacity", ease(ev.dawn || 0).toFixed(3)); sc.B.tick(t, ev, hands && hands.near, "dawn", sc.figU); }
      // the phrase
      const tIn = S.words.length ? S.words[0].s - 0.45 : S.t0, tOut = i === n - 1 && src ? src.t0 : b - XF;
      let vis = Math.min(i === 0 ? 1 : ease((t - Math.max(a, tIn - 0.25)) / 0.3), ease((tOut + 0.05 - t) / 0.3));
      if (D.kind === "verse") vis = Math.min(ease((t - a) / 0.4), ease((tOut - t) / 0.3));
      sc.box.style.opacity = vis.toFixed(3);
      sc.box.style.transform = `translateY(${((1 - vis) * 10).toFixed(1)}px)`;
      sc.spans.forEach((sp, k) => {
        const w = S.words[k];
        if (D.kind === "verse") { sp.style.opacity = "1"; sp.style.color = ""; sp.style.textShadow = ""; return; }
        const lit = ease((t - w.s + 0.06) / 0.2);
        sp.style.opacity = (0.3 + 0.7 * lit).toFixed(3);
        if (w.gold) {
          sp.style.color = lit > 0 ? `rgb(${Math.round(244 + (242 - 244) * lit)},${Math.round(238 + (196 - 238) * lit)},${Math.round(227 + (109 - 227) * lit)})` : "";
          sp.style.textShadow = `0 0 ${(26 * lit).toFixed(0)}px rgba(242,196,109,${(0.55 * lit).toFixed(2)}), 0 2px 18px rgba(0,0,0,0.45)`;
        }
        sp.style.transform = `translateY(${((1 - lit) * 5).toFixed(1)}px)`;
      });
      // a flash for lightning
      if (ev.lightning != null && ev.lightning > 0 && ev.lightning < 1) {
        const k = ev.lightning, f = k < 0.1 ? k / 0.1 : k < 0.2 ? 1 - (k - 0.1) * 6 : k < 0.3 ? 0.4 + (k - 0.2) * 5 : Math.max(0, 0.9 - (k - 0.3) * 1.3);
        document.getElementById("flash").style.opacity = (f * 0.55).toFixed(3);
      } else document.getElementById("flash").style.opacity = "0";
    });
    // the source card
    if (src) {
      const k = ease((t - src.t0) / 0.6);
      sourceEl.style.opacity = k.toFixed(3);
      sourceEl.style.transform = `translateY(${((1 - k) * 16).toFixed(1)}px)`;
      const veil = document.getElementById("veil"); veil.style.opacity = (k * (src.veil == null ? 0.25 : src.veil)).toFixed(3);
    }
    const grain = document.getElementById("grain");
    if (grain) { const f = Math.floor(t * 12); grain.style.backgroundPosition = `${(f * 137) % 256}px ${(f * 59) % 256}px`; }
  }

  window.Film = { mount, layout, renderAt };
})();
