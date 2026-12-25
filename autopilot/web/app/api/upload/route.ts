import { NextResponse } from "next/server";
import { guard } from "@/lib/auth";
import { dir, uploadUrl } from "@/lib/drive";

const OK: Record<string, [string, number]> = { voice: ["jobs", 60e6], cover: ["renders", 8e6], video: ["renders", 300e6] };
/** Gives the browser a one-use Drive address for a voice or a cover. */
export async function POST(req: Request) {
  const no = await guard();
  if (no) return no;
  const { id, kind, name, mime, size } = await req.json();
  const ext = String(name).toLowerCase().match(/\.(mp3|wav|m4a|jpe?g|mp4)$/)?.[0];
  if (!/^[\w-]+$/.test(id) || !OK[kind] || !ext || (kind === "cover") !== ext.startsWith(".j") || (kind === "video") !== (ext === ".mp4") || !(size > 0 && size <= OK[kind][1]))
    return NextResponse.json({ error: kind === "video" ? "Il faut un fichier MP4 de moins de 300 Mo." : kind === "cover" ? "Il faut une image JPG de moins de 8 Mo." : "Il faut un fichier mp3, wav ou m4a de moins de 60 Mo." }, { status: 400 });
  const file = `${kind === "video" ? "M" : kind}-${Date.now()}${ext}`;
  const url = await uploadUrl(file, await dir(`${OK[kind][0]}/${id}`), mime || "application/octet-stream", size, new URL(req.url).origin);
  return NextResponse.json({ url, name: file });
}
