# Aligns the recording's exact words (LINES) to Whisper's word stamps, one piece (between pauses) at a time → timing.json.
#   python3 -I mktiming.py        (reads asr/pieces-whisper-*.json; times in the ORIGINAL voice)
import json, re, os
here = os.path.dirname(os.path.abspath(__file__))
# the recording, word for word (it differs from the written script in a few places; the captions follow the recording)
LINES = [
  'Claude كيعطيني 500 دولار كل سيمانة.',
  'عمرك شي واحد خدم فبلاصتك... وخلّصك من الفوق؟',
  'Claude Duet كيخدم بلاصتي، والـ500 دولار كتعطيها Anthropic باش تخلّص الخدمة ديالو.',
  'وهو ماشي chatbot عادي، كتسولو يجاوبك وصافي.',
  'هادا personal agent كيصيفط ليك هو الأول، بحال شي secretary خاص بيك.',
  'كل صباح كيقرا ليك Gmail والـcalendar، وكيقول ليك غير شنو اللي مهم اليوم.',
  'إلا شي client باقي ما خلّصكش، كيفكّرك. عندك جوج meetings فنفس الوقت؟ كيقول ليك قبل ما تطيح فالمشكل.',
  'والحاجة اللي واعرة، عندو browser ديالو: كيدخل للـsites، كيقارن، كيعمّر الـforms... وانت التيليفون ديالك طافي.',
  'ولكن واش كيصيفط شي حاجة بلا ما يعلمك؟ لا.',
  'قبل ما يصيفط شي email ولا يشري شي حاجة، كيتسناك تقول ليه approve.',
  'دابا الـ500 دولار هادي credit فابور من Anthropic، كتعطيها ليك كل سيمانة للناس اللي عندهم Ultra ولا Max ولا Pro ولا Team.',
  '500 دولار ماشي cash، وما كتجمعش: إلا ما استعملتيهاش فالسيمانة كتمشي. والـoffer كيسالي 8 يناير.',
  'صيفط هاد الفيديو لصاحبك اللي عندو Claude Pro، حيت Claude كيعطيه 500 دولار كل سيمانة.',
  'وكتب ليا Claude Duet فكومنت، وغادي نصيفط ليك كيفاش تستعملو، وباش يسهّل عليك الخدمة ديالك، والخدمة ديال سيمانة كاملة تقدر تديرها غير فنهار.',
]
# which piece (between pauses) each word range falls in: [piece, line, first word, last word] (word indexes within the line, inclusive)
SPANS = [
  [0, 1, 0, 99], [1, 2, 0, 99], [2, 3, 0, 99], [3, 4, 0, 99],
  [4, 5, 0, 6], [5, 5, 7, 99], [5, 6, 0, 5], [6, 6, 6, 99], [6, 7, 0, 6], [7, 7, 7, 99],
  [8, 8, 0, 5], [9, 8, 6, 99], [10, 9, 0, 99], [11, 10, 0, 99], [12, 11, 0, 7], [13, 11, 8, 99],
  [14, 12, 0, 10], [15, 12, 11, 99], [15, 13, 0, 99], [16, 14, 0, 99],
]
USE_SMALL = {4}
TR = {'claude': 'كلود', 'duet': 'دويت', 'anthropic': 'انتروبيك', 'chatbot': 'شاتبوت', 'personal': 'برسنل', 'agent': 'ايجنت', 'secretary': 'سكرتيري', 'gmail': 'جيميل',
      'calendar': 'كالندر', 'client': 'كلاينت', 'meetings': 'ميتينغز', 'browser': 'بروزر', 'sites': 'سيتس', 'forms': 'فورمز', 'email': 'ايميل', 'approve': 'ابروف',
      'credit': 'كريديت', 'cash': 'كاش', 'offer': 'اوفر', 'ultra': 'ultra', 'max': 'max', 'pro': 'pro', 'team': 'team'}
def norm(w):
  w = re.sub(r'[ً-ْـ،.…؟?:!,"«»$]', '', w).lower()
  for k, v in TR.items(): w = w.replace(k, v)
  w = re.sub('[أإآ]', 'ا', w).replace('ة', 'ه').replace('ى', 'ي').replace('ـ', '')
  return w
def lev(a, b):
  d = list(range(len(b) + 1))
  for i, x in enumerate(a, 1):
    p, d[0] = d[0], i
    for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
  return d[-1]
def sim(a, b):
  a, b = norm(a), norm(b)
  if not a or not b: return 0
  best = 1 - lev(a, b) / max(len(a), len(b))
  for pre in ('و', 'ك', 'ف', 'ال', 'لل'):            # Whisper often splits or drops a prefix
    if a.startswith(pre) and len(a) > len(pre) + 1: best = max(best, 1 - lev(a[len(pre):], b) / max(len(a) - len(pre), len(b)))
  return best

