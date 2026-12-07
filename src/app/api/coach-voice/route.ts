import { NextResponse } from "next/server";
import { sessionEmail } from "@/lib/server/session";
import { hitRateLimit } from "@/lib/server/rate-limit";
import { clientAddress, rateKey } from "@/lib/rate-limit/limit";
import { synthesizeSpeech } from "@/lib/server/tts";
import { SPEECH_MAX_CHARS } from "@/lib/voice/tip";

// Mỗi lượt đọc là một lần gọi Gemini, nên có hạn mức riêng theo ngày
const VOICE_ANON_LIMIT = 200;
const VOICE_USER_LIMIT = 1000;

export async function POST(req: Request) {
  const email = sessionEmail(req);
  const who = email ? `user:${email}` : `ip:${clientAddress(req.headers.get("x-forwarded-for"), req.headers.get("x-real-ip"))}`;
  const dayKey = new Date().toISOString().slice(0, 10);
  if (!(await hitRateLimit(rateKey("voice", who, dayKey), email ? VOICE_USER_LIMIT : VOICE_ANON_LIMIT))) {
    return NextResponse.json({ error: "Hôm nay đã hết lượt đọc giọng nói." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không đúng định dạng JSON." }, { status: 400 });
  }
  const text = typeof (body as { text?: unknown })?.text === "string" ? (body as { text: string }).text.trim() : "";
  if (!text || text.length > SPEECH_MAX_CHARS) {
    return NextResponse.json({ error: "Nội dung đọc trống hoặc quá dài." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Chưa cấu hình GEMINI_API_KEY." }, { status: 503 });

  try {
    const wav = await synthesizeSpeech(apiKey, text);
    return new Response(new Uint8Array(wav), { headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" } });
  } catch (err) {
    // Chỉ ghi tên lỗi, không ghi nội dung hay khoá
    console.error("tts-failed", (err as Error)?.name ?? "unknown");
    return NextResponse.json({ error: "Không đọc được giọng nói lúc này." }, { status: 502 });
  }
}
