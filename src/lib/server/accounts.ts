// Tài khoản, mật khẩu băm và dữ liệu theo từng người dùng, lưu trong kho Upstash. Chỉ dùng trên máy chủ.
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { normalizeEmail } from "../auth/auth";
import { kv } from "./kv";

const scrypt = (pw: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => scryptCb(pw, salt, 64, (err, key) => (err ? reject(err) : resolve(key))));

export interface AccountRecord {
  email: string;
  name: string;
  salt: string;
  hash: string;
  createdAt: string;
  /** Chưa có trường này là tài khoản cũ, coi như đã xác nhận. */
  verified?: boolean;
  /** Băm của mã xác nhận đang chờ, và hạn của mã đó. */
  verifyHash?: string;
  verifyExpires?: string;
}

export async function hashPassword(pw: string): Promise<{ salt: string; hash: string }> {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt);
  return { salt: salt.toString("base64"), hash: key.toString("base64") };
}

export async function checkPassword(pw: string, salt: string, hash: string): Promise<boolean> {
  const key = await scrypt(pw, Buffer.from(salt, "base64"));
  const expected = Buffer.from(hash, "base64");
  return key.length === expected.length && timingSafeEqual(key, expected);
}

export function isAdminEmail(email: string): boolean {
  const admin = process.env.ADMIN_EMAIL;
  return Boolean(admin) && normalizeEmail(admin ?? "") === normalizeEmail(email);
}

export async function getAccount(email: string): Promise<AccountRecord | null> {
  const raw = await kv(["GET", `gc:user:${normalizeEmail(email)}`]);
  return typeof raw === "string" ? (JSON.parse(raw) as AccountRecord) : null;
}

export async function createAccount(rec: AccountRecord): Promise<void> {
  // SETNX: không ghi đè tài khoản đã có
  const ok = await kv(["SET", `gc:user:${rec.email}`, JSON.stringify(rec), "NX"]);
  if (ok !== "OK") throw new Error("exists");
  await kv(["SADD", "gc:users", rec.email]);
}

export async function saveAccount(rec: AccountRecord): Promise<void> {
  await kv(["SET", `gc:user:${normalizeEmail(rec.email)}`, JSON.stringify(rec)]);
}

export async function listEmails(): Promise<string[]> {
  const raw = await kv(["SMEMBERS", "gc:users"]);
  return Array.isArray(raw) ? raw.map(String).sort() : [];
}

const MAX_DATA_CHARS = 1_500_000;

export async function getUserData(email: string): Promise<string | null> {
  const raw = await kv(["GET", `gc:data:${normalizeEmail(email)}`]);
  return typeof raw === "string" ? raw : null;
}

export async function putUserData(email: string, json: string): Promise<boolean> {
  if (json.length > MAX_DATA_CHARS) return false;
  await kv(["SET", `gc:data:${normalizeEmail(email)}`, json]);
  return true;
}
