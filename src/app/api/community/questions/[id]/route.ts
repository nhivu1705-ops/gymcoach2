import { NextResponse } from "next/server";
import { isVisible } from "@/lib/community/qa";
import { getQuestion } from "@/lib/server/community-store";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const q = await getQuestion(id);
    if (!q || !isVisible(q)) return NextResponse.json({ error: "Không tìm thấy câu hỏi." }, { status: 404 });
    return NextResponse.json({ question: q }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Không tải được câu hỏi." }, { status: 502 });
  }
}
