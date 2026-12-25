// Copied from the Edit in Cloud site. Server-only Google Drive helpers (the user's own OAuth client + refresh token, from Vercel env vars).
const API = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3";
const FOLDER = "application/vnd.google-apps.folder";

let cached: { token: string; exp: number } | null = null;

async function token(): Promise<string> {
  if (cached && Date.now() < cached.exp - 120_000) return cached.token;
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN!,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Google token refresh failed (${r.status})`);
  const j = await r.json();
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return cached.token;
}

export async function api(url: string, init: RequestInit = {}): Promise<Response> {
  const r = await fetch(url, {
    ...init,
    headers: { ...(init.headers || {}), Authorization: `Bearer ${await token()}` },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Drive ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r;
}

export type DFile = { id: string; name: string; size?: string; mimeType: string; createdTime?: string; modifiedTime?: string };

export async function list(q: string, fields = "files(id,name,size,mimeType,createdTime,modifiedTime)", orderBy = "createdTime desc", pageSize = 50): Promise<DFile[]> {
  const p = new URLSearchParams({ q, fields, orderBy, pageSize: String(pageSize), supportsAllDrives: "true", includeItemsFromAllDrives: "true" });
  return (await (await api(`${API}/files?${p}`)).json()).files;
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

export async function find(name: string, parent: string, folder = false): Promise<string | null> {
  const fs = await list(`name = '${esc(name)}' and '${parent}' in parents and trashed = false${folder ? ` and mimeType = '${FOLDER}'` : ""}`, "files(id,name,mimeType)", "createdTime desc", 5);
  return fs[0]?.id ?? null;
}

export async function folder(name: string, parent: string): Promise<string> {
  const id = await find(name, parent, true);
  if (id) return id;
  const r = await api(`${API}/files?supportsAllDrives=true&fields=id`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: FOLDER, parents: [parent] }),
  });
  return (await r.json()).id;
}

export async function meta(id: string): Promise<DFile> {
  return (await api(`${API}/files/${id}?fields=id,name,size,mimeType,createdTime&supportsAllDrives=true`)).json();
}

export async function readText(id: string): Promise<string> {
  return (await api(`${API}/files/${id}?alt=media&supportsAllDrives=true`)).text();
}

export async function writeText(name: string, parent: string, text: string, mime = "application/json"): Promise<string> {
  const id = await find(name, parent);
  if (id) {
    await api(`${UPLOAD}/files/${id}?uploadType=media&supportsAllDrives=true`, { method: "PATCH", headers: { "Content-Type": mime }, body: text });
    return id;
  }
  const b = "vebnd" + Date.now();
  const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name, parents: [parent] })}\r\n--${b}\r\nContent-Type: ${mime}\r\n\r\n${text}\r\n--${b}--`;
  const r = await api(`${UPLOAD}/files?uploadType=multipart&supportsAllDrives=true&fields=id`, {
    method: "POST", headers: { "Content-Type": `multipart/related; boundary=${b}` }, body,
  });
  return (await r.json()).id;
}

export async function trash(id: string) {
  await api(`${API}/files/${id}?supportsAllDrives=true`, {
    method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trashed: true }),
  });
}

let root: Promise<string> | null = null;
const dirs = new Map<string, Promise<string>>();

/** Folder id of autopilot/<path>, made if missing. */
export function dir(path = ""): Promise<string> {
  const known = dirs.get(path);
  if (known) return known;
  const p = (async () => {
    if (!path) {
      root ??= api(`${API}/files/root?fields=id`).then(async (r) => (await r.json()).id);
      return folder("autopilot", await root);
    }
    const i = path.lastIndexOf("/");
    return folder(path.slice(i + 1), await dir(i < 0 ? "" : path.slice(0, i)));
  })();
  dirs.set(path, p);
  p.catch(() => dirs.delete(path));
  return p;
}

export async function readState<T>(path: string, fallback: T): Promise<T> {
  const t = await stateText(path);
  return t === null ? fallback : JSON.parse(t);
}

export async function stateText(path: string, base = "state"): Promise<string | null> {
  const full = `${base}/${path}`, i = full.lastIndexOf("/");
  const id = await find(full.slice(i + 1), await dir(full.slice(0, i)));
  return id ? readText(id) : null;
}

export async function writeState(path: string, data: unknown, base = "state") {
  const full = `${base}/${path}`, i = full.lastIndexOf("/");
  await writeText(full.slice(i + 1), await dir(full.slice(0, i)), typeof data === "string" ? data : JSON.stringify(data, null, 1), "application/json");
}

/** The browser sends the file straight to Drive with this address: Vercel never sees the bytes. */
export async function uploadUrl(name: string, parent: string, mime: string, size: number, origin: string): Promise<string> {
  const r = await api(`${UPLOAD}/files?uploadType=resumable&supportsAllDrives=true&fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Upload-Content-Type": mime, "X-Upload-Content-Length": String(size), Origin: origin },
    body: JSON.stringify({ name, parents: [parent] }),
  });
  return r.headers.get("location")!;
}
