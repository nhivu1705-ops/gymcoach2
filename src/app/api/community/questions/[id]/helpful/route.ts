import { NextResponse } from "next/server";
import { isVisible, markHelpful } from "@/lib/community/qa";
import { getQuestion, saveQuestion } from "@/lib/server/community-store";
import { sessionEmail } from "@/lib/server/session";
import { apiError } from "@/lib/server/api-error";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!sessionEmail(req)) return apiError("api.e.auth", 401);
  const { id } = await ctx.params;
  let answerId = "";
  try {
    const body = (await req.json()) as { answerId?: unknown };
    answerId = typeof body.answerId === "string" ? body.answerId : "";
  } catch {
    return apiError("adm.e.badFormat", 400);
  }
  try {
    const q = await getQuestion(id);
    if (!q || !isVisible(q) || !q.answers.some((a) => a.id === answerId)) {
      return apiError("cm.e.answerNotFound", 404);
    }
    const next = markHelpful(q, answerId);
    await saveQuestion(next);
    return NextResponse.json({ question: next });
  } catch {
    return apiError("adm.saveFail", 502);
  }
}
