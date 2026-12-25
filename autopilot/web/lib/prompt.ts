import T from "./batch-prompt.json";
const fill = (t: string, o: Record<string, string>) => Object.entries(o).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), t);
/** A batch ANASS pastes himself in Create Shorts. Same text as autopilot/edit/batch_prompt.py; he attaches the voices. */
export function manualPrompt(jobs: { id: string; script: string; notes: string; idea: string; keyword: string }[], lessons: string): string {
  const project = (id: string) => "ap-" + id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return [fill(T.intro, { COUNT: jobs.length === 1 ? "un reel" : `${jobs.length} reels, l'un après l'autre` }),
    ...jobs.map((j) => fill(T.reel, { ID: j.id, PROJECT: project(j.id), VOICE: `${j.id} (jointe à ce message)`, KEYWORD: j.keyword || "celui du script", NOTES: j.notes || "aucune", IDEA: j.idea || "à toi de proposer", SCRIPT: j.script })),
    fill(T.lessons, { LESSONS: lessons.trim() || "Aucune pour le moment." }), T.manual].join("\n\n");
}
