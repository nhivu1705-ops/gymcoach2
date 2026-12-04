import { NextResponse } from "next/server";
import { getAccount, listEmails } from "@/lib/server/accounts";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { sendVerifyMail } from "@/lib/server/send-verify";

// Gửi lại thư xác nhận cho mọi tài khoản chưa xác nhận. Mỗi lần tối đa BATCH tài khoản để tránh vượt giới hạn gửi của Gmail.
const BATCH = 80;

export async function POST(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Cần đăng nhập quản trị." }, { status: 401 });
  const origin = new URL(req.url).origin;
  let sent = 0;
  let failed = 0;
  let pending = 0;
  try {
    const emails = await listEmails();
    for (const email of emails) {
      const acc = await getAccount(email);
      if (!acc || acc.verified !== false) continue;
      if (sent + failed >= BATCH) {
        pending += 1;
        continue;
      }
      try {
        await sendVerifyMail(acc, origin);
        sent += 1;
      } catch {
        failed += 1;
      }
    }
  } catch {
    return NextResponse.json({ error: "Không đọc được danh sách tài khoản." }, { status: 502 });
  }
  return NextResponse.json({ sent, failed, pending });
}
