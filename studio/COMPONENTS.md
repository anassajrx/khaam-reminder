# Studio component library

Everything here is reusable in any new video. A new project only writes its own `world.js` (which pieces, where) and `film.js` (shots and timing).
Units: **1 = 1 metre** in the real-scale kits (`real.js`, `components/*`). The older `kit3d.js` "miniature" props are big (a phone 19 units long) and are scaled down where needed.

## Pipeline (tools)
| File | What it does |
|---|---|
| `engine/serve.js` | tiny static server (ES modules over http) |
| `engine/board.js` | `node engine/board.js <project> [shot…]` → storyboard PNGs + contact sheet |
| `engine/render.js` | `node engine/render.js <project> [--audio voice.mp3] [--out x.mp4] [--stills t1,t2]` → frames → MP4 (+SFX, +voice) |
| `engine/sync.mjs` | `node engine/sync.mjs <project> <voice.mp3>` → chunked Whisper (~15 s pieces) → word times → `timing.json` (each shot starts on its first word) |
| `engine/sfx.mjs` | procedural sound: ambience bed + `whoosh pop click ding alert slam beam` |
| `engine/timeline.js` | `plan(shots, timing)`, captions (≤3 words, short «quotes» kept whole, `[gold]` words), `moveCam`, easing (`ease easeOut backOut seg lerp`) |
| `engine/ui.js` + `overlay.css` | overlay: brand pill (Progma Academy logo), pinned title, caption pill, number card (`stat`), red/green chip, labels with pointer line (`tags`), white flash, **end card with typing comment bubble** (`end: {cta, comment, sub}`) |

## 3D kits
### `engine/kit3d.js` — base + stylised props
`makeStage` (renderer, ACES, shadows, sky env) · `makeWorld` (sky/sun/sea "miniature" world) · `sea` · `platform` · `rbox` · `mat` · `tileTexture` · `skyTexture`
Props: `phone` (canvas screen) · `laptop` (canvas screen) · `router` · `wifiRings` · `envelope` · `padlock` · `key` · `shield` · `digitCube` · `tower` (cell tower) · `arc` (glowing tube along a curve) · `bubble` (floating text) · `hooded` (faceless hacker) · `person` (toy figure) · `cafeTable` · `chair`
Helpers: `look(cam, from, to, lift)` · `toScreen` · `loadFonts` · `roundRect`

### `engine/real.js` — real-scale city
`makeStreet` (daylight street scene) · `street` (sidewalks, road, markings) · `building` (facade, balconies, shutters, optional rooftop antenna) · `cafe` (storefront, awning, sign, interior, counter, router, lamps)
Furniture: `table` · `chair` · `teaGlass` · `cup` · `plant` · `lamp` (street) · `palm`
People: `seated({shirt, pants, hood, cap, robe, hands, headDown})` · `standing({vest, tray, hands})` · `limb`
Vehicles: `taxi(color)` · Devices: `phone()` · `laptop()` (real size) · `cam(fov)` · textures `tex.plaster/asphalt/sidewalk/stripes/wood`

### `engine/components/home.js` — interiors
`makeInterior(stage, {mood:'night'|'day'})` · `room({w,d,h,wall,floor,win})` (window + curtains) · `desk` · `officeChair` · `bed` · `deskLamp` (real spot light) · `shelf` · `poster(text)` · `nightFacade({hackerFloor, hackerCol})` (city at night + red hacker window)

### `engine/components/devices.js`
`keyboard()` (AZERTY, real caps) · `press(kb, 'win'|'r'|'ctrl'|'v'|'enter'|…, k, glow)` · `resetKeys`

### `engine/components/fx.js`
`dataCard(glyph, label, color)` (glyphs: key, card, chat, camera, f, coin) · `avBadge('check'|'cross'|'question')` · `flock(objs, curve, k)`

## Screens (2D canvas drawn onto device screens)
### `engine/screens.js` — phone (540×1140)
`chat` · `lockSms` · `verify` (code entry) · `loggedOut` · `pin` · `wifiList(nets, {tap})` · `fakeLogin` · `secureSite` · `mobileData`
### `engine/components/webscreens.js` — laptop (1024×672)
`browser(url, {warn})` · `streamSite` · `captchaBox(state)` · `captchaSteps(step)` · `runBox(typed, {reveal, pressOk})` · `terminals` · `closedTab` · `cursor(x, y, click)` · `redCross(k)`

## Projects (examples to copy)
| Project | Look | Reuses |
|---|---|---|
| `whatsapp-code` | miniature world (sea + platforms) | kit3d |
| `cafe-wifi` | real street café, daylight | real.js, screens.js |
| `fake-captcha` | night bedroom, hacker window across the street | components/*, webscreens |
| `ai-stock-exchange` | script only | — |

## Making a new video
1. `projects/<name>/world.js`: build the scene from the kits.
2. `projects/<name>/board.js` + `board.html`: storyboard shots → `node engine/board.js <name>`.
3. `projects/<name>/film.js` + `film.html`: shots with `text` (the voice line), `gold`, `cam`, `update`, `ui`, `sfx`.
4. Voice → `node engine/sync.mjs <name> voice.mp3` → check `timing.json`.
5. `node engine/render.js <name> --audio projects/<name>/voice.mp3 --out <name>.mp4`.
6. Any new prop / screen / effect → put it in `engine/components/` and add it to this list.
