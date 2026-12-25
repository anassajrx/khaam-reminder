import { NextResponse } from "next/server";
import { guard } from "@/lib/auth";
import { dir, list, readState, readText, stateText } from "@/lib/drive";
import { latestRuns } from "@/lib/github";
import { all } from "@/lib/notion";
import { DEFAULT_CONFIG, DEFAULT_ENGINES, merged, plan, type Config, type Engines, type Item, type LogEntry, type Override } from "@/lib/plan";

export const maxDuration = 60;
const kids = async (p: string, n = 100) => list(`'${await dir(p)}' in parents and trashed = false`, undefined, "createdTime desc", n);

export async function GET() {
  const no = await guard();
  if (no) return no;
  const missing = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN", "NOTION_TOKEN", "NOTION_REELS_DB", "GITHUB_TOKEN", "VAPID_PUBLIC_KEY"].filter((k) => !process.env[k]);
  const errors: string[] = [];
  const get = async <T,>(name: string, f: () => Promise<T>, d: T): Promise<T> => { try { return await f(); } catch (e) { errors.push(`${name} : ${(e as Error).message.slice(0, 160)}`); return d; } };
  if (!missing.some((m) => m.startsWith("GOOGLE"))) await get("Drive", async () => { await dir("state/insights"); await dir("state/engines-status"); }, undefined);
  const drive = !errors.length && !missing.some((m) => m.startsWith("GOOGLE"));
  const S = <T,>(f: string, d: T) => (drive ? get(f, () => readState(f, d), d) : Promise.resolve(d));
  const [cfg, eng, queue, overrides, log, insights, exportsSeen, selftest, proposal, lessons, a, b, c, fiches, alerts, runs] = await Promise.all([
    S<Partial<Config>>("config.json", {}), S<Partial<Engines>>("engines.json", {}), S<Item[]>("queue.json", []), S<Record<string, Override>>("overrides.json", {}), S<LogEntry[]>("log.json", []),
    S<unknown>("insights/latest.json", null), S<Record<string, { name: string; result: string; new?: number }>>("exports.json", {}), S<unknown>("selftest.json", null),
    drive ? get("proposition", () => stateText("lessons_proposal.md"), null) : null, drive ? get("leçons", () => stateText("lessons.md"), null) : null,
    S<unknown>("engines-status/A.json", null), S<unknown>("engines-status/B.json", null), S<unknown>("engines-status/C.json", null),
    process.env.NOTION_TOKEN && process.env.NOTION_REELS_DB ? get("Notion", all, []) : [],
    drive ? get("alertes", async () => Promise.all((await kids("alerts", 25)).map(async (f) => ({ file: f.id, ...JSON.parse(await readText(f.id)) }))), []) : [],
    process.env.GITHUB_TOKEN ? get("GitHub", async () => Object.fromEntries(await Promise.all(["collect", "transcribe", "scripts", "edit", "qa", "post", "insights", "selftest"].map(async (w) => [w, (await latestRuns(`autopilot-${w}.yml`, 1))[0] ?? null] as const))), {}) : {},
  ]);
  const config = { ...DEFAULT_CONFIG, ...cfg }, engines = { ...DEFAULT_ENGINES, ...eng, enabled: { ...DEFAULT_ENGINES.enabled, ...eng.enabled } };
  return NextResponse.json({ now: new Date().toISOString(), missing, errors, config, engines, queue: merged(queue, overrides, log), plan: plan(config, queue, overrides, log, new Date()), log, insights,
    lastExport: Object.values(exportsSeen).at(-1) ?? null, selftest, proposal, lessons, engineStatus: { A: a, B: b, C: c }, fiches, alerts, runs, vapid: process.env.VAPID_PUBLIC_KEY ?? null });
}
export const dynamic = "force-dynamic";
