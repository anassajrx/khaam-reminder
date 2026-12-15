# One voice-over → 10 reels. Aligns every script word (section B, tags removed, reels 1..10 in order) to the Whisper medium
# word stamps of the whole file, then for each reel: cuts its piece (hook … "ودير ليا follow…"), drops the "Reel N" announcements
# (they are not script words), trims the ends to ~0.2 s and shortens long pauses, and writes reels/NN/{voice.wav,timing.json,env.json}.
#   python3 -I split.py            (needs voice/voice.mp3 or voice/voice.wav, asr/pieces-*.json, node, ffmpeg)
import json, re, os, sys, glob, subprocess, struct, math
here = os.path.dirname(os.path.abspath(__file__))
R = json.loads(subprocess.run(['node', '-e', "import('./series/scripts.js').then(m=>console.log(JSON.stringify(m.REELS.map(r=>({n:r.n,slug:r.slug,lines:r.lines.map(m.clean)})))))"], cwd=here, capture_output=True, text=True, check=True).stdout)
voice = next(f for f in (os.path.join(here, 'voice', 'voice.wav'), os.path.join(here, 'voice', 'voice.mp3')) if os.path.exists(f))
LAT = {'a': '', 'e': '', 'i': 'ي', 'o': 'و', 'u': 'و', 'y': 'ي', 'b': 'ب', 'c': 'ك', 'k': 'ك', 'q': 'ك', 'd': 'د', 'f': 'ف', 'v': 'ف', 'p': 'ب', 'g': 'ج',
       'h': 'ه', 'j': 'ج', 'l': 'ل', 'm': 'م', 'n': 'ن', 'r': 'ر', 's': 'س', 'z': 'ز', 't': 'ت', 'w': 'و', 'x': 'كس'}
def norm(w):
  w = re.sub(r'[ً-ْـ،.…؟?:!,"«»$%()\-–’\']', '', w).lower()
  w = re.sub('[أإآ]', 'ا', w).replace('ة', 'ه').replace('ى', 'ي')
  if re.search('[a-z]', w): w = ''.join(LAT.get(ch, ch) for ch in w)
  return w
def skel(w): return re.sub('[اويه]', '', w) or w
def lev(a, b):
  d = list(range(len(b) + 1))
  for i, x in enumerate(a, 1):
    p, d[0] = d[0], i
    for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
  return d[-1]
from functools import lru_cache
@lru_cache(maxsize=None)
def sim(a, b):
  a, b = norm(a), norm(b)
  if not a or not b: return 0
  best = 1 - lev(a, b) / max(len(a), len(b))
  sa, sb = skel(a), skel(b); best = max(best, .9 * (1 - lev(sa, sb) / max(len(sa), len(sb))))
  for pre in ('و', 'ك', 'ف', 'ال', 'لل', 'ب', 'ل', 'د'):
    if a.startswith(pre) and len(a) > len(pre) + 1: best = max(best, 1 - lev(a[len(pre):], b) / max(len(a) - len(pre), len(b)))
    if b.startswith(pre) and len(b) > len(pre) + 1: best = max(best, 1 - lev(b[len(pre):], a) / max(len(b) - len(pre), len(a)))
  if re.search(r'\d', a) and re.search(r'\d', b): best = max(best, .7)
  return best
mine = [(r['n'], li + 1, w) for r in R for li, t in enumerate(r['lines']) for w in t.split()]
ws = []
for f in sorted(glob.glob(os.path.join(here, 'asr', 'pieces-*.json'))):
  for p in json.load(open(f, encoding='utf8')):
    pw = [w for w in (p['words'] or []) if norm(w['w']) and p['from'] - .05 <= w['s'] <= p['to'] + .05]
    from collections import Counter
    rep = Counter(w['s'] for w in pw); pw = [w for w in pw if rep[w['s']] < 3]   # Whisper's stuck words share one time
    if len(pw) > 3 and (len(set(w['s'] for w in pw)) < len(pw) / 2 or len(pw) / max(.3, p['to'] - p['from']) > 7): pw = []   # Whisper looped on this piece
    ws += pw
