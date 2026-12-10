import { NextResponse } from "next/server";
import { getAccount, getUserData } from "@/lib/server/accounts";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { summarizeUserData } from "@/lib/admin/user-summary";
import { summarizeRecent } from "@/lib/coach-chat/context";
import { normalizeEmail } from "@/lib/auth/auth";
import type { SessionRecord } from "@/lib/progress/history";
import { adminError } from "@/lib/server/admin-error";

// Chi tiết một người dùng cho admin: tóm tắt, các buổi gần nhất, mục tiêu. Không trả mật khẩu.
export async function GET(req: Request, ctx: { params: Promise<{ email: string }> }) {
  if (!isAdminRequest(req)) return adminError("adm.e.auth", 401);
  const { email: raw } = await ctx.params;
  const email = normalizeEmail(decodeURIComponent(raw));
  try {
    const acc = await getAccount(email);
    if (!acc) return adminError("adm.e.userNotFound", 404);
    const dataRaw = await getUserData(email);
    const data = dataRaw ? (JSON.parse(dataRaw) as Record<string, unknown>) : {};
    const history = Array.isArray(data.history) ? (data.history as SessionRecord[]) : [];
    const goals = data.exerciseGoals && typeof data.exerciseGoals === "object" ? data.exerciseGoals : {};
    return NextResponse.json({
      email,
      name: acc.name,
      createdAt: acc.createdAt,
      verified: acc.verified !== false,
      summary: summarizeUserData(data),
      recent: summarizeRecent(history, 10),
      goals,
    });
  } catch {
    return adminError("adm.e.readUser", 502);
  }
}
