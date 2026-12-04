// Kiểm tra email, mật khẩu và token phiên. Hàm thuần: khoá bí mật truyền vào, không đọc môi trường.
import { createHmac, timingSafeEqual } from "node:crypto";

export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 200;
export const SESSION_DAYS = 30;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function validEmail(raw: string): boolean {
  const e = normalizeEmail(raw);
  return e.length <= 120 && EMAIL_RE.test(e);
}

export function validPassword(raw: string): string | null {
  if (raw.length < MIN_PASSWORD) return `Mật khẩu cần ít nhất ${MIN_PASSWORD} ký tự.`;
  if (raw.length > MAX_PASSWORD) return "Mật khẩu quá dài.";
  return null;
}

export interface SessionPayload {
  /** Email đã chuẩn hoá, cũng là khoá tài khoản. */
  sub: string;
  exp: number;
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");
const unb64 = (s: string) => Buffer.from(s, "base64url").toString("utf8");

function sign(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

/** Token dạng <nội dung>.<chữ ký>. Nội dung là JSON base64url. */
export function createSessionToken(sub: string, nowMs: number, secret: string): string {
  const payload: SessionPayload = { sub, exp: nowMs + SESSION_DAYS * 86400000 };
  const body = b64(JSON.stringify(payload));
  return `${body}.${sign(body, secret)}`;
}

export function readSessionToken(token: string | undefined, nowMs: number, secret: string): SessionPayload | null {
  if (!token || !secret) return null;
  const dot = token.lastIndexOf(".");
  if (dot < 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = sign(body, secret);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(unb64(body)) as Partial<SessionPayload>;
    if (typeof p.sub !== "string" || typeof p.exp !== "number" || p.exp < nowMs) return null;
    return { sub: p.sub, exp: p.exp };
  } catch {
    return null;
  }
}
