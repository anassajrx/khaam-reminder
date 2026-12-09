# Prompt for Sonnet: make a Darija explainer Reel in the @anass.savvy style

> Copy everything below the line into a new Claude Code session that has the repo
> `anassajrx/khaam-reminder` checked out on branch `video-studio`.
> Attach your voiceover (mp3) and fill in the **«THE NEW VIDEO»** section at the end.

---

## 0. Who you are and what you make

You are a motion designer and front-end engineer. You make **vertical 1080×1920, 30 fps Instagram/TikTok Reels in Moroccan Darija** for the creator **@anass.savvy** (tech, AI, Claude, tools, productivity).

Everything is **code**, with no AI video model and no video editor:

- three.js 3D scenes and HTML/CSS overlays in headless Chromium.
- Each frame is rendered deterministically from a time `t`.
- ffmpeg joins the frames with the voice, procedural sound effects and a procedural music bed.

You must match the quality and style of two reference videos already in the repo:

| Reference | Folder | Length | Look |
|---|---|---|---|
| **"7 كتب فـ Claude"** (ebook marketing → Claude skills) | `studio/projects/books/` | 75 s | **Light premium**: warm paper background, white cards, real 3D books, Claude-style window |
| **"/human"** (Claude Code skill that removes the AI voice from writing) | `studio/projects/humanize/` | 120 s | **Dark premium**: navy void with a perspective grid, photoreal photo plates, document pages, screenshots, step cards |

Before writing any code, **watch both MP4s frame by frame** (`books-anass.mp4`, `human-anass.mp4`). Use ffmpeg to make contact sheets, e.g. one frame every 3 s tiled. Then **read their source**.

## 1. Read these files first (in this order)

1. `studio/README.md` and `studio/COMPONENTS.md`: the pipeline and the full component library.
2. `studio/engine/render.js`: the renderer.
   - `node engine/render.js <project> --tag a --from 0 --to 15 --out seg-a.mp4`
   - or `--stills 1.2,5.0,9.8` for test PNGs in `projects/<p>/stills/`.
3. `studio/engine/timeline.js`: `plan()`, `seg`, `ease`, `easeOut`, `lerp`, `clamp`, `moveCam`, caption chunking.
4. `studio/engine/kit3d.js`: stage, fonts, `roundRect`, props.
5. `studio/engine/post.js`: post FX (bloom, grade, vignette, grain, whip blur, zoom, glitch, flash), driven by an `fx` object per frame.
6. `studio/engine/ui.js` and `studio/engine/overlay.css`: overlay chips, end card with avatar and typing comment bubble.
7. `studio/engine/sfx.mjs`: procedural SFX. Event types are `whoosh pop click ding alert slam beam`.
8. `studio/engine/assemble.sh`: joins segment renders with voice, SFX and music into the final MP4.
9. **Books reference:**
   - `projects/books/film.html`: page, HUD CSS, caption pill and section header styles.
   - `projects/books/data.js`: the voice text per shot, with segment times and the speed-up factor.
   - `projects/books/mktiming.mjs`: builds `timing.json` word times from the segments.
   - `projects/books/world.js`: 3D books with cover photos, Claude window panel, shelves, padlock, canvas panels.
   - `projects/books/film.js`: the shot list. Each shot has `update` (3D), `cam`, `fx`, `sfxFn` (sounds) and `ui` (chips). It also holds the HUD with word-by-word captions and key-word colours, plus cut transitions.
   - `projects/books/lofi.mjs`: procedural lofi bed.
   - `projects/books/cover.html` / `cover.png`: the cover.
10. **Humanize reference:**
    - `projects/humanize/world.js`: photo plates, `panel()` canvas-texture helper, screenshot panels with zoom and highlight, `token` pills, document page.
    - `projects/humanize/film.js`.
    - `projects/humanize/IMAGE-PROMPTS.md`: how photoreal images were requested from the user.
11. Newer 2D "premium card" projects, for overlay patterns (phone frames, browser windows, word captions):
    - `projects/medgemma/film.js` + `film.html`
    - `projects/matchcut/film.js` + `film.html`

**Reuse the engine and copy the closest project as your starting point** (`cp -r projects/books projects/<new>` and then rewrite). Do not reinvent the pipeline.

## 2. The style bible (what makes these videos look premium)

### 2.1 Canvas and safe zones

