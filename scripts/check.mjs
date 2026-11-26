#!/usr/bin/env node
// Read-only: says what this computer has for rendering. Installs nothing, downloads nothing.
//   node check.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inventory } from "./lib/tools.mjs";

const skill = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const inv = inventory();
const version = (fs.readFileSync(path.join(skill, "SKILL.md"), "utf8").match(/v(\d+\.\d+\.\d+)/) || [])[1] || "?";
const need = [];
if (!inv.node.ok) need.push("Node.js 22 أو أحدث (الموجود " + inv.node.version + ")");
if (inv.ffmpeg.missing || inv.ffprobe.missing) need.push("FFmpeg: شغّل get-tools.mjs بعد موافقة المستخدم (تنزيل مرة وحدة، حوالي 200 ميقا)");
console.log(JSON.stringify({
  skill: { name: "khaam-reminder", version, folder: skill, installed_in_project: /[\\/]\.claude[\\/]skills[\\/]khaam-reminder$/.test(skill) },
  ...inv, missing: need,
  first_render_note: inv.render_tool.browser_cached ? "أداة الرسم ومتصفحها موجودين من قبل" : "أول فيديو ينزّل أداة الرسم ومتصفحها مرة وحدة (حوالي 380 ميقا على القرص)، فيحتاج نت",
}, null, 1));
