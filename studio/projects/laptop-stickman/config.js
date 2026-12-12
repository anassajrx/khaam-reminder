// Laptop stickman reel · "i7 ولا i5؟" — every text, colour, timing, pose and scene lives here.
// Everything is drawn in code (Canvas 2D). No photos, no AI video, no real brand logos.
// Beats name a spoken word: 'L7/Core' = first word of line 7 containing "Core" ('L7' alone = the line's first word),
// optionally with an offset in seconds: ['L7/Core', -.1]. Word times come from timing.json (the recording, aligned word by word).
export const VOICE = { file: 'voice.mp3', speed: 1.25 };   // ElevenLabs dialogue, 95.4 s → 76.3 s; pitch kept (atempo)
export const W = 1080, H = 1920;
export const SAFE = { top: 220, bottom: 380 };          // no text above 220 px or below 1540 px

export const COLORS = {
  ink: '#22202A', paper: '#FFF8EC', skin: '#FFFFFF', under: '#E6E0F2',
  sky0: '#FFC873', sky1: '#FF9A5A', sky2: '#F4785C',
  wallA: '#E9B27A', wallB: '#D99A63', wallC: '#C98656', wallD: '#B87350', shadeWall: '#9E5E47',
  awning1: '#3E8E7E', awning2: '#E2574C', awning3: '#3D6FB6', wood: '#8A5A3B', woodDark: '#6E4630',
  ground: '#D8A877', groundDark: '#C08D60',
  taxi: '#D7332E',
  hamzaShirt: '#FFC93C', hamzaHat: '#E23B3B',
  anassSuit: '#2B3448', anassLapel: '#222A3B', anassTie: '#C8343A',
  sellerVest: '#8B5A34', sellerShirt: '#F4F1EA',
  yellow: '#FFD23F', blue: '#4DA3FF', green: '#46C37B', pink: '#FF6B8A', red: '#FF4B4B',
  cap: '#FFFFFF', capShadow: '#1A1620',
};

export const FONTS = {
  ar: 'Cairo, sans-serif',                 // captions
  label: '"Readex Pro", Cairo, sans-serif',     // clean rounded sans for labels (chip names, dates)
};

// Captions: one or two short lines, word for word, key words in yellow.
export const CAPTION = { y: 1430, size: 66, maxWords: 4, lineGap: 1.25 };
export const KEYWORDS = ['i7', 'i5', 'الجيل', 'الحرف', '2016', '2026', '2016…', 'Core', 'i7-7500U', 'i5-12450H', 'H', 'U'];

// The recording's lines (Speaker: 1 Hamza, 2 Anass, 3 seller). The audio tags are for ElevenLabs only and never shown.
export const LINES = [
  { sp: 'hamza',  text: 'صاط لقيت PC i7 غير بـ3500 DH! هادي فرصة ما خاصنيش نضيعها!' },
  { sp: 'anass',  text: 'آ حمزة، حمزة! راك غادي تشري PC غير حيت شفتي فيها i7؟' },
  { sp: 'hamza',  text: 'ومالها؟ i7 ياك حسن من i5؟' },
  { sp: 'anass',  text: 'لا، ماشي ديما! تقدر تلقى i5 حسن من i7 وبزاف!' },
  { sp: 'seller', text: 'آ خويا، واش غادي تشري ولا غادي غير تبقى تقارن؟' },
  { sp: 'anass',  text: 'تسنى، قبل ما تشري، خاصك تعرف كيفاش تقرا السمية ديال المعالج.' },
  { sp: 'anass',  text: 'شوف هنا: Core i7-7500U. هاد الأرقام والحروف، كل واحد فيهم عندو معنى.' },
  { sp: 'anass',  text: 'أول حاجة، i7 كتعني الفئة ديال المعالج. تخيل معايا عندك مطعم. i7 بحال التصنيف ديال المطعم، بحال واش المطعم عندو نجمة ولا جوج ولا تلاتة.' },
  { sp: 'anass',  text: 'ولكن هاد التصنيف بوحدو ما كيعنيش بالضرورة أن الخدمة غادي تكون سريعة. خاصنا نشوفو حتى التفاصيل الأخرى.' },
  { sp: 'anass',  text: 'الرقم اللي كيجي من بعد هو الجيل. عندنا هنا سبعة، يعني الجيل السابع اللي خرج فـ2016… وحنا دابا فـ2026.' },
  { sp: 'hamza',  text: 'كيفاش؟ يعني هاد المعالج عندو عشر سنين؟!' },
  { sp: 'anass',  text: 'بالضبط! ودابا الحرف اللي فالآخر: U كتعني معالج موفّر للطاقة، أما H فهو موجّه للأداء والقوة أكثر.' },
  { sp: 'anass',  text: 'دابا شوف هادا: Core i5-12450H. هنا عندنا الجيل 12 والحرف H.' },
  { sp: 'hamza',  text: 'ولكن هادا غير i5!' },
  { sp: 'anass',  text: 'إييه، ولكن ما تحكمش غير بـi5 ولا i7. دخل هاد الجوج فـGoogle وقارن بينهم، وشوف براسك.' },
  { sp: 'hamza',  text: 'وااا! الـi5 حسن من الـi7 بزاف!' },
  { sp: 'anass',  text: 'وهادي هي الفكرة! عقل على تلاتة ديال الحوايج: شوف الفئة، شوف الجيل، وشوف الحرف فالآخر. ما تحكمش غير بالسمية!' },
  { sp: 'seller', text: 'آ خويا، واش بغيتي تخدم معايا هنا؟' },
];

