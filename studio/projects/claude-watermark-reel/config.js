// Claude watermark reel · "أسوأ خبر بالنسبة للناس اللي كيخدمو بـ Claude!" — texts, colours, timings and scenes live here.
// Stickman studio look on a neon purple background (virus series v2), Anass in his suit. Drawn UIs are generic: no real logos.
// The article is shown from real screenshots (article/page.png, Playwright 1065 px wide).
// Beats name a spoken word: 'L4/telephone' = first word of line 4 containing it ('L4' alone = the line's first word), [beat, offset s].
export const VOICE = { file: 'voice.mp3', speed: 1.0 };
export const W = 1080, H = 1920;

export const COLORS = {
  ink: '#1B1720', paper: '#FFF8EC', under: 'rgba(118,86,170,.22)',
  anassSkin: '#FFFFFF', anassSuit: '#18171D', anassSuit2: '#2A2833', anassShirt: '#FBF8FF', anassTie: '#7212C9', anassPocket: '#9A2BE0', hair: '#120C0A', beard: 'rgba(58,34,26,.55)',
  simoSkin: '#FFFFFF', simoCap: '#17A398', simoTop: '#F28C28', bossSkin: '#FFFFFF', bossSuit: '#5B6270', bossTie: '#D23B3B',
  c1Skin: '#FFFFFF', c1Top: '#4CAF7A', c2Skin: '#FFFFFF', c2Top: '#4D7CFE', c3Skin: '#FFFFFF', c3Top: '#F2C230',
  wall: '#F4E7D4', wall2: '#E9D6BD', desk: '#B98557', deskDark: '#8E623D', floor: '#D6B08A',
  yellow: '#FFD23F', blue: '#4DA3FF', green: '#46C37B', pink: '#FF6B8A', red: '#FF3B4E', violet: '#9B5CFF', cap: '#FFFFFF',
  orange: '#FF8A3D', cell: '#3D8BFF', gold: '#FFC83D', neon: '#C77DFF',
};
export const FONTS = { ar: 'Cairo, "Noto Color Emoji", sans-serif', label: '"Readex Pro", Cairo, "Noto Color Emoji", sans-serif', ui: 'Inter, "Readex Pro", "Noto Color Emoji", sans-serif', mono: '"DejaVu Sans Mono", monospace' };
// karaoke captions: above Instagram's caption/username area, left of its buttons
export const CAPTION = { y: 1600, size: 70, maxW: 860 };
export const KEYWORDS = ['Claude', 'Anthropic', 'watermark', 'text', 'copy', 'paste', 'LLM', 'AI', 'مليارات', 'الجاية', 'autocomplete', 'telephone', 'زوين', 'سخون', 'بارد', 'probability', 'random', 'زهر', 'secret', 'key', 'طبيعية', 'fingerprint', 'remover', 'المعنى', 'pattern', 'guide', 'repository', 'comments'];

// The script v4 as sent (ElevenLabs tags removed). Captions follow it word for word.
export const LINES = [
  { sp: 'anass', text: 'أسوأ خبر بالنسبة للناس اللي كيخدمو بـ Claude!' },
  { sp: 'anass', text: 'Anthropic علنات بلي Claude غادي يحط watermark مخبّي فكل text كيكتب ليك. ما كتشوفوش، و copy paste ما كيحيدوش.' },
  { sp: 'anass', text: 'باش تفهم كيفاش، خاصك تعرف أولا شنو هو LLM.' },
  { sp: 'anass', text: 'LLM هو AI قرا مليارات ديال الجمل، وكل مرة كيتوقع الكلمة الجاية. بحال autocomplete فالـ telephone ديالك.' },
  { sp: 'anass', text: 'مثلا: "الجو اليوم فكازا..." كاينين بزاف ديال الكلمات اللي جايين مزيان: زوين، سخون، بارد.' },
  { sp: 'anass', text: 'وهاد الكلمات اللي بقاو فالأخير، عندهم تقريبا نفس الـ probability.' },
  { sp: 'anass', text: 'عادة كيختار وحدة random، بحال إلا لاح زهر.' },
  { sp: 'anass', text: 'مع الـ watermark، الزهر تبدّل: الاختيار ولّا كيتحسب بواحد secret key.' },
  { sp: 'anass', text: 'الجملة كتبقى طبيعية. ولكن اللي عندو الـ key كيعاود نفس الحساب، وكيشوف واش الكلمات ديالك تابعة الـ key.' },
  { sp: 'anass', text: 'جملة وحدة ما كتبيّن والو. ولكن جوج تلات paragraphs؟ ولّات fingerprint!' },
  { sp: 'anass', text: 'ولكن كاين واحد صاوب watermark remover، كيحيد هاد الـ watermark من أي text.' },
  { sp: 'anass', text: 'الفكرة ديالو: كياخد الـ text ديال Claude، كيعطيه لـ AI آخر ما فيهش watermark، وكيبدّل الكلمات بكلمات أخرى بنفس المعنى.' },
  { sp: 'anass', text: 'المعنى كيبقى، ولكن الكلمات تبدلو، والـ key ما بقاش كيلقى الـ pattern ديالو.' },
  { sp: 'anass', text: 'بغيتي الـ guide مع الـ repository؟ كتب "watermark" فالـ comments ونصيفطو ليك!' },
];

export const TEXT = {
  url: 'anthropic.com/news/claude-text-watermark', bad: 'BAD NEWS', repo: 'watermark-remover', owner: 'user',
  repoDesc: 'Remove the hidden watermark from AI text by rewriting it with another model.',
  chatQ: 'Write a short intro about the weather in Casablanca.',
  chatA: ['The weather in Casablanca today is pleasant, with a light', 'breeze from the ocean and plenty of sunshine. Mornings', 'start cool, afternoons warm up nicely, and evenings', 'stay mild, perfect for a walk along the Corniche.'],
  sentence: ['الجو', 'اليوم', 'ف', 'كازا'], cands: ['زوين', 'سخون', 'بارد'],
  comment: 'watermark', follow: 'Follow', guide: 'Guide', handle: 'anass.savvy',
};

// Scenes in order: `at` = beat where it starts.
export const SCENES = [
  { id: 'hook',     at: 0 },
  { id: 'article',  at: 'L2' },
  { id: 'invis',    at: 'L2/كتشوفوش' },
  { id: 'copy',     at: ['L2/copy', -.3] },
  { id: 'llm',      at: 'L3' },
  { id: 'brain',    at: 'L4' },
  { id: 'phone',    at: 'L4/وكل' },
  { id: 'tokens',   at: 'L5' },
  { id: 'equal',    at: 'L6' },
  { id: 'dice',     at: 'L7' },
  { id: 'key',      at: 'L8' },
  { id: 'detect',   at: 'L9' },
  { id: 'finger',   at: 'L10' },
  { id: 'repo',     at: 'L11' },
  { id: 'swap',     at: 'L12' },
  { id: 'rescan',   at: 'L13' },
  { id: 'cta',      at: 'L14' },
];
export const LOOP = { tail: .9 };
export const MIX = { music: .62, sfx: .9 };
