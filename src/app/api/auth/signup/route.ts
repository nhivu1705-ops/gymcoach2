import { NextResponse } from "next/server";
import { hashPassword, createAccount, getAccount, isAdminEmail } from "@/lib/server/accounts";
import { hasSessionSecret } from "@/lib/server/session";
import { sendVerifyMail } from "@/lib/server/send-verify";
import { KvUnavailable } from "@/lib/server/kv";
import { mailErrorMessage } from "@/lib/server/mail-error";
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
  let mailError: string | undefined;
  try {
    if (await getAccount(email)) return NextResponse.json({ error: "Email này đã có tài khoản. Hãy đăng nhập." }, { status: 409 });
    const { salt, hash } = await hashPassword(password);
    const rec = { email, name, salt, hash, createdAt: new Date().toISOString(), verified: false };
    await createAccount(rec);
    try {
      await sendVerifyMail(rec, new URL(req.url).origin);
      mailSent = true;
    } catch (err) {
      // Tài khoản đã tạo; ghi lỗi vào Runtime Logs để kiểm tra, và báo lý do cho người dùng
      console.error("verify-mail-failed", (err as { code?: string })?.code ?? (err as Error)?.message);
      mailError = mailErrorMessage(err);
    }
  } catch (e) {
    if (e instanceof KvUnavailable) {
      return NextResponse.json({ error: "Chưa kết nối kho dữ liệu (Upstash) cho bản Production trên Vercel. Kiểm tra Storage rồi Redeploy." }, { status: 503 });
    }
    if (e instanceof Error && e.message === "exists") {
      return NextResponse.json({ error: "Email này đã có tài khoản. Hãy đăng nhập." }, { status: 409 });
    }
    return NextResponse.json({ error: "Kho dữ liệu lỗi khi tạo tài khoản. Thử lại sau ít phút." }, { status: 502 });
  }
  // Chưa xác nhận email thì chưa có phiên đăng nhập
  return NextResponse.json({ email, name, needsVerify: true, mailSent, mailError });
}
