// Kho chat với PT người thật, trên Upstash. Chỉ dùng trên máy chủ.
// Tin nhắn của mỗi người là một list; chỉ mục theo thời gian hoạt động là sorted set để admin xem danh sách.
import { randomUUID } from "node:crypto";
import { isPtMessage, type PtMessage, type PtSender } from "../pt-chat/thread";
import { kv } from "./kv";

const MAX_STORED = 200;
const msgKey = (email: string) => `gc:ptchat:m:${email}`;
const INDEX = "gc:ptchat:idx";
const lastKey = (email: string) => `gc:ptchat:last:${email}`;

export async function listMessages(email: string): Promise<PtMessage[]> {
  const raw = await kv(["LRANGE", msgKey(email), 0, -1]);
  if (!Array.isArray(raw)) return [];
  const out: PtMessage[] = [];
  for (const item of raw) {
    try {
      const parsed: unknown = JSON.parse(String(item));
      if (isPtMessage(parsed)) out.push(parsed);
    } catch {
      // bỏ qua bản ghi hỏng, không làm hỏng cả cuộc trò chuyện
    }
  }
  return out;
}

export async function appendMessage(email: string, from: PtSender, body: string, nowMs: number): Promise<PtMessage> {
  const msg: PtMessage = { id: randomUUID(), from, body, at: new Date(nowMs).toISOString() };
  await kv(["RPUSH", msgKey(email), JSON.stringify(msg)]);
  await kv(["LTRIM", msgKey(email), -MAX_STORED, -1]);
  await kv(["ZADD", INDEX, nowMs, email]);
  return msg;
}

/** Danh sách người đã nhắn, mới hoạt động nhất trước. */
export async function listThreadEmails(limit: number): Promise<{ email: string; lastAt: number }[]> {
  const raw = await kv(["ZREVRANGE", INDEX, 0, limit - 1, "WITHSCORES"]);
  if (!Array.isArray(raw)) return [];
  const out: { email: string; lastAt: number }[] = [];
  for (let i = 0; i + 1 < raw.length; i += 2) out.push({ email: String(raw[i]), lastAt: Number(raw[i + 1]) });
  return out;
}

export async function lastSentAt(email: string): Promise<number | null> {
  const raw = await kv(["GET", lastKey(email)]);
  const n = typeof raw === "string" ? Number(raw) : NaN;
  return Number.isFinite(n) ? n : null;
}

export async function setLastSentAt(email: string, ms: number): Promise<void> {
  await kv(["SET", lastKey(email), String(ms)]);
}
