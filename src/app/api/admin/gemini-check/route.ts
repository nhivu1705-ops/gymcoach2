import { NextResponse } from "next/server";
import { checkModel, modelCandidates } from "@/lib/coach-chat/gemini-text";
import { isAdminRequest } from "@/lib/server/admin-auth";

// Kiểm tra key và từng model đang dùng cho chat. Mỗi lần bấm tốn vài lượt gọi Gemini.
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Cần đăng nhập quản trị." }, { status: 401 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Chưa có GEMINI_API_KEY trên Vercel." }, { status: 503 });
  const results = [];
  for (const model of modelCandidates()) results.push(await checkModel(apiKey, model));
  return NextResponse.json({ results });
}
