// Đọc phiên đăng nhập từ cookie. Cookie là token đã ký bằng SESSION_SECRET.
import { readSessionToken, createSessionToken } from "../auth/auth";
import { isAdminEmail } from "./accounts";

export const SESSION_COOKIE = "gc_session";

function secret(): string {
  return process.env.SESSION_SECRET ?? "";
}

export function sessionEmail(req: Request): string | null {
  const cookie = req.headers.get("cookie") ?? "";
  const match = cookie.split(";").map((c) => c.trim()).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  const token = match?.slice(SESSION_COOKIE.length + 1);
  return readSessionToken(token, Date.now(), secret())?.sub ?? null;
}

export function issueSession(email: string): string | null {
  const s = secret();
  return s ? createSessionToken(email, Date.now(), s) : null;
}

export function hasSessionSecret(): boolean {
  return secret().length >= 16;
}

/** Quản trị viên: đăng nhập bằng ADMIN_EMAIL, và không phải tài khoản thường. */
export function isAdminSession(req: Request): boolean {
  const email = sessionEmail(req);
  return email !== null && isAdminEmail(email);
}

export { isAdminEmail };
