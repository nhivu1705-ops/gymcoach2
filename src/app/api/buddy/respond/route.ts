import { NextResponse } from "next/server";
import { respond } from "@/lib/server/buddy";
import { sessionEmail } from "@/lib/server/session";
import { normalizeEmail } from "@/lib/auth/auth";

export async function POST(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  let body: { from?: unknown; accept?: unknown };
  try {
    body = (await req.json()) as { from?: unknown; accept?: unknown };
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  if (typeof body.from !== "string" || typeof body.accept !== "boolean") return NextResponse.json({ error: "Dữ liệu không đầy đủ." }, { status: 400 });
  try {
    const ok = await respond(email, normalizeEmail(body.from), body.accept);
    if (!ok) return NextResponse.json({ error: "Không tìm thấy lời mời này." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không cập nhật được lời mời." }, { status: 502 });
  }
}
