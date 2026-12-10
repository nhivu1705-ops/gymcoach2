import { NextResponse } from "next/server";
import { checkPtBody, sortByTime, unansweredCount } from "@/lib/pt-chat/thread";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { appendMessage, listMessages, listThreadEmails } from "@/lib/server/pt-chat-store";
import { normalizeEmail } from "@/lib/auth/auth";
import { apiError } from "@/lib/server/api-error";

// Admin xem danh sách người đã nhắn, hoặc một cuộc trò chuyện khi có ?email=
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return apiError("adm.e.auth", 401);
  const url = new URL(req.url);
  const email = url.searchParams.get("email");
  try {
    if (email) {
      const messages = sortByTime(await listMessages(normalizeEmail(email)));
      return NextResponse.json({ messages, unanswered: unansweredCount(messages) }, { headers: { "Cache-Control": "no-store" } });
    }
    const threads = await listThreadEmails(100);
    const withPreview = await Promise.all(
      threads.map(async (t) => {
        const msgs = sortByTime(await listMessages(t.email));
        return { email: t.email, lastAt: msgs.at(-1)?.at ?? null, unanswered: unansweredCount(msgs), last: msgs.at(-1)?.body.slice(0, 80) ?? "" };
      }),
    );
    return NextResponse.json({ threads: withPreview }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return apiError("adm.e.readMessages", 502);
  }
}

// PT trả lời một người dùng
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return apiError("adm.e.auth", 401);
  let body: { email?: unknown; body?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return apiError("adm.e.badFormat", 400);
  }
  const checked = checkPtBody({ body: body.body });
  if (!checked.ok) return apiError(checked.key, 400, checked.vars);
  if (typeof body.email !== "string" || !body.email) return apiError("adm.e.missingRecipient", 400);
  try {
    const msg = await appendMessage(normalizeEmail(body.email), "pt", checked.value.body, Date.now());
    return NextResponse.json({ message: msg }, { status: 201 });
  } catch {
    return apiError("adm.e.replyFail", 502);
  }
}
