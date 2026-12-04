import { NextResponse } from "next/server";
import { lastDays, topQuestions } from "@/lib/admin/stats";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { kv, kvReady } from "@/lib/server/kv";

const DAY_MS = 86400000;

function fieldsOf(raw: unknown): Record<string, string> {
  if (!Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (let i = 0; i + 1 < raw.length; i += 2) out[String(raw[i])] = String(raw[i + 1]);
  return out;
}

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  if (!kvReady()) return NextResponse.json({ kvReady: false, top: [], days: [] });
  try {
    const now = Date.now();
    const todayKey = new Date(now).toISOString().slice(0, 10);
    const questions = fieldsOf(await kv(["HGETALL", "gc:q"]));
    const byDate: Record<string, { chats?: number; errors?: number }> = {};
    for (let i = 0; i < 14; i++) {
      const key = new Date(now - i * DAY_MS).toISOString().slice(0, 10);
      const row = fieldsOf(await kv(["HGETALL", `gc:day:${key}`]));
      byDate[key] = { chats: Number(row.chats ?? 0), errors: Number(row.errors ?? 0) };
    }
    return NextResponse.json({
      kvReady: true,
      top: topQuestions(Object.fromEntries(Object.entries(questions).map(([k, v]) => [k, Number(v)]))),
      days: lastDays(byDate, todayKey, 14),
    });
  } catch {
    return NextResponse.json({ error: "Không đọc được thống kê." }, { status: 502 });
  }
}
