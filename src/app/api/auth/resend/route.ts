import { NextResponse } from "next/server";
import { getAccount } from "@/lib/server/accounts";
import { sendVerifyMail } from "@/lib/server/send-verify";
import { normalizeEmail } from "@/lib/auth/auth";

// Gửi lại thư xác nhận. Luôn trả lời giống nhau để không cho biết email có tồn tại hay không.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: unknown };
  const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
  const reply = NextResponse.json({ ok: true, message: "Nếu email này chưa xác nhận, thư mới đã được gửi." });
  if (!email) return reply;
  try {
    const acc = await getAccount(email);
    if (acc && acc.verified === false) await sendVerifyMail(acc, new URL(req.url).origin);
  } catch (err) {
    console.error("verify-mail-resend-failed", (err as { code?: string })?.code ?? (err as Error)?.message);
  }
  return reply;
}
