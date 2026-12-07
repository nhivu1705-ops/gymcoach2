import { NextResponse } from "next/server";
import { buildSystemPrompt, parseChatRequest } from "@/lib/coach-chat/context";
import { normalizeVi } from "@/lib/coach-chat/auto-reply";
import { createTextClient, geminiErrorMessage } from "@/lib/coach-chat/gemini-text";
import { kv, kvReady } from "@/lib/server/kv";
import { loadFlags } from "@/lib/server/flags";
import { sessionEmail } from "@/lib/server/session";
import { hitRateLimit } from "@/lib/server/rate-limit";
import { ANON_CHAT_DAILY_LIMIT, USER_CHAT_DAILY_LIMIT, clientAddress, rateKey } from "@/lib/rate-limit/limit";
import { buildKnowledgeBlock } from "@/lib/coach-chat/pt-knowledge";
import { renderSafetyReply, screenMessage } from "@/lib/safety/screen";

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
  // Admin có thể tắt chat khi cần tiết kiệm hạn mức, không cần deploy lại
  if (!(await loadFlags()).chatEnabled) {
    return NextResponse.json({ error: "Chat với PT đang tạm tắt. Thử lại sau." }, { status: 503 });
  }
  // Chặn lạm dụng hạn mức Gemini: khách tính theo IP, người đăng nhập tính theo tài khoản
  const email = sessionEmail(req);
  const who = email ? `user:${email}` : `ip:${clientAddress(req.headers.get("x-forwarded-for"), req.headers.get("x-real-ip"))}`;
  const limit = email ? USER_CHAT_DAILY_LIMIT : ANON_CHAT_DAILY_LIMIT;
  const dayKey = new Date().toISOString().slice(0, 10);
  if (!(await hitRateLimit(rateKey("chat", who, dayKey), limit))) {
    return NextResponse.json({ error: "Hôm nay bạn đã hết lượt chat với PT. Thử lại vào ngày mai." }, { status: 429 });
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
  // Trình duyệt gửi ngôn ngữ đang chọn để AI trả lời cùng ngôn ngữ; không gửi thì mặc định tiếng Việt
  const lang = (body as { lang?: unknown }).lang === "en" ? "en" : "vi";

  // Dấu hiệu nguy hiểm hoặc yêu cầu chẩn đoán: trả mẫu cố định, không để AI tự trả lời.
  // Kiểm tra trước khi cần khoá API để người dùng luôn nhận được hướng dẫn an toàn.
  const level = lastUser ? screenMessage(lastUser) : null;
  if (level) {
    await track("chats");
    return NextResponse.json({ reply: renderSafetyReply(level), safety: level });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    await track("errors");
    return NextResponse.json(
      { error: "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Thêm biến này trong Vercel rồi Redeploy." },
      { status: 503 },
    );
  }

  try {
    const reply = await createTextClient(apiKey).reply({
      // Ngữ cảnh người dùng trước, kiến thức PT và danh mục bài sau. Ghép ở đây để không kéo dữ liệu bài tập xuống trình duyệt.
      system: `${buildSystemPrompt(parsed.context, lang)}\n\n${buildKnowledgeBlock()}`,
      messages: parsed.messages,
    });
    if (!reply.trim()) {
      await track("errors");
      return NextResponse.json({ error: "AI chưa trả lời được, thử lại sau." }, { status: 502 });
    }
    await track("chats", lastUser);
    return NextResponse.json({ reply });
  } catch (err) {
    await track("errors");
    const info = geminiErrorMessage(err);
    // Ghi mã lỗi vào Runtime Logs để kiểm tra; không ghi khoá API
    console.error("gemini-failed", info.status ?? "network", (err as Error)?.message?.slice(0, 160));
    return NextResponse.json({ error: info.message }, { status: 502 });
  }
}
