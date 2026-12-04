import { NextResponse } from "next/server";
import { getAccount } from "@/lib/server/accounts";
import { sendVerifyMail } from "@/lib/server/send-verify";
import { mailErrorMessage } from "@/lib/server/mail-error";
import { normalizeEmail } from "@/lib/auth/auth";

// Gửi lại thư xác nhận. Nếu gửi thất bại, trả lý do để người dùng sửa cấu hình.
// Email không có tài khoản thì không báo gì, để không lộ danh sách email đã đăng ký.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: unknown };
  const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
  const message = "Nếu email này chưa xác nhận, thư mới đã được gửi.";
  if (!email) return NextResponse.json({ ok: true, message });
  try {
    const acc = await getAccount(email);
    if (acc && acc.verified === false) {
      try {
        await sendVerifyMail(acc, new URL(req.url).origin);
      } catch (err) {
        console.error("verify-mail-resend-failed", (err as { code?: string })?.code ?? (err as Error)?.message);
        return NextResponse.json({ ok: false, message: "Chưa gửi được thư.", mailError: mailErrorMessage(err) });
      }
    }
  } catch {
    /* lỗi kho dữ liệu: vẫn trả lời chung */
  }
  return NextResponse.json({ ok: true, message });
}
