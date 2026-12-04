// post.js — cinematic post-processing for every frame (deterministic: all inputs come from the fx spec).
// HDR render (MSAA) → bloom → tone map/sRGB → "cine" pass: grade, vignette, grain, chromatic aberration,
// glitch, directional (whip) blur, radial zoom blur, flash.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const Cine = {
  uniforms: {
    tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(1080, 1920) }, uTime: { value: 0 },
    uVig: { value: 0.35 }, uGrain: { value: 0.045 }, uCA: { value: 1.2 }, uGlitch: { value: 0 },
    uBlur: { value: new THREE.Vector2(0, 0) }, uZoom: { value: 0 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 1, 1) },
    uSat: { value: 1.08 }, uCon: { value: 1.06 }, uLift: { value: new THREE.Color(0.0, 0.012, 0.03) }, uGain: { value: new THREE.Color(1.03, 1.0, 0.96) },
    uFade: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uTime, uVig, uGrain, uCA, uGlitch, uZoom, uFlash, uSat, uCon, uFade;
    uniform vec2 uBlur; uniform vec3 uFlashCol, uLift, uGain; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 tap(vec2 uv){
      // chromatic aberration grows toward the edges
      vec2 d = (uv - 0.5); float ca = (uCA + uGlitch * 14.0) / uRes.x * (0.4 + 1.6 * dot(d, d) * 4.0);
      vec2 o = normalize(d + 1e-5) * ca;
      return vec3(texture2D(tDiffuse, uv + o).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - o).b);
    }
    void main(){
      vec2 uv = vUv;
      // glitch: horizontal block tearing
      if (uGlitch > 0.0) {
        float t = floor(uTime * 24.0); float row = floor(uv.y * 38.0);
        float r = h(vec2(row, t)); if (r < uGlitch * 0.55) uv.x += (h(vec2(t, row)) - 0.5) * 0.12 * uGlitch;
        float big = floor(uv.y * 7.0); if (h(vec2(big, t + 3.0)) < uGlitch * 0.25) uv.x += (h(vec2(big, t)) - 0.5) * 0.05;
      }
      vec3 c = vec3(0.0);
      float bl = length(uBlur), zm = abs(uZoom);
      if (bl > 0.5 || zm > 0.002) {
        for (int i = 0; i < 16; i++) { float k = float(i) / 15.0 - 0.5;
          vec2 p = uv + uBlur / uRes * k + (uv - 0.5) * uZoom * k; c += tap(p); }
        c /= 16.0;
      } else c = tap(uv);
      // grade: contrast around mid grey, saturation, lift/gain
      c = (c - 0.5) * uCon + 0.5;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, uSat);
      c = c * uGain + uLift * (1.0 - c);
      // vignette (portrait frame: wider vertically)
      vec2 q = (vUv - 0.5) * vec2(1.0, 0.72); c *= 1.0 - uVig * smoothstep(0.18, 0.62, length(q) * 1.3);
      // film grain (frame-locked)
      c += (h(vUv * uRes + fract(uTime * 7.31) * 100.0) - 0.5) * uGrain;
      // scanline shimmer while glitching
      if (uGlitch > 0.0) c *= 1.0 - 0.12 * uGlitch * step(0.5, fract(vUv.y * uRes.y / 4.0));
      c = mix(c, uFlashCol, uFlash);
      c = mix(c, vec3(0.0), uFade);
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};

export function makePost(stage) {
  const { renderer, w, h } = stage;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1); composer.setSize(w, h);
  const rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  const bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.55, 0.6, 0.82);
  const out = new OutputPass();
  const cine = new ShaderPass(Cine);
  composer.addPass(rp); composer.addPass(bloom); composer.addPass(out); composer.addPass(cine);
  const U = cine.uniforms;
  const D = { bloom: 0.55, radius: 0.6, threshold: 0.82, vig: 0.35, grain: 0.045, ca: 1.2, glitch: 0, blur: [0, 0], zoom: 0, flash: 0, flashCol: 0xffffff, sat: 1.08, con: 1.06, fade: 0, lift: [0, 0.012, 0.03], gain: [1.03, 1.0, 0.96] };
  return {
    composer, bloom, cine,
    render(scene, camera, fx = {}, t = 0) {
      const o = { ...D, ...fx };
      rp.scene = scene; rp.camera = camera;
      bloom.strength = o.bloom; bloom.radius = o.radius; bloom.threshold = o.threshold;
      U.uTime.value = t; U.uVig.value = o.vig; U.uGrain.value = o.grain; U.uCA.value = o.ca; U.uGlitch.value = o.glitch;
      U.uBlur.value.set(o.blur[0], o.blur[1]); U.uZoom.value = o.zoom; U.uFlash.value = o.flash; U.uFlashCol.value.set(o.flashCol);
      U.uSat.value = o.sat; U.uCon.value = o.con; U.uFade.value = o.fade; U.uLift.value.setRGB(...o.lift); U.uGain.value.setRGB(...o.gain);
      composer.render();
    },
  };
}

// Looks per mood (merge into fx).
export const LOOK = {
  day:   { bloom: 0.18, threshold: 1.5, sat: 1.1, con: 1.08, gain: [1.04, 1.0, 0.95], lift: [0.0, 0.01, 0.025] },
  night: { bloom: 0.65, threshold: 0.88, radius: 0.45, sat: 1.15, con: 1.12, gain: [1.0, 1.0, 1.06], lift: [0.0, 0.015, 0.05], vig: 0.5 },
  room:  { bloom: 0.6, threshold: 0.95, sat: 1.06, con: 1.1, gain: [1.04, 0.99, 0.94], lift: [0.01, 0.012, 0.03], vig: 0.45 },
  hack:  { bloom: 1.0, threshold: 0.6, sat: 1.12, con: 1.14, gain: [0.96, 1.03, 1.02], lift: [0.0, 0.02, 0.03], vig: 0.55, ca: 2.2 },
};