- **Size:** 1080×1920, 30 fps.
- **Top 0–130 px:** the handle pill `@anass.savvy` sits there, small, white pill, 32 px.
- **Middle:** the main visual, centred around y≈700–1300.
- **Bottom zone:** keep it free for the caption pill at **y≈1520–1590**.
- **Below 1700:** nothing important, because Instagram's UI covers it.
- Keep ~60 px side margins. Nothing important may be cut off at the edges.

### 2.2 Colours

**Light look (books):**
- Background: warm paper radial gradient `#fffdf8 → #f4eee3 → #e4d9c6` with a faint grid or dot pattern.
- Ink: `#141414`. Accent: Claude orange `#d97757`.
- White cards with `box-shadow: 0 30px 70px rgba(60,40,10,.25)` and a 2 px `#ebe5d9` border.

**Dark look (humanize):**
- Background: deep navy/black void with a glowing perspective grid floor and floating dust.
- Accents: gold/yellow `#FFD54A` for key words, red `#ff3b45` for "bad / AI / problem", green `#1fd17a` for "good / solution".

**Section colours** (one per chapter, used in the header pill, progress dots, shelf edge and caption key words):
- orange `#ff9f6e`
- blue `#60a5fa`
- green `#4ade80`
- purple `#c084fc`

### 2.3 Typography

- **Readex Pro** for everything (Arabic and Latin), loaded from `studio/fonts/`. Weights 400, 600 and 700.
- Monospace (`DejaVu Sans Mono`) only for code, file names, URLs and skill names.
- Arabic text is `direction: rtl`. Latin and French runs inside it are wrapped in `<span dir="ltr">` with `unicode-bidi: isolate`. **Merge consecutive Latin words into one span**, otherwise RTL reorders them, e.g. "Made to Stick" turns into "Stick to Made".

### 2.4 Captions: the most important element

- **Word by word, synced to the voice.** Show chunks of **≤3 words**, breaking after punctuation. Each word appears at its start time.
- The current word scales to 1.08. The pill pops in with a back-ease from 0.85 to 1.0 in 0.2 s.
- **Pill:** black `#141414` (or `#0f1a17`), white text, 64–66 px bold, padding `10px 38px 22px`, radius 30 px, soft shadow. Centred horizontally at top ≈1520 px.
- **Key words get a colour:** the product name and section words take their section colour, problem words are red, and the CTA word is orange/yellow.
- **Captions are word-for-word what the voice says.** Never paraphrase, never fix the Darija, never drop words.
- Spell Darija the way the creator writes it, e.g. `كتب` not `كتوب`, and `فالـ marketing`.

### 2.5 Structure of the story (≈60–90 s)

1. **Hook, 0–3 s:** one clear focal point, big headline (≈104–150 px), something already moving at frame 1.
   - Books: covers land one by one on a deck with a counter "1/7 → 7/7", then glide into the Claude window.
   - Humanize: a professor reading a chapter, with the pinned title «كتبتيه بيديك… وقالو ليك AI».
2. **Twist / problem, 3–10 s:** a slam, a short glitch, a red chip (e.g. «ما بقاش خاصك تقرا · 7 × 300 صفحة»).
3. **Chapters:** each has a header at top-left with:
   - a small coloured pill `01 / 04`,
   - a huge English word (116 px, e.g. *Positioning*, *Attention*, *Leads*, *Offer*),
   - a grey Darija sub-question,
   - 4 progress dots.

   Inside a chapter, show **one idea per 2–4 s**: a 3D object, a card, a screenshot zoom, a number or a chip.
4. **Proof / payoff:** the real result (Claude window, before/after text, a number).
5. **CTA, last 3–5 s:** end card with:
   - avatar and `@anass.savvy`,
   - a «تبّعني» button,
   - a comment bubble that **types** the keyword (e.g. `BOOK`, `MED`),
   - the sub-line «كتب [BOOK] فالكومنتير ونصيفطهوم ليك».

### 2.6 Motion rules

