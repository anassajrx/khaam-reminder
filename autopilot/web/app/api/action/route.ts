import { NextResponse } from "next/server";
import { guard } from "@/lib/auth";
import { dir, find, list, readState, stateText, trash, writeState } from "@/lib/drive";
import { dispatch } from "@/lib/github";
import { byId, create, sections, setSection, update, type Fiche } from "@/lib/notion";
import { DEFAULT_CONFIG, DEFAULT_ENGINES, type Config, type Engines, type LogEntry, type Override } from "@/lib/plan";
import { manualPrompt } from "@/lib/prompt";

export const maxDuration = 60;
type Body = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
class Say extends Error {}
const now = () => new Date().toISOString().replace(/\.\d+Z$/, "Z");
const fiche = async (id: string): Promise<Fiche> => { const f = /^[\w-]+$/.test(id) ? await byId(id) : null; if (!f) throw new Say("Reel introuvable."); return f; };
const FIELDS = ["Notes de montage", "Mot-clé CTA", "Légende", "Hashtags", "Poll", "Poll A", "Poll B", "Poll C", "Poll D", "Moteur montage", "Créneau", "Titre"];

async function saveTexts(f: Fiche, b: Body) {
  if (typeof b.script === "string" || typeof b.idea === "string") {
    const s = await sections(f.page);
    if (typeof b.script === "string" && b.script.trim() !== (s["Script"] || "").trim()) {
      if (s["Script"] && !s["Script proposé"]) await setSection(f.page, "Script proposé", s["Script"]); // kept so the lessons can learn from his corrections
      await setSection(f.page, "Script", b.script);
    }
    if (typeof b.idea === "string" && b.idea.trim() !== (s["Idée de montage"] || "").trim()) await setSection(f.page, "Idée de montage", b.idea);
  }
  const p = Object.fromEntries(Object.entries(b.fields || {}).filter(([k]) => FIELDS.includes(k)));
  if (Object.keys(p).length) await update(f.page, p);
}
const editOverride = async (id: string, o: Override) => { const all = await readState<Record<string, Override>>("overrides.json", {}); all[id] = { ...all[id], ...o }; await writeState("overrides.json", all); };

