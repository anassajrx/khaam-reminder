// Claude Duet · "$500 كل سيمانة" — every text, colour and timing you may want to tweak lives here.
// Beats name a spoken word: 'L7/كيفكّرك' = the first word of line 7 that contains كيفكّرك ('L7' alone = the line's first word),
// optionally with an offset in output seconds: ['L7/كيفكّرك', -.1]. Word times come from timing.json (the recording, aligned word by word).
// Images: none. Every visual is built in code (three.js + canvas); no photos, no logos.
export const VOICE = {
  file: 'voice.mp3',   // ElevenLabs, 74.27 s
  speed: 1.2,          // 74.3 s → 61.9 s; pitch is kept (atempo)
};

export const COLORS = {
  bg0: '#05070F', bg1: '#0B1430',       // navy
  blue: '#4DA3FF',                       // UI
  gold: '#FFB020',                       // money, key words
  red: '#FF3B4E',                        // warnings
  cyan: '#5CF2FF',                       // accents
  white: '#F3F6FF',
};
export const FONTS = {
  num: '"Barlow Condensed", "Oswald", sans-serif',
  label: '"Inter", system-ui, sans-serif',
  ar: '"Alexandria", "Cairo", sans-serif',   // premium Arabic (captions, titles, cards)
};
export const SAFE = { top: 220, bottom: 380 };        // no text above 220 px or in the last 380 px (y > 1540)
export const HUD = {
  counter: { x: 1010, y: 236, size: 104 },            // "$500" top-right (right-aligned at x)
  label: { x: 70, y: 1462 },                          // current beat, bottom-left
};
export const CAPTION = { top: 1290, size: 60, maxWords: 3 };
export const COINS = { r: .058, h: .022, cols: 31, fall: 5 };   // coin radius / thickness (world units), glyph columns, drop height

export const TEXT = {
  coinGlyph: '$500',
  hookTitle: 'Claude كيعطيني [500 دولار] كل سيمانة',  // [..] = brighter keyword; each word pops when it is spoken (line 1)
  counterSub: 'WEEKLY CREDIT',
  usage: 'USAGE',
  chatName: 'Duet', statusOn: 'working for you', statusSent: 'email sent',
  chatAsk: 'خدم بلاصتي اليوم', workList: ['Reading inbox', 'Checking calendar', 'Drafting replies'],
  lockDate: 'MONDAY', notifWhen: 'now', notifText: 'صباح الخير، عندي ليك 3 حوايج', notifText2: 'كاين client باقي ما خلّصش',
  chatbotTag: 'CHATBOT',
  agentTag: 'PERSONAL AGENT', secretary: 'secretary',
  today: 'TODAY: 3 things', todayList: ['client · invoice', '2 meetings · 10:00', 'form · to fill'],
  invoice: 'INVOICE', invoiceNo: '#0042 · due last week', amount: '$1,200', unpaid: 'UNPAID',
  timelineTitle: 'MONDAY', meetA: 'Meeting A', meetB: 'Meeting B',
  tabs: ['Search', 'Compare', 'Book', 'Form'], urls: ['search · results', 'compare · 3 offers', 'booking · details', 'form · auto-fill'],
  cmpTitle: 'Compare', cmpNames: ['Offer A', 'Offer B', 'Offer C'], prices: [420, 389, 455], best: 'BEST',
  formTitle: 'Details', formFields: [['NAME', 'Anass'], ['CITY', 'Casablanca'], ['DATE', 'Tue 10:00']], formReady: 'Ready',
  chatAsk2: 'فكّر الclient بالfacture', mailTo: 'To: client', mailSubj: 'Subject: Invoice reminder',
  send: 'SEND', no: 'لا',
  approveQ: 'Send this email?', approveSub: 'Nothing goes out without you', approveBtn: 'Approve', approveDone: 'Sent ✓',
  creditCard: ['credit', 'weekly'], plans: ['Ultra', 'Max', 'Pro', 'Team'],
  days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], noRoll: 'NO ROLLOVER',
  calMonth: 'JAN', calDay: '8', offerEnds: 'OFFER ENDS',
  commentsTitle: 'COMMENTS', commentHint: 'Add a comment…', commentWord: 'Claude Duet',
  weekToDay: ['7 DAYS', '1 DAY'],
};

