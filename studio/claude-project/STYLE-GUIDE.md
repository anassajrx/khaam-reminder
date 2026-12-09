# @anass.savvy Reel style guide + engine API

## 1. The look

The reels feel **premium, calm and modern**: soft backgrounds, white (or dark-glass) cards with deep soft shadows, one strong accent colour, big bold Readex Pro text, and black caption pills. Think Apple keynote slides that move.

### Themes (`FILM.theme`)

| Theme | Background | Ink | Accent (default) | Use for |
|---|---|---|---|---|
| `light` | warm paper gradient + dot grid | `#141414` | Claude orange `#d97757` | AI / Claude / business / books |
| `dark` | navy void, glowing perspective grid floor, floating dust, vignette | white | gold `#FFD54A` | dramatic, "secret", security, writing / AI detection |
| `mint` | white-mint gradient + dot grid | `#0f1a17` | green `#0e7a5f` | health, science, calm explainers |

### Colour roles

- **Accent:** the product, the key idea, the CTA.
- **Red `#ff3b45`:** the problem, wrong, danger.
- **Green `#1fd17a`:** the solution, correct, done.
- **Section colours** (for 3–4 chapter reels): orange `#ff9f6e`, blue `#60a5fa`, green `#4ade80`, purple `#c084fc`.

### Layout grid (canvas 1080×1920)

| Zone | Use |
|---|---|
| y 46–98 | handle pill (automatic) |
| y 140–420 | section header **or** headline **or** chip |
| y 450–1450 | the main visual (window, phone, photo, cards, stat) |
| y 1480–1640 | **caption pill** (automatic). Keep it empty. |
| y > 1700 | nothing important (Instagram UI covers it) |
| sides | 60 px margins |

## 2. Story structure (60–90 s, about 12–25 lines)

1. **Hook, line 0–1, ≤3 s.** A big headline with the key word in accent, plus one visual that is already moving, such as items landing one by one with a counter (`1/7 → 7/7`). It must make sense with the sound off.
2. **Twist / problem, about 3–10 s.** A chip slams in (`E.chip('red', …)` + `slam`), or a red ✕, or a "generic AI answer" crossed out.
3. **Body.** 3–4 chapters, each with `E.header(n, total, 'Word', 'سؤال بالدارجة?', sectionColour)`. Inside a chapter, show **one idea per 2–4 s**:
   - a window with the real tool
   - a phone with the real app
   - a stat with a count-up
   - a photo card
   - before / after
   - a highlighted screenshot
4. **Proof / payoff.** The real result: the tool's output, the number, the final screen.
5. **CTA.** Automatic end card: avatar, handle, follow button, and a comment bubble that types the keyword. Put the CTA words in the last voice line.

## 3. Motion rules

- New shot or clear change every **2–4 s**. A shot = a `line` index where it starts. The engine adds a whip blur, a flash and a whoosh on every cut.
- **Pop-ins:** `s: E.pop(lt, at)` (back-ease over 0.4 s). Stagger lists by 0.08–0.3 s.
- **Fades:** `o: E.seg(lt, a, a + .3)`. **Exits:** `o: E.out(lt, at)`.
- **Camera per shot:** `cam: { from: { s: 1 }, to: { s: 1.05, y: -30 } }`. Keep it gentle (scale 1–1.08). Default is 1 → 1.035.
- **Sync beats to words:** `A('كلمة')` returns the local time when that word is spoken in this shot (`A('word', 0.5)` falls back to half the shot).
- Readability first: anything with text stays still and big for ≥1.5 s.

## 4. Captions (automatic)

- Built from `FILM.lines` (word times are spread over each line by word length).
- ≤3 words per pill, breaking after punctuation, in a pop-in pill at y 1560.
- Arabic and Latin words are laid out right-to-left correctly.
- Words in `FILM.keys` are coloured (exact word, punctuation ignored).
- `noCaption: lt => true` hides them for a shot (rare: only for full-screen text moments).
- Lines should be short (4–10 words) and cut at natural pauses. Better sync = more lines.

## 5. Sound (automatic + per shot)

