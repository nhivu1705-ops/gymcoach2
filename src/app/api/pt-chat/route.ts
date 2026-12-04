import { NextResponse } from "next/server";
import { canPost } from "@/lib/community/qa";
import { checkPtBody, sortByTime, waitingForPt } from "@/lib/pt-chat/thread";
import { appendMessage, lastSentAt, listMessages, setLastSentAt } from "@/lib/server/pt-chat-store";
import { sessionEmail } from "@/lib/server/session";

// Cách nhau ít nhất 3 giây giữa hai tin, để không spam PT
const COOLDOWN_MS = 3_000;

// Tin nhắn của chính người đăng nhập với PT
export async function GET(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  try {
    const messages = sortByTime(await listMessages(email));
    return NextResponse.json({ messages, waiting: waitingForPt(messages) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Không tải được tin nhắn." }, { status: 502 });
  }
}

export async function POST(req: Request) {
  const email = sessionEmail(req);
  if (!email) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  const checked = checkPtBody(body);
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
  try {
    const now = Date.now();
    if (!canPost(await lastSentAt(email), now, COOLDOWN_MS)) {
      return NextResponse.json({ error: "Gửi chậm lại một chút." }, { status: 429 });
    }
    const msg = await appendMessage(email, "user", checked.value.body, now);
    await setLastSentAt(email, now);
    return NextResponse.json({ message: msg }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không gửi được tin nhắn." }, { status: 502 });
  }
}
