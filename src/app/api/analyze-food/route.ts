import { NextResponse } from "next/server";
import { analyzeFoodImage } from "@/lib/nutrition/gemini";
import { createGeminiClient } from "@/lib/nutrition/gemini-client";

// Khoá API chỉ đọc trên máy chủ. Trình duyệt không bao giờ thấy GEMINI_API_KEY.

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Trên Vercel: Settings → Environment Variables, thêm GEMINI_API_KEY. Khi chạy local: tạo file .env.local (xem .env.example).",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không đúng định dạng JSON." }, { status: 400 });
  }
  const obj = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};

  const result = await analyzeFoodImage(createGeminiClient(apiKey), {
    imageBase64: obj.imageBase64,
    mimeType: obj.mimeType,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.value);
}