P = {m: json.load(open(os.path.join(here, 'asr', f'pieces-whisper-{m}.json'))) for m in ('medium', 'small')}
lines = [l.split() for l in LINES]
out = []
for pi, ln, a, b in SPANS:
  piece = P['small' if pi in USE_SMALL else 'medium'][pi]
  ws = [w for w in piece['words'] if norm(w['w'])]
  mine = [(ln, i, lines[ln - 1][i]) for i in range(a, min(b, len(lines[ln - 1]) - 1) + 1)]
  out.append((pi, piece, ws, mine))
# group by piece and align each piece's own words
from collections import defaultdict
G = defaultdict(lambda: {'mine': [], 'ws': None, 'piece': None})
for pi, piece, ws, mine in out: G[pi]['mine'] += mine; G[pi]['ws'] = ws; G[pi]['piece'] = piece
words = []
for pi in sorted(G):
  mine, ws, piece = G[pi]['mine'], G[pi]['ws'], G[pi]['piece']
  n, m = len(mine), len(ws)
  INF = 1e9; D = [[INF] * (m + 1) for _ in range(n + 1)]; B = [[None] * (m + 1) for _ in range(n + 1)]; D[0][0] = 0
  for i in range(n + 1):
    for j in range(m + 1):
      if D[i][j] >= INF: continue
      if i < n and j < m:
        c = D[i][j] + (1 - sim(mine[i][2], ws[j]['w']))
        if c < D[i + 1][j + 1]: D[i + 1][j + 1] = c; B[i + 1][j + 1] = (i, j, 'm')
      if i < n:   # my word with no Whisper word of its own (shares the previous one)
        c = D[i][j] + .75
        if c < D[i + 1][j]: D[i + 1][j] = c; B[i + 1][j] = (i, j, 'i')
      if j < m:   # a Whisper word with none of mine (split word / filler)
        c = D[i][j] + .55
        if c < D[i][j + 1]: D[i][j + 1] = c; B[i][j + 1] = (i, j, 'd')
  i, j, match = n, m, [None] * n
  while i > 0 or j > 0:
    pi_, pj, op = B[i][j]
    if op == 'm': match[i - 1] = pj
    i, j = pi_, pj
  # start times: matched → Whisper start; unmatched → interpolate by letters between anchors
  st = [ws[match[k]]['s'] if match[k] is not None else None for k in range(n)]
  pend = piece['to']
  for k in range(n):
    if st[k] is not None and k and st[k - 1] is not None and st[k] < st[k - 1]: st[k] = None
  anchors = [(-1, piece['from'])] + [(k, st[k]) for k in range(n) if st[k] is not None] + [(n, min(pend, (ws[-1]['s'] + .6) if ws else pend))]
  L = [max(2, len(norm(w[2]))) for w in mine]
  for (k0, t0), (k1, t1) in zip(anchors, anchors[1:]):
    if k1 - k0 <= 1: continue
    tot = sum(L[max(0, k0):k1]) or 1; acc = 0
    base = t0 if k0 >= 0 else piece['from']
    span = (t1 - base)
    for k in range(max(0, k0) + (1 if k0 >= 0 else 0), k1):
      acc_before = sum(L[max(0, k0):k]) if k0 >= 0 else sum(L[0:k])
      st[k] = base + span * acc_before / (tot if k0 < 0 else tot)
  for k in range(n):
    e = st[k + 1] if k + 1 < n else min(pend, st[k] + .2 + .07 * L[k])
    words.append({'w': mine[k][2], 's': round(st[k], 3), 'e': round(max(st[k] + .08, e - .02), 3), 'line': mine[k][0]})
# hand fixes from the pause map (silencedetect): a line starts where its pause ends
FIX = {(2, 0): 3.11, (3, 0): 6.58, (6, 0): 20.67, (8, 0): 31.2, (9, 8): 40.40, (11, 0): 45.08, (11, 1): 45.34, (12, 0): 53.52, (14, 0): 65.92}
for w in words:
  k = (w['line'], [x for x in words if x['line'] == w['line']].index(w))
  if k in FIX: w['s'] = FIX[k]
for a, b in zip(words, words[1:]):
  if b['line'] == a['line']: a['e'] = round(max(a['s'] + .08, min(a['e'], b['s'] - .02)), 3)
# sanity: monotonic
for a, b in zip(words, words[1:]):
  if b['s'] < a['s']: b['s'] = a['s'] + .05
json.dump({'note': 'recording words aligned to Whisper (medium, small for piece 4); times in the original voice', 'words': words}, open(os.path.join(here, 'timing.json'), 'w'), ensure_ascii=False, indent=0)
for l in range(1, len(LINES) + 1):
  print(l, ' '.join(f"{w['w']}@{w['s']:.2f}" for w in words if w['line'] == l))
