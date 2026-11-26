/* «تذكير خام»: the camera. A slow push inside each scene with parallax: the far layers move less than the near ones.
 *
 *   Camera.apply(layers, cam)   layers = [{ g, p }] (p: 0.25 sky … 1 near); cam = { fx, fy, z, dx, dy }
 *   Camera.push(u, from, to)    the scene's push at u = 0..1 (power1 in-out, no stop inside the scene)
 *
 * (fx, fy) is the point the push closes in on; z the zoom; dx, dy a slow drift. Each layer is scaled by 1 + (z - 1) * p
 * around (fx, fy) and drifts by (dx, dy) * p, so depth reads without any 3D.
 */
(function () {
  "use strict";
  const f = (x) => x.toFixed(3);
  const inOut = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  function push(u, a, b) { u = Math.max(0, Math.min(1, u)); const w = 0.35 * u + 0.65 * inOut(u); return { fx: a.fx + (b.fx - a.fx) * w, fy: a.fy + (b.fy - a.fy) * w, z: a.z + (b.z - a.z) * w, dx: (a.dx || 0) + ((b.dx || 0) - (a.dx || 0)) * w, dy: (a.dy || 0) + ((b.dy || 0) - (a.dy || 0)) * w }; }
  function apply(layers, cam) {
    for (const L of layers) {
      const s = 1 + (cam.z - 1) * L.p;
      L.g.setAttribute("transform", `translate(${f(cam.fx + (cam.dx || 0) * L.p)} ${f(cam.fy + (cam.dy || 0) * L.p)}) scale(${f(s)}) translate(${f(-cam.fx)} ${f(-cam.fy)})`);
    }
  }
  window.Camera = { push, apply, version: "1.0" };
})();