// ---------- the scenes: [name, world, mode, from-beat, beats inside (scene-local)] ----------
// world: desk | chair | phone | browser | void.   hard: true = hard cut in (no whip, no streak).
export const SCENES = [
  { name: 'hook',     world: 'desk',    mode: 'hook',     from: 0 },
  { name: 'chair',    world: 'chair',   from: 'L2', k: { sit: 'L2/واحد', type: 'L2/فبلاصتك', q: 'L2/وخلّصك' } },
  { name: 'usage',    world: 'phone',   mode: 'usage',    from: 'L3', screen: 'chat', k: { rise: 1, flow: 'L3/والـ500' } },
  { name: 'chatbot',  world: 'void',    from: 'L4', draw: 'sChatbot', k: { cross: 'L4/عادي', swipe: ['L4/وصافي', .1] } },
  { name: 'buzz',     world: 'phone',   mode: 'buzz',     from: 'L5', screen: 'buzz', draw: 'sSecretary', k: { buzz: .15, card: 'L5/secretary' } },
  { name: 'morning',  world: 'void',    mode: 'sunrise',  from: 'L6', draw: 'sMorning', k: { collapse: 'L6/وكيقول' } },
  { name: 'clash',    world: 'void',    from: 'L7', draw: 'sClash', k: { stamp: 'L7/باقي', bell: 'L7/كيفكّرك', meet: 'L7/عندك', warn: 'L7/قبل' } },
  { name: 'browser',  world: 'browser', from: 'L8', k: { tabs: ['L8/browser', 'L8/ديالو', 'L8/كيدخل', ['L8/كيدخل', .25]], cmp: 'L8/للـsites', form: 'L8/كيعمّر' } },
  { name: 'facedown', world: 'phone',   mode: 'facedown', from: 'L8/وانت', screen: 'off' },
  { name: 'send',     world: 'void',    mode: 'red',      from: 'L9', hard: true, draw: 'sSend', k: { freeze: 'L9/بلا', no: 'L9/لا!' } },
  { name: 'approve',  world: 'phone',   mode: 'approve',  from: 'L10', screen: 'approve', k: { sheet: 'L10/كيتسناك', press: 'L10/approve' } },
  { name: 'whisper',  world: 'desk',    mode: 'whisper',  from: 'L11', draw: 'sCredit', k: { card: 'L11/credit', plans: ['L11/Ultra', 'L11/Max', 'L11/Pro', 'L11/Team'] } },
  { name: 'week',     world: 'desk',    mode: 'dissolve', from: 'L12', draw: 'sWeek', k: { diss: ['L12/كتمشي', -.6], cal: 'L12/8' } },
  { name: 'share',    world: 'phone',   mode: 'cta',      from: 'L13', screen: 'chat', draw: 'sShare', k: { share: .1, shareOut: ['L13/حيت', -.3] } },
  { name: 'because',  world: 'desk',    mode: 'cta',      from: 'L13/حيت', hard: true },
  { name: 'comment',  world: 'phone',   mode: 'cta',      from: 'L14', screen: 'cta', k: { sheet: 0, type: 'L14/Claude', send: 'L14/فكومنت', days: 'L14/والخدمة' } },
];
export const LOOP = { tail: .25, back: .7 };   // seconds kept after the last word; length of the rush back into frame 1

// "$500" counter, top-right: [beat, value]; equal values hold. freezes: [beat, colour] = scale pulse + colour, held for `hold` s
export const COUNTER = [
  [0, 0], ['L1/دولار', 500], ['L3/والـ500', 500], [['L3/الخدمة', .4], 468], ['L5', 468], ['L6', 455], ['L7', 441], ['L8', 430],
  ['L8/كيعمّر', 388], ['L9/بلا', 381], ['L10/approve', 381], [['L10/approve', .3], 376], ['L11/الـ500', 376], [['L11/الـ500', .25], 500],
  [['L12', .2], 500], [['L12/كتمشي', -.4], 0], ['L13/حيت', 0], [['L13/حيت', .15], 500],
];
export const FREEZES = [
  { at: 'L9/بلا', until: 'L10', color: 'red' },
  { at: 'L10/approve', until: ['L10/approve', 1.0], color: 'gold' },
  { at: ['L12/كتمشي', -.4], until: 'L12/8', color: 'red' },
];
// bottom-left beat label: [beat, text]
export const LABELS = [[0, 'MONDAY 8:00'], ['L6', 'INBOX'], ['L8', 'BROWSER'], ['L9', 'APPROVAL'], ['L11', 'CREDIT'], ['loop', 'MONDAY 8:00']];
// punch-ins 1.00 → 1.15 (each "500 دولار" and the "لا")
export const PUNCH = ['L1/500', 'L3/والـ500', 'L11/الـ500', 'L12/500', 'L13/500', 'L9/لا!'];
export const PUNCH_AMOUNT = .15;

// captions: words of the recording that light up gold (punctuation and harakat ignored)
export const KEYWORDS = ['500', 'دولار', 'Claude', 'Duet', 'Anthropic', 'chatbot', 'personal', 'agent', 'secretary', 'Gmail', 'calendar', 'client', 'meetings',
  'browser', 'sites', 'forms', 'طافي', 'لا', 'email', 'approve', 'credit', 'فابور', 'Ultra', 'Max', 'Pro', 'Team', 'cash', 'كتمشي', '8', 'يناير', 'فكومنت', 'نهار'];

// sound: music cues (procedural underscore in audio.mjs) — [beat, cue]
export const MUSIC = [['L2', 'beat'], ['L5', 'hats'], [['L10', 0], 'riser'], ['L11', 'drop'], ['L12', 'return'], ['L13', 'outro']];
export const MIX = { music: .7, sfx: .45 };   // measured: voice −19.4, music −31.5 (≈12 dB under), SFX ≈ −28 LUFS before the final −14 LUFS gain
