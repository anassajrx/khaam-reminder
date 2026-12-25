import { guard } from "@/lib/auth";
import { api } from "@/lib/drive";

/** Streams a Drive picture, voice or video to the dashboard (with ranges, so video can seek). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const no = await guard();
  if (no) return no;
  const { id } = await params, range = req.headers.get("range");
  if (!/^[\w-]{10,}$/.test(id)) return new Response(null, { status: 400 });
  const r = await api(`https://www.googleapis.com/drive/v3/files/${id}?alt=media&supportsAllDrives=true`, { headers: range ? { Range: range } : {} }).catch(() => null);
  if (!r) return new Response(null, { status: 404 });
  const h = new Headers({ "Cache-Control": "private, max-age=3600", "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "sandbox" });
  for (const k of ["content-type", "content-length", "content-range"]) if (r.headers.get(k)) h.set(k, r.headers.get(k)!);
  return new Response(r.body, { status: r.status, headers: h });
}
export const maxDuration = 60;
