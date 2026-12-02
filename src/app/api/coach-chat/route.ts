import { NextResponse } from "next/server";
import { buildSystemPrompt, parseChatRequest } from "@/lib/coach-chat/context";
import { createTextClient } from "@/lib/coach-chat/gemini-text";

// Khoá API chỉ đọc trên máy chủ. Trình duyệt chỉ gửi tin nhắn và ngữ cảnh đã tóm tắt.
export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Thêm biến này trong Vercel rồi Redeploy." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không đúng định dạng JSON." }, { status: 400 });
  }
  const parsed = parseChatRequest(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const reply = await createTextClient(apiKey).reply({
      system: buildSystemPrompt(parsed.context),
      messages: parsed.messages,
    });
    if (!reply.trim()) return NextResponse.json({ error: "AI chưa trả lời được, thử lại sau." }, { status: 502 });
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "Không kết nối được tới AI. Kiểm tra mạng rồi thử lại." }, { status: 502 });
  }
}
