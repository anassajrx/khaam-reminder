---
name: khaam-reminder
description: "تذكير خام: فيديو تذكير عمودي 9:16 من صوت ونص ومصدره: دعاء أو حديث أو آية أو خاطرة. لكل جملة مشهد مرسوم (سطوح، عتبة بيت تحت المطر، بير بين النخل، سوق قديم، طريق في البر، فجر)، وشخصية بثوب وغترة بيضا بدون وجه، والكلمات تضوي مع الصوت والكلمة المهمة بالذهبي، وصوت المكان تحت (مطر، ريح، طيور) بدون موسيقى، وبطاقة المصدر في الآخر. Turns a voice plus its text and source into a 1080x1920 reminder video with drawn scenes, words lit on the voice, ambient sound and no music, rendered to MP4 with cover.png. Never builds a hadith with no source. Use when the user asks for «فيديو تذكير», «سوّ لي فيديو تذكير من هذا الصوت والنص», or says «ثبّت المهارة» with khaam-reminder.zip."
---

# تذكير خام (Khaam Reminder) v1.0.0

By Khaam «خام» (@khaam.hq). Free. One job: a voice, its text and the text's source in; a 9:16 reminder video out (1080×1920 MP4 and `cover.png`), after the user approves the plan. The places, the figure, the light, the words and the sound are drawn and made inside this folder (the rain is one soft recording in `sounds/`). The voice and the text are always the user's.

`<skill>` below is the folder this file is in. Quote every path: folder names may be Arabic or contain spaces.

**How to talk:** the user's language. For Arabic speakers: short, simple Gulf Arabic, one step at a time. Never paste command output; say what it means in a line. The user never opens, moves, renames or edits a file: you do it. Never ask them to type a slash command. The lines in this file marked as replies are sent **as they are written**, with only the `<…>` parts filled in.

## Red lines (always, whatever the request)
- **Never draw a prophet, a companion or an angel**, not even faceless, as a light or a silhouette. The figure is always an ordinary person of today. If asked, reply: `ما أرسم الأنبياء ولا الصحابة ولا الملائكة. أقدر أخلي المشهد مكان وضوء بس، أو بالشخصية العادية.`
- **Never imitate a sheikh's or a reciter's voice**, and never help make one. The voice is the user's own or one they designed.
- **No music, ever:** no instruments, no beats, no nasheed with instruments. The only sound under the voice is the place's (rain, wind, birds, water, a far market). If asked: `ما أحط موسيقى. تحت الصوت يكون صوت المكان بس: مطر، ريح، طيور.`
- **Never build a hadith or an athar with no source** (§2.2). Never change, add or drop a word of the religious text; never add harakat the user did not give, and never translate it yourself (§7).

## 1. Install: the user says «ثبّت المهارة» (or gives you `khaam-reminder.zip`)

1. **Unpack.** If you only have the ZIP: extract it into a new empty temporary folder with `tar -xf "<zip>" -C "<temp>"` (built into Windows 10 and 11, and macOS). If `tar` is missing: Windows PowerShell `$ProgressPreference = 'SilentlyContinue'; Expand-Archive -LiteralPath "<zip>" -DestinationPath "<temp>"` (without the first part it fails in the app), macOS `unzip`. Its root is one folder, `khaam-reminder/`.
2. **Node first.** Run `node --version`. 22 or newer: go on. Missing or older: say so in one line and ask before installing. Windows: `winget install OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements` («اضغط Yes» if Windows asks). macOS: the official LTS `.pkg` from https://nodejs.org. Never Homebrew, never `sudo`. A new install is not on the running app's PATH: call it by full path.
3. **Install into the chat's folder, never globally:** `node "<unpacked>/khaam-reminder/scripts/install.mjs" --to "<the folder this chat is open on>"`. It copies the skill to `<folder>/.claude/skills/khaam-reminder/`. Delete the temporary folder. From now on `<skill>` is the installed folder; read this file there once and work by it in this same chat.
   - If `tools.ffmpeg` or `tools.ffprobe` says `missing`: run `node "<skill>/scripts/get-tools.mjs" --plan`, ask its `ask_user` line as it is, and on a yes run it without `--plan`.
4. **Reply with this one line and stop:**
   `تم ✅ «تذكير خام» جاهزة. حط ملف الصوت في هذا المجلد، والصق النص ومصدره، واكتب: سوّ لي فيديو تذكير من هذا الصوت والنص`
   Add one more line only if a tool is still missing.

## 2. The request: «سوّ لي فيديو تذكير من هذا الصوت والنص»