- Whoosh on every cut, plus sounds on the end card.
- Per shot: `sfx: [[time | 'word', type], …]` with types:
  - `pop`: card appears
  - `click`: list item / typing / toggle
  - `ding`: success
  - `alert`: wrong
  - `slam`: punch / big reveal
  - `beam`: magic / transformation
  - `whoosh`: movement
- Music: `music: 'lofi'` (calm, 80 bpm), `'beat'` (upbeat, 120 bpm) or `'none'`. `musicVol` 0.18–0.3.
- Voice: `speed: 1.1–1.25` makes the reel punchy; pitch is kept.

## 6. Engine API (`E.*`, all coordinates in canvas pixels)

Every component takes an options object. These keys animate it **around its centre**: `s` (scale), `o` (opacity), `r` (rotation in radians), `dx`, `dy`. Corner radius is `rad`.

| Call | Draws |
|---|---|
| `E.headline(str, y, {size=120, color, maxW=980, x=540})` | big centred title; `\n` for lines; `[word]` = accent colour |
| `E.text(str, x, y, {size, weight, color, align:'center'\|'left'\|'right', mono, maxW, lh, keyColor})` | any text; `[word]` = accent colour; mixed Arabic / Latin is handled |
| `E.header(n, total, 'Title', 'sub', color)` | section header top-left: `01 / 04` pill, progress dots, 116 px title, grey sub |
| `E.card(cx, cy, w, h, {fill, border, rad, blur}, (x, y, w, h) => {…})` | rounded card with soft shadow; the callback draws inside (clipped) |
| `E.window(cx, cy, w, h, {title, url, dark}, (x, y, w, h) => {…})` | app / browser window with traffic lights, title and URL bar; the callback gets the content area |
| `E.phone(cx, cy, w, {screen}, (x, y, w, h) => {…})` | modern phone (height = 2.08·w) with island; the callback gets the screen area |
| `E.image(name, cx, cy, w, h, {fit:'cover'\|'contain', crop:{x,y,w,h}, ax, ay, rad, shadow})` | a loaded image (placeholder if missing); `crop` in source pixels zooms into a region of a screenshot |
| `E.book(name, cx, cy, h, {turn: -1..1, spine})` | the cover image as a 3D-looking book; `turn` shows the spine |
| `E.pill(str, cx, cy, {size, bg, color, border})` | rounded label |
| `E.chip('red'\|'green'\|colour, label, text, cx, cy, {size})` | two-part tag, e.g. `ما بقاش خاصك تقرا · 7 × 300 صفحة` |
| `E.stat(value, label, cx, cy, {size=150, color, line:0..1})` | big number + label + underline |
| `E.num(a, b, p, dec)` | count-up string (`E.num(0, 6153268, E.seg(lt, .2, 1.4))`) |
| `E.mark(x, y, w, h, {p, color='#FFE600', sweep, fill, lw})` | highlight box that draws itself (`p` 0..1); use it on screenshots |
| `E.bar(x, y, w, h, p, color)` | progress bar |
| `E.toggle(x, y, on0..1)` | switch |
| `E.icon('x'\|'check', cx, cy, size)` | red ✕ / green ✓ disc |
| `E.typeIn(str, p)` | typewriter substring |
| `E.star(cx, cy, r, color)` | Claude-style asterisk |
| `E.seg(t, a, b)`, `E.ease`, `E.easeOut`, `E.smooth`, `E.back`, `E.pop(lt, at, d)`, `E.out(lt, at, d)`, `E.lerp`, `E.clamp` | timing helpers |
| `E.T` | theme colours: `ink`, `sub`, `card`, `border`, `accent` |
| `E.ctx` | the raw Canvas 2D context, for anything custom (always `save()` / `restore()`) |

### Shot fields

```js
{ line: 3,                                 // starts when line 3 is spoken
  draw(E, lt, d, A) { … },                 // the visual (moves with the camera)
  hud(E, lt, d, A) { … },                  // fixed layer above it (chips, headers that must not zoom)
  cam: { from: { s: 1 }, to: { s: 1.05 } },
  fx: (lt, d, A) => ({ flash: lt > A('لا') && lt < A('لا') + .12 ? .2 : 0, flashCol: '#ff2030' }),
  sfx: [[0.1, 'pop'], ['لا', 'slam']],
  noCaption: lt => false }
```