export const TEXT = {
  price: '3500 DH',
  chip1: 'Core i7-7500U', chip2: 'Core i5-12450H',
  // parts of chip names: [text, colour, label]
  parts1: [['Core ', null, ''], ['i7', 'yellow', 'الفئة'], ['-', null, ''], ['7', 'blue', 'الجيل'], ['500', null, ''], ['U', 'green', 'الحرف']],
  parts2: [['Core ', null, ''], ['i5', 'yellow', 'الفئة'], ['-', null, ''], ['12', 'blue', 'الجيل'], ['450', null, ''], ['H', 'pink', 'الحرف']],
  restaurant: 'مطعم',
  calFrom: '2016', calTo: '2026',
  uLabel: 'U = موفّر للطاقة', hLabel: 'H = الأداء والقوة',
  search: 'i7-7500U vs i5-12450H',
  bullets: ['الفئة', 'الجيل', 'الحرف'],
  priceCards: ['1800 DH', '2500 DH', '4200 DH', '950 DH', '3000 DH', '1200 DH'],
};

// Scenes (in order). `at` = beat where the scene starts. `cam` = [zoom0, zoom1, cx, cy] (slow push in over the scene).
// The storyboard (stills mode) uses `still` = seconds into the scene to show.
export const SCENES = [
  { id: 'hook',      at: 0,               kind: 'market', cam: [1.0, 1.06, 540, 1000] },
  { id: 'runIn',     at: 'L2',            kind: 'market', cam: [1.0, 1.04, 540, 1000] },
  { id: 'question',  at: 'L3',            kind: 'market', cam: [1.04, 1.1, 420, 1000] },
  { id: 'noWag',     at: 'L4',            kind: 'closeAnass', cam: [1.0, 1.05, 540, 900] },
  { id: 'seller',    at: 'L5',            kind: 'closeSeller', cam: [1.0, 1.06, 540, 900] },
  { id: 'showLaptop',at: 'L6',            kind: 'market', cam: [1.02, 1.08, 600, 1000] },
  { id: 'sticker',   at: 'L7',            kind: 'sticker', chip: 1, cam: [1.0, 1.12, 540, 860] },
  { id: 'restaurant',at: 'L8/مطعم',       kind: 'restaurant', cam: [1.0, 1.08, 540, 900] },
  { id: 'slow',      at: 'L9',            kind: 'restaurantSlow', cam: [1.06, 1.12, 540, 1000] },
  { id: 'calendar',  at: 'L10',           kind: 'calendar', cam: [1.0, 1.12, 540, 860] },
  { id: 'shock',     at: 'L11',           kind: 'closeHamza', cam: [1.04, 1.12, 540, 880] },
  { id: 'letters',   at: 'L12',           kind: 'letters', cam: [1.0, 1.06, 540, 900] },
  { id: 'laptop2',   at: 'L13',           kind: 'sticker', chip: 2, cam: [1.0, 1.08, 540, 860] },
  { id: 'doubt',     at: 'L14',           kind: 'closeHamza', doubt: true, cam: [1.02, 1.08, 540, 900] },
  { id: 'phone',     at: 'L15/دخل',        kind: 'phone', cam: [1.0, 1.06, 540, 900] },
  { id: 'joy',       at: 'L16',           kind: 'market', cam: [1.0, 1.12, 400, 980] },
  { id: 'bullets',   at: 'L17',           kind: 'bullets', cam: [1.0, 1.05, 540, 900] },
  { id: 'outro',     at: 'L18',           kind: 'closeSellerAnass', cam: [1.0, 1.1, 560, 900] },
];
export const LOOP = { tail: .6 };     // seconds held after the last word; the last frame matches the first

// Storyboard sample (first look): scene ids and the time inside each to show.
export const STORYBOARD = [['hook', .9], ['seller', 1.4], ['sticker', 2.6], ['calendar', 3.2], ['bullets', 4.2]];

export const MIX = { music: .6, sfx: .5 };    // calm music about −12 dB under the voice, no noise beds; final mix −14 LUFS
