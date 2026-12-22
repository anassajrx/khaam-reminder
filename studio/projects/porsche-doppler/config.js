// Porsche Doppler reel · "سرعة الطوموبيل غير من الصوت ديال الموتور" — texts, colours and lines live here.
// Canvas 2D only (no 3D): suited stickman presenter, sketch whiteboard for the maths, the real clip with its own sound.
export const VOICE = { file: 'voice.mp3', speed: 1 };
export const W = 1080, H = 1920;
export const COLORS = {
  ink: '#1F1D24', paper: '#F6F0E6', skin: '#FFFFFF', under: '#ECE4D8', hair: '#151318',
  anassSuit: '#283246', anassLapel: '#1E2636', anassTie: '#8B5CF6',
  hamzaShirt: '#4FA6A0', hamzaHat: '#2F3A4F', sellerVest: '#8B5A34', sellerShirt: '#F4F1EA',
  orange: '#D97757', orange2: '#F0A27E', hl: 'rgba(255,164,72,.42)', red: '#E0483E', green: '#3FA36B',
  card: '#FFFFFF', dark: '#17151B', yellow: '#FFE15A', cap: '#FFFFFF',
};
export const FONTS = { ar: 'Cairo, sans-serif', label: '"Readex Pro", Cairo, sans-serif', ui: 'Inter, "Readex Pro", sans-serif', mono: '"DejaVu Sans Mono", monospace', hand: 'Caveat, "Readex Pro", sans-serif' };
export const TEXT = {};
export const CAPTION = { y: 1415, size: 84 };
export const KEYWORDS = ['مستحيل', 'السرعة', 'الصوت', 'radar', 'GPS', 'Doppler', 'رقم', 'Porsche', 'Python', 'FFT', 'spectrogram', 'خمسمية', 'ربعمية', 'المعادلات', 'تحيد', 'تلاتين', 'مية', 'ميتين', 'ربعمية', 'الحقيقي', 'تلاتة', 'resolution', 'الحرارة', 'rpm', 'الطيحة', 'الفيتاس', 'ماشي', 'قريبة', 'mic', 'خلصو', 'DOPPLER', 'العشا', 'hertz'];
// the ElevenLabs text without its [tags]
export const LINES = [
  { sp: 'anass', text: 'صاحبي تحداني، قال ليا، مستحيل تعرف السرعة ديال هاد الطوموبيل غير من الصوت ديال الموتور، إلا عرفتيها، العشا عليا' },
  { sp: 'anass', text: 'وصيفط ليا هاد الفيديو، بلا radar، بلا GPS، يالاه نشوفو' },
  { sp: 'anass', text: 'سمع مزيان، ملي كتقرب، الصوت كيطلع، ملي كتبعد، كيهبط، هادا سميتو Doppler effect' },
  { sp: 'anass', text: 'وهاد الفرق ماشي غير إحساس، راه رقم، ونقدرو نقيسوه' },
  { sp: 'anass', text: 'هاد الساط داز بواحد Porsche GT3 RS فالليل، واللي كيصور واقف حدا الطريق، ماشي كيتحرك' },
  { sp: 'anass', text: 'دخلت الrecording لواحد الcode Python صاوبتو، ودرت FFT، يعني الcode كيفرّق الصوت على الfrequencies اللي فيه، بحال إلا كيقول ليك شمن نوطة كاينة وفوقاش، وطلع ليا الspectrogram' },
  { sp: 'anass', text: 'شوف هاد الخط، قبل ما يدوز، خمسمية واتنين وعشرين hertz، ومن بعد، ربعمية وستة وتلاتين hertz' },
  { sp: 'anass', text: 'دابا نجيو للmath، Doppler كيعطينا جوج ديال المعادلات، وحدة ملي كتقرب، ووحدة ملي كتبعد' },
  { sp: 'anass', text: 'قسمت وحدة على لوخرا، والصوت الأصلي ديال الموتور تحيد، بقات غير السرعة' },
  { sp: 'anass', text: 'السرعة كتساوي تلتمية وتلاتة وربعين ضرب ستة وتمانين، تقسم على تسعمية وتمنية وخمسين، يعني تلاتين فاصلة تمنية متر فالثانية' },
  { sp: 'anass', text: 'ضرب تلاتة فاصلة ستة، مية وعشرة فاصلة تمنية كيلومتر فالساعة، والبورش كتوصل حتى لميتين وستة وتسعين، ولكن فهاد اللحظة، هادي هي السرعة ديالها' },
  { sp: 'anass', text: 'ونفس الحساب كيعطيني الصوت الحقيقي ديال الموتور، ربعمية وخمسة وسبعين hertz، هادا هو الصوت اللي كيسمعو غير اللي سايق' },
  { sp: 'anass', text: 'ولكن واش مية وعشرة هي السرعة بالضبط؟ عندي تلاتة ديال الأسباب باش نشك' },
  { sp: 'anass', text: 'الأول، الresolution، كل خانة فالFFT فيها عشرة فاصلة تمنية hertz، داكشي علاش خديت window صغيرة وجمعت تمنية ديال الharmonics ديال الموتور، والخطأ ولا بحال تلاتة كيلومتر فالساعة' },
  { sp: 'anass', text: 'التاني، الحرارة، سرعة الصوت كتبدل معاها، والجواب كيتحرك بين مية وسبعة ومية وتلتاش كيلومتر فالساعة' },
  { sp: 'anass', text: 'التالت، الموتور كان مازال كيزيد فالrpm ملي داز، وهادا كينقص شوية من النتيجة' },
  { sp: 'anass', text: 'وشوف هاد الطيحة الكبيرة فالspectrogram، شوية من بعد ما داز، هنا بدل الفيتاس' },
  { sp: 'anass', text: 'الصوت طاح بزاف، ولكن هادا ماشي Doppler، هادا الموتور اللي تبدل، وهنا الDoppler ما بقاش خدام' },
  { sp: 'anass', text: 'داكشي علاش قست غير قبل هاد اللحظة، ربع ثانية من بعد ما داز، يعني السرعة الحقيقية قريبة لمية وعشرين كيلومتر فالساعة' },
  { sp: 'anass', text: 'يعني الموتور ديال الطوموبيل ديالك كيعاود السرعة ديالك لأي واحد عندو mic، والعشا؟ خلصو صاحبي' },
  { sp: 'anass', text: 'بغيتي الcode كامل؟ كتب DOPPLER فالcomments ونصيفطو ليك' },
];
export const MIX = { music: .5, sfx: .6 };
