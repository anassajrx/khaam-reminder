# Make @anass.savvy reels inside a Claude.ai Project (Sonnet)

No terminal, no install: Sonnet writes the reel as an HTML artifact. The artifact plays it, syncs the captions to your voice, adds sound effects and music, and exports the MP4 and the cover.

## One-time setup (5 minutes)

1. claude.ai → **Projects** → **Create project**. Name it e.g. `Reels @anass.savvy`.
2. **Instructions** (Set project instructions): paste everything in `PROJECT-INSTRUCTIONS.md`.
3. **Knowledge** → **Add content** → **GitHub** → repo `anassajrx/khaam-reminder`, branch `video-studio`. Select only these (the repo also has big videos and frames you don't need):
   - `studio/claude-project/reel-engine.html`
   - `studio/claude-project/STYLE-GUIDE.md`
   - `studio/PROMPT-SONNET.md`
   - `studio/projects/books/`: `data.js`, `film.js`, `caption.txt`
   - `studio/projects/humanize/`: `film.js`, `IMAGE-PROMPTS.md`
   - `studio/projects/medgemma/`: `script.js`, `caption.txt`
   - `studio/projects/matchcut/`: `film.js`, `caption.txt`
4. Pick **Claude Sonnet** as the model in the chat.

## Every new reel

1. New chat in the project. Paste the message from `FIRST-MESSAGE.md`, filled in with your topic, links, **your exact Darija script**, look and CTA keyword. Attach your images and screenshots.
2. Sonnet sends a **storyboard** table. Answer "ok" or ask for changes.
3. Sonnet sends the **artifact**. In its side panel:
   - **🎙 Voice:** load your mp3.
   - **🖼 Images:** load the image files. Use the same file names Sonnet listed.
   - **⚡ Auto sync** to place the captions on your voice. For perfect timing use **👆 Tap sync**: press Space when each highlighted line starts.
   - **▶ Play** to watch it. Tell Sonnet what to change.
   - After syncing, press **📋 Copy timing** and paste it to Sonnet, so the next versions keep your timing.
4. When it's good: **⬇ Export MP4**. It plays once in real time and records, so keep the tab visible. Then **🖼 Cover PNG**.
5. Ask Sonnet for the **caption**.

## Good to know

- **Export format:** Chrome and Edge on a computer export **MP4**. Some browsers export **WebM**; convert it in CapCut before posting.
- **Your files are remembered:** the voice, images and timing are kept in your browser for each reel title. When Sonnet sends a new version, you don't need to load them again (when the browser allows it).
- **If the preview panel blocks something** (sound, download): click the artifact's **Download** button and open the `.html` file in Chrome. It works the same, offline.
- **Sonnet can't hear audio.** That's why you paste the exact script and sync in the artifact.
