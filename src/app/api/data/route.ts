import { NextResponse } from "next/server";
import { validateBackup } from "@/lib/backup/backup";
import { getUserData, putUserData } from "@/lib/server/accounts";
import { sessionEmail } from "@/lib/server/session";
import { trackActive } from "@/lib/server/track";

// Dữ liệu tập của chính người đăng nhập: đọc và ghi. Admin không có dữ liệu cá nhân ở đây.
export async function GET(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  try {
    const raw = await getUserData(email);
    return NextResponse.json({ data: raw ? (JSON.parse(raw) as Record<string, unknown>) : null }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Không tải được dữ liệu." }, { status: 502 });
  }
}

export async function PUT(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  const checked = validateBackup(body);
  if (!checked.ok) return NextResponse.json({ error: checked.errors[0] }, { status: 400 });
  try {
    const ok = await putUserData(email, JSON.stringify(checked.data));
    if (!ok) return NextResponse.json({ error: "Dữ liệu quá lớn để lưu." }, { status: 413 });
    await trackActive(email);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không lưu được dữ liệu." }, { status: 502 });
  }
}
