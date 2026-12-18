# Beat grid, RMS energy and likely drop points for each music candidate; a plot per track.
import sys, os, json, glob
import numpy as np, librosa, matplotlib
matplotlib.use("Agg"); import matplotlib.pyplot as plt
src, out = sys.argv[1], sys.argv[2]; res = {}
for f in sorted(glob.glob(os.path.join(src, "*.mp3"))):
    n = os.path.basename(f)[:-4]
    y, sr = librosa.load(f, sr=22050, mono=True)
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
    hop = 512; rms = librosa.feature.rms(y=y, hop_length=hop)[0]; t = librosa.times_like(rms, sr=sr, hop_length=hop)
    S = np.abs(librosa.stft(y, hop_length=hop)); freqs = librosa.fft_frequencies(sr=sr)
    low = S[freqs < 150].mean(axis=0)
    w = int(1.0 * sr / hop); sm = np.convolve(rms, np.ones(w) / w, "same"); lw = np.convolve(low, np.ones(w) / w, "same")
    d = np.diff(lw, prepend=lw[0]); idx = np.argsort(-d)[:40]; drops = []
    for i in sorted(idx, key=lambda i: -d[i]):
        if all(abs(t[i] - x) > 4 for x in drops): drops.append(float(t[i]))
        if len(drops) >= 6: break
    onset = librosa.onset.onset_detect(y=y, sr=sr, units="time", backtrack=False)
    res[n] = {"dur": float(len(y) / sr), "tempo": float(np.atleast_1d(tempo)[0]), "beats": [round(float(b), 3) for b in beats],
              "drops": sorted(round(x, 2) for x in drops), "onsets": [round(float(o), 3) for o in onset]}
    fig, ax = plt.subplots(2, 1, figsize=(18, 5), sharex=True)
    ax[0].plot(t, sm, lw=1); ax[0].set_title(f"{n}  tempo {res[n]['tempo']:.1f}  dur {res[n]['dur']:.1f}s  drops {res[n]['drops']}")
    ax[1].plot(t, lw, lw=1, color="brown"); ax[1].set_ylabel("bass")
    for b in beats: ax[1].axvline(b, color="gray", lw=0.3)
    for x in drops: ax[0].axvline(x, color="red", lw=1)
    ax[1].set_xticks(np.arange(0, t[-1], 5)); ax[1].grid(axis="x", alpha=.4)
    plt.tight_layout(); plt.savefig(os.path.join(out, f"music-{n}.png"), dpi=80); plt.close()
json.dump(res, open(os.path.join(out, "music.json"), "w"))
print({k: (round(v["dur"], 1), round(v["tempo"], 1), v["drops"]) for k, v in res.items()})
