#!/usr/bin/env node
// Puts the skill into the folder the user's chat is open on: <folder>/.claude/skills/khaam-reminder/
// Never into the home folder's global ~/.claude/skills.
//   node install.mjs --to "<the chat's folder>"
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inventory } from "./lib/tools.mjs";

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const i = process.argv.indexOf("--to");
const to = i >= 0 ? process.argv[i + 1] : null;
const out = (o) => { console.log(JSON.stringify(o, null, 1)); process.exit(o.ok ? 0 : 1); };
if (!to || !fs.existsSync(to) || !fs.statSync(to).isDirectory()) out({ ok: false, error: 'usage: node install.mjs --to "<the folder this chat is open on>"' });
const folder = path.resolve(to);
const home = path.resolve(os.homedir());
const dest = path.join(folder, ".claude", "skills", "khaam-reminder");
const warn = [];
if (folder === home || path.parse(folder).root === folder) warn.push("المحادثة مفتوحة على مجلد المستخدم الرئيسي أو على القرص نفسه: الأفضل مجلد فاضي خاص بالفيديو. قل للمستخدم بسطر واحد.");
if (path.resolve(src) === dest) out({ ok: true, already: true, installed: dest, tools: inventory(), warn });

const keep = (p) => !/[\\/](_dev|node_modules|\.git)([\\/]|$)/.test(p);
let old = null;
if (fs.existsSync(dest)) { old = (fs.existsSync(path.join(dest, "SKILL.md")) ? (fs.readFileSync(path.join(dest, "SKILL.md"), "utf8").match(/v(\d+\.\d+\.\d+)/) || [])[1] : null) || "?"; fs.rmSync(dest, { recursive: true, force: true }); }
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.cpSync(src, dest, { recursive: true, filter: keep });
const version = (fs.readFileSync(path.join(dest, "SKILL.md"), "utf8").match(/v(\d+\.\d+\.\d+)/) || [])[1];
const files = fs.readdirSync(dest, { recursive: true }).filter((f) => fs.statSync(path.join(dest, f)).isFile()).length;
out({ ok: true, installed: dest, version, files, replaced_version: old, tools: inventory(), warn,
  next: "احذف مجلد الفك المؤقت إن وُجد، واقرأ SKILL.md من مكانه الجديد، ثم قل للمستخدم سطور §1.4 حرفيًا" });
