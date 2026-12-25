// Which reel leaves at which slot. Same rules as autopilot/post/slots.py, with the same test cases.
export type Item = { id: string; title: string; caption: string; hashtags: string[]; poll: string[] | null; file_id: string; cover_id: string | null; duration?: number;
  engine?: string; added_at: string; priority: number; at: string | null; trial?: string };
export type Override = Partial<Pick<Item, "priority" | "at" | "caption" | "hashtags" | "poll" | "cover_id" | "trial">> & { removed_at?: string | null };
export type LogEntry = { id: string; title?: string; slot: string; status: "published" | "publishing" | "failed"; at: string; error?: string; permalink?: string | null; media_id?: string;
  trial?: string; poll?: boolean; poll_failed?: boolean; fb?: { ok: boolean | null; video_id?: string; error?: string } };
export type Config = { live: boolean; paused: boolean; tz: string; slots: string[]; min_gap_minutes: number; catchup_hours: number; trial: string; share_reminder_hours: number;
  collection_name: string; fixed_hashtags: string[]; facebook: boolean; insights_every_hours: number; scripts_fallback: boolean; scripts_per_run: number; ntfy: boolean };

export const DEFAULT_CONFIG: Config = { live: false, paused: false, tz: "Africa/Casablanca", slots: ["12:00", "20:00"], min_gap_minutes: 60, catchup_hours: 3, trial: "MANUAL",
  share_reminder_hours: 48, collection_name: "Autopilot", fixed_hashtags: [], facebook: true, insights_every_hours: 1, scripts_fallback: true, scripts_per_run: 7, ntfy: false };
export const DEFAULT_ENGINES = { default: "A", enabled: { A: true, B: false, C: false } as Record<string, boolean>, order: ["A", "B", "C"], reserve_hours: 2, source_order: ["Notion", "Drive", "dashboard"] };
export type Engines = typeof DEFAULT_ENGINES;

/** Minutes ahead of UTC. Morocco left UTC+1 on 20 September 2026; an older time zone list on the server must not move the slots. */
export function offset(tz: string, at: Date): number {
  if (tz === "Africa/Casablanca" && at.getTime() >= Date.UTC(2026, 8, 20, 1)) return 0;
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" })
    .formatToParts(at).map((x) => [x.type, Number(x.value)]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - at.getTime()) / 60000);
}

export function slotTimes(cfg: Config, start: Date, days: number): { slot: string; at: Date }[] {
  const local = new Date(start.getTime() + offset(cfg.tz, start) * 60000), out = [];
  for (let i = -1; i <= days; i++) {
    const d = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + i)).toISOString().slice(0, 10);
    for (const hm of [...cfg.slots].sort()) {
      const naive = new Date(`${d}T${hm}:00Z`);
      out.push({ slot: `${d}T${hm}`, at: new Date(naive.getTime() - offset(cfg.tz, new Date(naive.getTime() - offset(cfg.tz, naive) * 60000)) * 60000) });
    }
  }
  return out;
}

export function merged(queue: Item[], overrides: Record<string, Override>, log: LogEntry[]): (Item & { removed: boolean })[] {
  const gone = new Set(log.filter((e) => e.status !== "failed").map((e) => e.id));
  return queue.filter((q) => !gone.has(q.id)).map((q) => {
    const { removed_at, ...o } = overrides[q.id] || {};
    return { ...q, ...o, removed: !!removed_at && removed_at >= q.added_at };
  });
}

export function plan(cfg: Config, queue: Item[], overrides: Record<string, Override>, log: LogEntry[], now: Date, days = 7) {
  let items = merged(queue, overrides, log).filter((q) => !q.removed);
  const used = new Set(log.filter((e) => e.status !== "failed").map((e) => e.slot)), out: { slot: string; at: string; id: string | null }[] = [];
  const old = (a: Item, b: Item) => (a.added_at < b.added_at ? -1 : 1);
  for (const { slot, at } of slotTimes(cfg, now, days)) {
    if (used.has(slot) || at.getTime() + cfg.catchup_hours * 3600e3 <= now.getTime()) continue;
    const got = [...items.filter((q) => q.at === slot).sort(old), ...items.filter((q) => !q.at || q.at < slot).sort((a, b) => (b.priority || 0) - (a.priority || 0) || old(a, b))][0];
    if (got) items = items.filter((q) => q !== got);
    out.push({ slot, at: at.toISOString(), id: got?.id ?? null });
  }
  return out;
}
