// Timeline helpers: shot timing (estimated or from the voice), caption chunks, camera moves, easing.
import * as THREE from 'three';

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = x => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2; };
export const easeOut = x => 1 - (1 - clamp(x)) ** 3;
export const backOut = x => { const c = 1.7; x = clamp(x) - 1; return 1 + (c + 1) * x ** 3 + c * x ** 2; };
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a)); // 0..1 progress of t across [a,b]

const PUNCT = /[.،,…؟?!:"«»]/g;  // quoted phrases («…») stay in one caption
const bare = w => w.replace(PUNCT, '');

// Split a sentence into caption chunks of ≤3 words, breaking after punctuation.
export function chunk(text) {
  // keep French multi-word expressions together (mot de passe, mise à jour, …)
  text = text.replace(/\b(mots?) de passe/g, '$1\u00a0de\u00a0passe').replace(/mise à jour/g, 'mise\u00a0à\u00a0jour').replace(/l'accès à distance/g, 'l\'accès\u00a0à\u00a0distance').replace(/vérification en deux étapes/g, 'vérification\u00a0en\u00a0deux\u00a0étapes').replace(/Appareils connectés/g, 'Appareils\u00a0connectés').replace(/le compte bancaire/g, 'le\u00a0compte\u00a0bancaire');
  // French noun phrases stay whole: article + noun, and a few fixed expressions
  text = text.replace(/bases de données/g, 'bases\u00a0de\u00a0données').replace(/email de Phishing/g, 'email\u00a0de\u00a0Phishing').replace(/droits d’admin/g, 'droits\u00a0d’admin')
    .replace(/(^|[\s،,(])(le|la|les|des|un|une)\s+(?=[A-Za-zÀ-ÿ])/g, '$1$2\u00a0').replace(/(^|\s)([لوبف])\s+(?=[A-Za-zÀ-ÿ])/g, '$1$2\u00a0');
  const words = text.split(/[ \t\n]+/).filter(Boolean); const out = []; let cur = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w.includes('«')) { // short quoted phrase (≤6 words) stays in one caption
      let j = i; while (j < words.length && !words[j].includes('»')) j++;
      if (j < words.length && j - i < 6) { if (cur.length) { out.push(cur); cur = []; } out.push(words.slice(i, j + 1)); i = j; continue; }
    }
    cur.push(w);
    if (cur.length === 3 || PUNCT.test(w.slice(-1)) || (cur.length === 2 && cur.join('').length > 14)) { out.push(cur); cur = []; }
    PUNCT.lastIndex = 0;
  }
  if (cur.length) out.push(cur);
  return out;
}

const markGold = (words, gold) => words.map(w => {
  const b = bare(w).replace(/\u00a0/g, ' '); const hit = gold.some(g => b === g || (g.length > 2 && b.includes(g)));
  return hit ? `[${b}]` : b;
}).join(' ');

// Build the timeline. timing (from the voice) = { shots: [start...], end, words: [{w, start, end}] } — optional.
export function plan(shots, timing) {
  let t = 0; const out = [];
  shots.forEach((s, i) => {
    const start = timing?.shots?.[i] ?? t;
    const end = timing?.shots?.[i + 1] ?? (timing ? timing.end : start + s.dur);
    const chunks = chunk(s.text || '');
    let caps;
    const tw = timing?.words?.filter(w => w.start >= start - 0.05 && w.start < end - 0.05);
    if (tw && tw.length) {
      let k = 0; caps = chunks.map(c => { const n = c.reduce((a, w) => a + w.split('\u00a0').length, 0); const ws = tw.slice(k, k + n); k += n; return { text: markGold(c, s.gold || []), start: ws[0]?.start ?? start }; });
    } else {
      const lead = 0.15, span = (end - start) - lead - 0.2; const total = chunks.reduce((a, c) => a + c.join('').length, 0) || 1;
      let acc = start + lead; caps = chunks.map(c => { const r = { text: markGold(c, s.gold || []), start: acc }; acc += span * c.join('').length / total; return r; });
    }
    out.push({ ...s, start, end, dur: end - start, caps });
    t = end;
  });
  return out;
}

export function captionAt(shot, t) {
  let cur = null; for (const c of shot.caps) if (t >= c.start) cur = c;
  return cur ? { cap: cur.text, capAge: t - cur.start } : {};
}

// camera move: keys = { fov, lift, from: [pos, target], to: [pos, target], e: easing }
export function moveCam(cam, keys, k) {
  const e = (keys.e || ease)(k);
  const [p0, t0] = keys.from, [p1, t1] = keys.to || keys.from;
  const P = p0.map((v, i) => lerp(v, p1[i], e)), T = t0.map((v, i) => lerp(v, t1[i], e));
  cam.fov = keys.fov ?? 45; cam.position.set(...P); cam.lookAt(new THREE.Vector3(...T));
  cam.setViewOffset(1080, 1920, 0, 1920 * (keys.lift ?? 0), 1080, 1920);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
