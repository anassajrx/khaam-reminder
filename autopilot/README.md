# Reel Autopilot

From a reel saved on Instagram to a reel published on Instagram and Facebook. Setup: [MANUAL_STEPS.md](MANUAL_STEPS.md).

```
Meta export in Drive → collect → transcribe → scripts (Duet, or Actions at 7:00) → ANASS corrects and adds the voice (dashboard)
→ montage (engine A, B or C) → qa → queue → post at 12:00 and 20:00 → insights → lessons
```

| Folder | Role | Workflow |
|---|---|---|
| `collect/` | Reads the collection in the Meta export. `apps_script.gs` is an unused plan B | `autopilot-collect` |
| `transcribe/` | Downloads and transcribes with the tool of `reel-transcribe` | `autopilot-transcribe` |
| `scripts/` | Backup writer, and the ElevenLabs text rules | `autopilot-scripts` |
| `edit/` | `next-job.mjs` gives a reel to an engine, `deliver.mjs` sends it, `qa.py` checks it | `autopilot-jobs`, `-edit`, `-qa` |
| `post/` | Slots, captions, tunnel, Instagram, Facebook | `autopilot-post` |
| `insights/` | Numbers, share signal, token check, weekly lessons | `autopilot-insights`, `-token-check`, `-lessons` |
| `web/` | The dashboard (Next.js, Vercel) | |
| `tools/` | Notion setup, cron-job.org, selftest, mirror of the branch | `autopilot-setup-notion`, `-cron-sync`, `-selftest` |
| `duet/` | Prompt of the scheduled script writer | |

## This repository is public

- No video, voice, script, caption, queue or number is ever committed or logged. They live in Google Drive (`autopilot/`) and in Notion.
- Logs say only counts and states. Errors pass through `common.ctx.clean`, which removes secrets and addresses.
- Workflows start only by schedule, by hand, by `repository_dispatch`, or by a push on `autopilot/**`. Without secrets they stop quietly with "not configured".

## Rules that are easy to break

- **One writer per state file.** The dashboard writes `config`, `engines`, `overrides` and `push`. `collect` writes `exports` and `links`. `qa` writes `queue`. `post` writes `log`. `insights` writes `labels` and `insights/`. Nobody writes someone else's file, so two runs can never erase each other. This replaces one shared `autopilot-state` concurrency group: GitHub cancels a waiting run when a third arrives, and a post could have been lost.
- **Never post twice.** A "publishing" line is saved before the publish call. If Instagram's answer is lost, the reel is looked up on the account; it is never sent again blindly.
- **Engines A and B hold no secrets.** `next-job.mjs` asks the workflow `autopilot-jobs`. The answer comes on a temporary branch `autopilot-job-*` of the private repository `content-os`, deleted after a day, with one-use Drive upload addresses.
- **Slots are Casablanca hours.** Morocco has been on GMT all year since 20 September 2026. Python uses the `tzdata` package (`PYTHONTZPATH` empty in the runners), the dashboard has the date in `web/lib/plan.ts`, and cron-job.org receives UTC. The UTC hours in the workflows assume GMT: if Morocco changes again, update them.
- `post/slots.py` and `web/lib/plan.ts` hold the same rules, and share their test cases. The same goes for `scripts/tts.py` and `web/lib/tts.ts`.

## Test

```
python -m unittest discover -s autopilot/tests -t .        # whole flow, Drive and Notion on disk
cd autopilot/web && npm ci && npm test && npx tsc --noEmit && npx next build
```

After each push on `video-studio`: `bash autopilot/tools/mirror.sh`. The branch `autopilot` then holds only this folder and its workflows. Its older commits still show the full tree, because force-push is not allowed here.
