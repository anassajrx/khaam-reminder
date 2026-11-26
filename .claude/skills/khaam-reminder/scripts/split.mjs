#!/usr/bin/env node
// «تذكير خام»: one scene per phrase, cut at the voice's pauses; writes <folder>/reminder.json with a first plan.
//   node split.mjs --folder "<the chat's folder>"
// Reads .khaam-reminder/text.json (gate.mjs) and .khaam-reminder/words.json (listen.mjs). A phrase ends at . ، : ؛ ؟ !
// or a new line, where the voice really pauses; a phrase over ten words is cut at its longest pause.
// The plan it writes is a start: Claude sets each scene's place, time, action, gold words and event by its meaning.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const say = (o) => { console.log(JSON.stringify(o, null, 1)); process.exit(o.ok ? 0 : 1); };
const folder = path.resolve(opt("--folder") || ".");
const T = JSON.parse(fs.readFileSync(path.join(folder, ".khaam-reminder", "text.json"), "utf8"));
const Wd = JSON.parse(fs.readFileSync(path.join(folder, ".khaam-reminder", "words.json"), "utf8"));
const W = Wd.words;
const ends = (w) => /[.،,:؛;؟?!]$|[.،,:؛;؟?!]["»”﴾﴿)]*$/.test(w);
const gapAfter = (k) => (k < W.length - 1 ? W[k + 1].start - W[k].end : 9);

// phrases
let groups = [], cur = [];
W.forEach((w, k) => { cur.push(k); if (k === W.length - 1 || (ends(w.text) && gapAfter(k) >= 0.12)) { groups.push(cur); cur = []; } });
if (cur.length) groups.push(cur);
const cut = (g) => { if (g.length <= 10) return [g]; let best = 2, bg = -1; for (let i = 2; i < g.length - 2; i++) if (gapAfter(g[i]) > bg) { bg = gapAfter(g[i]); best = i; } return [...cut(g.slice(0, best + 1)), ...cut(g.slice(best + 1))]; };
groups = groups.flatMap(cut);

// a first plan by order; the last scene ends on the dawn
const PLAN = [
  { place: "roofs", time: "dusk", action: "none", event: "lanterns" },
  { place: "doorstep", time: "night", action: "sit", event: "rain" },
  { place: "well", time: "morning", action: "pull", event: "glint" },
  { place: "souq", time: "noon", action: "give", event: "sun" },
  { place: "road", time: "afternoon", action: "carry", event: "wind" },
];
const LAST = { place: "plain", time: "night", action: "lift", event: "dawn" };
const r3 = (x) => Math.round(x * 1000) / 1000;
const scenes = groups.map((g, i) => {
  const p = i === groups.length - 1 && groups.length > 1 ? LAST : PLAN[i % PLAN.length];
  const ws = g.map((k) => W[k]);
  const last = ws[ws.length - 1].text.replace(/[^\p{L}ً-ٰٟ]/gu, "");
  return { text: ws.map((w) => w.text).join(" "), from: r3(ws[0].start), to: r3(ws[ws.length - 1].end), place: p.place, time: p.time, action: p.action,
    gold: T.kind === "verse" ? [] : [last], events: T.kind === "verse" ? [] : [{ type: p.event, on: p.event === "lanterns" ? ws[0].text : last }], en: "" };
});
// the source card: «عن …» first, the book last in gold
let card = null;
if (T.source) {
  const parts = T.source.split(/[،,]/).map((s) => s.trim()).filter(Boolean);
  const who = parts.filter((p) => /^عن /.test(p)), rest = parts.filter((p) => !/^عن /.test(p));
  card = { lines: [...who, ...rest], en: [] };
}
const doc = { voice: Wd.voice, duration: Wd.duration, kind: T.kind, figure: "man", text_size: 1, scenes, source: card, bilingual: false, cover_scene: Math.min(1, scenes.length - 1), confirmed_by_user: false, file_name: "" };
const out = path.join(folder, "reminder.json");
fs.writeFileSync(out, JSON.stringify(doc, null, 1));
say({ ok: true, file: out, kind: T.kind, seconds: Wd.duration, scenes: scenes.map((s, i) => `${i + 1}. ${s.from.toFixed(1)}-${s.to.toFixed(1)} ${s.text}`),
  next: "عدّل لكل مشهد place و time و action و gold و events حسب المعنى (§3)، ثم اعرض الخطة (§4) وانتظر «موافق»" });
