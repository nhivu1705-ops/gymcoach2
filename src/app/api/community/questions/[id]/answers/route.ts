import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { addAnswer, checkAnswerInput, isVisible } from "@/lib/community/qa";
import { getAccount, isAdminEmail } from "@/lib/server/accounts";
import { getQuestion, saveQuestion } from "@/lib/server/community-store";
import { sessionEmail } from "@/lib/server/session";
import { apiError } from "@/lib/server/api-error";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const email = sessionEmail(req);
  if (!email) return apiError("cm.e.answerAuth", 401);
  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("adm.e.badFormat", 400);
  }
  const checked = checkAnswerInput(body);
  if (!checked.ok) return apiError(checked.key, 400, checked.vars);
  try {
    const q = await getQuestion(id);
    if (!q || !isVisible(q)) return apiError("adm.e.questionNotFound", 404);
    const name = isAdminEmail(email) ? "Quản trị viên" : (await getAccount(email))?.name || "Thành viên";
    const next = addAnswer(q, { id: randomUUID(), authorName: name, body: checked.value.body, createdAt: new Date().toISOString(), helpful: 0 });
    if (next === q) return apiError("cm.e.full", 409);
    await saveQuestion(next);
    return NextResponse.json({ question: next }, { status: 201 });
  } catch {
    return apiError("cm.e.answerFail", 502);
  }
}
