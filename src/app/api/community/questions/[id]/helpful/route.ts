import { NextResponse } from "next/server";
import { isVisible, markHelpful } from "@/lib/community/qa";
import { getQuestion, saveQuestion } from "@/lib/server/community-store";
import { sessionEmail } from "@/lib/server/session";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!sessionEmail(req)) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  const { id } = await ctx.params;
  let answerId = "";
  try {
    const body = (await req.json()) as { answerId?: unknown };
    answerId = typeof body.answerId === "string" ? body.answerId : "";
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  try {
    const q = await getQuestion(id);
    if (!q || !isVisible(q) || !q.answers.some((a) => a.id === answerId)) {
      return NextResponse.json({ error: "Không tìm thấy câu trả lời." }, { status: 404 });
    }
    const next = markHelpful(q, answerId);
    await saveQuestion(next);
    return NextResponse.json({ question: next });
  } catch {
    return NextResponse.json({ error: "Không lưu được." }, { status: 502 });
  }
}