ws.sort(key=lambda w: w['s'])
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice], capture_output=True, text=True).stdout)
n, m = len(mine), len(ws); print('script words', n, 'whisper words', m, 'voice', round(dur, 1), 's')
# hard reel edges: every reel ends on "…الـvirus الجاي"; the next one opens with the "Reel N  Name  Year" announcement
ENDS = [j for j in range(1, m) if re.fullmatch(r'(ال)?(جاي|جي|جديد)', norm(ws[j]['w'])) and 'فيروس' in norm(ws[j - 1]['w'])]
nre = len(set(x[0] for x in mine))
if len(ENDS) != nre: sys.exit(f'found {len(ENDS)} reel endings, expected {nre}: ' + ', '.join(f"{ws[j]['s']:.1f}" for j in ENDS))
WIN, ANN = [], []
for r in range(nre):
  j0 = ENDS[r - 1] + 1 if r else 0
  yr = [j for j in range(j0, min(j0 + 9, m)) if re.search(r'(19|20)\d\d', ws[j]['w'])]
  ja = yr[0] + 1 if yr else j0
  ANN.append(ws[ja - 1]['e'] + .05 if ja > j0 else 0); WIN.append((ja, ENDS[r] + 1))
def align(mi, wj0, wj1):
  sub = ws[wj0:wj1]; n_, m_ = len(mi), len(sub); INF = 1e9
  D = [[INF] * (m_ + 1) for _ in range(n_ + 1)]; B = [[None] * (m_ + 1) for _ in range(n_ + 1)]; D[0][0] = 0
  for i in range(n_ + 1):
    for j in range(m_ + 1):
      v = D[i][j]
      if v >= INF: continue
      if i < n_ and j < m_:
        c = v + (1 - sim(mine[mi[i]][2], sub[j]['w']))
        if c < D[i + 1][j + 1]: D[i + 1][j + 1] = c; B[i + 1][j + 1] = (i, j, 'm')
      if i < n_ and v + .75 < D[i + 1][j]: D[i + 1][j] = v + .75; B[i + 1][j] = (i, j, 'i')
      if j < m_ and v + .55 < D[i][j + 1]: D[i][j + 1] = v + .55; B[i][j + 1] = (i, j, 'd')
  i, j, res = n_, m_, {}
  while i > 0 or j > 0:
    pi_, pj, op = B[i][j]
    if op == 'm' and sim(mine[mi[i - 1]][2], sub[j - 1]['w']) > .3: res[mi[i - 1]] = wj0 + pj
    i, j = pi_, pj
  return res
match = [None] * n
for r in range(nre):
  mi = [k for k in range(n) if mine[k][0] == r + 1]
  for k, jj in align(mi, *WIN[r]).items(): match[k] = jj
st = [ws[match[k]]['s'] if match[k] is not None else None for k in range(n)]
for k in range(1, n):
  if st[k] is not None:
    prev = next((st[q] for q in range(k - 1, -1, -1) if st[q] is not None), -1)
    if st[k] <= prev: st[k] = None
L = [max(2, len(norm(w))) for _, _, w in mine]
anchors = [(-1, max(0, (ws[0]['s'] if ws else 0) - .3))] + [(k, st[k]) for k in range(n) if st[k] is not None] + [(n, min(dur, ws[-1]['e'] + .2 if ws else dur))]
for (k0, t0), (k1, t1) in zip(anchors, anchors[1:]):
  for k in range(k0 + 1, k1):
    a = max(k0, 0); tot = sum(L[a:k1]) or 1; st[k] = t0 + (t1 - t0) * sum(L[a:k]) / tot
