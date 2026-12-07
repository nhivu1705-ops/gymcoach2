import { NextResponse } from "next/server";
import { analyzeFoodImage } from "@/lib/nutrition/gemini";
import { createGeminiClient } from "@/lib/nutrition/gemini-client";
import { photoLimitReached } from "@/lib/admin/flags";
import { loadFlags } from "@/lib/server/flags";
import { sessionEmail } from "@/lib/server/session";
import { bumpUserPhotoCount, trackDay } from "@/lib/server/track";

// Khoá API chỉ đọc trên máy chủ. Trình duyệt không bao giờ thấy GEMINI_API_KEY.

export async function POST(req: Request) {
  const started = Date.now();
  const flags = await loadFlags();
  if (!flags.photoEnabled) {
    return NextResponse.json(
      { error: "Tính năng chụp ảnh đang tạm tắt. Bạn vẫn có thể nhập món bằng tay." },
      { status: 503 },
    );
  }

  // Khách chưa đăng nhập không được dùng: không có danh tính thì không giới hạn được, dễ bị spam đốt quota
  const email = sessionEmail(req);
  if (!email) {
    return NextResponse.json({ error: "Đăng nhập để dùng chụp ảnh tính calo. Bạn vẫn có thể nhập món bằng tay." }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    await trackDay({ photos: 1, photoErrors: 1 });
    return NextResponse.json(
      {
        error:
          "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Trên Vercel: Settings → Environment Variables, thêm GEMINI_API_KEY. Khi chạy local: tạo file .env.local (xem .env.example).",
      },
      { status: 503 },
    );
  }

  // Giới hạn số ảnh mỗi người trong ngày
  if (flags.photoDailyLimit > 0) {
    const used = await bumpUserPhotoCount(email);
    if (used !== null && photoLimitReached(used, flags.photoDailyLimit)) {
      return NextResponse.json(
        { error: `Bạn đã dùng hết ${flags.photoDailyLimit} lượt chụp ảnh hôm nay. Thử lại vào ngày mai hoặc nhập món bằng tay.` },
        { status: 429 },
      );
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    await trackDay({ photos: 1, photoErrors: 1 });
    return NextResponse.json({ error: "Dữ liệu gửi lên không đúng định dạng JSON." }, { status: 400 });
  }
  const obj = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};

  const result = await analyzeFoodImage(createGeminiClient(apiKey), {
    imageBase64: obj.imageBase64,
    mimeType: obj.mimeType,
    lang: obj.lang,
  });
  await trackDay({ photos: 1, photoMs: Date.now() - started, ...(result.ok ? {} : { photoErrors: 1 }) });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.value);
}
