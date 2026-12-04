// Mã xác nhận email: tạo ngẫu nhiên, chỉ lưu băm, có hạn. Nội dung thư tiếng Việt. Hàm thuần.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const VERIFY_HOURS = 24;

export function newVerifyToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashVerifyToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function tokenMatches(token: string, storedHash: string): boolean {
  const a = Buffer.from(hashVerifyToken(token));
  const b = Buffer.from(storedHash);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifyExpiresAt(nowMs: number): string {
  return new Date(nowMs + VERIFY_HOURS * 3600000).toISOString();
}

export function isExpired(expiresIso: string | undefined, nowMs: number): boolean {
  if (!expiresIso) return true;
  const t = Date.parse(expiresIso);
  return Number.isNaN(t) || t < nowMs;
}

export function verifyMail(link: string, name: string): { subject: string; text: string; html: string } {
  const who = name ? `, ${name}` : "";
  const subject = "Xác nhận email GymCoach";
  const text = `Chào${who}!\n\nBấm link sau để xác nhận email và bắt đầu tập:\n${link}\n\nLink có hiệu lực trong ${VERIFY_HOURS} giờ. Nếu bạn không đăng ký GymCoach, hãy bỏ qua thư này.`;
  const html = `<p>Chào${who}!</p><p>Bấm nút dưới đây để xác nhận email và bắt đầu tập:</p><p><a href="${link}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#c6ff00;color:#0e0e0e;font-weight:bold;text-decoration:none">Xác nhận email</a></p><p>Hoặc mở link: ${link}</p><p>Link có hiệu lực trong ${VERIFY_HOURS} giờ. Nếu bạn không đăng ký GymCoach, hãy bỏ qua thư này.</p>`;
  return { subject, text, html };
}