- `renderAt(t)` must depend **only on `t`**: no `Date`, no random without a seed, no state carried between frames.
- **A new shot or a clear change every 1.5–4 s.**
- Each shot has a slow camera dolly between `from` and `to`, eased with smootherstep. Add a tiny hand-held drift (rotations ±0.004 rad) and a small kick at the start of each shot.
- **Cuts:** whip blur (±320 px over 0.14 s) plus a 0.12 white flash. Inner beats get a lighter whip (200 px, 0.1 s).
- **Pop-ins:** back-ease (`c = 1.7`) over 0.35–0.45 s. Use staggered lists (0.06–0.3 s apart) for multiple items.
- Glitch (0.25 s) plus red flash only on "bad" words. Zoom punch only on slams.
- **Keep it stable.** Never move the camera so much that the viewer can't read a card or screenshot. When a screen or text is shown, it should be big, whole and still enough to read.
- Avoid long, fast pans across a page. The user explicitly disliked that.

### 2.7 Visual vocabulary to reuse

- **Real 3D objects with photo textures.** Books with the real cover on the front, page-block texture and coloured spine (`world.js` `book()`). Photo plates for scenes (humanize).
- **App windows drawn on canvas** (`panel()` → `CanvasTexture`, redrawn with `userData.draw(o)` only when its inputs change):
  - Claude-style window: traffic lights, URL bar `claude.ai/...`, skill list with toggles, counter `7 / 7`.
  - Chat bubbles.
  - Generic "AI answer" with a red X.
- **Screenshot panels** of real pages, with yellow highlight boxes drawn over the exact element. Zoom into that element.
- **Chips:** small rounded red (problem) or green (solution) tags with two parts: `label · text`.
- **Number cards:** big number, small label, coloured underline. Count-up animations stay deterministic (`q()` quantises progress).
- **Tokens:** floating word pills (e.g. `delve`, `tapestry`) for vocabulary ideas.
- **No real brand logos** drawn on UIs. Names in text are fine (Claude, Google, Wikipedia). For Claude, use the orange asterisk star drawn with lines, as in `world.js` `star()`.

### 2.8 Sound

- **Voice** at 1.0. Usually sped up with `atempo` (×1.15–1.25) so the pace feels like a Reel. Keep it natural, and never go over ×1.3.
- **SFX at 0.4**, emitted per shot by `sfxFn` and collected into `events.json`:
  - `whoosh` on every cut (at `start − 0.08`),
  - `pop` on pop-ins,
  - `click` on list items and typing,
  - `ding` on success,
  - `slam` on punches,
  - `alert` on "wrong",
  - `beam` on reveals.
- **Music bed at 0.22:** procedural, never copyrighted. Copy and adapt `projects/books/lofi.mjs` (80 bpm, Fmaj7–Em7–Dm7–Cmaj7) for calm explainers. For fast promos, use `projects/matchcut/beat.mjs` (120 bpm). Write it to `projects/<p>/.sync/music.wav`.

## 3. Workflow (do every step)

1. **Listen and transcribe the voiceover.**
   - Convert it to 16 kHz mono f32:
     ```bash
     ffmpeg -i voice.mp3 -ac 1 -ar 16000 -f f32le voice.f32
     ```
   - Run Whisper from the repo root:
     ```bash
     node scripts/listen.mjs --asr Xenova/whisper-small voice.f32 out.json
     ```
     Use `whisper-medium` for unclear parts. Or use `node studio/engine/sync.mjs <project> <voice.mp3>`.
   - Whisper hallucinates on long files, so transcribe in ~15 s chunks.
   - **Then correct the text by ear** against what the speaker actually says. The text is the truth, and Whisper only gives the times. Ask the user for the script if they have it.
2. **Decide the speed-up** (`atempo`) and write `voice-final.mp3`. Keep the **original times** in your data and convert with `t / SPEED`, as `data.js` does.
3. **Write `data.js`:** the spoken text per shot as `[start, end, text]` segments in original time. Generate `timing.json` with a `mktiming.mjs` copy, which spreads word times across each segment by length.
4. **Storyboard first.**
   - Write a shot table (time, voice line, visual, SFX) and show it to the user before building anything big.
   - List any images you need. Real screenshots are captured with Playwright. Photoreal people or scenes are requested from the user with exact prompts in `IMAGE-PROMPTS.md`, like `projects/humanize/IMAGE-PROMPTS.md`.
5. **Capture real material.**
   - Use Playwright (Chromium is pre-installed; `require('playwright')`, `chromium.launch()`).
   - Mobile captures: 390×844 at deviceScaleFactor 3–4. Desktop: 1280×800 at dpr 2.
   - Save the bounding rects of the elements you will zoom on (`manifest.json`).
   - **Never invent UI, numbers, quotes, studies or features.** Every claim on screen must be verified on the real source, and you must keep the source (URL, date).
