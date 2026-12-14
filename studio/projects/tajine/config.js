// «الطاجين تحت البحر» — every text, colour and timing you may want to tweak lives here.
// Times in BEATS are in seconds of the ORIGINAL voice (voice.mp3); the film divides them by VOICE.speed.
export const VOICE = {
  file: 'voice.mp3',
  lastWordEnd: 123.09, // end of the last word in voice.mp3 (s)
  speed: 1.2,          // 123.6 s raw → 103 s. ~80 s needs ×1.5 (too fast for Darija); try 1.15–1.3
};

export const COLORS = {
  bg0: '#05070F', bg1: '#0B1430',       // deep navy → near black
  blue: '#4DA3FF',                       // UI / HUD
  gold: '#FFB020',                       // data, light, keywords
  red: '#FF3B4E',                        // lost packets, errors
  white: '#F3F6FF',
  cyan: '#5CF2FF',                       // encryption shockwave
};

export const FONTS = {
  num: '"Barlow Condensed", "Oswald", sans-serif',   // counters, big numbers
  label: '"Inter", system-ui, sans-serif',            // HUD labels, UI
  ar: '"Cairo", "IBM Plex Sans Arabic", sans-serif',  // captions & titles
};

export const SAFE = { top: 220, bottom: 380 };        // IG UI: no text above 220 px or in the last 380 px

export const HUD = {
  counter: { x: 1010, y: 236, size: 92 },             // "000 ms" top-right (right-aligned at x)
  location: { x: 70, y: 1470 },                       // label bottom-left, above the safe zone
};

export const TEXT = {
  hookTitle: ['الطاجين لي صيفطات', 'ليك مك...', 'راه [تحت البحر] دابا'],   // [..] = brighter keyword
  hookLocation: 'Mediterranean',
};

// Hook (0–3 s of the final video): title words pop on these output times (s)
export const HOOK = {
  dur: 3.0,
  wordsAt: [0.18, 0.42, 0.66, 0.9, 1.14, 1.62, 1.86, 2.1, 2.34],
  counter: [395, 431],                                // ms shown, ticking during the hook
  pulseSpeed: 38,                                     // light pulse speed along the cable (units/s)
};

// ---------- everything below drives the full film ----------
// A beat is a word index into timing.json (the exact script aligned to the voice), or [index, offset seconds].
// The film turns it into output time: word.start / VOICE.speed + offset.
export const BEATS = {
  phone:   { from: 'hook', tap: 12, light: 13, push: [19, .25], to: 23 },
  binary:  { from: 23, bin: [23, 28], lock: 31, prob: 32, jam: [38, 42], to: 44 },
  packets: { from: 44, shat: 45, count: [46, 52], hero: 54, seq: 56, hold: 58, to: 66 },
  city:    { from: 66, pk: [66, 70], radio: [72, 77], light: 80, dive: 82, to: 84 },
  network: { from: 84, hops: [[84, .15], 88, 92, [93, 1.0], 97, 101], router: 88, ip: 91, brk: [93, .35], nador: 101, to: [102, -.05] },
  mapA:    { from: [102, -.05], pin: [102, .05], to: 108 },
  shore:   { from: 108, to: 112 },
  mapC:    { from: 112, medusa: 113, km: [116, 119], mrs: 122, to: 123 },
  xsec:    { from: 123, peel: [123, 126], macro: 127, hair: 129, travel: [130, 140], to: 141 },
  repeater:{ from: 141, rep: 157, to: 164 },
  paris:   { from: 164, board: 171, lost: 175, seq: 182, to: 186 },
  reasm:   { from: 186, req: 194, fly: 195, sort: 198, dec: 201, flip: [202, 205], done: 205, to: 209 },
  globe:   { from: 209, sat: 219, no: 220, pct: [221, 223], boost: 225, to: 234 },
  y1858:   { from: 234, words: [245, 248], hours: [251, 253], split: 255, to: 259 },
  notone:  { from: 259, nowa: 260, noco: 261, to: 265 },
  nodes:   { from: 265, nets: 268, sync: 276, rule: 282, r1: 282, r2: 285, r3: 287, r4: 289, to: 291 },
  cta:     { from: 291, chip: 291, follow: 294, to: 'loop' },
};
export const LOOP = { tail: .3, back: .55 };   // seconds kept after the last word; length of the loop-back into frame 1

// travel-time counter (ms), top-right: [beat, value]; equal values = frozen
export const COUNTER = [
  ['hook', 0], [12, 0], [23, 9], [31, 14], [32, 14], [44, 21], [58, 33], [65, 33], [66, 34], [84, 58], [101, 112], [105, 112],
  [141, 395], [164, 431], [171, 488], [175, 488], [194, 488], [205, 847],
];
export const COUNTER_FREEZE = 205;            // the ding: the photo is complete

// location label, bottom-left: [beat, text] ('' hides it)
export const LOCATIONS = [
  ['hook', 'Casablanca'], [102, 'Nador · cable landing'], [123, 'Mediterranean'], [164, 'Marseille'], [170, 'Paris'],
  [209, ''], [234, 'Atlantic · 1858'], [259, ''],
];

// captions: words of the exact script that light up gold
export const KEYWORDS = ['الطاجين', 'ضو', 'البحر', 'Encryption', 'Packets', 'Packet', 'Sequence', 'Number', 'النمرة', 'Antenna', 'Signal', 'Fiber', 'Router', 'IP', 'Address',
  'الناظور', 'Submarine', 'Medusa', 'Marseille', 'الشعرة', 'Light', 'Repeater', 'Paris', 'تلاتة', 'ضاعو', 'Decryption', 'ثانية', 'Satellite', 'تسعة', 'وتسعين', 'فالمية',
  '98', 'سطاش', 'ساعة', 'WhatsApp', 'Internet', 'Networks', 'قاعدة', 'عاود'];
export const CAPTION = { top: 1215, size: 66, maxWords: 4 };

Object.assign(TEXT, {
  chatName: 'وليدي',                       // the son, in mom's phone (generic chat UI, no app look)
  chatIncoming: 'شنو طيبتي اليوم؟',
  gateLabel: 'MAX 1,500 BYTES / PACKET',    // standard Ethernet MTU
  tooBig: 'TOO BIG',
  rule: ['قرا الSequence Number…', 'صيفط الPacket…', 'وإلا ضاعت…', 'عاود صيفطها.'],   // same words as the voice
  cta: 'صيفطها لصاحبك لي عايش برا',
  follow: '+ Follow  @anass.savvy',
  fiber: 'GLASS FIBER', hair: 'HUMAN HAIR', repeater: 'REPEATER', satellite: 'SATELLITE',
});

export const PACKETS = (() => { const ids = new Set(), out = []; let s = 13; while (out.length < 180) { s = (s * 16807) % 2147483647; const n = 1 + s % 1500; if (n !== 847 && !ids.has(n)) { ids.add(n); out.push(n); } }
  out[87] = 847; return { total: 1500, ids: out }; })();
