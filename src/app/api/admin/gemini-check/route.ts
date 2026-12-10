import { NextResponse } from "next/server";
import { checkModel, modelCandidates } from "@/lib/coach-chat/gemini-text";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { adminError } from "@/lib/server/admin-error";

// Kiểm tra key và từng model đang dùng cho chat. Mỗi lần bấm tốn vài lượt gọi Gemini.
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return adminError("adm.e.auth", 401);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return adminError("adm.e.noGeminiKey", 503);
  const results = [];
  for (const model of modelCandidates()) results.push(await checkModel(apiKey, model));
  return NextResponse.json({ results });
}
