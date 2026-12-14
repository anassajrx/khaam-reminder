// Desktop pet reel · "خويا الصغير ساكن فالـPC ديالي" — texts, colours, timings and scenes live here.
// Drawn in code (Canvas 2D) + the real site recording + the real poses of the little brother's sheet. No AI video, no real brand logos.
// Beats name a spoken word: 'L7/website' = first word of line 7 containing "website" ('L7' alone = the line's first word), [beat, offset s].
export const VOICE = { file: 'voice.mp3', speed: 1 };
export const W = 1080, H = 1920;
export const SAFE = { top: 220, bottom: 380 };

export const COLORS = {
  ink: '#22202A', paper: '#FFF8EC', skin: '#FFFFFF', under: '#E6E0F2', hair: '#17151C',
  anassSuit: '#2B3448', anassLapel: '#222A3B', anassTie: '#7A5CFF',
  hamzaShirt: '#FFC93C', hamzaHat: '#E23B3B', sellerVest: '#8B5A34', sellerShirt: '#F4F1EA',
  wall: '#F3E6D3', wall2: '#EAD7BE', desk: '#B98557', deskDark: '#8E623D', floor: '#D9B48C',
  iris: '#624de3', iris2: '#8d4af7',
  yellow: '#FFD23F', blue: '#4DA3FF', green: '#46C37B', pink: '#FF6B8A', red: '#FF4B4B',
  cap: '#FFFFFF',
};
export const FONTS = { ar: 'Cairo, sans-serif', label: '"Readex Pro", Cairo, sans-serif', ui: 'Inter, "Readex Pro", sans-serif', mono: '"DejaVu Sans Mono", monospace' };
export const CAPTION = { y: 1455, size: 64 };
export const KEYWORDS = ['خويا', 'الصغير', 'كرا', 'taskbar', 'كيجري', 'كينقز', 'بالكورة', 'نعسة', 'متعلق', 'وكيطيح', 'مونسني', 'درتيه', 'الوقت', 'Claude', 'application', 'website', 'ChatGPT', 'prompt', '24', 'pose', 'sheet', 'upload', 'preview', 'download', 'zip', 'exe', 'voilà', 'pet', 'guide', 'link', '«pet»'];

// The lines as heard in the recording (Whisper, aligned word by word). Where the recording differs from the pasted script, the captions follow the recording.
export const LINES = [
  { sp: 'anass', text: 'خويا الصغير ساكن فالـPC ديالي، وما كيخلصش الكرا.' },
  { sp: 'anass', text: 'كل صباح ملي كنحل الـPC باش نخدم… كنلقاه تما، كيتمشى فوق الـtaskbar.' },
  { sp: 'anass', text: 'كيجري، كينقز، كيلعب بالكورة… وإلا عيا، كيتكمش وكيدير واحد النعسة… يا سلام.' },
  { sp: 'anass', text: 'وإلا جيتي تشدو بالـsouris؟ كيبقى متعلق… وكيطيح.' },
  { sp: 'anass', text: 'كيبقى معايا سوايع وأنا خدام، والصراحة… مونسني.' },
  { sp: 'anass', text: 'ودابا غادي تقول ليا: كيفاش درتيه؟' },
  { sp: 'anass', text: 'تقدر تطلب من Claude يصاوب ليك application كاملة… ولكن غادي ياخد منك بزاف ديال الوقت باش يكتبها ليك كاملة. ولكن أنا سبقتك، وصاوبت website كيدير كلشي.' },
  { sp: 'anass', text: 'غير كتعطي ChatGPT التصويرة ديال الـcharacter اللي بغيتي، مع الـprompt ديالي… وكيرسم ليك 24 pose.' },
  { sp: 'anass', text: 'كتدي داك الـsheet للـwebsite اللي صاوبت، كتدير upload، كتشوف الـpreview… وكتكليكي على download.' },
  { sp: 'anass', text: 'كتحل الـzip file، ومن وراها كتحل الـexe… و voilà، عندك pet فالـdesktop ديالك.' },
  { sp: 'anass', text: 'كتب ليا «pet» فالكومونتير، ونصيفط ليك الـguide والـlink.' },
];

export const TEXT = {
  rent: 'الكرا: 0 DH', ask: 'كيفاش درتيه؟', petName: 'Leo', zip: 'Leo Desktop Pet.zip', exe: 'Leo.exe',
  prompt: 'Turn the character in the attached image into a 2D sprite sheet for a desktop pet app…',
  comment: 'pet', appIdea: 'Build me a desktop pet app',
  editorFile: 'app.js', sheetFile: 'budget-2027.xlsx',
};

// Scenes in order: `at` = beat where it starts.
export const SCENES = [
  { id: 'hook',     at: 0 },
  { id: 'morning',  at: 'L2' },
  { id: 'desk1',    at: 'L2/كنلقاه' },
  { id: 'tricks',   at: 'L3' },
  { id: 'grab',     at: 'L4' },
  { id: 'work',     at: 'L5' },
  { id: 'ask',      at: 'L6' },
  { id: 'claude',   at: 'L7' },
  { id: 'site',     at: ['L7/سبقتك', -.5] },
  { id: 'chat',     at: 'L8' },
  { id: 'upload',   at: 'L9' },
  { id: 'install',  at: 'L10' },
  { id: 'outro',    at: 'L11' },
];
export const LOOP = { tail: .7 };
export const MIX = { music: .55, sfx: .55 };   // playful music about −12 dB under the voice; final mix −14 LUFS
