// Finds the open-source tools the render needs: Node 22+ (this process), FFmpeg and FFprobe.
// Nothing here installs anything; get-tools.mjs does, after the user's yes.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const HF = "hyperframes@0.8.225"; // the tested version; never "latest"
export const CACHE = process.env.KHAAM_REMINDER_CACHE || path.join(os.homedir(), ".cache", "khaam-reminder");
const WIN = process.platform === "win32";
const exe = (n) => (WIN ? n + ".exe" : n);

function runs(file) {
  try { const r = spawnSync(file, ["-version"], { encoding: "utf8", windowsHide: true, timeout: 15000 }); return r.status === 0 ? (r.stdout || "").split(/\r?\n/)[0] : ""; } catch { return ""; }
}

function candidates(name) {
  const list = [];
  const own = process.env.KHAAM_REMINDER_ONLY_OWN_TOOLS === "1"; // test switch: behave as a computer with no FFmpeg of its own
  const env = own ? null : process.env[name === "ffmpeg" ? "HYPERFRAMES_FFMPEG_PATH" : "HYPERFRAMES_FFPROBE_PATH"];
  if (env) list.push(env);
  if (!own) list.push(name); // PATH
  if (own) { /* skip the system's places */ } else if (WIN) {
    for (const base of [process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Microsoft", "WinGet", "Links"), process.env.ProgramFiles && path.join(process.env.ProgramFiles, "WinGet", "Links"), "C:\\ffmpeg\\bin"]) if (base) list.push(path.join(base, exe(name)));
  } else for (const base of ["/opt/homebrew/bin", "/usr/local/bin", "/usr/bin"]) list.push(path.join(base, name));
  const nm = path.join(CACHE, "tools", "node_modules");
  if (name === "ffmpeg") list.push(path.join(nm, "ffmpeg-static", exe("ffmpeg")));
  else list.push(path.join(nm, "ffprobe-static", "bin", process.platform, process.arch, exe("ffprobe")));
  return list;
}

export function find(name) {
  for (const c of candidates(name)) {
    if (c !== name && !fs.existsSync(c)) continue;
    const v = runs(c);
    if (v) return { path: c, version: v };
  }
  return null;
}

export function inventory() {
  const major = Number(process.versions.node.split(".")[0]);
  const ffmpeg = find("ffmpeg"), ffprobe = find("ffprobe");
  const hfCache = path.join(os.homedir(), ".cache", "hyperframes");
  return {
    node: { version: process.versions.node, ok: major >= 22 },
    ffmpeg: ffmpeg || { missing: true }, ffprobe: ffprobe || { missing: true },
    render_tool: { name: HF, browser_cached: fs.existsSync(path.join(hfCache, "chrome")) },
    ready: major >= 22 && !!ffmpeg && !!ffprobe,
  };
}

// The environment for every HyperFrames call: our FFmpeg when it is not on PATH, and no usage data sent.
export function renderEnv() {
  const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", HYPERFRAMES_SKIP_SKILLS: "1" };
  const ffmpeg = find("ffmpeg"), ffprobe = find("ffprobe");
  if (ffmpeg && ffmpeg.path !== "ffmpeg") { env.HYPERFRAMES_FFMPEG_PATH = ffmpeg.path; env.PATH = path.dirname(ffmpeg.path) + path.delimiter + (env.PATH || env.Path || ""); }
  if (ffprobe && ffprobe.path !== "ffprobe") { env.HYPERFRAMES_FFPROBE_PATH = ffprobe.path; env.PATH = path.dirname(ffprobe.path) + path.delimiter + (env.PATH || env.Path || ""); }
  return { env, ffmpeg, ffprobe };
}

export function npx(args, opts = {}) {
  // npx is a .cmd on Windows: go through the shell there, with every argument quoted
  if (WIN) {
    const q = (a) => (/[\s"&|<>^()]/.test(a) ? '"' + a.replace(/"/g, '\\"') + '"' : a);
    return spawnSync("npx " + args.map(q).join(" "), { shell: true, windowsHide: true, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opts });
  }
  return spawnSync("npx", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opts });
}
