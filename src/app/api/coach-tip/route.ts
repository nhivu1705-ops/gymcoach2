import { NextResponse } from "next/server";
import { sessionEmail } from "@/lib/server/session";
import { hitRateLimit } from "@/lib/server/rate-limit";
import { clientAddress, rateKey } from "@/lib/rate-limit/limit";
import { createTextClient } from "@/lib/coach-chat/gemini-text";
import { buildTipInput, clampSpeech, TIP_SYSTEM, type SetTipFacts } from "@/lib/voice/tip";

const TIP_ANON_LIMIT = 60;
const TIP_USER_LIMIT = 300;
const FEELINGS: ReadonlyArray<SetTipFacts["feeling"]> = ["nhẹ", "vừa sức", "nặng", null];

/** Kiểm tra dữ liệu từ trình duyệt trước khi đưa vào lời nhắc, không tin kiểu dữ liệu gửi lên. */
function parseFacts(v: unknown): SetTipFacts | null {
  if (typeof v !== "object" || v === null) return null;
  const o = v as Record<string, unknown>;
  const str = (x: unknown, max: number) => (typeof x === "string" && x.length <= max ? x : null);
  const int = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= 10000 ? x : null);
  const exercise = str(o.exercise, 80);
  const unit = o.unit === "rep" || o.unit === "giây" ? o.unit : null;
  const validReps = int(o.validReps);
  const totalAttempts = int(o.totalAttempts);
  const feeling = FEELINGS.includes(o.feeling as SetTipFacts["feeling"]) ? (o.feeling as SetTipFacts["feeling"]) : null;
  const topFault = o.topFault === null ? null : str(o.topFault, 120);
  if (!exercise || !unit || validReps === null || totalAttempts === null || topFault === undefined) return null;
  return { exercise, unit, validReps, totalAttempts, feeling, topFault };
}

export async function POST(req: Request) {
  const email = sessionEmail(req);
  const who = email ? `user:${email}` : `ip:${clientAddress(req.headers.get("x-forwarded-for"), req.headers.get("x-real-ip"))}`;
  const dayKey = new Date().toISOString().slice(0, 10);
  if (!(await hitRateLimit(rateKey("tip", who, dayKey), email ? TIP_USER_LIMIT : TIP_ANON_LIMIT))) {
    return NextResponse.json({ error: "Hôm nay đã hết lượt nhận xét của AI." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không đúng định dạng JSON." }, { status: 400 });
  }
  const facts = parseFacts((body as { facts?: unknown })?.facts);
  if (!facts) return NextResponse.json({ error: "Dữ liệu hiệp không đúng định dạng." }, { status: 400 });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Chưa cấu hình GEMINI_API_KEY." }, { status: 503 });

  try {
    const reply = await createTextClient(apiKey).reply({
      system: TIP_SYSTEM,
      messages: [{ role: "user", text: buildTipInput(facts) }],
    });
    return NextResponse.json({ text: clampSpeech(reply) }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("tip-failed", (err as Error)?.name ?? "unknown");
    return NextResponse.json({ error: "AI chưa trả lời được lúc này." }, { status: 502 });
  }
}
