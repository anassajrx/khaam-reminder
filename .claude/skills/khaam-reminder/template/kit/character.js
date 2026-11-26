/* «تذكير خام»: the figure. A faceless man in a white thobe and a plain white ghutra (no igal), seen from the side, drawn in
 * SVG and posed every frame from a few joint angles. The thobe is one path and the ghutra hangs from the head over a
 * mantle that sits on the shoulders, so the cloth never breaks or shows a gap when the head bows or the body leans.
 *
 *   const f = Figure.create(svgGroup, kind);       // kind: man (default) | old شايب | boy ولد
 *   f.render(state);                               // see stateAt below
 *   Figure.stateAt(mode, u, t, opts) -> state      // mode: stand sit walk pull give carry lift; u = 0..1 through the scene
 *
 * Units: feet on the ground at (0,0), up is -y, a man about 520 tall at scale 1. Faces +x; the group flips for face -1.
 * No face is drawn: the head is a plain oval. Seated is upright on a step, knees forward: never kneeling or bowing.
 */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a || {}) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const G = (p, a) => el("g", a, p);
  const f1 = (x) => (Math.round(x * 10) / 10).toString();
  const D = Math.PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  // the cloth and skin in each light (lit side, shade side, rim)
  const LIGHT = {
    dusk: { cloth: "#EAD6CF", shade: "#B08E9A", skin: "#B98670", skinShade: "#8E6260", rim: "#FFC690", sandal: "#2A1A20" },
    night: { cloth: "#A3AECB", shade: "#66729A", skin: "#7A6874", skinShade: "#544A5C", rim: "#C2D2F6", sandal: "#141826" },
    morning: { cloth: "#F8F4EB", shade: "#CEC7B8", skin: "#DBAA86", skinShade: "#B78466", rim: "#FFFFFF", sandal: "#4A3424" },
    noon: { cloth: "#FCF9F2", shade: "#D3CABA", skin: "#DEAC88", skinShade: "#B88668", rim: "#FFFFFF", sandal: "#4A3424" },
    afternoon: { cloth: "#F7E4CC", shade: "#C8A288", skin: "#CB906A", skinShade: "#9E6A4E", rim: "#FFDBA4", sandal: "#3A2418" },
    dawn: { cloth: "#EBD6CF", shade: "#A18CA2", skin: "#BA8A72", skinShade: "#8A6466", rim: "#FFD3A4", sandal: "#2A1E2A" },
  };
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, u) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
  function lightOf(a, b, u) { const A = LIGHT[a] || LIGHT.night, B = LIGHT[b || a] || A, o = {}; for (const k in A) o[k] = mix(A[k], B[k], u || 0); return o; }

  // body measures (man, scale 1)
  // arms (owner 11-25): natural length, about 23% shorter than v1 (124 + 114 + 12): the hanging hand rests at the upper thigh, not the knee
  const M = { hip: 262, sh: 146, neck: 12, headR: [31, 37], headUp: 46, ua: 96, fa: 86, hand: 10, chest: 35, back: 33, hem: 41 };

  function create(parent, kind) {
    kind = kind || "man";
    const root = G(parent, { class: "figure" });
    const shadow = el("ellipse", { cx: 0, cy: 2, rx: 70, ry: 12, fill: "#000", opacity: 0.22 }, root);
    const flip = G(root);
    const body = G(flip);
    const farArm = el("path", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, body);
    const farHand = el("ellipse", { rx: 11, ry: 13 }, body);
    const sack = G(body, { opacity: 0 });
    const sackShape = el("path", { d: "M-70 -40 Q-90 -120 -40 -150 Q10 -165 38 -120 Q52 -70 20 -10 Q-30 10 -70 -40 Z", fill: "#9A7650" }, sack);
    el("path", { d: "M-40 -150 Q-20 -175 8 -150", fill: "none", stroke: "#6A4C30", "stroke-width": 7, "stroke-linecap": "round" }, sack);
    el("path", { d: "M-58 -70 Q-20 -58 18 -78 M-50 -110 Q-14 -100 26 -116", fill: "none", stroke: "#000", "stroke-opacity": 0.18, "stroke-width": 4 }, sack);
    const feet = [el("ellipse", { rx: 20, ry: 7 }, body), el("ellipse", { rx: 20, ry: 7 }, body)];
    const thobe = el("path", {}, body);
    const thobeShade = el("path", { opacity: 0.55 }, body);
    const seam = el("path", { fill: "none", "stroke-width": 2.5, opacity: 0.35, "stroke-linecap": "round" }, body);
    const rim = el("path", { fill: "none", "stroke-width": 4, "stroke-linecap": "round", opacity: 0.7 }, body);
    const mantle = el("path", {}, body); // the ghutra's fall over the shoulders and upper back (moves with the body)
    const head = G(body);
    const neck = el("path", {}, head);
    const face = el("ellipse", {}, head);
    const faceShade = el("path", { opacity: 0.5 }, head);
    const beard = el("path", { opacity: kind === "old" ? 1 : 0 }, head);
    const cloth = el("path", {}, head); // the ghutra on the head (or the boy's cap)
    const clothShade = el("path", { opacity: 0.45 }, head);
    const clothRim = el("path", { fill: "none", "stroke-width": 3.5, "stroke-linecap": "round", opacity: 0.65 }, head);
    const nearArm = el("path", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, body);
    const cuff = el("path", { fill: "none", "stroke-linecap": "round" }, body);
    const nearHand = el("ellipse", { rx: 12, ry: 14 }, body);
    const cane = el("path", { fill: "none", stroke: "#5A3A22", "stroke-width": 9, "stroke-linecap": "round", opacity: kind === "old" ? 1 : 0 }, body);

    const rot = (p, c, a) => { const s = Math.sin(a), co = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * co - y * s, c[1] + x * s + y * co]; };
    const P = (p) => f1(p[0]) + " " + f1(p[1]);

    function render(st) {
      const C = st.light, sc = st.scale || 1;
      root.setAttribute("transform", `translate(${f1(st.x)} ${f1(st.y)}) scale(${f1(sc * 1000) / 1000})`);
      flip.setAttribute("transform", `scale(${st.face < 0 ? -1 : 1} 1)`);
      root.setAttribute("opacity", st.opacity == null ? 1 : st.opacity);
      shadow.setAttribute("rx", st.sit ? 120 : 70); shadow.setAttribute("cx", st.sit ? 70 * (st.face < 0 ? -1 : 1) : 0); shadow.setAttribute("cy", st.sit ? (st.drop || 78) + 2 : 2);
      const lean = (st.lean || 0) * D, bob = st.bob || 0;
      let hip, sh, nk, pts;
      if (!st.sit) {
        hip = [st.hipX || 0, -M.hip + bob];
        const up = (p) => rot([hip[0] + p[0], hip[1] + p[1]], hip, lean);
        const sF = st.sway || 0;
        sh = up([2, -M.sh]); nk = up([2, -M.sh - M.neck]);
        const neckB = up([-13, -M.sh - M.neck + 2]), shB = up([-M.back, -M.sh + 18]), backM = up([-M.back - 1, -70]), hipB = up([-36, 0]);
        const neckF = up([15, -M.sh - M.neck + 4]), chestF = up([M.chest + 1, -M.sh + 44]), bellyF = up([M.chest - 1, -44]), hipF = up([31, 0]);
        const kneeB = [-38 + sF * 0.4, -140], kneeF = [37 + sF * 0.4, -140], hemB = [-M.hem + sF, -8], hemF = [M.hem + 2 + sF, -8];
        pts = { neckB, shB, backM, hipB, kneeB, hemB, hemF, kneeF, hipF, bellyF, chestF, neckF };
        thobe.setAttribute("d", `M${P(neckB)} Q${P(up([-28, -M.sh - 4]))} ${P(shB)} L${P(backM)} Q${P(up([-37, -30]))} ${P(hipB)} Q${P(kneeB)} ${P(hemB)} Q${f1((hemB[0] + hemF[0]) / 2)} ${f1(hemB[1] + 7)} ${P(hemF)} Q${P(kneeF)} ${P(hipF)} L${P(bellyF)} Q${P(up([M.chest + 3, -M.sh + 80]))} ${P(chestF)} Q${P(up([30, -M.sh - 2]))} ${P(neckF)} Q${P(up([0, -M.sh - M.neck - 6]))} ${P(neckB)} Z`);
        thobeShade.setAttribute("d", `M${P(shB)} L${P(backM)} Q${P(up([-37, -30]))} ${P(hipB)} Q${P(kneeB)} ${P(hemB)} L${f1(hemB[0] + 20)} ${f1(hemB[1] + 2)} Q${f1(kneeB[0] + 18)} -140 ${P(up([-18, 0]))} L${P(up([-16, -80]))} Q${P(up([-14, -M.sh + 10]))} ${P(up([-8, -M.sh - 6]))} Z`);
        seam.setAttribute("d", `M${P(up([16, -M.sh - 6]))} L${P(up([20, -M.sh + 60]))}`);
        rim.setAttribute("d", st.rimSide < 0 ? `M${P(shB)} L${P(backM)} Q${P(up([-37, -30]))} ${P(hipB)} Q${P(kneeB)} ${P(hemB)}` : `M${P(chestF)} L${P(bellyF)} L${P(hipF)} Q${P(kneeF)} ${P(hemF)}`);
        const step = st.step || 0; // -1..1: which foot leads
        feet[0].setAttribute("cx", f1(hemF[0] - 8 + step * 18)); feet[0].setAttribute("cy", -5);
        feet[1].setAttribute("cx", f1(hemF[0] - 26 - step * 18)); feet[1].setAttribute("cy", -4);
        st.feetY = 0;
      } else {
        // seated upright on a step whose top is y=0; feet on the ground at y = st.drop
        const dp = st.drop || 78;
        hip = [0, -4];
        const up = (p) => rot([hip[0] + p[0], hip[1] + p[1]], hip, lean);
        sh = up([2, -M.sh]); nk = up([2, -M.sh - M.neck]);
        const neckB = up([-13, -M.sh - M.neck + 2]), shB = up([-M.back, -M.sh + 18]), backM = up([-M.back - 1, -70]), hipB = [-36, -2];
        const neckF = up([15, -M.sh - M.neck + 4]), chestF = up([M.chest + 1, -M.sh + 44]), bellyF = up([M.chest, -48]);
        const knee = [112, -58], ankle = [128, dp - 6];
        pts = { neckB, shB };
        thobe.setAttribute("d", `M${P(neckB)} Q${P(up([-28, -M.sh - 4]))} ${P(shB)} L${P(backM)} Q${P(up([-37, -20]))} ${P(hipB)} L${f1(-30)} 4 L${f1(knee[0] - 4)} ${f1(knee[1] + 40)} Q${f1(ankle[0] - 30)} ${f1(dp * 0.5)} ${f1(ankle[0] - 22)} ${f1(dp)} L${f1(ankle[0] + 34)} ${f1(dp)} Q${f1(ankle[0] + 30)} ${f1(dp * 0.3)} ${f1(knee[0] + 30)} ${f1(knee[1] - 6)} Q${f1(knee[0] + 10)} ${f1(knee[1] - 40)} ${f1(knee[0] - 30)} ${f1(knee[1] - 30)} L${P(up([M.chest + 2, -40]))} L${P(bellyF)} Q${P(up([M.chest + 3, -M.sh + 80]))} ${P(chestF)} Q${P(up([30, -M.sh - 2]))} ${P(neckF)} Q${P(up([0, -M.sh - M.neck - 6]))} ${P(neckB)} Z`);
        thobeShade.setAttribute("d", `M${P(shB)} L${P(backM)} Q${P(up([-37, -20]))} ${P(hipB)} L-30 4 L${f1(knee[0] - 4)} ${f1(knee[1] + 40)} Q${f1(ankle[0] - 30)} ${f1(dp * 0.5)} ${f1(ankle[0] - 22)} ${f1(dp)} L${f1(ankle[0] - 4)} ${f1(dp)} Q${f1(ankle[0] - 12)} ${f1(dp * 0.4)} ${f1(knee[0] + 8)} ${f1(knee[1] + 24)} L${P(up([-14, -6]))} L${P(up([-16, -80]))} Q${P(up([-14, -M.sh + 10]))} ${P(up([-8, -M.sh - 6]))} Z`);
        seam.setAttribute("d", `M${P(up([16, -M.sh - 6]))} L${P(up([20, -M.sh + 60]))}`);
        rim.setAttribute("d", st.rimSide < 0 ? `M${P(shB)} L${P(backM)} Q${P(up([-37, -20]))} ${P(hipB)}` : `M${f1(knee[0] + 30)} ${f1(knee[1] - 6)} Q${f1(ankle[0] + 30)} ${f1(dp * 0.3)} ${f1(ankle[0] + 34)} ${f1(dp)}`);
        feet[0].setAttribute("cx", f1(ankle[0] + 22)); feet[0].setAttribute("cy", f1(dp - 4));
        feet[1].setAttribute("cx", f1(ankle[0] + 4)); feet[1].setAttribute("cy", f1(dp - 3));
        st.feetY = dp;
      }
      thobe.setAttribute("fill", C.cloth); thobeShade.setAttribute("fill", C.shade); seam.setAttribute("stroke", C.shade); rim.setAttribute("stroke", C.rim);
      for (const f of feet) f.setAttribute("fill", C.sandal);

      // the mantle: the ghutra's fall over the shoulders, fixed to the body (so the cloth never opens at the neck)
      const upB = (p) => rot([hip[0] + p[0], hip[1] + p[1]], hip, lean);
      const wind = st.wind || 0, flap = Math.sin((st.t || 0) * 9) * 6 * wind;
      const mT = upB([-36 - 34 * wind, -M.sh + 74 + 6 * wind + flap]);
      if (kind !== "boy") {
        mantle.setAttribute("d", `M${P(upB([-20, -M.sh - M.neck - 8]))} Q${P(upB([-40, -M.sh - 8]))} ${P(upB([-41 - 10 * wind, -M.sh + 34]))} L${P(mT)} Q${P(upB([-6, -M.sh + 62]))} ${P(upB([10, -M.sh + 30]))} Q${P(upB([20, -M.sh + 4]))} ${P(upB([16, -M.sh - M.neck - 4]))} Z`);
        mantle.setAttribute("fill", C.cloth);
        mantle.setAttribute("opacity", 1);
      } else mantle.setAttribute("opacity", 0);

      // the head: bows around the neck base
      const ha = lean + (st.head || 0) * D;
      const hc = rot([nk[0] + 6, nk[1] - M.headUp], nk, ha - lean);
      const hd = (p) => { const q = rot([nk[0] + p[0], nk[1] + p[1]], nk, ha); return q; };
      head.setAttribute("transform", "");
      const R = M.headR;
      const c = hd([6, -M.headUp]);
      face.setAttribute("cx", f1(c[0])); face.setAttribute("cy", f1(c[1])); face.setAttribute("rx", R[0]); face.setAttribute("ry", R[1]);
      face.setAttribute("transform", `rotate(${f1(ha / D)} ${f1(c[0])} ${f1(c[1])})`); face.setAttribute("fill", C.skin);
      neck.setAttribute("d", `M${P(hd([-8, 4]))} L${P(hd([-6, -24]))} L${P(hd([14, -24]))} L${P(hd([14, 4]))} Z`); neck.setAttribute("fill", C.skinShade);
      faceShade.setAttribute("d", `M${P(hd([6 - R[0] * 0.2, -M.headUp - R[1]]))} Q${P(hd([6 - R[0] * 1.1, -M.headUp]))} ${P(hd([6 - R[0] * 0.2, -M.headUp + R[1]]))} Q${P(hd([6 - R[0] * 0.5, -M.headUp]))} ${P(hd([6 - R[0] * 0.2, -M.headUp - R[1]]))} Z`);
      faceShade.setAttribute("fill", C.skinShade);
      beard.setAttribute("d", `M${P(hd([6 + R[0] * 0.95, -M.headUp + 6]))} Q${P(hd([6 + R[0] * 1.05, -M.headUp + R[1] + 16]))} ${P(hd([6 + R[0] * 0.3, -M.headUp + R[1] + 20]))} Q${P(hd([6 + R[0] * 0.1, -M.headUp + R[1] * 0.6]))} ${P(hd([6 + R[0] * 0.5, -M.headUp + 8]))} Z`);
      beard.setAttribute("fill", mix(C.cloth, "#FFFFFF", 0.3));
      if (kind === "boy") {
        // a plain white cap
        cloth.setAttribute("d", `M${P(hd([6 + R[0] * 0.95, -M.headUp - R[1] * 0.35]))} Q${P(hd([6 + R[0] * 0.9, -M.headUp - R[1] * 1.25]))} ${P(hd([6, -M.headUp - R[1] * 1.18]))} Q${P(hd([6 - R[0] * 1.05, -M.headUp - R[1] * 1.15]))} ${P(hd([6 - R[0] * 1.02, -M.headUp - R[1] * 0.3]))} Z`);
        clothShade.setAttribute("d", ""); clothRim.setAttribute("d", "");
      } else {
        // the ghutra: over the crown, framing the face, and falling behind the neck past the mantle's top
        const tail = hd([-R[0] * 1.25 - 18 * wind, -M.headUp + R[1] * 2.3 - 6 * wind + flap * 0.6]);
        cloth.setAttribute("d", `M${P(hd([6 + R[0] * 0.62, -M.headUp - R[1] * 0.62]))} Q${P(hd([6 + R[0] * 0.55, -M.headUp - R[1] * 1.32]))} ${P(hd([6 - R[0] * 0.2, -M.headUp - R[1] * 1.28]))} Q${P(hd([6 - R[0] * 1.35, -M.headUp - R[1] * 1.1]))} ${P(hd([6 - R[0] * 1.42, -M.headUp + R[1] * 0.2]))} Q${P(hd([6 - R[0] * 1.6 - 10 * wind, -M.headUp + R[1] * 1.6]))} ${P(tail)} L${P(hd([-4, 30]))} Q${P(hd([18, 10]))} ${P(hd([6 + R[0] * 0.25, -M.headUp + R[1] * 0.95]))} Q${P(hd([6 + R[0] * 0.05, -M.headUp + R[1] * 0.2]))} ${P(hd([6 + R[0] * 0.3, -M.headUp - R[1] * 0.42]))} Z`);
        clothShade.setAttribute("d", `M${P(hd([6 - R[0] * 0.6, -M.headUp - R[1] * 0.9]))} Q${P(hd([6 - R[0] * 1.3, -M.headUp - R[1] * 0.4]))} ${P(hd([6 - R[0] * 1.38, -M.headUp + R[1] * 0.3]))} Q${P(hd([6 - R[0] * 1.55 - 10 * wind, -M.headUp + R[1] * 1.6]))} ${P(tail)} L${P(hd([-R[0] * 0.6, 10]))} Q${P(hd([6 - R[0] * 0.8, -M.headUp]))} ${P(hd([6 - R[0] * 0.6, -M.headUp - R[1] * 0.9]))} Z`);
        clothRim.setAttribute("d", st.rimSide < 0 ? `M${P(hd([6 - R[0] * 0.2, -M.headUp - R[1] * 1.28]))} Q${P(hd([6 - R[0] * 1.35, -M.headUp - R[1] * 1.1]))} ${P(hd([6 - R[0] * 1.42, -M.headUp + R[1] * 0.2]))}` : `M${P(hd([6 + R[0] * 0.62, -M.headUp - R[1] * 0.62]))} Q${P(hd([6 + R[0] * 0.55, -M.headUp - R[1] * 1.32]))} ${P(hd([6 - R[0] * 0.2, -M.headUp - R[1] * 1.28]))}`);
      }
      cloth.setAttribute("fill", C.cloth); clothShade.setAttribute("fill", C.shade); clothRim.setAttribute("stroke", C.rim);

      // arms: [upper, fore] angles from hanging (0) toward the front (+), degrees, in the body's frame
      const arm = (pathEl, handEl, a, near) => {
        const s0 = rot([sh[0] + (near ? 4 : -6), sh[1] + 10], sh, 0);
        const a1 = (a[0] * D) + lean, a2 = (a[1] * D) + lean;
        const e = [s0[0] + Math.sin(a1) * M.ua, s0[1] + Math.cos(a1) * M.ua];
        const w = [e[0] + Math.sin(a2) * M.fa, e[1] + Math.cos(a2) * M.fa];
        pathEl.setAttribute("d", `M${P(s0)} L${P(e)} L${P(w)}`);
        const hx = w[0] + Math.sin(a2) * M.hand, hy = w[1] + Math.cos(a2) * M.hand;
        handEl.setAttribute("cx", f1(hx)); handEl.setAttribute("cy", f1(hy));
        handEl.setAttribute("transform", `rotate(${f1(-a2 / D)} ${f1(hx)} ${f1(hy)})`);
        return { w, h: [hx, hy], e, a2 };
      };
      const far = arm(farArm, farHand, st.armFar || [6, 10], false), nr = arm(nearArm, nearHand, st.armNear || [-6, -2], true);
      farArm.setAttribute("stroke", C.shade); farArm.setAttribute("stroke-width", 28);
      nearArm.setAttribute("stroke", C.cloth); nearArm.setAttribute("stroke-width", 29);
      cuff.setAttribute("d", `M${P(nr.w)} L${P([nr.w[0] - Math.sin(nr.a2) * 10, nr.w[1] - Math.cos(nr.a2) * 10])}`); cuff.setAttribute("stroke", C.shade); cuff.setAttribute("stroke-width", 29); cuff.setAttribute("opacity", 0.35);
      farHand.setAttribute("fill", C.skinShade); nearHand.setAttribute("fill", C.skin);
      if (st.open) { nearHand.setAttribute("rx", 15); nearHand.setAttribute("ry", 9); } else { nearHand.setAttribute("rx", 11); nearHand.setAttribute("ry", 14); }
      sack.setAttribute("opacity", st.carry ? 1 : 0);
      if (st.carry) { const b = upB([-20, -M.sh + 40]); sack.setAttribute("transform", `translate(${f1(b[0])} ${f1(b[1])}) rotate(${f1(lean / D * 0.6)})`); sackShape.setAttribute("fill", mix("#9A7650", C.shade, 0.25)); }
      if (kind === "old") cane.setAttribute("d", `M${P(nr.h)} L${f1(nr.h[0] + 22)} -2`);
      // the hands' place in the parent's space (for a rope, a box)
      const sgn = st.face < 0 ? -1 : 1;
      return { near: [st.x + sgn * nr.h[0] * sc, st.y + nr.h[1] * sc], far: [st.x + sgn * far.h[0] * sc, st.y + far.h[1] * sc] };
    }
    return { render, kind };
  }

  // poses from time. u = 0..1 through the scene; t = film time; o: { walkFrom, walkTo, ev, old, liftAt }
  function stateAt(mode, u, t, o) {
    o = o || {};
    const s = { x: o.x || 0, y: o.y || 0, face: o.face || 1, lean: 0, head: 0, armFar: [4, 8], armNear: [-4, 0], t, rimSide: o.rimSide || 1, wind: o.wind || 0 };
    const breathe = Math.sin(t * 1.6) * 1.2;
    if (o.kind === "old") { s.lean = 10; s.head = 6; }
    switch (mode) {
      case "sit": {
        s.sit = true; s.drop = o.drop || 78; s.lean = 2 + breathe * 0.3;
        s.head = 26 + Math.sin(t * 0.8) * 1.5 - 4 * ease(o.ev && o.ev.lift || 0);
        s.armFar = [20, 102]; s.armNear = [24, 108 + Math.sin(t * 0.9) * 2]; // elbows by the side, hands resting on the lap by the knees
        break;
      }
      case "walk": case "carry": {
        const heavy = mode === "carry", sp = heavy ? 1.45 : 1.85, ph = t * sp * Math.PI * 2;
        const k = ease(clamp(u * 1.0, 0, 1));
        s.x = (o.walkFrom != null ? o.walkFrom + (o.walkTo - o.walkFrom) * (o.walkU != null ? o.walkU : k) : s.x);
        s.step = Math.sin(ph); s.sway = Math.sin(ph) * 9; s.bob = -Math.abs(Math.cos(ph)) * (heavy ? 7 : 5);
        s.lean = heavy ? 15 + Math.sin(ph * 2) * 1.2 : 4; s.head = heavy ? 10 : 3;
        if (heavy) { s.carry = true; s.armNear = [-150, -205]; s.armFar = [-25 + Math.sin(ph) * 10, 30]; }
        else { s.armNear = [Math.sin(ph) * 22, Math.sin(ph) * 22 + 12]; s.armFar = [-Math.sin(ph) * 22, -Math.sin(ph) * 22 + 12]; }
        if (o.stopAt != null && u >= o.stopAt) { s.step = 0; s.sway = 0; s.bob = 0; }
        break;
      }
      case "pull": {
        // hand over hand on a rope above and in front; the body leans back with each pull
        const ph = t * 1.5 * Math.PI * 2, p = (Math.sin(ph) + 1) / 2;
        s.lean = -10 - 6 * p; s.head = -6 + 4 * p; s.bob = -3 * p; s.hipX = -4 * p;
        s.armNear = [100 + 24 * p, 140 + 26 * p]; s.armFar = [122 - 22 * p, 162 - 22 * p]; // elbows bent, the rope comes to the hands
        break;
      }
      case "give": {
        const k = o.giveK || 0; // 0 walking in, then the hand opens over the box
        s.lean = 3; s.head = 12 * k;
        s.armNear = [-4 + 64 * ease(k), 0 + 112 * ease(k)]; s.open = k > 0.4; // elbow bent, the hand over the box's slot
        s.armFar = [4, 8];
        break;
      }
      case "lift": {
        const k = ease(o.liftK || 0);
        s.head = 24 - 32 * k + Math.sin(t * 0.8) * 1.2; s.lean = 4 - 7 * k + breathe * 0.3;
        s.armNear = [-4 + 40 * k, -2 + 122 * k]; s.armFar = [4 + 30 * k, 8 + 108 * k];
        break;
      }
      case "lay": {
        // one brick a cycle: bend to the pile, rise with it, set it on the wall, step back to rest (p = 0..1 of the cycle)
        const p = o.layP || 0, done = o.layDone;
        const bend = done ? 0 : p < 0.2 ? ease(p / 0.2) : p < 0.42 ? 1 - ease((p - 0.2) / 0.22) : 0;
        const reach = done ? 0 : p < 0.2 ? 0 : p < 0.62 ? ease((p - 0.2) / 0.42) : p < 0.78 ? 1 : 1 - ease((p - 0.78) / 0.22);
        s.lean = 42 * bend + breathe * 0.3; s.head = 4 + 22 * bend - 8 * reach;
        s.hipX = -10 * bend;
        // hanging → down to the pile (bend) → forward and up to the wall's top (reach)
        s.armNear = [-4 - 22 * bend + 82 * reach, 0 - 22 * bend + 98 * reach];
        s.armFar = [4 - 18 * bend + 76 * reach, 8 - 18 * bend + 90 * reach];
        break;
      }
      case "touch": {
        // he reaches out and rests his hand on the young palm's frond, and holds it there
        const k = ease(clamp(u * 2.2, 0, 1));
        s.lean = 2 + breathe * 0.3; s.head = 2 - 6 * k + Math.sin(t * 0.8);
        s.armNear = [-4 + 80 * k, 0 + 92 * k + Math.sin(t * 1.3) * 2 * k]; s.open = k > 0.6;
        s.armFar = [4, 8];
        break;
      }
      case "plant": {
        // squatting by the seedling (the seat is low, the knees high), leaning in, patting the soil around the stem
        s.sit = true; s.drop = o.drop || 104;
        const k = ease(clamp(u * 3, 0, 1)), pat = Math.max(0, Math.sin(t * 5.2)) * k;
        s.lean = 6 + 12 * k + breathe * 0.3; s.head = 12 + 14 * k;
        s.armNear = [20 + 12 * k, 30 - 4 * k - 12 * pat]; s.armFar = [24 + 6 * k, 40 - 8 * k];
        break;
      }
      case "climb": {
        // up the ridge, leaning into the slope; at the crest he stands and raises his hands in dua as the light comes
        if (!o.arrived) {
          const ph = t * 1.5 * Math.PI * 2;
          s.step = Math.sin(ph); s.sway = Math.sin(ph) * 8; s.bob = -Math.abs(Math.cos(ph)) * 6;
          s.lean = 14; s.head = 6; s.armNear = [Math.sin(ph) * 24 + 6, Math.sin(ph) * 24 + 20]; s.armFar = [-Math.sin(ph) * 24 + 6, -Math.sin(ph) * 24 + 20];
        } else {
          const k = ease(o.liftK || 0);
          s.head = 18 - 32 * k + Math.sin(t * 0.8) * 1.2; s.lean = 4 - 7 * k + breathe * 0.3;
          s.armNear = [-4 + 34 * k, -2 + 150 * k]; s.armFar = [4 + 24 * k, 8 + 136 * k]; s.open = k > 0.5;
        }
        break;
      }
      default: { s.lean = breathe * 0.4; s.head = 4; }
    }
    if (o.kind === "old" && mode !== "sit") { s.lean += 10; s.armNear = [32, 30]; }
    return s;
  }

  window.Figure = { create, stateAt, LIGHT, lightOf };
})();
