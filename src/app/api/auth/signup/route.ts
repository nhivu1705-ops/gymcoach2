import { NextResponse } from "next/server";
import { hashPassword, createAccount, getAccount, isAdminEmail } from "@/lib/server/accounts";
import { hasSessionSecret } from "@/lib/server/session";
import { sendVerifyMail } from "@/lib/server/send-verify";
import { normalizeEmail, validEmail, validPassword } from "@/lib/auth/auth";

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
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 30) : "";
  if (!validEmail(email)) return NextResponse.json({ error: "Email không hợp lệ." }, { status: 400 });
  const pwError = validPassword(password);
  if (pwError) return NextResponse.json({ error: pwError }, { status: 400 });
  if (isAdminEmail(email)) return NextResponse.json({ error: "Email này không dùng để đăng ký." }, { status: 403 });
  let mailSent = false;
  try {
    if (await getAccount(email)) return NextResponse.json({ error: "Email này đã có tài khoản. Hãy đăng nhập." }, { status: 409 });
    const { salt, hash } = await hashPassword(password);
    const rec = { email, name, salt, hash, createdAt: new Date().toISOString(), verified: false };
    await createAccount(rec);
    try {
      await sendVerifyMail(rec, new URL(req.url).origin);
      mailSent = true;
    } catch {
      /* tài khoản đã tạo; người dùng có thể gửi lại thư sau */
    }
  } catch {
    return NextResponse.json({ error: "Không tạo được tài khoản. Kiểm tra kho dữ liệu rồi thử lại." }, { status: 502 });
  }
  // Chưa xác nhận email thì chưa có phiên đăng nhập
  return NextResponse.json({ email, name, needsVerify: true, mailSent });
}