## 7. Recipes (copy and adapt)

**Items landing with a counter (hook)**
```js
draw(E, lt) { E.headline('7 كتب فـ [Claude]', 330, { size: 132 });
  const n = Math.min(7, Math.floor(lt / .3) + 1);
  for (let i = 0; i < n; i++) { const a = i * .3; E.book(`c${i + 1}.jpg`, 540 + (i - 3) * 24, 980 - i * 10, 620, { turn: -.35 + i * .1, s: .6 + .4 * E.back(E.seg(lt, a, a + .35)) }); }
  E.pill(`${n} / 7`, 540, 1400, { size: 52, bg: '#fff', color: E.T.sub }); }
```

**Real tool in a window, rows switching on**
```js
draw(E, lt) { E.window(540, 900, 860, 980, { title: 'Claude', url: 'claude.ai/…', s: E.pop(lt, 0) }, (x, y, w, h) => {
  E.text('Skills', x + 40, y + 70, { size: 60, align: 'left' });
  rows.forEach((r, i) => { const on = E.seg(lt, .3 + i * .12, .45 + i * .12); E.text(r, x + 40, y + 160 + i * 108, { size: 36, mono: 1, align: 'left', o: on }); E.toggle(x + w - 90, y + 150 + i * 108, on); }); }); }
```

**Screenshot zoom + highlight on the spoken word**
```js
draw(E, lt, d, A) { const z = E.smooth(E.seg(lt, .2, 1.2)), a = A('delve', .5);
  E.card(540, 900, 940, 1100, {}, () => {});
  E.image('wiki.png', 540, 900, 920, 1080, { crop: { x: 0, y: 300 * z, w: 1170 - 500 * z, h: 1370 - 580 * z }, fit: 'cover', ay: 0 });
  E.mark(150, 820, 780, 90, { p: E.seg(lt, a, a + .4) }); }
```

**Stat with count-up**
```js
draw(E, lt) { E.stat(E.num(0, 6153268, E.seg(lt, .2, 1.4)), 'downloads · MedGemma 1', 540, 860, { s: E.pop(lt, 0) }); }
```

**Before / after**
```js
draw(E, lt, d, A) { const x = E.seg(lt, A('لا'), A('لا') + .3);
  E.card(540, 640, 900, 380, { o: 1 - .5 * x }, (x0, y0) => E.text('Furthermore, it is important to note…', x0 + 40, y0 + 90, { size: 38, align: 'left', color: '#ff3b45', weight: 400 }));
  E.icon('x', 920, 470, 90, { s: E.pop(lt, A('لا')) });
  E.card(540, 1100, 900, 380, { s: E.pop(lt, A('لا') + .4) }, (x0, y0) => E.text('I checked the data myself…', x0 + 40, y0 + 90, { size: 38, align: 'left', weight: 400 })); }
```

**Chapter header that stays fixed (no zoom)**
```js
hud(E, lt) { E.header(2, 4, 'Attention', 'شكون كيشوفك؟', '#60a5fa', { o: E.seg(lt, 0, .2) }); }
```

**Phone with an app screenshot**
```js
draw(E, lt) { E.phone(540, 900, 600, { s: .96 + .04 * E.easeOut(E.seg(lt, 0, .5)) }, (x, y, w, h) => E.image('app.png', x + w / 2, y + h / 2, w, h, { rad: 0, shadow: false, ay: 0 })); }
```

## 8. Cover (`cover(E)`)

Same theme as the reel, drawn on the 1080×1920 canvas, top to bottom:
- handle (automatic)
- a small label pill (`NEW · …`)
- a huge 2-line Darija headline with one accent phrase (130–150 px)
- one hero visual (window, photo, book stack)
- 1–2 floating fact cards (rotated ±4°: `r: -.07`)
- `💬 Comment KEYWORD` pill at y ≈ 1640
