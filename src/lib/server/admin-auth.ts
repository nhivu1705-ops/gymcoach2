// Đăng nhập admin: mật khẩu nằm trong biến môi trường ADMIN_PASSWORD. Cookie lưu một dấu hiệu băm, không lưu mật khẩu.
import { createHash, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "gc_admin";

function digest(value: string): string {
  return createHash("sha256").update(`gymcoach-admin|${value}`).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function passwordMatches(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  return safeEqual(input, pw);
}

export function adminCookieValue(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  return pw ? digest(pw) : null;
}

export function isAdminRequest(req: Request): boolean {
  const expected = adminCookieValue();
  if (!expected) return false;
  const cookie = req.headers.get("cookie") ?? "";
  const match = cookie.split(";").map((c) => c.trim()).find((c) => c.startsWith(`${ADMIN_COOKIE}=`));
  if (!match) return false;
  return safeEqual(match.slice(ADMIN_COOKIE.length + 1), expected);
}
