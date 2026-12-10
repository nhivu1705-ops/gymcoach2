import { NextResponse } from "next/server";
import { isVisible } from "@/lib/community/qa";
import { getQuestion } from "@/lib/server/community-store";
import { apiError } from "@/lib/server/api-error";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const q = await getQuestion(id);
    if (!q || !isVisible(q)) return apiError("adm.e.questionNotFound", 404);
    return NextResponse.json({ question: q }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return apiError("cm.e.loadQ", 502);
  }
}
