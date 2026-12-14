// Mute-keyboard reel · "jamais تكتب الـpassword وانت فـZoom إلا ما كنتيش داير mute" — texts, colours, timings and scenes live here.
// Everything drawn in Canvas 2D code (B6 meme-story look), Anass copied from his character sheet. Generic video-call UI only: no real logos.
// Beats name a spoken word: 'L7/spectrogram' = first word of line 7 containing it ('L7' alone = the line's first word), [beat, offset s].
export const VOICE = { file: 'voice.mp3', speed: 1.2 };
export const W = 1080, H = 1920;

export const COLORS = {
  ink: '#1B1720', paper: '#FFF8EC', under: 'rgba(118,86,170,.22)',
  // Anass, from the sheet: near-black suit, white shirt, violet tie + pocket square, steel watch, curly black fade, short beard
  anassSkin: '#F2B48A', anassSuit: '#18171D', anassSuit2: '#2A2833', anassShirt: '#FBF8FF', anassTie: '#7212C9', anassPocket: '#9A2BE0', hair: '#120C0A', beard: 'rgba(58,34,26,.55)',
  simoSkin: '#D99A6C', simoCap: '#17A398', simoTop: '#F28C28',
  bossSkin: '#EDBE9C', bossSuit: '#5B6270', bossTie: '#D23B3B',
  c1Skin: '#F5CBA7', c1Top: '#4CAF7A', c2Skin: '#C88A5E', c2Top: '#4D7CFE', c3Skin: '#EFC39A', c3Top: '#F2C230',
  wall: '#F4E7D4', wall2: '#E9D6BD', desk: '#B98557', deskDark: '#8E623D', floor: '#D6B08A',
  call: '#1C1D24', tile: '#2A2C36', tile2: '#343744',
  yellow: '#FFD23F', blue: '#4DA3FF', green: '#46C37B', pink: '#FF6B8A', red: '#FF4040', violet: '#8B4DFF', cap: '#FFFFFF',
};
export const FONTS = { ar: 'Cairo, sans-serif', label: '"Readex Pro", Cairo, sans-serif', ui: 'Inter, "Readex Pro", sans-serif', mono: '"DejaVu Sans Mono", monospace' };
export const CAPTION = { y: 1400, size: 72, maxW: 820 };
export const KEYWORDS = ['password', 'Zoom', 'mute', 'keyboard', 'Simo', 'Anass2024', 'AI', 'خطير', 'click', 'موجة', 'spectrogram', 'E', 'R', 'بصمة', 'مستحيل', 'الجمعة', 'weather', 'كل حرف', 'ونتا', 'follow', 'Tech', 'Business', 'فايق'];

// The lines as heard in the recording (Whisper, aligned word by word). Where the recording differs from the pasted script, the captions follow the recording.
export const LINES = [
  { sp: 'anass', text: 'jamais تكتب الـpassword ديالك وانت فـZoom Meeting إلا ما كنتيش داير mute، حيت صاحبي عرف الـpassword ديالي غير من صوت ديال الـkeyboard.' },
  { sp: 'anass', text: 'البارح كنا فـmeeting، الـboss كيشرح الـbudget، وكلشي ناعس، كلشي إلا واحد، Simo. كان فايق وفايق بزاف.' },
  { sp: 'anass', text: 'فهاد اللحظة، الـsession ديالي طفات، وأنا كتبت الـpassword.' },
  { sp: 'anass', text: 'الصباح، Simo جا لعندي، كتب ليا فواحد الورقة فيها: Anass2024، الـpassword ديالي.' },
  { sp: 'anass', text: 'سولتو كيفاش؟ هو غير شار ليا الـlaptop ديالو، فيه واحد السيستم AI خطير.' },
  { sp: 'anass', text: 'تبين ليا بلي كل حرف كيدير click صغير، والـmic كيسجلو بحال موجة.' },
  { sp: 'anass', text: 'الـAI كيقطع الموجة لطراف صغار، كيحولها لتصويرة سميتها spectrogram.' },
  { sp: 'anass', text: 'ولكن كيفاش غادي يفرق مثلا بين E و R؟' },
  { sp: 'anass', text: 'كل حرف فبلاصتو، كيهز الـlaptop بطريقة، وكيخلي بصمة بوحدو.' },
  { sp: 'anass', text: 'ولكن قلت مع راسي: خاصو يدرب الـAI على نفس الـkeyboard ديالي، مستحيل!' },
  { sp: 'anass', text: 'حتى عقلت على نهار الجمعة، ملي سلفتو الـPC باش يشوف الـweather.' },
  { sp: 'anass', text: 'وهو يسجّل صوت كل حرف بالتليفون ديالو.' },
  { sp: 'anass', text: 'دابا ديما كنكتب الـpassword وأنا mute. ونتا؟' },
  { sp: 'anass', text: 'كتب keyboard فالكومونتير، ونصيفط ليك كيفاش كيخدم هاد السيستم.' },
  { sp: 'anass', text: 'وتقدر حتى نتا تخدم بهاد السيستم فشي بروجي ديالك.' },
  { sp: 'anass', text: 'ودير ليا follow، كنشارك كل نهار فيديو على Tech و Business.' },
];

export const TEXT = {
  meeting: 'Weekly Meeting', budget: 'Budget Q1', note: 'Anass2024', comment: 'keyboard', follow: 'Follow', niche: 'Tech & Business',
  names: { anass: 'Anass', boss: 'Boss', simo: 'Simo', c1: 'Salma', c2: 'Yassine', c3: 'Karim' },
  impossible: 'IMPOSSIBLE', friday: 'الجمعة', spectro: 'SPECTROGRAM', locked: 'Session locked', pwd: 'Password', weather: 'Weather',
};

// Scenes in order: `at` = beat where it starts. Sub-beats inside each scene come from the same word finder in film.js.
export const SCENES = [
  { id: 'hook',     at: 0 },
  { id: 'waves',    at: 'L1/حيت' },
  { id: 'grid',     at: 'L2' },
  { id: 'typing',   at: 'L3' },
  { id: 'note',     at: 'L4' },
  { id: 'robot',    at: 'L5' },
  { id: 'board',    at: 'L6' },
  { id: 'slices',   at: 'L7' },
  { id: 'er',       at: 'L8' },
  { id: 'prints',   at: 'L9' },
  { id: 'smug',     at: 'L10' },
  { id: 'flash',    at: 'L11' },
  { id: 'record',   at: 'L12' },
  { id: 'mute',     at: 'L13' },
  { id: 'comment',  at: 'L14' },
  { id: 'project',  at: 'L15' },
  { id: 'follow',   at: 'L16' },
];
export const LOOP = { tail: .9 };
export const MIX = { music: .68, sfx: .85 };