1. **The voice:** one MP3, WAV or M4A in the chat's folder or its subfolders (skip `.claude` and `.khaam-reminder`). Several: ask which one in one line. Best length: 10 to 60 seconds.
2. **The text and the source gate.** The text is what the user pasted **in this message**, as it is (with its source line if they gave one). Write it to `<folder>/النص.txt` (replace the file if it is there). Only if nothing was pasted, use a `.txt` in the folder. Never take a source from anywhere but the user's words, and never look one up yourself.
   Run `node "<skill>/scripts/gate.mjs" --text "<folder>/النص.txt"`; add `--hadith` if the user called it حديث or أثر, `--verse` if they said it is a verse, `--own` if they said it is their own words.
   - `"ok": false` with `"kind": "hadith"`: **build nothing.** Reply with these two lines and wait:
     `ما بنيت شي: هذا حديث، وما أسوي فيديو لحديث بدون مصدر.`
     `اكتب لي مصدره (مثل: صحيح البخاري ورقم الحديث)، أو درجته من الدرر السنية.`
   - `"ok": false` with `"kind": "verse"`: build nothing. Reply: `ما بنيت شي: هذي آية، وأحتاج اسم السورة ورقم الآية (مثل: الشرح ٥).`
   - When they send the source: add it as the last line of `النص.txt`, as they wrote it, and run the gate again.
   - A خاطرة or the user's own words needs no source; the film then ends without a source card.
3. **Listen.** `node "<skill>/scripts/listen.mjs" --voice "<voice>" --text "<folder>/.khaam-reminder/text.json"`. It hears the voice on this computer (nothing is sent anywhere) and gives every word of the text its time. The first time it fetches its listening tool once (about 450 MB, a few minutes). If `heard_matched` is under two thirds of `words`, say in one line that the voice and the text may not be the same words.
4. **Split.** `node "<skill>/scripts/split.mjs" --folder "<folder>"`. It writes `<folder>/reminder.json`: one scene per phrase, cut where the voice pauses, with a first plan.

## 3. The plan: you design the scenes

Edit `reminder.json`. Never change a scene's `text`, `from` or `to` (they are the voice's). For each scene set, by its meaning:

| Field | Values |
|---|---|
| `place` | `roofs` mud rooftops over an old town, a far minaret, lanterns · `doorstep` a house's step and wooden door, a lamp, rain · `well` a well among palms, a bucket that rises · `souq` an old market, a high wall's shade, a charity box · `road` a desert road, a lone tree, wind and flying papers · `plain` an open ground at the town's edge, long shadows, the dawn |
| `time` | `dusk` · `night` · `morning` · `noon` · `afternoon` · `dawn` |
| `action` (what the figure does) | `none` (no figure: place and light) · `stand` · `sit` (on the step, back straight, head down; `doorstep` only) · `walk` · `pull` (the bucket; `well`) · `give` (walks to the box and opens the hand; `souq`) · `carry` (a heavy sack on the back) · `lift` (raises the head and the hands in dua) |
| `gold` | the key word or two, copied from the scene's text as written. Gold words stay gold |
| `events` | `[{ "type": …, "on": "<a word of this scene>" }]`: `clouds` gather · `rain` swells · `wind` gusts · `lightning` · `dawn` breaks (2 to 2.5 s; put it on the last scene) · `lanterns` light one by one (no `on`) · `sun` clears the wall (`souq`) · `glint` water shines in the bucket (`well`) · `give` the coin drops (`souq`) |
| `weather` | 1 by default; 0.5 lighter rain or wind, up to 1.5 heavier |

Also: `figure` (`man` by default · `old` for «شايب» · `boy` for «ولد» · `none` for «بدون شخصية»), `text_size` (1; 1.15 bigger, 0.9 smaller), `cover_scene` (the scene index, from 0, of the strongest picture with its gold words; the cover is taken from it), `file_name` (a short Arabic name from the text, no punctuation).

**How to choose:** the first scene opens on a place and its light; when it is the lead-in («كان النبي ﷺ يقول», «قال رسول الله ﷺ»), it has no figure (`action: none`). Each later scene shows the phrase's meaning in a place and a deed: worry under night rain, effort at the well, giving at the market, a burden on the road, relief at dawn. Something moves in every scene. One or two gold words a scene. The last scene ends on the dawn when the text allows it.

**A verse** (`kind: verse`): the words are shown still and whole, with no gold, no word-by-word light, no events and no sound under the voice. Keep the scenes calm: `stand` or `none`.

## 4. The plan reply, then wait

Send **one** message in this shape and stop. Nothing is built before «موافق» (or yes in their words). One line a scene: the phrase without its end punctuation, then the time and place, what the figure does, the gold words, the event on its word. Write only what the scene really has.

```
هذي الخطة: <عدد المشاهد> مشاهد، حوالي <الثواني> ثانية، بدون موسيقى.

1. «<الجملة>»: <الوقت والمكان> · <وش تسوي الشخصية، أو: بدون شخصية> · ذهبي: <الكلمات> · <الحدث> على «<الكلمة>»
2. …

وفي الآخر بطاقة المصدر: <سطر الراوي> · <الكتاب والرقم>

موافق؟ أو قل لي وش أغيّر بكلامك.
```
The seconds are the voice's length plus about 4 (the source card and the dawn), rounded. Words for the lines: places «سطوح البيوت» · «عتبة البيت» · «بير بين النخل» · «سوق قديم» · «طريق في البر» · «ساحة مفتوحة»; times «مغرب» · «ليل» · «الصبح» · «الظهر» · «العصر» · «آخر الليل» · «الفجر»; deeds «الشخصية جالسة على العتبة» · «الشخصية تسحب دلو من البير» · «الشخصية تمشي في ظل الجدار وتحط صدقة في الصندوق» · «الشخصية تمشي وعلى ظهرها كيس ثقيل» · «الشخصية ترفع راسها ويديها بالدعاء»; events «الفوانيس تولّع وحدة وحدة» · «الغيم يتجمّع» · «المطر يزيد» · «الريح تهب» · «برق» · «الماي يلمع في الدلو» · «الشمس تطلع من ورا الجدار» · «يطلع الفجر». For `rain` at night write the time as «ليل ومطر». No source card (a خاطرة): leave that line out.

