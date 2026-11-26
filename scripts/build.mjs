#!/usr/bin/env node
// «تذكير خام»: turns an approved reminder.json (split.mjs, then the plan filled in) into a 1080x1920 MP4 and cover.png.
//   node build.mjs "<folder>/reminder.json" [--draft] [--no-render]
// The places, the figure, the words and the sound are all made in code here. No music, ever. The project it rendered
// stays in <folder>/.khaam-reminder/<name>/ so a change is one edit and one more run.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { makeBed, writeWav } from "./lib/sound.mjs";
import { grain, paper } from "./lib/png.mjs";
import { HF, inventory, renderEnv, npx } from "./lib/tools.mjs";

const skill = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const file = args.find((a) => !a.startsWith("--"));
const say = (o) => console.log(JSON.stringify(o, null, 1));
const fail = (msg, extra = {}) => { say({ ok: false, error: msg, ...extra }); process.exit(1); };
if (!file || !fs.existsSync(file)) fail('usage: node build.mjs "<reminder.json>" [--draft] [--no-render]');
let doc; try { doc = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")); } catch (e) { fail("reminder.json لا يُقرأ: " + e.message); }
const folder = path.dirname(path.resolve(file));

const PLACES = ["roofs", "doorstep", "well", "souq", "road", "plain", "build", "oasis", "falaj", "dune"];
const TIMES = ["dusk", "night", "morning", "noon", "afternoon", "dawn"];
const ACTIONS = ["none", "stand", "sit", "walk", "pull", "give", "carry", "lift", "lay", "touch", "plant", "climb"];
const EVENTS = ["dates", "sprout", "clouds", "rain", "wind", "lightning", "dawn", "lanterns", "sun", "glint", "give", "shadows", "lift"];
const FIGS = ["man", "old", "boy", "none"];

// ---- checks ----
const problems = [];
const S = doc.scenes || [];
if (!doc.confirmed_by_user) problems.push("confirmed_by_user ليست true: اعرض الخطة وانتظر «موافق»");
if (!fs.existsSync(doc.voice || "")) problems.push("voice: ملف الصوت مو موجود في " + doc.voice);
if (doc.kind === "hadith" && !(doc.source && doc.source.lines && doc.source.lines.length)) problems.push("حديث بدون مصدر: ما ينبني");
if (!FIGS.includes(doc.figure || "man")) problems.push(`figure: «${doc.figure}» (${FIGS.join(" ")})`);
const wordsFile = path.join(folder, ".khaam-reminder", "words.json");
if (!fs.existsSync(wordsFile)) problems.push("words.json ناقص: شغّل listen.mjs ثم split.mjs");
S.forEach((s, i) => {
  if (!PLACES.includes(s.place)) problems.push(`مشهد ${i + 1} place: «${s.place}» (${PLACES.join(" ")})`);
  if (!TIMES.includes(s.time)) problems.push(`مشهد ${i + 1} time: «${s.time}» (${TIMES.join(" ")})`);
  if (!ACTIONS.includes(s.action || "none")) problems.push(`مشهد ${i + 1} action: «${s.action}» (${ACTIONS.join(" ")})`);
  for (const e of s.events || []) if (!EVENTS.includes(e.type)) problems.push(`مشهد ${i + 1} event: «${e.type}» (${EVENTS.join(" ")})`);
});
if (problems.length) fail("الملف ما اكتمل", { problems });

// ---- words and times ----
const norm = (w) => String(w).normalize("NFC").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N}]/gu, "");
const screen = (w) => String(w).replace(/[،,.:؛;!"«»“”()\[\]﴾﴿…]+/g, "").trim(); // harakat kept: the quoted text shows in full
// the translation as pasted, with no quotation marks and no mark at its end (on-screen text ends without punctuation)
const enScreen = (s) => String(s || "").replace(/["“”«»]/g, "").replace(/\s+/g, " ").trim().replace(/[\s,.;:،]+$/, "");
const W = JSON.parse(fs.readFileSync(wordsFile, "utf8")).words;
const LEAD = 0.25;
let wi = 0;
const verse = doc.kind === "verse";
const goldHit = (w, gold) => { const a = norm(w); return gold.some((g) => { const b = norm(g); return b && (a === b || (a.length > b.length && a.endsWith(b) && /^(و|ف|ب|ل|ك|وال|فال|بال|ول|وب)$/.test(a.slice(0, a.length - b.length)))); }); };
const scenes = S.map((s, i) => {
  const n = s.text.split(/\s+/).filter((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length).length;
  const ws = W.slice(wi, wi + n); wi += n;
  const gold = verse ? [] : s.gold || [];
  return { src: s, words: ws.map((w) => ({ text: screen(w.text), s: +(w.start + LEAD).toFixed(3), e: +(w.end + LEAD).toFixed(3), gold: !verse && goldHit(w.text, gold), raw: w.text })).filter((w) => w.text) };
});
if (wi !== W.length) fail("عدد كلمات المشاهد ما يطابق النص: لا تغيّر نص المشاهد، شغّل split.mjs من جديد", { scene_words: wi, text_words: W.length });
const findWord = (sc, on) => { if (on == null) return null; const k = sc.words.findIndex((w) => norm(w.raw) === norm(on) || goldHit(w.raw, [on])); return k >= 0 ? sc.words[k] : null; };
const lastEnd = scenes[scenes.length - 1].words.slice(-1)[0].e;
scenes.forEach((sc, i) => { sc.t0 = i === 0 ? 0 : +(((scenes[i - 1].words.slice(-1)[0].e + sc.words[0].s) / 2)).toFixed(3); });
const film = [];
let dawnEnd = 0;
scenes.forEach((sc, i) => {
  const s = sc.src, events = [];
  if (!verse) for (const e of s.events || []) {
    const w = findWord(sc, e.on) || sc.words[0];
    const ev = { type: e.type, at: w.s };
    if (e.type === "lanterns") { ev.at = sc.words[0].s - 0.1; ev.span = Math.max(1.2, sc.words.slice(-1)[0].e - sc.words[0].s); }
    if (e.type === "dawn") dawnEnd = Math.max(dawnEnd, w.s + 2.3);
    events.push(ev);
  }
  if (s.action === "give" && !events.some((e) => e.type === "give")) { const g = sc.words.filter((w) => w.gold).slice(-1)[0] || sc.words[Math.floor(sc.words.length * 0.6)]; events.push({ type: "give", at: g.s }); }
  const dawnTo = events.some((e) => e.type === "dawn") && s.time !== "dawn" ? "dawn" : null;
  film.push({ t0: sc.t0, t1: 0, place: s.place, time: s.time, dawnTo, weather: Math.max(0.3, Math.min(1.5, +s.weather || 1)), action: doc.figure === "none" ? "none" : s.action || "none", words: sc.words.map(({ text, s: a, e, gold }) => ({ text, s: a, e, gold })), en: doc.bilingual ? enScreen(s.en) : "", events });
});
let srcT0 = null, DUR;
if (doc.source && doc.source.lines && doc.source.lines.length) { srcT0 = +Math.max(lastEnd + 0.7, dawnEnd - 0.25).toFixed(3); DUR = +(srcT0 + 3.4).toFixed(3); }
else DUR = +(lastEnd + 1.6).toFixed(3);
film.forEach((f, i) => { f.t1 = i < film.length - 1 ? film[i + 1].t0 : DUR; });
const data = { dur: DUR, kind: doc.kind, figure: doc.figure || "man", bilingual: !!doc.bilingual, size: doc.text_size || 1, scenes: film,
  source: srcT0 != null ? { t0: srcT0, lines: doc.source.lines.map(screen), en: doc.bilingual ? (doc.source.en || []).map(enScreen) : [] } : null };

// ---- the project ----
const safe = (s) => String(s).replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
const name = safe(doc.file_name || path.basename(doc.voice).replace(/\.[^.]+$/, "") + " - تذكير");
const slug = "reminder-" + Buffer.from(name).toString("hex").slice(0, 16);
const proj = path.join(folder, ".khaam-reminder", slug);
fs.mkdirSync(path.join(proj, "assets", "kit"), { recursive: true }); fs.mkdirSync(path.join(proj, "assets", "fonts"), { recursive: true });
for (const f of fs.readdirSync(path.join(skill, "template", "kit"))) fs.copyFileSync(path.join(skill, "template", "kit", f), path.join(proj, "assets", "kit", f));
for (const f of ["Amiri-Bold.ttf", "CormorantGaramond.ttf"]) fs.copyFileSync(path.join(skill, "fonts", f), path.join(proj, "assets", "fonts", f));
if (!fs.existsSync(path.join(proj, "assets", "grain.png"))) grain(path.join(proj, "assets", "grain.png"), 256, 7);
if (!fs.existsSync(path.join(proj, "assets", "paper.png"))) paper(path.join(proj, "assets", "paper.png"), 512, 11);
const inv = inventory();
if (inv.ffmpeg.missing) fail("FFmpeg ناقص", { fix: "node scripts/get-tools.mjs (بعد موافقة المستخدم)" });
const { env, ffmpeg } = renderEnv();
const ff = (a) => spawnSync(ffmpeg.path, ["-hide_banner", "-nostats", "-y", ...a], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26 });
// loudness from FFmpeg's ebur128 summary (the per-frame lines are skipped): integrated LUFS and true peak
const lufs = (f, pre = []) => { const r = ff([...pre, "-i", f, "-vn", "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"]); const s = r.stderr || "", k = s.lastIndexOf("Summary:"), t = k >= 0 ? s.slice(k) : ""; const I = t.match(/I:\s+(-?[\d.]+) LUFS/), P = t.match(/Peak:\s+(-?[\d.]+|-inf) dBFS/); return { I: I ? +I[1] : null, peak: P ? (P[1] === "-inf" ? -99 : +P[1]) : null }; };
const A = (f) => path.join(proj, "assets", f);

// ---- the sound: the voice, the place's bed under it, no music; one gain + a limiter to -14 LUFS ----
let r = ff(["-i", doc.voice, "-af", `aresample=48000,adelay=${Math.round(LEAD * 1000)}:all=1,apad=whole_dur=${DUR}`, "-ac", "2", "-t", String(DUR), A("voice.wav")]);
if (r.status !== 0) fail("ما قدرت أحوّل ملف الصوت", { log: (r.stderr || "").split(/\r?\n/).slice(-4) });
const Lv = lufs(A("voice.wav")).I;
if (Lv == null || Lv < -60) fail("الصوت صامت أو ما انقاس");
let mixIn = A("voice.wav"), bedNote = "no bed (verse)";
if (!verse) {
  // the rain recording (sounds/rain-light.mp3), decoded once to 48 kHz stereo floats for the loop
  let rainRec = null;
  const rainFile = path.join(skill, "sounds", "rain-light.mp3");
  if (fs.existsSync(rainFile)) {
    const d = spawnSync(ffmpeg.path, ["-v", "error", "-i", rainFile, "-ac", "2", "-ar", "48000", "-f", "f32le", "-"], { maxBuffer: 1 << 28, windowsHide: true });
    if (d.status === 0 && d.stdout && d.stdout.length > 8) {
      const b = Buffer.from(d.stdout), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length - (b.length % 8)))), n = f.length / 2, L = new Float32Array(n), R = new Float32Array(n);
      for (let i = 0; i < n; i++) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; }
      rainRec = { L, R };
    }
  }
  const bed = makeBed(film.map((f) => ({ t0: f.t0, place: f.place, events: f.events, weather: f.weather })), DUR, null, 6369, rainRec);
  writeWav(A("bed.wav"), bed);
  const Lb = lufs(A("bed.wav"), ["-ss", String(LEAD), "-t", String(lastEnd - LEAD)]).I ?? -40;
  const g = Lv - 15 - Lb, tv = lastEnd + 0.2;
  const ins = ["-i", A("voice.wav"), "-i", A("bed.wav")];
  let fc = `[1:a]volume=${g.toFixed(2)}dB,volume='if(lt(t,${tv}),1,min(1.9,1+(t-${tv})*1.1))':eval=frame[b];[0:a][b]amix=inputs=2:normalize=0:duration=first[m]`;
  bedNote = "bed 15 dB under the voice while it speaks, about -9 on the card";
  if (bed.rain) {
    // the rain stays soft: about 32 dB under the voice, measured on its own stem
    writeWav(A("rain.wav"), bed.rain);
    const Lr = lufs(A("rain.wav")).I ?? -60, gr = Lv - 32 - Lr;
    ins.push("-i", A("rain.wav"));
    fc = `[1:a]volume=${g.toFixed(2)}dB,volume='if(lt(t,${tv}),1,min(1.9,1+(t-${tv})*1.1))':eval=frame[b];[2:a]volume=${gr.toFixed(2)}dB[r];[0:a][b][r]amix=inputs=3:normalize=0:duration=first[m]`;
    bedNote += "; the rain (a soft recording) 32 dB under the voice";
  }
  r = ff([...ins, "-filter_complex", fc, "-map", "[m]", "-ar", "48000", A("premix.wav")]);
  if (r.status !== 0) fail("المكس ما اكتمل", { log: (r.stderr || "").split(/\r?\n/).slice(-4) });
  mixIn = A("premix.wav");
}
// one gain and a limiter (-2 dBFS, room for the AAC); the gain is corrected once or twice so the result lands on -14
let gain = -14 - lufs(mixIn).I, got = null;
for (let i = 0; i < 3; i++) {
  r = ff(["-i", mixIn, "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.79:attack=5:release=60:level=0`, "-ar", "48000", A("mix.wav")]);
  if (r.status !== 0) fail("ضبط الصوت ما اكتمل");
  got = lufs(A("mix.wav"));
  if (Math.abs(got.I + 14) <= 0.2) break;
  gain += -14 - got.I;
}

const audio = `<audio id="mix" class="clip" src="assets/mix.wav" data-start="0" data-duration="${DUR}" data-track-index="1" data-volume="1"></audio>`;
const html = fs.readFileSync(path.join(skill, "template", "index.html"), "utf8").replace("__DURATION__", String(DUR)).replace("__AUDIO__", audio).replace("__DATA__", () => JSON.stringify(data));
fs.writeFileSync(path.join(proj, "index.html"), html);
fs.writeFileSync(path.join(proj, "hyperframes.json"), JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 2));
fs.writeFileSync(path.join(proj, "package.json"), JSON.stringify({ name: slug, private: true, type: "module" }, null, 2));
fs.writeFileSync(path.join(proj, "meta.json"), JSON.stringify({ id: slug, name }, null, 2));
const coverAt = (() => { const k = Math.max(0, Math.min(film.length - 1, doc.cover_scene == null ? 1 : doc.cover_scene)); return +Math.min(film[k].t1 - 0.3, film[k].words.slice(-1)[0].e + 0.6).toFixed(2); })();
const result = { ok: true, seconds: DUR, mix_lufs: got.I, mix_true_peak: got.peak, scenes: film.length, gold: film.reduce((a, f) => a + f.words.filter((w) => w.gold).length, 0), events: film.reduce((a, f) => a + f.events.length, 0), sound: bedNote, cover_at: coverAt, project: proj };
if (flag("--no-render")) { say({ ...result, rendered: false }); process.exit(0); }

// ---- render ----
if (!inv.ready) fail("أدوات الرندر ناقصة", { fix: "node scripts/get-tools.mjs (بعد موافقة المستخدم)" });
const mp4 = path.join(folder, name + ".mp4"), tmp = path.join(proj, "render.mp4"), t0 = Date.now();
// a computer short of memory can drop the capture workers: then the render runs again with fewer of them
let rr = null, tries = 0, rlog = "";
for (const extra of [[], ["--workers", "2"], ["--low-memory-mode"]]) {
  tries++; fs.rmSync(tmp, { force: true });
  const rargs = ["--yes", HF, "render", "--output", tmp, ...extra];
  if (flag("--draft")) rargs.push("--quality", "draft");
  rr = npx(rargs, { cwd: proj, env });
  rlog += `\n===== try ${tries} ${extra.join(" ")}\n` + (rr.stdout || "") + (rr.stderr || "");
  if (rr.status === 0 && fs.existsSync(tmp)) break;
}
fs.writeFileSync(path.join(proj, "render.log"), rlog);
if (rr.status !== 0 || !fs.existsSync(tmp)) fail("الرندر ما اكتمل", { tries, fix: "سكّر البرامج الثقيلة وشغّل البناء مرة ثانية", log: ((rr.stdout || "") + (rr.stderr || "")).split(/\r?\n/).filter(Boolean).slice(-8) });
r = ff(["-i", tmp, "-i", A("mix.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", mp4]);
if (r.status !== 0) fail("ما قدرت أركّب الصوت على الفيديو");
fs.rmSync(tmp, { force: true });
const shots = path.join(folder, name + " - صور"); fs.mkdirSync(shots, { recursive: true });
const stills = [];
film.slice(1).filter((f) => f.action !== "none").slice(0, 3).forEach((f, i) => { const at = Math.min(f.t1 - 0.3, f.words.slice(-1)[0].e + 0.3); const o = path.join(shots, `لقطة-${i + 1}.png`); ff(["-ss", at.toFixed(2), "-i", mp4, "-frames:v", "1", o]); if (fs.existsSync(o)) stills.push(o); });
const sheet = path.join(shots, "كل-نص-ثانية.jpg"), cols = 8, rows = Math.ceil(Math.ceil(DUR * 2) / cols);
ff(["-i", mp4, "-vf", `fps=2,scale=200:-1,tile=${cols}x${rows}:padding=4:margin=4:color=0x141414`, "-frames:v", "1", "-q:v", "3", sheet]);
let cover = null;
if (!doc.bilingual) { cover = path.join(folder, "cover.png"); ff(["-ss", String(coverAt), "-i", mp4, "-frames:v", "1", cover]); }
const fin = lufs(mp4);
say({ ...result, rendered: true, video: mp4, cover, stills, sheet: fs.existsSync(sheet) ? sheet : null, lufs: fin.I, peak_dbfs: fin.peak, render_seconds: Math.round((Date.now() - t0) / 1000), render_tries: tries,
  look: "افتح الصفحة كل-نص-ثانية واللقطات (Read) وتأكد قبل ما تقول للمستخدم إنه جاهز" });
