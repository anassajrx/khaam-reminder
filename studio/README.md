# Video Studio — 3D explainers in Darija (Claude only)

## 1. Breakdown of the reference videos

| | **Video A — «المغرب غرّق 148 عمارة ف البحر… علاش؟»** (الهندسة بالدارجة, 51s) | **Video B — «كيفاش كتبنى العمارة؟»** (آجي نوريك, 67s) | **KIFACH — «كيفاش البراق كيمشي 320 كلم/س…»** (thumbnails only) |
|---|---|---|---|
| Look | Realistic but simple 3D: soft sun, warm horizon, teal sea that reflects the sky, beige concrete and tiles. No characters. | Same family: low-poly city, brick and concrete, sky with clouds, cross-section of the ground. A small white character at the end. | A cute 3D character sitting in the train; the view along the track. |
| Hook | **A card pinned at the top for the whole video** (question + gold keyword). | Hook card on the first seconds, then a **red/green "المشكل / الفكرة" chip**. | Big caption, red keyword. |
| Captions | **2–3 words at a time**, dark rounded pill under the middle of the screen, the **key word in gold**, synced word by word to the voice. | Same, keyword in yellow. | Same, keyword in red. |
| Shot rhythm | A new shot or a camera move every **1.5–3 s**. Slow dolly, orbit, rise from under water, close-up push. | Same: build-up, cut to a detail, x-ray/cutaway view. | — |
| Graphics | **Number cards** (`8 500 t`, `> 7 000`, `3 km`) with a gold underline; labels with a pointer line. | Arrows (load), red cracks, labels "البوطوات", a strength bar. | Labels with pointer lines ("الضو الحمر"). |
| Story | Surprising fact → "why?" → explain step by step with numbers → the reveal → end card "الفيديو الكامل ف القناة". | Problem → solution → new problem → new solution… → "مبروك راك بنيتي عمارة". | Question → explanation. |
| Sound | Darija voice-over, light background music, whooshes on cuts. | Same. | Same. |

**What makes them work:**
1. The question is answered only at the end, and the card at the top keeps reminding you of it.
2. Each sentence gets one image you can understand **with the sound off**.
3. Everyday things become **giant** (boxes as big as buildings), so the world feels like a miniature you play with.
4. Numbers become objects.

## 2. How we make it here (Claude only — no Higgsfield, no AI video model)

```
voice (ElevenLabs) ─► Whisper word timings ─► script.json (shots + gold words + numbers)
                                                        │
Three.js scene (real 3D, code) ──► headless Chromium renders each frame at 1080×1920 ──► ffmpeg + voice + SFX ─► MP4
```

- **3D**: Three.js (WebGL2), real-time lighting, soft shadows, sea reflections, ACES tone mapping. Everything is code, so every object can be changed.
- **Animation**: every shot is a function of time `t`, so any frame can be rendered exactly.
- **Overlay**: HTML/CSS on top of the 3D (pinned title, word-synced captions, number cards, red/green chips, labels).
- **Sound**: your voice plus generated whooshes, pops and dings. For music, you can add a track in CapCut, or I can write a simple background bed.

```
studio/
  engine/kit3d.js     3D kit: sea, sky, platforms, phone, digit cubes, key, shield, faceless people, tower, arcs, bubbles
  engine/screens.js   phone screens (chat, SMS lock screen, verification, logged out, PIN)
  engine/ui.js        overlay (title, caption, number card, chips, labels)
  engine/board.js     node engine/board.js <project>  → storyboard PNGs
  projects/<name>/    world.js, board.js, script.md, storyboard/
```

## 3. Cybersecurity video ideas (Darija)

| # | Hook (top card) | Simple attack shown in 3D | Fix |
|---|---|---|---|
| 1 | **سرقو ليه الواتساب ب 6 أرقام… كيفاش؟** ← *storyboard done* | Asking for the SMS code (OTP social engineering) | Never share the code + two-step verification |
| 2 | ضغط على لينك ديال "colis" وخوا ليه الكارط | Fake parcel/Amana SMS → phishing page | Check the domain, never put your card details from an SMS |
| 3 | كيفاش الهاكر كيعرف المودباس ديالك ف 3 ثواني | Brute force + leaked passwords (a robot trying keys on a lock, with a counter) | Long passphrase + password manager |
| 4 | الويفي ديال القهوة… شكون كيقرا الميساجات ديالك؟ | Man-in-the-middle on public Wi-Fi (a postman opening letters) | HTTPS + VPN, no banking on public Wi-Fi |
| 5 | شركة خلّصات مليون باش يرجعو ليها الفيشيات | Ransomware (padlocks closing on the files of a building) | Offline backups + updates |
| 6 | QR code ف الباركينغ… والفلوس مشات | QR phishing ("quishing") | Check the link before paying |
| 7 | الصوت ديال باباك… ولكن ماشي هو | AI voice cloning scam call | A family code word |
| 8 | علاش السيت كيطيح فاش كيدخلو مليون واحد؟ | DDoS (a highway of cars jamming a gate) | CDN / rate limiting |
| 9 | دخل للبنك بلا مودباس… ب ' OR 1=1 | SQL injection (a guard reading a trick note) | Prepared statements |
| 10 | التيليفون ديالك كيتصنت عليك؟ | Malicious app permissions (an APK from outside the store) | Only install from the store, review permissions |
