import { NextResponse } from "next/server";
import { countActive } from "@/lib/admin/flags";
import { lastDays, topQuestions } from "@/lib/admin/stats";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { loadFlags, dayKey } from "@/lib/server/flags";
import { kv, kvReady } from "@/lib/server/kv";
import { getAccount, listEmails } from "@/lib/server/accounts";
import { growthSeries, newInMonth, returningPct, sumDays } from "@/lib/admin/growth";

const DAY_MS = 86400000;

function fieldsOf(raw: unknown): Record<string, string> {
  if (!Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (let i = 0; i + 1 < raw.length; i += 2) out[String(raw[i])] = String(raw[i + 1]);
  return out;
}

async function activeMembers(key: string): Promise<string[]> {
  const raw = await kv(["SMEMBERS", key]);
  return Array.isArray(raw) ? raw.map(String) : [];
}

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  const flags = await loadFlags();
  if (!kvReady()) return NextResponse.json({ kvReady: false, top: [], days: [], flags, users: 0, dau: 0, wau: 0 });
  try {
    const now = Date.now();
    const todayKey = dayKey(new Date(now));
    const questions = fieldsOf(await kv(["HGETALL", "gc:q"]));
    const byDate: Record<string, Record<string, number>> = {};
    for (let i = 0; i < 14; i++) {
      const key = dayKey(new Date(now - i * DAY_MS));
      const row = fieldsOf(await kv(["HGETALL", `gc:day:${key}`]));
      byDate[key] = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, Number(v)]));
    }
    // Người dùng hoạt động: DAU là hôm nay, WAU là 7 ngày gần nhất, mỗi người đếm một lần
    const weekKeys = Array.from({ length: 7 }, (_, i) => dayKey(new Date(now - i * DAY_MS)));
    const weekLists = await Promise.all(weekKeys.map((k) => activeMembers(`gc:active:${k}`)));
    const emails = await listEmails();
    const accounts = (await Promise.all(emails.map((e) => getAccount(e)))).filter((a): a is NonNullable<typeof a> => a !== null);
    const createdKeys = accounts.map((a) => dayKey(new Date(a.createdAt)));
    const users = emails.length;
    const days14 = lastDays(byDate, todayKey, 14);
    return NextResponse.json({
      kvReady: true,
      top: topQuestions(Object.fromEntries(Object.entries(questions).map(([k, v]) => [k, Number(v)]))),
      days: days14,
      flags,
      users,
      dau: countActive([weekLists[0]]),
      wau: countActive(weekLists),
      signupsMonth: newInMonth(createdKeys, todayKey),
      growth: growthSeries(createdKeys, todayKey, 7),
      returningPct: returningPct(weekLists[0], weekLists.slice(1)),
      totals14: sumDays(days14),
    });
  } catch {
    return NextResponse.json({ error: "Không đọc được thống kê." }, { status: 502 });
  }
}
