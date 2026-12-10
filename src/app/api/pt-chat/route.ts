import { NextResponse } from "next/server";
import { canPost } from "@/lib/community/qa";
import { checkPtBody, sortByTime, waitingForPt } from "@/lib/pt-chat/thread";
import { appendMessage, lastSentAt, listMessages, setLastSentAt } from "@/lib/server/pt-chat-store";
import { sessionEmail } from "@/lib/server/session";
import { apiError } from "@/lib/server/api-error";

// Cách nhau ít nhất 3 giây giữa hai tin, để không spam PT
const COOLDOWN_MS = 3_000;

// Tin nhắn của chính người đăng nhập với PT
export async function GET(req: Request) {
  const email = sessionEmail(req);
  if (!email) return apiError("api.e.auth", 401);
  try {
    const messages = sortByTime(await listMessages(email));
    return NextResponse.json({ messages, waiting: waitingForPt(messages) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return apiError("pt.e.loadFail", 502);
  }
}

export async function POST(req: Request) {
  const email = sessionEmail(req);
  if (!email) return apiError("api.e.auth", 401);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("adm.e.badFormat", 400);
  }
  const checked = checkPtBody(body);
  if (!checked.ok) return apiError(checked.key, 400, checked.vars);
  try {
    const now = Date.now();
    if (!canPost(await lastSentAt(email), now, COOLDOWN_MS)) {
      return apiError("pt.e.sendSlow", 429);
    }
    const msg = await appendMessage(email, "user", checked.value.body, now);
    await setLastSentAt(email, now);
    return NextResponse.json({ message: msg }, { status: 201 });
  } catch {
    return apiError("pt.e.sendFail", 502);
  }
}
