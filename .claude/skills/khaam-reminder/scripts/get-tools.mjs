#!/usr/bin/env node
// Fetches FFmpeg and FFprobe into ~/.cache/khaam-reminder/tools when the computer has none.
// Run only after the user's yes. No admin rights, nothing added to PATH, nothing outside that folder.
//   node get-tools.mjs --plan     (says what it would fetch; fetches nothing)
//   node get-tools.mjs            (fetches)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { CACHE, find, npx } from "./lib/tools.mjs";

const PKGS = ["ffmpeg-static@5.2.0", "ffprobe-static@3.1.0"];
const have = { ffmpeg: find("ffmpeg"), ffprobe: find("ffprobe") };
if (have.ffmpeg && have.ffprobe) { console.log(JSON.stringify({ ok: true, already: true, ffmpeg: have.ffmpeg, ffprobe: have.ffprobe })); process.exit(0); }
const plan = { will_fetch: PKGS, from: "registry.npmjs.org and github.com/eugeneware/ffmpeg-static (the FFmpeg build)", into: path.join(CACHE, "tools"), about_mb: 200, ask_user: "ناقص برنامج FFmpeg اللي يحوّل الصور لفيديو. أنزّله لك؟ مجاني، حوالي 200 ميقا، مرة وحدة، وينحفظ في مجلد خاص بالمهارة بدون صلاحيات مدير." };
if (process.argv.includes("--plan")) { console.log(JSON.stringify({ ok: true, plan }, null, 1)); process.exit(0); }

const dir = path.join(CACHE, "tools");
fs.mkdirSync(dir, { recursive: true });
if (!fs.existsSync(path.join(dir, "package.json"))) fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "khaam-reminder-tools", private: true }, null, 2));
const npm = (args) => (process.platform === "win32" ? spawnSync("npm " + args.join(" "), { cwd: dir, shell: true, encoding: "utf8", windowsHide: true }) : spawnSync("npm", args, { cwd: dir, encoding: "utf8" }));
const r = npm(["install", "--no-audit", "--no-fund", "--ignore-scripts", ...PKGS]);
if (r.status !== 0) { console.log(JSON.stringify({ ok: false, step: "npm install", log: ((r.stdout || "") + (r.stderr || "")).split(/\r?\n/).slice(-12) })); process.exit(1); }
// ffmpeg-static keeps its binary out of the package: its own installer downloads the build for this computer
const inst = spawnSync(process.execPath, [path.join(dir, "node_modules", "ffmpeg-static", "install.js")], { cwd: path.join(dir, "node_modules", "ffmpeg-static"), encoding: "utf8", windowsHide: true });
// ffprobe-static ships every system's build: keep this computer's, drop the rest
try {
  const bin = path.join(dir, "node_modules", "ffprobe-static", "bin");
  for (const plat of fs.readdirSync(bin)) {
    if (plat !== process.platform) { fs.rmSync(path.join(bin, plat), { recursive: true, force: true }); continue; }
    for (const arch of fs.readdirSync(path.join(bin, plat))) if (arch !== process.arch) fs.rmSync(path.join(bin, plat, arch), { recursive: true, force: true });
  }
} catch {}
const now = { ffmpeg: find("ffmpeg"), ffprobe: find("ffprobe") };
const ok = !!(now.ffmpeg && now.ffprobe);
console.log(JSON.stringify({ ok, ffmpeg: now.ffmpeg, ffprobe: now.ffprobe, ...(ok ? {} : { log: ((inst.stdout || "") + (inst.stderr || "")).split(/\r?\n/).slice(-12) }) }, null, 1));
process.exit(ok ? 0 : 1);
void npx;
