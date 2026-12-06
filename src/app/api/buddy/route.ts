import { NextResponse } from "next/server";
import { BUDDY_AREA_MAX } from "@/lib/buddy/match";
import { GOALS, type Goal } from "@/lib/session/plan";
import type { FitnessLevel } from "@/lib/onboarding/onboarding";
import { pairsOf, getProfile, rankedFor, readInbox, saveProfile } from "@/lib/server/buddy";
import { getAccount } from "@/lib/server/accounts";
import { sessionEmail } from "@/lib/server/session";

const LEVELS: readonly FitnessLevel[] = ["beginner", "intermediate", "advanced"];

// Hồ sơ và danh sách gợi ý của chính người đăng nhập.
export async function GET(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  try {
    const profile = await getProfile(email);
    const [suggestions, inbox, pairs] = await Promise.all([
      profile?.optIn ? rankedFor(email, profile) : Promise.resolve([]),
      readInbox(email),
      pairsOf(email),
    ]);
    const names = new Map(pairs.map((p) => [p.email, p.name]));
    const inboxNamed = await Promise.all(
      inbox.map(async (r) => ({ ...r, name: names.get(r.from) ?? (await getAccount(r.from))?.name ?? "Người tập" })),
    );
    return NextResponse.json({ profile, suggestions, inbox: inboxNamed, pairs }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Không tải được dữ liệu." }, { status: 502 });
  }
}

// Lưu hồ sơ: bật hoặc tắt tham gia, mục tiêu, trình độ và khu vực chung chung.
export async function PUT(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  const goal = body.goal as Goal;
  const level = body.level as FitnessLevel;
  const area = typeof body.area === "string" ? body.area.trim().replace(/\s+/g, " ") : "";
  if (typeof body.optIn !== "boolean") return NextResponse.json({ error: "Thiếu trạng thái tham gia." }, { status: 400 });
  if (!(goal in GOALS) || !LEVELS.includes(level)) return NextResponse.json({ error: "Mục tiêu hoặc trình độ không hợp lệ." }, { status: 400 });
  if (area.length > BUDDY_AREA_MAX) return NextResponse.json({ error: `Khu vực tối đa ${BUDDY_AREA_MAX} ký tự.` }, { status: 400 });
  if (body.optIn && area.length === 0) return NextResponse.json({ error: "Nhập khu vực để tìm bạn gần bạn." }, { status: 400 });
  try {
    await saveProfile(email, { optIn: body.optIn, goal, level, area, updatedAt: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Không lưu được hồ sơ." }, { status: 502 });
  }
}
