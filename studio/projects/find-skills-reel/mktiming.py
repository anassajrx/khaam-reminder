# Word timing for the find-skills reel: script words with start times read off Whisper medium (asr/pieces-*.json),
# hand-fixed where Whisper merged or looped words, piece starts snapped to the end of the pause before them (silencedetect).
# Voice = Simo hook (0..8.80) + 0.35 s gap + Anass (from 9.15). Writes timing.json and env.json (voice RMS per frame for mouths).
import json, wave, sys
import numpy as np
L = [
 (1, 'S', [('ساط!',0.02),('كندير',1.06),('save',1.24),('لكل',1.74),('reel،',2.14),('كنكتب',2.76),('comment',3.12),('على',3.48),('كل',3.82),('skill،',4.02),('وعندي',4.38),('ميتين',4.94),('skill',5.36),('فالـDM…',5.62),
           ('وما',6.80),('خدمت',7.25),('حتى',7.71),('بوحدة',8.19),('فيهم!',8.53)]),
 (2, 'A', [('قديم',9.17),('نتا',9.65),('اصاحبي!',9.99)]),
 (3, 'A', [('كاين',10.68),('واحد',11.01),('صاوب',11.22),('أقوى',11.53),('skill',12.05),('لـClaude',12.33),('شفتها',12.73),('فحياتي',12.93),('كاملة…',13.55),
           ('والمشكل؟',14.28),('قليل',14.95),('اللي',15.39),('عارفينها',15.55),('فالمغرب!',15.92)]),
 (4, 'A', [('صاوبها',16.60),('واحد',17.0),('engineer',17.26),('فـVercel،',17.76),('وكتلقى',18.46),('ليك',18.98),('أي',19.2),('skill',19.48),('محتاجها.',19.76)]),
 (5, 'A', [('سميتها',20.53),('find-skills.',21.11)]),
 (6, 'A', [('كتقول',22.13),('لـClaude',22.30),('غير',22.50),('شنو',22.72),('بغيتي',22.86),('تصاوب،',23.1),('مثلا:',23.98),('زيد',24.73),('ليا',24.90),('Stripe',25.05),('payments',25.40),('فالـapp',25.97),('ديالي.',26.35)]),
 (7, 'A', [('Claude',26.91),('كيقلب',27.25),('فـskills.sh',27.71),('كاملة،',28.03),('كيختار',28.74),('ليك',29.15),('أحسن',29.35),('skills',29.85),('لهاد',30.09),('الـproject',30.41),('بالضبط،',31.01),
           ('وكيدير',31.55),('ليهم',32.08),('install',32.34),('بوحدو.',32.88)]),
 (8, 'A', [('يعني',33.55),('Claude',33.84),('ولا',34.08),('كيتعلم',34.26),('skills',34.98),('جداد',35.34),('على',35.7),('حساب',35.84),('الخدمة',36.1),('اللي',36.5),('داير.',36.62)]),
 (9, 'A', [('والزوين؟',37.07),('فابور،',37.62),('بلا',38.24),('account،',38.48),('وcommand',39.04),('وحدة',39.56),('باش',39.9),('تبدا.',40.04)]),
 (10,'A', [('كتب',40.50),('skills',40.86),('فالـcomments،',41.14),('ونصيفط',41.74),('ليك',42.18),('الـcommand',42.32),('فالـDM.',42.82)]),
]
sil = json.load(open('asr/silences.json'))['sil']
words = []
for ln, who, ws in L:
  for w, s in ws: words.append({'w': w, 's': s, 'line': ln, 'who': who})
for i, w in enumerate(words):
  nxt = words[i + 1]['s'] if i + 1 < len(words) else 43.21
  e = nxt - .03
  for a, b in sil:  # end at the start of a pause that falls inside this word's span
    if w['s'] + .15 < a < nxt: e = min(e, a); break
  w['e'] = round(max(w['s'] + .12, e), 2)
json.dump({'words': words, 'end': 43.21}, open('timing.json', 'w'), ensure_ascii=False, indent=0)
# env
wf = wave.open('voice/voice.wav'); sr = wf.getframerate(); a = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
fps = 30; n = int(len(a) / sr * fps); rms = [float(np.sqrt(np.mean(a[int(i * sr / fps):int((i + 1) * sr / fps)] ** 2))) for i in range(n)]
v = np.array(rms); act = v[v > .01]; q = [float(np.quantile(act, p)) for p in (.2, .5, .8)]
json.dump({'fps': fps, 'rms': [round(x, 4) for x in rms], 'q': q}, open('env.json', 'w'))
print(len(words), 'words; env', n, 'frames; q', [round(x, 3) for x in q])
