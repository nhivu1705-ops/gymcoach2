import { NextResponse } from "next/server";
import { sendRequest } from "@/lib/server/buddy";
import { sessionEmail } from "@/lib/server/session";
import { normalizeEmail } from "@/lib/auth/auth";

export async function POST(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  let body: { to?: unknown };
  try {
    body = (await req.json()) as { to?: unknown };
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  if (typeof body.to !== "string") return NextResponse.json({ error: "Thiếu người nhận." }, { status: 400 });
  try {
    const err = await sendRequest(email, normalizeEmail(body.to));
    if (err) return NextResponse.json({ error: err }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không gửi được lời mời." }, { status: 502 });
  }
}
