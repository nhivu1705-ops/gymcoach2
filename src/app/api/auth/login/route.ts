import { NextResponse } from "next/server";
import { checkPassword, getAccount, isAdminEmail } from "@/lib/server/accounts";
import { issueSession, hasSessionSecret, SESSION_COOKIE } from "@/lib/server/session";
import { normalizeEmail } from "@/lib/auth/auth";
import { timingSafeEqual } from "node:crypto";

const BAD = "Email hoặc mật khẩu không đúng.";

export async function POST(req: Request) {
  if (!hasSessionSecret()) return NextResponse.json({ error: "Chưa đặt SESSION_SECRET trên Vercel." }, { status: 503 });
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) return NextResponse.json({ error: BAD }, { status: 401 });

  let role: "user" | "admin" = "user";
  let name = "";
  try {
    if (isAdminEmail(email)) {
      // Quản trị viên đăng nhập bằng mật khẩu cấu hình trên Vercel, không qua bảng tài khoản
      const pw = process.env.ADMIN_PASSWORD ?? "";
      const a = Buffer.from(password);
      const b = Buffer.from(pw);
      if (!pw || a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: BAD }, { status: 401 });
      role = "admin";
      name = "Quản trị viên";
    } else {
      const acc = await getAccount(email);
      if (!acc || !(await checkPassword(password, acc.salt, acc.hash))) return NextResponse.json({ error: BAD }, { status: 401 });
      if (acc.verified === false) {
        return NextResponse.json({ error: "Email chưa được xác nhận. Kiểm tra hộp thư (kể cả mục spam) hoặc gửi lại thư xác nhận.", code: "unverified", email }, { status: 403 });
      }
      name = acc.name;
    }
  } catch {
    return NextResponse.json({ error: "Không đăng nhập được. Kiểm tra kho dữ liệu rồi thử lại." }, { status: 502 });
  }
  const res = NextResponse.json({ email, name, role });
  res.cookies.set(SESSION_COOKIE, issueSession(email) ?? "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
