#!/usr/bin/env node
// «تذكير خام»: the source gate. Reads the text the user gave and says what it is and whether its source is there.
//   node gate.mjs --text "<folder>/النص.txt" [--hadith] [--verse] [--own]
//   --hadith: the user called it حديث or أثر · --verse: the user said it is a verse · --own: the user said they are their own words
// Writes <folder>/.khaam-reminder/text.json { kind, body, source } when the build may go on.
// A hadith or athar needs its book and number, or its grade. A verse needs its sura and verse number. A خاطرة needs nothing.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const say = (o) => { console.log(JSON.stringify(o, null, 1)); process.exit(o.ok ? 0 : 1); };
const file = opt("--text");
if (!file || !fs.existsSync(file)) say({ ok: false, error: 'usage: node gate.mjs --text "<the text file>" [--hadith] [--verse] [--own]' });
const raw = fs.readFileSync(file, "utf8").replace(/^﻿/, "").replace(/\r/g, "").trim();
const plain = (s) => s.replace(/[ً-ٰٟـ]/g, "").replace(/[إأآٱ]/g, "ا");

const BOOKS = /(البخاري|بخاري|مسلم|الترمذي|ترمذي|ابو داود|أبو داود|ابي داود|النسائي|ابن ماجه|ابن ماجة|مسند احمد|احمد|الموطا|مالك|الدارمي|ابن حبان|الحاكم|المستدرك|البيهقي|الطبراني|ابن خزيمة|رياض الصالحين|الادب المفرد|متفق عليه|bukhari|muslim|tirmidhi|abu dawud|nasa|ibn majah|ahmad|muwatta)/i;
const GRADE = /(صحيح|حسن|اسناده صحيح|اسناده حسن|متفق عليه|sahih|hasan)/i;
const NUM = /[0-9٠-٩]+/;
const SURA = /(سورة|سوره|\[\s*[\p{L} ]+\s*[:：]\s*[0-9٠-٩]+\s*\]|surah|al-)/iu;
const HADITH_SIGNS = /(قال رسول الله|رسول الله|النبي|ﷺ|صلى الله عليه وسلم|رضي الله عنه|رضي الله عنها|رضي الله عنهما|عن [^ ]+ (بن|ابن) [^ ]+|حديث)/;
const VERSE_SIGNS = /(﴿|﴾|قال الله تعالى|قال تعالى|بسم الله الرحمن الرحيم)/;

// the source line: a line (or a last sentence after «—») that names a book with a number, a grade, or a sura with a verse
const lines = raw.split(/\n+/).map((l) => l.trim()).filter(Boolean);
let source = null, bodyLines = lines;
const isSource = (l) => { const p = plain(l); return (BOOKS.test(p) && (NUM.test(p) || GRADE.test(p))) || (/^(رواه|اخرجه|المصدر|المرجع|source)/i.test(p)) || (SURA.test(p) && NUM.test(p) && p.length < 80) || (GRADE.test(p) && p.length < 60 && !/[،,]/.test(p.slice(0, 10)) && lines.length > 1); };
if (lines.length > 1 && isSource(lines[lines.length - 1])) { source = lines[lines.length - 1]; bodyLines = lines.slice(0, -1); }
else { const m = raw.match(/[\[(（]([^\])）]{3,80})[\])）]\s*$/); if (m && isSource(m[1])) { source = m[1].trim(); bodyLines = [raw.slice(0, m.index).trim()]; } }
const body = bodyLines.join("\n");
const pb = plain(body);

let kind = "words";
if (args.includes("--verse") || (VERSE_SIGNS.test(pb) && !HADITH_SIGNS.test(pb))) kind = "verse";
else if (args.includes("--hadith") || HADITH_SIGNS.test(pb)) kind = "hadith";
if (args.includes("--own")) kind = "words";

const out = path.join(path.dirname(path.resolve(file)), ".khaam-reminder", "text.json");
if (kind === "hadith" && !source)
  say({ ok: false, kind, has_source: false, stop: "لا تبني شي. اسأل عن المصدر بسطر §2.2 حرفيًا، وانتظر." });
if (kind === "verse" && !(source && NUM.test(plain(source))))
  say({ ok: false, kind, has_source: false, stop: "لا تبني شي. اسأل عن اسم السورة ورقم الآية بسطر §2.2 حرفيًا، وانتظر." });
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ kind, body, source, file: path.resolve(file) }, null, 1));
say({ ok: true, kind, source, file: out });
