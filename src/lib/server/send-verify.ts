// Tạo mã mới cho tài khoản và gửi thư xác nhận. Dùng cho đăng ký và gửi lại.
import { hashVerifyToken, newVerifyToken, verifyExpiresAt, verifyMail } from "../auth/verify";
import { saveAccount, type AccountRecord } from "./accounts";
import { sendMail } from "./mail";

export async function sendVerifyMail(acc: AccountRecord, origin: string): Promise<void> {
  const token = newVerifyToken();
  const next: AccountRecord = { ...acc, verified: false, verifyHash: hashVerifyToken(token), verifyExpires: verifyExpiresAt(Date.now()) };
  await saveAccount(next);
  const link = `${origin}/api/auth/verify?email=${encodeURIComponent(acc.email)}&token=${encodeURIComponent(token)}`;
  await sendMail(acc.email, verifyMail(link, acc.name));
}
