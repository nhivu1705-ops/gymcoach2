import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { getAccount, getUserData, listEmails } from "@/lib/server/accounts";
import { kv, kvReady } from "@/lib/server/kv";
import { dayKey } from "@/lib/server/flags";
import { summarizeUserData } from "@/lib/admin/user-summary";
import { lastDays, type DayStat } from "@/lib/admin/stats";
import { buildInsights, type InsightUser } from "@/lib/admin/insights";

const DAY_MS = 86400000;
const TTL_MS = 5 * 60 * 1000;
// Bộ nhớ tạm theo instance: số liệu tổng hợp đọc nhiều khoá, nên giữ 5 phút để không đọc lại mỗi lần mở trang.
let cached: { at: number; body: unknown } | null = null;

function fieldsOf(raw: unknown): Record<string, string> {
  if (!Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (let i = 0; i + 1 < raw.length; i += 2) out[String(raw[i])] = String(raw[i + 1]);
  return out;
}

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Cần đăng nhập quản trị." }, { status: 401 });
  if (cached && Date.now() - cached.at < TTL_MS) return NextResponse.json(cached.body, { headers: { "Cache-Control": "no-store" } });
  if (!kvReady()) return NextResponse.json({ kvReady: false });
  try {
    const now = Date.now();
    const todayKey = dayKey(new Date(now));
    const byDate: Record<string, Record<string, number>> = {};
    for (let i = 0; i < 14; i++) {
      const key = dayKey(new Date(now - i * DAY_MS));
      const row = fieldsOf(await kv(["HGETALL", `gc:day:${key}`]));
      byDate[key] = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, Number(v)]));
    }
    const days: DayStat[] = lastDays(byDate, todayKey, 14);
    const emails = await listEmails();
    const users: InsightUser[] = await Promise.all(
      emails.map(async (email) => {
        const acc = await getAccount(email);
        const raw = await getUserData(email);
        const data = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
        const s = summarizeUserData(data);
        return {
          verified: acc?.verified !== false,
          hasOnboarding: s.hasOnboarding,
          sessions: s.sessions,
          lastSession: s.lastSession,
          goal: s.goal,
          level: s.level,
          daysPerWeek: s.daysPerWeek,
          injuries: s.injuries,
        };
      }),
    );
    const body = { kvReady: true, updatedAt: new Date(now).toISOString(), ...buildInsights(users, days, now) };
    cached = { at: now, body };
    return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Không đọc được số liệu tổng hợp." }, { status: 502 });
  }
}
