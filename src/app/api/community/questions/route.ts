import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { canPost, checkQuestionInput, newQuestion } from "@/lib/community/qa";
import { getAccount, isAdminEmail } from "@/lib/server/accounts";
import { createQuestion, lastPostAt, listQuestions, setLastPostAt } from "@/lib/server/community-store";
import { sessionEmail } from "@/lib/server/session";

const POST_COOLDOWN_MS = 60_000;

// Danh sách câu hỏi mới nhất, ai cũng đọc được
export async function GET() {
  try {
    const questions = await listQuestions(30);
    return NextResponse.json({ questions }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Không tải được câu hỏi." }, { status: 502 });
  }
}

// Đặt câu hỏi: cần đăng nhập, có giới hạn tần suất và kiểm tra thông tin cá nhân
export async function POST(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Cần đăng nhập để đặt câu hỏi." }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  const checked = checkQuestionInput(body);
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
  try {
    const now = Date.now();
    if (!canPost(await lastPostAt(email), now, POST_COOLDOWN_MS)) {
      return NextResponse.json({ error: "Đợi một phút rồi đăng tiếp nhé." }, { status: 429 });
    }
    const name = isAdminEmail(email) ? "Quản trị viên" : (await getAccount(email))?.name || "Thành viên";
    const q = newQuestion(randomUUID(), name, checked.value, new Date(now).toISOString());
    await createQuestion(q, now);
    await setLastPostAt(email, now);
    return NextResponse.json({ question: q }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không đăng được câu hỏi." }, { status: 502 });
  }
}
