import { NextResponse } from "next/server";
import { applyModeration, isModerationAction, moderationQueue } from "@/lib/community/moderation";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { deleteQuestion, getQuestion, listAllQuestions, saveQuestion } from "@/lib/server/community-store";
import { adminError } from "@/lib/server/admin-error";

// Hàng chờ kiểm duyệt: bài có báo cáo hoặc đang bị ẩn. Chỉ admin.
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return adminError("adm.e.auth", 401);
  try {
    const all = await listAllQuestions(200);
    return NextResponse.json({ queue: moderationQueue(all), total: all.length }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return adminError("adm.e.readQueue", 502);
  }
}

// Xử lý một bài: ẩn, hiện lại, xóa báo cáo, hoặc xóa hẳn
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return adminError("adm.e.auth", 401);
  let body: { id?: unknown; action?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return adminError("adm.e.badFormat", 400);
  }
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return adminError("adm.e.missingId", 400);
  try {
    if (body.action === "delete") {
      await deleteQuestion(id);
      return NextResponse.json({ ok: true, deleted: true });
    }
    if (!isModerationAction(body.action)) return adminError("adm.e.badAction", 400);
    const q = await getQuestion(id);
    if (!q) return adminError("adm.e.questionNotFound", 404);
    const next = applyModeration(q, body.action);
    await saveQuestion(next);
    return NextResponse.json({ ok: true, question: next });
  } catch {
    return adminError("adm.saveFail", 502);
  }
}
