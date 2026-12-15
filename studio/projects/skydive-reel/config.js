// Skydive reel · "تخيل معايا… نتا لاعب FIFA" — texts, colours, timings and scenes live here.
// Stickman studio look (white heads, Anass from his sheet). Generic UIs only: no real logos, no real club or player names.
// Beats name a spoken word: 'L4/send' = first word of line 4 containing it ('L4' alone = the line's first word), [beat, offset s].
export const VOICE = { file: 'voice.mp3', speed: 1.0 };
export const W = 1080, H = 1920;

export const COLORS = {
  ink: '#1B1720', paper: '#FFF8EC', under: 'rgba(118,86,170,.22)',
  anassSkin: '#FFFFFF', anassSuit: '#18171D', anassSuit2: '#2A2833', anassShirt: '#FBF8FF', anassTie: '#7212C9', anassPocket: '#9A2BE0', hair: '#120C0A', beard: 'rgba(58,34,26,.55)',
  simoSkin: '#FFFFFF', simoCap: '#17A398', simoTop: '#F28C28',
  bossSkin: '#FFFFFF', bossSuit: '#5B6270', bossTie: '#D23B3B',
  c1Skin: '#FFFFFF', c1Top: '#4CAF7A', c2Skin: '#FFFFFF', c2Top: '#4D7CFE', c3Skin: '#FFFFFF', c3Top: '#F2C230',
  wall: '#F4E7D4', wall2: '#E9D6BD', desk: '#B98557', deskDark: '#8E623D', floor: '#D6B08A',
  call: '#1C1D24', tile: '#2A2C36', tile2: '#343744',
  yellow: '#FFD23F', blue: '#4DA3FF', green: '#46C37B', pink: '#FF6B8A', red: '#FF4040', violet: '#8B4DFF', cap: '#FFFFFF',
  gpt: '#10A37F',
};
export const FONTS = { ar: 'Cairo, "Noto Color Emoji", sans-serif', label: '"Readex Pro", Cairo, "Noto Color Emoji", sans-serif', ui: 'Inter, "Readex Pro", "Noto Color Emoji", sans-serif', mono: '"DejaVu Sans Mono", monospace' };
// karaoke captions: lower third of the bottom half, above Instagram's buttons
export const CAPTION = { y: 1585, size: 66, maxW: 880 };
export const KEYWORDS = ['FIFA', 'ChatGPT', 'جوج', 'أهداف', 'حقيقة', 'OpenAI', 'Skydive', 'الـscreen', 'الـmouse', 'وكيكتب', 'StarCraft', 'send', 'marines', 'وربح', 'الخدمة', 'دقيقة', 'ربعتاش', 'Google', 'Doc', 'ساعة', 'الما', 'يلعب', 'يخدم', 'الـcomments', 'follow', 'AI', 'Peter', 'Yang'];

// The script as sent (ElevenLabs tags removed). Captions follow it word for word.
export const LINES = [
  { sp: 'anass', text: 'تخيل معايا… نتا لاعب FIFA، وقلتي لـChatGPT: لعب بلاصتي، أنا غادي نشرب الما. رجعتي… لقيتيه سجل جوج أهداف.' },
  { sp: 'anass', text: 'وهادشي… راه بدا كيولي حقيقة.' },
  { sp: 'anass', text: 'OpenAI خرجات Skydive: كتهضر مع ChatGPT، وهو كيشوف الـscreen ديالك، كيحرك الـmouse، وكيكتب بلاصتك.' },
  { sp: 'anass', text: 'Peter Yang جربها فـStarCraft. قال ليه بالصوت: send all the marines… والجيش تحرك بوحدو.' },
  { sp: 'anass', text: 'وربح الطرح… بلا ما يقيس الـkeyboard ولا الـmouse.' },
  { sp: 'anass', text: 'ولكن الحاجة لي بصح خطيرة ماشي اللعب… هي الخدمة. فأقل من دقيقة، جمع الأرقام ديال ربعتاش يوم ديال الـtweets، ودارهم فـGoogle Doc.' },
  { sp: 'anass', text: 'يعني الخدمة لي كتاخد ليك ساعة… كيديرها وانت كتشرب الما.' },
  { sp: 'anass', text: 'نتا؟ تخليه يلعب بلاصتك… ولا يخدم بلاصتك؟ كتب ليا فالـcomments.' },
  { sp: 'anass', text: 'ودير ليا follow، باش تبقى ديما قدام فالـAI.' },
];

export const TEXT = {
  teams: ['YOU', 'CPU'], player: 'A. BENNANI', chatAsk: 'play for me', title: 'Skydive', sub: 'ChatGPT', credit: 'Video: Peter Yang',
  play: 'يلعب بلاصتك 🎮', work: 'يخدم بلاصتك 💼', comment: 'comment 👇', follow: 'Follow', niche: 'AI · Tech',
};

// creator clips (cut from Peter Yang's Skydive test): file in clips/, `from` = second inside the cut file where the shown part starts
export const CLIPS = {
  ask:     { dir: 'clips/ask',     label: 'StarCraft' },   // 1:02 he asks it to play StarCraft
  marines: { dir: 'clips/marines', label: 'send all the marines' },   // 3:42
  win:     { dir: 'clips/win',     label: 'WIN' },   // 4:37 wins without keyboard or mouse
  doc:     { dir: 'clips/doc',     label: 'Google Doc' },   // 7:24 tweet stats into a Google Doc
};

// Scenes in order: `at` = beat where it starts.
export const SCENES = [
  { id: 'hook',     at: 0 },
  { id: 'goal',     at: 'L1/رجعتي' },
  { id: 'real',     at: 'L2' },
  { id: 'explain',  at: 'L3' },
  { id: 'ask',      at: 'L4' },
  { id: 'marines',  at: 'L4/send' },
  { id: 'win',      at: 'L5' },
  { id: 'doc',      at: 'L6' },
  { id: 'water',    at: 'L7' },
  { id: 'choice',   at: 'L8' },
  { id: 'follow',   at: 'L9' },
];
export const LOOP = { tail: .9 };
export const MIX = { music: .68, sfx: .85 };
