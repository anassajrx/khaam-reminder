// Spoken text per shot with segment times in the ORIGINAL voice (hand-aligned from Whisper chunks). Rendered voice is ×1.25.
export const SPEED = 1.25;
export const speed = t => t / SPEED;
export const VOICE_END = speed(91.5);  // voice cut after the first CTA (the take repeats it)
export const SEGS = {
  hook: [[0, 5.9, 'عطيت لـ Claude 7 ديال الكتب فالـ marketing، وقلت ليه: قراهم وتولّي نتا الخبير.']],
  twist: [[6.2, 8.9, 'واللي وقع من بعد… ما كانش متوقع.']],
  generic: [[9.0, 11.7, 'Claude ما بقاش غير كيعطي نصائح عامة…']],
  skills: [[11.8, 15.0, 'ولكن كيطبق الـ frameworks ديال الكتب على البزنس ديالك.'], [15.0, 18.2, 'يعني ما بقاش خاصك تقراهم كاملين باش تستافد منهم.']],
  four: [[18.6, 20.6, 'وهاد الكتب ما اخترتهمش عشوائيا:'], [20.9, 25.6, 'كل جوج منهم كيحلو واحد من ربعة ديال المشاكل اللي يقدرو يقتلو أي بزنس.'], [25.8, 29.6, 'والرابعة هي اللي غادي تبين ليك علاش البزنس ديالك ما كيبيعش.']],
  p1: [[30.3, 35.4, 'الأولى: الناس ما عارفينش علاش يشريو منك نتا، وماشي من عند المنافسين.']],
  p1b: [[35.8, 39.2, 'Obviously Awesome و StoryBrand كيساعدوك تحل هاد المشكل.'], [39.4, 41.9, 'ولكن حتى إلا عرفوك، خصهم يشوفوك أصلا.']],
  p2: [[42.3, 43.6, 'الثانية: الـ attention.'], [43.8, 46.5, 'Contagious و Made to Stick كيوضحو ليك'], [46.6, 50.5, 'علاش شي فيديو كيكسر، وشي فيديو آخر كيموت بلا ما يشوفو حتى واحد.']],
  p2b: [[50.7, 53.0, 'ولكن attention بلا clients غير صداع.']],
  p3: [[54.0, 57.0, 'الثالثة: Scorecard Marketing و Predictable Revenue'], [57.0, 60.3, 'كيعلموك كيفاش تجمع الناس المهتمين بالصح.']],
  lock: [[60.7, 63.6, 'وهنا كيوصل المشكل الحقيقي…'], [63.9, 65.3, 'الرابعة: الـ offer.']],
  mistake: [[65.7, 69.9, 'أغلب الناس ملي ما كيبيعوش، أول حاجة كيديرو هي كيهبطو الثمن.'], [69.9, 71.1, 'وهادي هي الغلطة.']],
  hormozi: [[71.4, 74.0, 'Hormozi فـ $100M Offers كيقول ليك:'], [74.2, 76.5, 'زيد فالقيمة، ماشي نقص الثمن.']],
  proof: [[76.7, 78.6, 'وعطيت لـ Claude الـ offer ديالي…']],
  back: [[78.8, 82.4, 'وهادشي نرجع ليه… يعني الكتب عمرها ما كانت هي المشكل.']],
  payoff: [[82.4, 85.2, 'المشكل كان هو شكون يطبق ليك داك الشي اللي فيها.'], [85.5, 87.4, 'ودابا عندك شكون يطبق معاك.']],
  cta: [[87.9, 89.0, 'بغيتي الـ 7 skills؟'], [89.25, 91.45, 'كتب BOOK فالكومنتير ونصيفطهوم ليك.']],
};
export const textOf = id => SEGS[id].map(s => s[2]).join(' ');
// 7 books: [image key or null (drawn), title, author, section 0..3]
export const BOOKS = [['c1', 'Obviously Awesome', 'April Dunford', 0], ['c2', 'Building a StoryBrand', 'Donald Miller', 0], ['c3', 'Contagious', 'Jonah Berger', 1], ['c4', 'Made to Stick', 'Chip & Dan Heath', 1],
  [null, 'Scorecard Marketing', 'Daniel Priestley', 2], ['c6', 'Predictable Revenue', 'Aaron Ross', 2], ['c7', '$100M Offers', 'Alex Hormozi', 3]];
export const SECTIONS = [['Positioning', '#f59e0b'], ['Attention', '#3b82f6'], ['Leads', '#22c55e'], ['Offer', '#a855f7']];