const ACTIONS: Record<string, (b: Body) => Promise<unknown>> = {
  async config(b) {
    const c = { ...DEFAULT_CONFIG, ...(await readState<Partial<Config>>("config.json", {})) } as Config, before = c.slots.join();
    for (const k of Object.keys(DEFAULT_CONFIG) as (keyof Config)[]) if (k in b.config && typeof b.config[k] === typeof DEFAULT_CONFIG[k]) Object.assign(c, { [k]: b.config[k] });
    c.slots = [...new Set(c.slots)].filter((s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s)).sort();
    if (!c.slots.length) throw new Say("Il faut au moins un créneau, par exemple 12:00.");
    if (!["MANUAL", "SS_PERFORMANCE"].includes(c.trial)) throw new Say("Réglage de trial inconnu.");
    c.min_gap_minutes = Math.max(60, c.min_gap_minutes);
    if (c.live && !c.fixed_hashtags.length) throw new Say("Tape d'abord tes hashtags fixes dans Réglages : sans eux, rien ne peut partir.");
    await writeState("config.json", c);
    if (c.slots.join() !== before) { await dispatch("autopilot-cron-sync.yml", {}); return { note: "Créneaux enregistrés, cron-job.org se met à jour." }; }
  },
  async engines(b) {
    const e = { ...DEFAULT_ENGINES, ...(await readState<Partial<Engines>>("engines.json", {})) }, n = b.engines;
    if (n.default && "ABC".includes(n.default)) e.default = n.default;
    e.enabled = { ...DEFAULT_ENGINES.enabled, ...e.enabled, ...n.enabled };
    if (Array.isArray(n.order) && [...n.order].sort().join() === "A,B,C") e.order = n.order;
    if (Array.isArray(n.source_order) && [...n.source_order].sort().join() === "Drive,Notion,dashboard") e.source_order = n.source_order;
    if (n.reserve_hours >= 1 && n.reserve_hours <= 6) e.reserve_hours = n.reserve_hours;
    await writeState("engines.json", e);
  },
  async save(b) { await saveTexts(await fiche(b.id), b); },
  async voice(b) { const f = await fiche(b.id); if (!/^[\w-]{10,}$/.test(b.file)) throw new Say("Upload incomplet."); await update(f.page, { Voix: b.file }); },
  async send(b) { // "Envoyer au montage"
    const f = await fiche(b.id);
    if (!["Script à corriger", "Échec", "Voix ajoutée"].includes(String(f.Statut))) throw new Say(`Ce reel est déjà « ${f.Statut} ».`);
    await saveTexts(f, b);
    const s = await sections(f.page), g = await byId(b.id);
    if (!g?.Voix) throw new Say("Ajoute d'abord la voix.");
    if (!s["Script"]) throw new Say("Le script est vide.");
    await update(f.page, { Statut: "Voix ajoutée", "Prêt depuis": now(), "Moteurs passés": "", Erreur: "", "Réservé par": "", "Réservé jusqu'à": "" });
    if (b.fields?.["Moteur montage"] === "C") await dispatch("autopilot-edit.yml", {});
  },
  async redo(b) { // "Refaire avec ces notes", on the same or another engine
    const f = await fiche(b.id);
    if (["En montage", "Contrôle qualité"].includes(String(f.Statut))) throw new Say("Un montage est en cours sur ce reel.");
    if (["Publié (trial)", "Partagé à tous"].includes(String(f.Statut))) throw new Say("Ce reel est déjà publié.");
    await editOverride(b.id, { removed_at: now() });
    await update(f.page, { Statut: "Voix ajoutée", "Prêt depuis": now(), "Moteurs passés": "", Erreur: "", "Notes de montage": b.notes ?? f["Notes de montage"], ...(b.engine ? { "Moteur montage": b.engine } : {}) });
    if (b.engine === "C") await dispatch("autopilot-edit.yml", {});
  },
  async video(b) { // a finished MP4 he adds himself: same quality control as the engines
    const f = await fiche(b.id);
    if (["En montage", "Contrôle qualité"].includes(String(f.Statut))) throw new Say("Un moteur travaille déjà sur ce reel.");
    if (["Publié (trial)", "Partagé à tous"].includes(String(f.Statut))) throw new Say("Ce reel est déjà publié.");
    if (!/^M-\d+\.mp4$/.test(b.name) || !(await find(b.name, await dir(`renders/${b.id}`)))) throw new Say("La vidéo n'est pas arrivée dans Drive.");
    const claim = `M-${Date.now()}`;
    await writeState("done.json", { job_id: b.id, claim, engine: "M", files: { video: b.name }, checks: { layout_clean: true, sheet_reviewed: true, scene_sounds: true, safe_zone: true } }, `jobs/${b.id}`);
    await update(f.page, { Statut: "Contrôle qualité", "Réservé par": claim, "Réservé jusqu'à": new Date(Date.now() + 2 * 3600e3).toISOString(), Erreur: "" });
    await dispatch("autopilot-qa.yml", {});
  },
  async create(b) { // a reel of his own, without a source reel
    if (!b.title?.trim() || !b.script?.trim()) throw new Say("Il faut un titre et un script.");
    const id = "web-" + Date.now().toString(36), f = await create({ Titre: b.title.trim(), "ID Instagram": id, Statut: "Script à corriger", Source: "dashboard" });
    await setSection(f.page, "Script", b.script);
    return { id };
  },
  async reject(b) { await update((await fiche(b.id)).page, { Statut: "Écarté" }); },
  async queue(b) { // edits of a reel that has not left yet
    const o: Override = {}, x = b.edit;
    if ("removed" in x) o.removed_at = x.removed ? now() : null;
    if (typeof x.priority === "number") o.priority = x.priority;
    if (x.at === null || /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.at)) o.at = x.at;
    if (typeof x.caption === "string") o.caption = x.caption;
    if (Array.isArray(x.hashtags)) o.hashtags = x.hashtags;
    if (x.poll === null || Array.isArray(x.poll)) o.poll = x.poll;
    if (x.trial === null || ["MANUAL", "SS_PERFORMANCE"].includes(x.trial)) o.trial = x.trial ?? undefined;
    if (typeof x.cover_id === "string") o.cover_id = x.cover_id;
    await editOverride(b.id, o);
    const p = { ...(o.caption !== undefined ? { Légende: o.caption } : {}), ...(o.hashtags ? { Hashtags: o.hashtags.join(" ") } : {}) };
    if (Object.keys(p).length) await update((await fiche(b.id)).page, p);
  },
  async shared(b) { await update((await fiche(b.id)).page, { Statut: "Partagé à tous" }); },
  async facebook(b) {
    const e = (await readState<LogEntry[]>("log.json", [])).find((x) => x.id === b.id && x.status === "published");
    if (!e || e.fb?.ok) throw new Say("Rien à renvoyer sur Facebook.");
    await dispatch("autopilot-post.yml", { facebook: b.id });
  },
  async dismiss(b) { if (!/^[\w-]{10,}$/.test(b.file)) throw new Say("Alerte inconnue."); await dismiss(b.file); },
  async run(b) {
    const ok = ["selftest", "collect", "transcribe", "scripts", "edit", "qa", "insights", "lessons", "cron-sync"];
    if (!ok.includes(b.workflow)) throw new Say("Action inconnue.");
    await dispatch(`autopilot-${b.workflow}.yml`, {});
    return { note: "Lancé. Le résultat arrive dans quelques minutes." };
  },
  async dryrun() { await dispatch("autopilot-post.yml", { dry_run: "true" }); return { note: "Essai à blanc lancé : rien ne sera publié." }; },
  async prompt(b) {
    const jobs = await Promise.all((b.ids as string[]).slice(0, 10).map(async (id) => { const f = await fiche(id), s = await sections(f.page);
      return { id, script: s["Script"] || "", idea: s["Idée de montage"] || "", notes: String(f["Notes de montage"] || ""), keyword: String(f["Mot-clé CTA"] || "") }; }));
    return { prompt: manualPrompt(jobs, (await stateText("lessons.md")) || "") };
  },
};
/** Only a file that really is in alerts/ can be thrown away. */
async function dismiss(file: string) {
  if ((await list(`'${await dir("alerts")}' in parents and trashed = false`, "files(id,name,mimeType)", "createdTime desc", 100)).some((f) => f.id === file)) await trash(file);
}

export async function POST(req: Request) {
  const no = await guard();
  if (no) return no;
  const b = await req.json().catch(() => ({}));
  if (!Object.hasOwn(ACTIONS, b.type)) return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  try { return NextResponse.json({ ok: true, ...((await ACTIONS[b.type](b)) as object | undefined) }); }
  catch (e) { return NextResponse.json({ error: (e as Error).message.slice(0, 300) }, { status: e instanceof Say ? 400 : 502 }); }
}
