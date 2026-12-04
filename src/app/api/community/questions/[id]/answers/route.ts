import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { addAnswer, checkAnswerInput, isVisible } from "@/lib/community/qa";
import { getAccount, isAdminEmail } from "@/lib/server/accounts";
import { getQuestion, saveQuestion } from "@/lib/server/community-store";
import { sessionEmail } from "@/lib/server/session";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Cần đăng nhập để trả lời." }, { status: 401 });
  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  const checked = checkAnswerInput(body);
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
  try {
    const q = await getQuestion(id);
    if (!q || !isVisible(q)) return NextResponse.json({ error: "Không tìm thấy câu hỏi." }, { status: 404 });
    const name = isAdminEmail(email) ? "Quản trị viên" : (await getAccount(email))?.name || "Thành viên";
    const next = addAnswer(q, { id: randomUUID(), authorName: name, body: checked.value.body, createdAt: new Date().toISOString(), helpful: 0 });
    if (next === q) return NextResponse.json({ error: "Câu hỏi này đã đủ câu trả lời." }, { status: 409 });
    await saveQuestion(next);
    return NextResponse.json({ question: next }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không lưu được câu trả lời." }, { status: 502 });
  }
}
