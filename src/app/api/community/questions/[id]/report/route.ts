import { NextResponse } from "next/server";
import { reportQuestion } from "@/lib/community/qa";
import { getQuestion, reporterHash, saveQuestion } from "@/lib/server/community-store";
import { sessionEmail } from "@/lib/server/session";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Cần đăng nhập để báo cáo." }, { status: 401 });
  const { id } = await ctx.params;
  try {
    const q = await getQuestion(id);
    if (!q) return NextResponse.json({ error: "Không tìm thấy câu hỏi." }, { status: 404 });
    const next = reportQuestion(q, reporterHash(email));
    if (next !== q) await saveQuestion(next);
    return NextResponse.json({ ok: true, hidden: next.hidden });
  } catch {
    return NextResponse.json({ error: "Không gửi được báo cáo." }, { status: 502 });
  }
}
