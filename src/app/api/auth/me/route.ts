import { NextResponse } from "next/server";
import { getAccount, isAdminEmail } from "@/lib/server/accounts";
import { sessionEmail } from "@/lib/server/session";

// Đọc phiên hiện tại. Đọc header để Next không build sẵn kết quả tĩnh.
export async function GET(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  if (isAdminEmail(email)) return NextResponse.json({ email, name: "Quản trị viên", role: "admin" }, { headers: { "Cache-Control": "no-store" } });
  try {
    const acc = await getAccount(email);
    if (!acc) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
    return NextResponse.json({ email, name: acc.name, role: "user" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Không đọc được tài khoản." }, { status: 502 });
  }
}
