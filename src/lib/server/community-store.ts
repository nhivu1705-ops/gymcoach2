// Kho hỏi đáp cộng đồng trên Upstash. Chỉ dùng trên máy chủ.
// Mỗi câu hỏi là một khóa JSON; chỉ mục theo thời gian là một sorted set để lấy danh sách mới nhất.
import { createHash } from "node:crypto";
import type { Question } from "../community/qa";
import { kv } from "./kv";

const INDEX = "gc:qa:idx";
const qKey = (id: string) => `gc:qa:q:${id}`;
const lastKey = (email: string) => `gc:qa:last:${email}`;

export function reporterHash(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 32);
}

function parseQuestion(raw: unknown): Question | null {
  if (typeof raw !== "string") return null;
  try {
    const q = JSON.parse(raw) as Question;
    return typeof q?.id === "string" ? q : null;
  } catch {
    return null;
  }
}

/** Danh sách câu hỏi mới nhất, đã loại bài bị ẩn. */
export async function listQuestions(limit: number): Promise<Question[]> {
  const ids = await kv(["ZREVRANGE", INDEX, 0, limit * 2 - 1]);
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const raws = await kv(["MGET", ...ids.map((id) => qKey(String(id)))]);
  const list = Array.isArray(raws) ? raws.map(parseQuestion) : [];
  return list.filter((q): q is Question => q !== null && !q.hidden).slice(0, limit);
}

export async function getQuestion(id: string): Promise<Question | null> {
  return parseQuestion(await kv(["GET", qKey(id)]));
}

export async function createQuestion(q: Question, scoreMs: number): Promise<void> {
  await kv(["SET", qKey(q.id), JSON.stringify(q), "NX"]);
  await kv(["ZADD", INDEX, scoreMs, q.id]);
}

export async function saveQuestion(q: Question): Promise<void> {
  await kv(["SET", qKey(q.id), JSON.stringify(q)]);
}

export async function lastPostAt(email: string): Promise<number | null> {
  const raw = await kv(["GET", lastKey(email)]);
  const n = typeof raw === "string" ? Number(raw) : NaN;
  return Number.isFinite(n) ? n : null;
}

export async function setLastPostAt(email: string, ms: number): Promise<void> {
  await kv(["SET", lastKey(email), String(ms)]);
}

/** Tất cả câu hỏi kể cả bài bị ẩn, dùng cho hàng chờ kiểm duyệt của admin. */
export async function listAllQuestions(limit: number): Promise<Question[]> {
  const ids = await kv(["ZREVRANGE", INDEX, 0, limit - 1]);
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const raws = await kv(["MGET", ...ids.map((id) => qKey(String(id)))]);
  return (Array.isArray(raws) ? raws.map(parseQuestion) : []).filter((q): q is Question => q !== null);
}

export async function deleteQuestion(id: string): Promise<void> {
  await kv(["DEL", qKey(id)]);
  await kv(["ZREM", INDEX, id]);
}
