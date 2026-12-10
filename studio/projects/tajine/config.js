// «الطاجين تحت البحر» — every text, colour and timing you may want to tweak lives here.
// Times in BEATS are in seconds of the ORIGINAL voice (voice.mp3); the film divides them by VOICE.speed.
export const VOICE = {
  file: 'voice.mp3',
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
