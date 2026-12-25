import { NextResponse } from "next/server";
import { guard } from "@/lib/auth";
import { dir, find, list, stateText } from "@/lib/drive";
import { byId, sections } from "@/lib/notion";

/** Everything about one reel: texts, pictures of the source, renders, quality control. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const no = await guard();
  if (no) return no;
  const { id } = await params;
  if (!/^[\w-]+$/.test(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const f = await byId(id);
  if (!f) return NextResponse.json({ error: "reel introuvable" }, { status: 404 });
  const inside = async (base: string) => { const d = await find(id, await dir(base), true); return d ? list(`'${d}' in parents and trashed = false`, undefined, "createdTime desc", 60) : []; };
  const [s, images, renders, qa] = await Promise.all([sections(f.page), inside("ideas"), inside("renders"), find(id, await dir("jobs"), true).then((d) => (d ? stateText("qa.json", `jobs/${id}`) : null))]);
  return NextResponse.json({ fiche: f, sections: s, images, renders, qa: qa ? JSON.parse(qa) : null });
}
