import { NextResponse } from "next/server";
import { sessionEmail } from "@/lib/server/session";
import { hitRateLimit } from "@/lib/server/rate-limit";
import { clientAddress, rateKey } from "@/lib/rate-limit/limit";
import { createTextClient } from "@/lib/coach-chat/gemini-text";
import { buildLiveInput, LIVE_SYSTEM, liveSpeech } from "@/lib/voice/live-cue";
import { parseLiveFacts } from "@/lib/voice/live-facts";

const LIVE_ANON_LIMIT = 300;
const LIVE_USER_LIMIT = 1500;

export async function POST(req: Request) {
  const email = sessionEmail(req);
  const who = email ? `user:${email}` : `ip:${clientAddress(req.headers.get("x-forwarded-for"), req.headers.get("x-real-ip"))}`;
  const dayKey = new Date().toISOString().slice(0, 10);
  if (!(await hitRateLimit(rateKey("live", who, dayKey), email ? LIVE_USER_LIMIT : LIVE_ANON_LIMIT))) {
    return NextResponse.json({ error: "Hôm nay đã hết lượt nhắc của AI." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không đúng định dạng JSON." }, { status: 400 });
  }
  const facts = parseLiveFacts((body as { facts?: unknown })?.facts);
  if (!facts) return NextResponse.json({ error: "Dữ liệu lỗi không đúng định dạng." }, { status: 400 });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Chưa cấu hình GEMINI_API_KEY." }, { status: 503 });

  try {
    const reply = await createTextClient(apiKey).reply({
      system: LIVE_SYSTEM,
      messages: [{ role: "user", text: buildLiveInput(facts) }],
    });
    return NextResponse.json({ text: liveSpeech(reply) }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("live-failed", (err as Error)?.name ?? "unknown");
    return NextResponse.json({ error: "AI chưa trả lời được lúc này." }, { status: 502 });
  }
}
