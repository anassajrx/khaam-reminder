// The Notion base "Reels", server-only. Same shape as autopilot/common/notion.py.
const TYPES: Record<string, string> = { Titre: "title", URL: "url", Permalink: "url", "Date d'enregistrement": "date", "Réservé jusqu'à": "date", "Prêt depuis": "date", Statut: "select",
  "Moteur script": "select", "Moteur montage": "select", Source: "select", Poll: "checkbox", Vues: "number", Partages: "number", Enregistrements: "number", "Rétention %": "number" };
export type Fiche = { page: string; edited: string; [k: string]: string | number | boolean | null };
/* eslint-disable @typescript-eslint/no-explicit-any */

async function req(method: string, path: string, body?: unknown): Promise<any> {
  for (let k = 0; ; k++) {
    const r = await fetch("https://api.notion.com/v1" + path, { method, cache: "no-store", body: body ? JSON.stringify(body) : undefined,
      headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" } });
    if (r.ok) return r.json();
    if (r.status === 429 && k < 4) { await new Promise((s) => setTimeout(s, Number(r.headers.get("retry-after") || 1) * 1000)); continue; }
    throw new Error(`Notion ${r.status}: ${(await r.json().catch(() => ({}))).code || ""}`);
  }
}
const text = (v: any[]) => v.map((x) => x.plain_text).join("");
const rich = (s: string) => (s.match(/[\s\S]{1,1900}/g) || []).slice(0, 100).map((c) => ({ type: "text", text: { content: c } }));
function flat(p: any): Fiche {
  const out: Fiche = { page: p.id, edited: p.last_edited_time };
  for (const [k, v] of Object.entries<any>(p.properties)) {
    const x = v[v.type];
    out[k] = v.type === "title" || v.type === "rich_text" ? text(x) : v.type === "select" ? x?.name ?? "" : v.type === "date" ? x?.start ?? "" : x;
  }
  return out;
}
function prop(k: string, v: any) {
  const t = TYPES[k] || "rich_text";
  if (t === "title" || t === "rich_text") return { [t]: rich(String(v ?? "")) };
  if (t === "select") return { select: v ? { name: v } : null };
  if (t === "date") return { date: v ? { start: v } : null };
  return { [t]: v === "" ? null : v };
}
const props = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, prop(k, v)]));

export async function all(): Promise<Fiche[]> {
  const out: Fiche[] = [];
  for (let cur: string | undefined; ;) {
    const r = await req("POST", `/databases/${process.env.NOTION_REELS_DB}/query`, { page_size: 100, start_cursor: cur, sorts: [{ timestamp: "created_time", direction: "descending" }] });
    out.push(...r.results.map(flat));
    if (!r.has_more) return out;
    cur = r.next_cursor;
  }
}
export async function byId(id: string): Promise<Fiche | null> {
  const r = await req("POST", `/databases/${process.env.NOTION_REELS_DB}/query`, { page_size: 1, filter: { property: "ID Instagram", rich_text: { equals: id } } });
  return r.results[0] ? flat(r.results[0]) : null;
}
export const update = async (page: string, o: Record<string, unknown>) => flat(await req("PATCH", `/pages/${page}`, { properties: props(o) }));
export const create = async (o: Record<string, unknown>) => flat(await req("POST", "/pages", { parent: { database_id: process.env.NOTION_REELS_DB }, properties: props(o) }));

async function blocks(page: string): Promise<any[]> {
  const out: any[] = [];
  for (let cur = ""; ;) {
    const r = await req("GET", `/blocks/${page}/children?page_size=100${cur ? `&start_cursor=${cur}` : ""}`);
    out.push(...r.results);
    if (!r.has_more) return out;
    cur = r.next_cursor;
  }
}
const btext = (b: any) => text(b[b.type]?.rich_text || []);
export async function sections(page: string): Promise<Record<string, string>> {
  const out: Record<string, string[]> = {};
  let cur: string | null = null;
  for (const b of await blocks(page)) {
    const t = btext(b);
    if (b.type.startsWith("heading_")) out[(cur = t.trim())] ??= [];
    else if (cur !== null && t) out[cur].push((b.type.endsWith("list_item") ? "- " : "") + t);
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join("\n\n")]));
}
/** Adds the new text first and deletes the old blocks after, so a cut in between never loses a script. */
export async function setSection(page: string, name: string, value: string) {
  let head: string | null = null, inside = false;
  const old: string[] = [];
  for (const b of await blocks(page)) {
    if (b.type.startsWith("heading_")) { if (inside) break; if (btext(b).trim().toLowerCase() === name.toLowerCase()) { inside = true; head = b.id; } }
    else if (inside) old.push(b.id);
  }
  const kids: any[] = value.trim().split(/\n\s*\n/).filter((p) => p.trim()).map((p) => ({ type: "paragraph", paragraph: { rich_text: rich(p) } }));
  if (!head) kids.unshift({ type: "heading_2", heading_2: { rich_text: rich(name) } });
  if (kids.length) await req("PATCH", `/blocks/${page}/children`, { children: kids.slice(0, 100), ...(head ? { after: head } : {}) });
  for (const id of old) await req("DELETE", `/blocks/${id}`);
}
