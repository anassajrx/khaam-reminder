# Doppler measurement helper: reads /tmp/a.wav (mono 22050 Hz), writes a spectrogram data file + overview PNG.
# Output is derived data only (no audio), so it is safe to commit to this public repo.
import sys, json, numpy as np
from scipy.io import wavfile
from scipy.signal import stft
out = sys.argv[1]
sr, x = wavfile.read('/tmp/a.wav'); x = x.astype(np.float32); x /= (np.abs(x).max() + 1e-9)
res = {"sr": sr, "dur": len(x) / sr}
for name, win in (("w1000", 1.0), ("w250", 0.25)):
    n = int(sr * win); f, t, Z = stft(x, sr, nperseg=n, noverlap=n - int(sr * 0.05), nfft=max(n, 32768) if win < 1 else n)
    keep = (f >= 40) & (f <= 4000)
    M = 20 * np.log10(np.abs(Z[keep]) + 1e-9).astype(np.float16)
    np.savez_compressed(f"{out}/spec_{name}.npz", f=f[keep].astype(np.float32), t=t.astype(np.float32), M=M)
# loudness envelope (the pass is usually the loudest moment)
hop = int(sr * 0.05); env = [float(np.sqrt(np.mean(x[i:i + hop] ** 2))) for i in range(0, len(x) - hop, hop)]
res["rms_hop_s"] = 0.05; res["rms"] = env
json.dump(res, open(f"{out}/info.json", "w"))
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
d = np.load(f"{out}/spec_w250.npz"); plt.figure(figsize=(14, 7))
plt.pcolormesh(d['t'], d['f'], d['M'].astype(np.float32), shading='auto', vmin=d['M'].max() - 70)
plt.ylim(40, 2500); plt.xlabel('s'); plt.ylabel('Hz'); plt.colorbar(); plt.tight_layout(); plt.savefig(f"{out}/spectrogram.png", dpi=80)
