import { NextResponse } from "next/server";
import { guard } from "@/lib/auth";
import { dir, uploadUrl } from "@/lib/drive";

const OK: Record<string, [string, number]> = { voice: ["jobs", 60e6], cover: ["renders", 8e6] };
/** Gives the browser a one-use Drive address for a voice or a cover. */
export async function POST(req: Request) {
  const no = await guard();
  if (no) return no;
  const { id, kind, name, mime, size } = await req.json();
  const ext = String(name).toLowerCase().match(/\.(mp3|wav|m4a|jpe?g)$/)?.[0];
  if (!/^[\w-]+$/.test(id) || !OK[kind] || !ext || (kind === "cover") !== ext.startsWith(".j") || !(size > 0 && size <= OK[kind][1]))
    return NextResponse.json({ error: kind === "cover" ? "Il faut une image JPG de moins de 8 Mo." : "Il faut un fichier mp3, wav ou m4a de moins de 60 Mo." }, { status: 400 });
  const url = await uploadUrl(`${kind}-${Date.now()}${ext}`, await dir(`${OK[kind][0]}/${id}`), mime || "application/octet-stream", size, new URL(req.url).origin);
  return NextResponse.json({ url });
}