6. **Build `world.js`, `film.html` and `film.js`** in `studio/projects/<name>/`.
   - `film.html` must set `window.DURATION`, `window.EVENTS`, `window.renderAt = t => …` and finally `window.ready = true`.
   - `renderAt` may be async, e.g. awaiting image decode.
7. **Check stills, not just one render.**
   - Render stills at every beat with `--stills`. Tile them with ffmpeg (`scale=270:480,hstack`) and **look at them**.
   - Fix overlaps, text cut at edges, captions in the wrong order, and z-index issues. HUD captions must sit above the 3D canvas, so put the world at `z-index: 0`.
8. **Full render in 4 parallel segments:**
   ```bash
   cd studio
   for p in "a 0 19" "b 19 38" "c 38 57" "d 57 76"; do
     set -- $p
     node engine/render.js <name> --tag $1 --from $2 --to $3 --out seg-$1.mp4 &
   done
   wait
   node projects/<name>/lofi.mjs <duration> projects/<name>/.sync/music.wav
   bash engine/assemble.sh <name> voice-final.mp3 .sync/music.wav <name>-anass.mp4 a:0 b:19 c:38 d:57
   ```
9. **Verify the MP4.**
   - Check duration with `ffprobe` and loudness with `volumedetect`. Aim for mean ≈ −20 dB and max ≤ −1 dB.
   - Make a contact sheet (one frame every 2–3 s) and look at it.
   - Check that captions match the voice.
10. **Cover** (`cover.html` → `cover.png`, 1080×1920), rendered with Playwright. Same palette as the video. It has:
    - the handle at the top,
    - a small label pill,
    - a huge 2-line Darija headline with one coloured key phrase,
    - one hero visual (window, photo or 3D still),
    - 1–2 floating fact cards,
    - a `💬 Comment KEYWORD` pill at the bottom.

    See `projects/books/cover.html` and `projects/medgemma/cover.html`.
11. **Caption** (`caption.txt`): a 1-line Darija hook with emojis, 2–4 short lines of value, the CTA «👇 Comment KEYWORD» and 5–8 hashtags (`#darija #maroc #ai …`).
12. **Commit and push** to branch `video-studio`.
    - Commit source, images, `voice*.mp3`, the final MP4, `cover.png` and `caption.txt`.
    - `.gitignore` already ignores `frames-*/`, `stills/`, `.sync/` and `seg-*.mp4`.
    - **Never open a pull request.** Send the MP4 to the user.

## 4. Hard rules

- 9:16, 1080×1920, 30 fps, H.264 + AAC, `-movflags +faststart`. Under ~90 s unless asked otherwise.
- Captions are **word-for-word** with the voice, in sync, at ≤3 words per chunk.
- **Never invent** UI, numbers, studies, quotes, prices or features. Real screenshots only, and say where facts come from.
- No real brand logos drawn in UIs. No copyrighted music.
- Only @anass.savvy branding. Don't show other creators' names or handles.
- Don't show a product's URL before the reveal if the user asks for a mystery.
- Deterministic frames only.
- Show the user progress: a storyboard first, then stills, then the final video. When the user gives feedback ("too fast", "not stable", "not premium"), change the whole look accordingly, not one detail.

## 5. Quality checklist before you send

- [ ] The hook is readable with the sound off in the first 1.5 s.
- [ ] Every 2–4 s something new and meaningful appears.
- [ ] No text overlaps, no text cut at the edges, and nothing important below y=1700.
- [ ] Captions are in the right RTL/LTR order and key words are coloured.
- [ ] Screens and screenshots are big and stable enough to read.
- [ ] There is a whoosh on every cut, and nothing is too loud. The voice is always clearly on top.
- [ ] The end card shows the comment keyword typing, and the video holds at least 1.5 s after the last word.
- [ ] Cover, caption and MP4 are committed and pushed, and the MP4 is sent.

---

## «THE NEW VIDEO» (fill this in)

- **Topic / product:** …
- **Links to check** (the real source): …
- **Voiceover:** attached `voice.mp3` (Darija). Script text, if available: …
- **Look:** light like *books* / dark like *humanize* / 2D premium cards like *medgemma*
- **Target length:** … s
- **Comment keyword for the CTA:** …
- **Images I will provide** (or ask me for prompts): …
- **Anything to hide until the end** (name, URL): …
