import { NextResponse } from "next/server";
import { CHAT_RULES } from "@/data/chat-rules";
import { validateRules } from "@/lib/admin/rules";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { kv, kvReady, KvUnavailable } from "@/lib/server/kv";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  if (!kvReady()) return NextResponse.json({ rules: CHAT_RULES, source: "default", kvReady: false });
  try {
    const raw = await kv(["GET", "gc:rules"]);
    const parsed = typeof raw === "string" ? validateRules(JSON.parse(raw)) : null;
    return NextResponse.json({ rules: parsed?.ok ? parsed.rules : CHAT_RULES, source: parsed?.ok ? "server" : "default", kvReady: true });
  } catch (e) {
    return NextResponse.json({ error: e instanceof KvUnavailable ? e.message : "Không đọc được kho dữ liệu." }, { status: 502 });
  }
}

export async function PUT(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  const checked = validateRules(typeof body === "object" && body !== null ? (body as Record<string, unknown>).rules : undefined);
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
  try {
    await kv(["SET", "gc:rules", JSON.stringify(checked.rules)]);
    return NextResponse.json({ ok: true, count: checked.rules.length });
  } catch (e) {
    return NextResponse.json({ error: e instanceof KvUnavailable ? e.message : "Không lưu được quy tắc." }, { status: 502 });
  }
}
