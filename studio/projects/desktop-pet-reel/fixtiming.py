# Hand fixes after mktiming.py where Whisper looped (pieces it could not read): spread those words over the speech between the pauses.
#   python3 -I fixtiming.py   (edits timing.json in place)
import json, os
here = os.path.dirname(os.path.abspath(__file__)); f = os.path.join(here, 'timing.json'); T = json.load(open(f, encoding='utf8'))
# (line, first word index, last word index, start, end) — the pauses come from ffmpeg silencedetect on voice.mp3
FIX = [(7, 0, 7, 24.36, 26.89), (7, 8, 18, 27.15, 31.22), (10, 7, 12, 49.72, 51.65)]
for li, a, b, t0, t1 in FIX:
  ws = [w for w in T['words'] if w['line'] == li][a:b + 1]
  L = [max(2, len(w['w'])) for w in ws]; tot = sum(L); acc = 0
  for w, l in zip(ws, L):
    w['s'] = round(t0 + (t1 - t0) * acc / tot, 3); acc += l; w['e'] = round(t0 + (t1 - t0) * acc / tot - .03, 3)
json.dump(T, open(f, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
for li in (7, 10): print(li, ' '.join(f"{w['w']}@{w['s']:.2f}" for w in T['words'] if w['line'] == li))
