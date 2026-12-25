import { NextResponse } from "next/server";
import { guard } from "@/lib/auth";
import { readState, writeState } from "@/lib/drive";

export async function POST(req: Request) {
  const no = await guard();
  if (no) return no;
  const s = await req.json();
  if (!/^https:\/\//.test(s?.endpoint) || !s?.keys?.p256dh || !s?.keys?.auth) return NextResponse.json({ error: "bad subscription" }, { status: 400 });
  const old = await readState<{ endpoint: string }[]>("push.json", []);
  await writeState("push.json", [...old.filter((x) => x.endpoint !== s.endpoint), s].slice(-10));
  return NextResponse.json({ ok: true });
}
