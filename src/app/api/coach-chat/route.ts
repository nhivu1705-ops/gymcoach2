import { NextResponse } from "next/server";
import { buildSystemPrompt, parseChatRequest } from "@/lib/coach-chat/context";
import { normalizeVi } from "@/lib/coach-chat/auto-reply";
import { createTextClient } from "@/lib/coach-chat/gemini-text";
import { kv, kvReady } from "@/lib/server/kv";

// Khoá API chỉ đọc trên máy chủ. Trình duyệt chỉ gửi tin nhắn và ngữ cảnh đã tóm tắt.

// Ghi số liệu ẩn danh: đếm lượt và câu hỏi đã chuẩn hoá. Không ghi mã người dùng. Lỗi ghi không được làm hỏng chat.
async function track(kind: "chats" | "errors", question?: string) {
  if (!kvReady()) return;
  try {
    const day = new Date().toISOString().slice(0, 10);
    await kv(["HINCRBY", `gc:day:${day}`, kind, 1]);
    if (question) {
      const key = normalizeVi(question).slice(0, 80);
      if (key) await kv(["HINCRBY", "gc:q", key, 1]);
    }
  } catch {
    /* bỏ qua */
  }
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    await track("errors");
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

  const lastUser = parsed.messages[parsed.messages.length - 1]?.text;
  try {
    const reply = await createTextClient(apiKey).reply({
      system: buildSystemPrompt(parsed.context),
      messages: parsed.messages,
    });
    if (!reply.trim()) {
      await track("errors");
      return NextResponse.json({ error: "AI chưa trả lời được, thử lại sau." }, { status: 502 });
    }
    await track("chats", lastUser);
    return NextResponse.json({ reply });
  } catch {
    await track("errors");
    return NextResponse.json({ error: "Không kết nối được tới AI. Kiểm tra mạng rồi thử lại." }, { status: 502 });
  }
}
