# Cyber reels. Aligns the script's exact words (config.js LINES) to Whisper's word stamps → timing.json, and the voice loudness per frame → env.json (mouth shapes).
#   python3 -I mktiming.py [model]     (reads asr/pieces-<model>.json, default whisper-medium; needs voice.mp3 and ffmpeg)
import json, re, os, sys, subprocess, struct
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'script.js'), encoding='utf8').read()
blk = src[src.index('export const LINES'):src.index('];', src.index('export const LINES'))]
LINES = [(m.group(1), m.group(2)) for m in re.finditer(r"sp: '(\w+)',\s*text: '([^']*)'", blk)]
model = 'whisper-medium'
import glob
P = sorted([p for f in sorted(glob.glob(os.path.join(here, 'asr', 'pieces-*.json'))) for p in json.load(open(f, encoding='utf8'))], key=lambda p: p['from'])
MAN = json.load(open(os.path.join(here, 'fix.json'), encoding='utf8')) if os.path.exists(os.path.join(here, 'fix.json')) else {}
TR = {'woolworths': 'وولورث', 'woolworths،': 'وولورث', 'nestlé': 'ناسلي', 'australia': 'استراليا', 'post': 'بوست', 'progma': 'بروغما', 'nexol': 'نكسول', 'instagram': 'انستغرام', 'vulnerability': 'فولنرابيليتي', 'cyber': 'سايبر', 'security': 'سيكيوريتي', 'academy': 'اكاديمي'}
def norm(w):
  w = re.sub(r'[ً-ْـ،.…؟?:!,"«»$]', '', w).lower()
  for k, v in TR.items():
    if w == k: w = v
  w = re.sub('[أإآ]', 'ا', w).replace('ة', 'ه').replace('ى', 'ي')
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
  for pre in ('و', 'ك', 'ف', 'ال', 'لل', 'ب'):
    if a.startswith(pre) and len(a) > len(pre) + 1: best = max(best, 1 - lev(a[len(pre):], b) / max(len(a) - len(pre), len(b)))
  if re.search(r'\d', a) and re.search(r'\d', b): best = max(best, .7)
  return best
mine = [(li + 1, w) for li, (_, t) in enumerate(LINES) for w in t.split()]
# keep only sane stamps (Whisper loops on some pieces: all words at one time, outside the piece)
ws = []
for p in P:
  pw = [w for w in (p['words'] or []) if norm(w['w']) and p['from'] - .05 <= w['s'] <= p['to'] + .05]
  if len(pw) > 3 and len(set(w['s'] for w in pw)) < len(pw) / 2: pw = []
  ws += pw
# pieces Whisper could not read: their line starts where the piece starts (pause map)
FIXSTART = {int(k): v for k, v in MAN.get('start', {}).items()}
n, m = len(mine), len(ws)
INF = 1e9; D = [[INF] * (m + 1) for _ in range(n + 1)]; B = [[None] * (m + 1) for _ in range(n + 1)]; D[0][0] = 0
for i in range(n + 1):
  for j in range(m + 1):
    if D[i][j] >= INF: continue
    if i < n and j < m:
      c = D[i][j] + (1 - sim(mine[i][1], ws[j]['w']))
      if c < D[i + 1][j + 1]: D[i + 1][j + 1] = c; B[i + 1][j + 1] = (i, j, 'm')
    if i < n:
      c = D[i][j] + .75
      if c < D[i + 1][j]: D[i + 1][j] = c; B[i + 1][j] = (i, j, 'i')
    if j < m:
      c = D[i][j] + .55
      if c < D[i][j + 1]: D[i][j + 1] = c; B[i][j + 1] = (i, j, 'd')
i, j, match = n, m, [None] * n
while i > 0 or j > 0:
  pi_, pj, op = B[i][j]
  if op == 'm' and sim(mine[i - 1][1], ws[j - 1]['w']) > .3: match[i - 1] = pj
  i, j = pi_, pj
st = [ws[match[k]]['s'] if match[k] is not None else None for k in range(n)]
for k in range(1, n):
  if st[k] is not None and st[k - 1] is not None and st[k] <= st[k - 1]: st[k] = None
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(here, 'voice', 'voice.mp3')], capture_output=True, text=True).stdout)
for li, t0 in FIXSTART.items():
  k = next(k for k in range(n) if mine[k][0] == li); st[k] = t0
  for k2 in range(k + 1, n):
    if mine[k2][0] != li: break
    if st[k2] is not None and st[k2] < t0: st[k2] = None
anchors = [(-1, max(0, (ws[0]['s'] if ws else 0) - .3))] + [(k, st[k]) for k in range(n) if st[k] is not None] + [(n, min(dur, ws[-1]['e'] + .2 if ws else dur))]
L = [max(2, len(norm(w))) for _, w in mine]
for (k0, t0), (k1, t1) in zip(anchors, anchors[1:]):
  if k1 - k0 <= 1: continue
  a = k0 + 1; tot = sum(L[a - 1 if k0 >= 0 else 0:k1]) or 1
  for k in range(a, k1):
    st[k] = t0 + (t1 - t0) * sum(L[(k0 if k0 >= 0 else 0):k]) / tot
words = []
for k in range(n):
  e = st[k + 1] if k + 1 < n else min(dur, st[k] + .25 + .06 * L[k])
  if match[k] is not None: e = min(e, ws[match[k]]['e'] + .05) if ws[match[k]]['e'] > st[k] else e
  words.append({'w': mine[k][1], 's': round(st[k], 3), 'e': round(max(st[k] + .1, e - .02), 3), 'line': mine[k][0]})
# hand-fixed starts where Whisper failed (line 8: the voice's own pauses 34.24-34.96 / 35.21-35.95 / 36.25-36.80 / 37.03-)
MANUAL = {int(k): v for k, v in MAN.get('words', {}).items()}
for li, ts in MANUAL.items():
  idx = [k for k, w in enumerate(words) if w['line'] == li]
  for j, tt in enumerate(ts): words[idx[j]]['s'] = tt
  for j in range(len(idx)):
    k = idx[j]; nxt = words[k + 1]['s'] if k + 1 < len(words) else words[k]['e']
    words[k]['e'] = round(max(words[k]['s'] + .1, min(words[k]['e'], nxt - .02) if words[k]['e'] > words[k]['s'] else nxt - .02), 3)
json.dump({'note': f'script words aligned to Whisper ({model}); times in the voice', 'words': words}, open(os.path.join(here, 'timing.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('matched', sum(1 for x in match if x is not None), 'of', n, 'whisper words', m)
for l in range(1, len(LINES) + 1):
  print(l, ' '.join(f"{w['w']}@{w['s']:.2f}" for w in words if w['line'] == l))
# loudness per frame (30 fps) for the mouths
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(here, 'voice', 'voice.mp3'), '-ac', '1', '-ar', '12000', '-f', 's16le', '-'], capture_output=True).stdout
smp = struct.unpack(f'<{len(raw) // 2}h', raw); per = 400; rms = []
for f in range(len(smp) // per):
  ch = smp[f * per:(f + 1) * per]; rms.append(round((sum(x * x for x in ch) / per) ** .5 / 32768, 4))
v = sorted(x for x in rms if x > .01)
q = [v[int(len(v) * p)] for p in (.12, .45, .78)] if v else [.02, .05, .1]
json.dump({'fps': 30, 'q': q, 'rms': rms}, open(os.path.join(here, 'env.json'), 'w'))
print('env', len(rms), 'frames, q', q)
