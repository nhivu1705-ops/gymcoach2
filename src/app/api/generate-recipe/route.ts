import { NextResponse } from "next/server";
import { generateRecipe } from "@/lib/nutrition/dish-recipe";
import { createGeminiTextClient } from "@/lib/nutrition/gemini-client";
import { MODEL_ID } from "@/lib/nutrition/gemini";
import { sessionEmail } from "@/lib/server/session";
import { hitRateLimit } from "@/lib/server/rate-limit";
import { rateKey } from "@/lib/rate-limit/limit";

// Khoá API chỉ đọc trên máy chủ. Chỉ người đăng nhập được dùng, để giới hạn lượt gọi theo tài khoản.
export const DISH_RECIPE_DAILY_LIMIT = 30;

export async function POST(req: Request) {
  const email = sessionEmail(req);
  if (!email) {
    return NextResponse.json({ error: "Đăng nhập để dùng ước lượng công thức." }, { status: 401 });
  }

  const dayKey = new Date().toISOString().slice(0, 10);
  if (!(await hitRateLimit(rateKey("recipe", `user:${email}`, dayKey), DISH_RECIPE_DAILY_LIMIT))) {
    return NextResponse.json({ error: "Hôm nay bạn đã hết lượt ước lượng món. Thử lại vào ngày mai." }, { status: 429 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Chưa cấu hình khoá AI trên máy chủ." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không đúng định dạng JSON." }, { status: 400 });
  }
  const obj = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};

  const result = await generateRecipe(createGeminiTextClient(apiKey), { name: obj.name, lang: obj.lang }, MODEL_ID);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.value);
}
