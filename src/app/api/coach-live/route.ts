import { NextResponse } from "next/server";
import { sessionEmail } from "@/lib/server/session";
import { hitRateLimit } from "@/lib/server/rate-limit";
import { clientAddress, rateKey } from "@/lib/rate-limit/limit";
import { createTextClient } from "@/lib/coach-chat/gemini-text";
import { buildLiveInput, LIVE_SYSTEM, liveSpeech, type LiveCueFacts } from "@/lib/voice/live-cue";
import type { Measured } from "@/lib/pose/faultCues";

const LIVE_ANON_LIMIT = 300;
const LIVE_USER_LIMIT = 1500;
const UNITS: ReadonlyArray<Measured["unit"]> = ["°", "tỉ lệ"];

/** Kiểm tra dữ liệu từ trình duyệt trước khi đưa vào lời nhắc; không tin kiểu dữ liệu gửi lên. */
function parseFacts(v: unknown): LiveCueFacts | null {
  if (typeof v !== "object" || v === null) return null;
  const o = v as Record<string, unknown>;
  const str = (x: unknown, max: number) => (typeof x === "string" && x.length > 0 && x.length <= max ? x : null);
  const exercise = str(o.exercise, 80);
  const fault = str(o.fault, 120);
  const cue = str(o.cue, 200);
  const repNumber = typeof o.repNumber === "number" && Number.isInteger(o.repNumber) && o.repNumber >= 0 && o.repNumber <= 10000 ? o.repNumber : null;
  const joints = Array.isArray(o.joints) && o.joints.length <= 6 && o.joints.every((j) => typeof j === "string" && j.length <= 40) ? (o.joints as string[]) : null;
  let measured: Measured | null = null;
  if (o.measured !== null && o.measured !== undefined) {
    const m = o.measured as Record<string, unknown>;
    const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= 100000 ? x : null);
    const value = num(m.value);
    const limit = num(m.limit);
    const when = m.when === "above" || m.when === "below" ? m.when : null;
    const unit = UNITS.includes(m.unit as Measured["unit"]) ? (m.unit as Measured["unit"]) : null;
    if (value === null || limit === null || when === null || unit === null) return null;
    measured = { value, limit, when, unit };
  }
  if (!exercise || !fault || !cue || repNumber === null || joints === null) return null;
  return { exercise, fault, cue, joints, measured, repNumber };
}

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
  const facts = parseFacts((body as { facts?: unknown })?.facts);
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