On a change before «موافق», edit `reminder.json`, send the corrected plan the same way and wait again.

## 5. Build

1. Set `"confirmed_by_user": true` in `reminder.json`.
2. Run `node "<skill>/scripts/build.mjs" "<folder>/reminder.json"`. A few minutes; the first time longer (it fetches the drawing tool once, about 380 MB). It prints the MP4's path, `cover.png`, three stills, a sheet of two frames a second, and the loudness.
3. **Look before you speak.** Open the sheet and the stills (Read: you can see images). Check: the first scene follows the plan; the words read right to left with letters joined and harakat whole; the gold words are gold; the figure's headcloth and thobe are whole; the source card reads right. If something is wrong, change `reminder.json` and run again.
4. **Reply with these two lines:**
   `خلص ✅ الفيديو في مجلدك: «<file_name>.mp4» (<الثواني> ثانية)، ومعه غلافه cover.png، جاهز للنشر.`
   `تبي تغيّر شي؟ قل لي بكلامك.`

If a script prints `"ok": false`, read `problems` or `error`, fix the cause and run again. Never hand-edit the rendered video.

## 6. Changes by words, after the film

«خفّف المطر» (`weather` 0.6) · «زيد الريح» (`weather` 1.4) · «كبّر الكلام» (`text_size` 1.15) · «خلّ المشهد الثاني في السوق» (`place`, `time`, `action`) · «غيّر الكلمة الذهبية» (`gold`) · «شايب» / «ولد» / «بدون شخصية» (`figure`) · «غيّر الغلاف» (`cover_scene`): edit `reminder.json` and run the build again; the new film replaces the old file. Then the two lines of §5.4. A new voice or new words: back to §2.

## 7. Two languages: «زيد الترجمة تحت كل سطر»

**Never translate the religious text yourself.** If no translation was pasted, reply: `الصق لي الترجمة الإنجليزية من مصدر موثوق (مثل صفحة الحديث في sunnah.com)، وأحطها تحت كل سطر. ما أترجم النص من عندي.`
With the translation pasted:
1. Give each scene's `en` the part of it that says that scene's words, **copied exactly** (the build itself leaves out quotation marks and a mark at a part's end on screen). The narrator line («Narrated …») and the book with its number go to `source.en` (one line each, in the order of `source.lines`); a page note such as «(See Hadith No. …)» is left out.
2. Set `"bilingual": true` and `"file_name": "<the same name> - بلغتين"`, and run the build. The first film stays as it is; this one has no new cover.
3. Reply: `خلص ✅ النسخة بلغتين في مجلدك: «<file_name>.mp4» (<الثواني> ثانية). الترجمة تحت كل سطر هي اللي أعطيتني، بحروفها.`

## 8. What is inside, and whose it is

- `template/`: the film page and `kit/` (`world.js` the six places in six lights, `character.js` the figure, `camera.js` the slow push, `film.js` draws every frame from time). Ours.
- `scripts/`: install, check, fetch tools, `gate.mjs` (the source gate), `listen.mjs` (word times from the voice), `split.mjs` (the scenes), `build.mjs` (the sound, the render, the cover), `lib/sound.mjs` (the places' sounds made in code; the rain is the soft recording below, looped, about 32 dB under the voice; no music), `lib/png.mjs` (paper and grain made in code).
- `sounds/rain-light.mp3`: a soft light rain, looped with cross-fades under the rain scenes.
- `fonts/`: **Amiri** Bold and **Cormorant Garamond**, SIL Open Font Licence 1.1 (licences beside them).
- Used on the user's computer, none shipped here: **Node.js**, **HyperFrames** (`hyperframes@0.8.225`, fetched by `npx` on the first render with its own browser), **FFmpeg**, and for listening **Transformers.js** with an open **Whisper** model (fetched on the first request into the user's cache folder; it runs on the computer).
- The skill's licence: `LICENSE.md`.

## 9. Limits to say plainly when they matter

- It runs where Claude can run commands on the user's computer (Claude Code: the desktop app's Code tab, the terminal, an IDE).
- It does not check whether a hadith is authentic: it asks for the source and writes it on the card. Checking the grade is the user's (الدرر السنية: «خلاصة حكم المحدث»).
- Word timing comes from the voice: a phrase starts on its first word; single words inside a phrase can lead or lag a little.
- The places, the figure and its deeds are the ones listed in §3; it does not draw other things on request.