# unmatched words at a reel's start or end: place them at speaking pace next to their own reel's speech, not across the gap
for rn in sorted(set(x[0] for x in mine)):
  ks = [k for k in range(n) if mine[k][0] == rn]; mk = [k for k in ks if match[k] is not None]
  if not mk: continue
  t0 = max(ANN[rn - 1], st[mk[0]] - sum(.06 + .075 * L[k] for k in range(ks[0], mk[0])) - .3)
  for k in range(ks[0], mk[0]): st[k] = t0 + (st[mk[0]] - t0) * sum(L[ks[0]:k]) / (sum(L[ks[0]:mk[0]]) or 1)
  t1 = ws[ENDS[rn - 1]]['e']
  for k in range(mk[-1] + 1, ks[-1] + 1): st[k] = st[mk[-1]] + (t1 - .25 - st[mk[-1]]) * sum(L[mk[-1]:k]) / (sum(L[mk[-1]:ks[-1] + 1]) or 1)
en = []
for k in range(n):
  e = st[k + 1] if k + 1 < n and mine[k + 1][0] == mine[k][0] else min(dur, st[k] + .06 + .075 * L[k])
  if match[k] is not None and ws[match[k]]['e'] > st[k]: e = min(e, ws[match[k]]['e'] + .05)
  en.append(max(st[k] + .1, e - .02))
sil = json.load(open(os.path.join(here, 'asr', 'silences.json')))['sil'] if os.path.exists(os.path.join(here, 'asr', 'silences.json')) else []
report = []
for r in R:
  ks = [k for k in range(n) if mine[k][0] == r['n']]
  a, b = max(0, ANN[r['n'] - 1] - .02, st[ks[0]] - .2), min(dur, ws[ENDS[r['n'] - 1]]['e'] + .25)
  # keep segments: shorten pauses > .7 s inside the piece to .45 s
  segs, cur = [], a
  for s0, s1 in sil:
    if s0 > a + .1 and s1 < b - .1 and s1 - s0 > .7:
      segs.append((cur, s0 + .22)); cur = s1 - .23
  segs.append((cur, b))
  def remap(t):
    acc = 0
    for s0, s1 in segs:
      if t <= s1: return acc + max(0, t - s0)
      acc += s1 - s0
    return acc
  d = os.path.join(here, 'reels', f"{r['n']:02d}"); os.makedirs(d, exist_ok=True)
  fl = ';'.join(f"[0:a]atrim={s0:.3f}:{s1:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={max(0, s1 - s0 - .012):.3f}:d=0.012[s{i}]" for i, (s0, s1) in enumerate(segs))
  fl += ';' + ''.join(f'[s{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=0:a=1[o]'
  subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-filter_complex', fl, '-map', '[o]', '-ac', '1', '-ar', '48000', os.path.join(d, 'voice.wav')], check=True)
  words = [{'w': mine[k][2], 's': round(remap(st[k]), 3), 'e': round(remap(en[k]), 3), 'line': mine[k][1]} for k in ks]
  json.dump({'note': 'script words aligned to Whisper medium; times in this reel\'s voice.wav', 'matched': sum(match[k] is not None for k in ks), 'of': len(ks), 'words': words},
            open(os.path.join(d, 'timing.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
  json.dump({'n': r['n']}, open(os.path.join(d, 'reel.json'), 'w'))
  raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(d, 'voice.wav'), '-ac', '1', '-ar', '48000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
  smp = struct.unpack(f'<{len(raw) // 2}h', raw); hop = 1600; rms = []
  for i in range(0, len(smp), hop):
    c = smp[i:i + hop]; rms.append(round(math.sqrt(sum(x * x for x in c) / max(1, len(c))) / 32768, 4))
  q = sorted(x for x in rms if x > .005) or [0]; Q = [q[int(len(q) * f)] for f in (.25, .55, .8)]
  json.dump({'fps': 30, 'q': Q, 'rms': rms}, open(os.path.join(d, 'env.json'), 'w'))
  pl = len(raw) / 2 / 48000
  report.append((r['n'], r['slug'], round(pl, 1), sum(match[k] is not None for k in ks), len(ks)))
  print(f"reel {r['n']:2d} {r['slug']:<14} {pl:5.1f} s  words matched {report[-1][3]}/{len(ks)}  from {a:.1f} to {b:.1f} in the voice-over")
json.dump(report, open(os.path.join(here, 'reels', 'split-report.json'), 'w'))
