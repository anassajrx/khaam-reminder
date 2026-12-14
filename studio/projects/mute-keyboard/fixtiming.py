# Hand fixes after mktiming.py, checked against Whisper's raw stamps and ffmpeg silencedetect pauses on voice.mp3 (times in the original voice).
#   python3 -I fixtiming.py   (edits timing.json in place)
import json, os
here = os.path.dirname(os.path.abspath(__file__)); f = os.path.join(here, 'timing.json'); T = json.load(open(f, encoding='utf8'))
# (line, word index in the line) -> start (s); the previous word ends just before
FIX = {(3, 0): 16.85, (3, 1): 17.07, (5, 0): 27.86, (5, 1): 28.3, (10, 11): 55.48, (11, 5): 58.2, (13, 0): 63.27, (13, 6): 65.83, (14, 0): 66.37}
ENDS = {(10, 11): 56.15, (13, 6): 66.13, (5, 1): 28.84}
by = {}
for w in T['words']: by.setdefault(w['line'], []).append(w)
for (li, k), t0 in FIX.items():
  ws = by[li]; ws[k]['s'] = t0
  if k > 0 and ws[k - 1]['e'] > t0 - .02: ws[k - 1]['e'] = round(t0 - .03, 3)
  if k == 0:
    prev = by.get(li - 1)
    if prev and prev[-1]['e'] > t0 - .02: prev[-1]['e'] = round(t0 - .05, 3)
  if (li, k) in ENDS: ws[k]['e'] = ENDS[(li, k)]
  elif ws[k]['e'] <= t0: ws[k]['e'] = round(t0 + .3, 3)
json.dump(T, open(f, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
for li in (3, 5, 10, 11, 13, 14): print(li, ' '.join(f"{w['w']}@{w['s']:.2f}-{w['e']:.2f}" for w in by[li]))
