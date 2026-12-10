import { NextResponse } from "next/server";
import { CHAT_RULES } from "@/data/chat-rules";
import { validateRules } from "@/lib/admin/rules";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { kv, kvReady, KvUnavailable } from "@/lib/server/kv";
import { apiError } from "@/lib/server/api-error";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return apiError("adm.e.auth", 401);
  if (!kvReady()) return NextResponse.json({ rules: CHAT_RULES, source: "default", kvReady: false });
  try {
    const raw = await kv(["GET", "gc:rules"]);
    const parsed = typeof raw === "string" ? validateRules(JSON.parse(raw)) : null;
    return NextResponse.json({ rules: parsed?.ok ? parsed.rules : CHAT_RULES, source: parsed?.ok ? "server" : "default", kvReady: true });
  } catch (e) {
    return e instanceof KvUnavailable ? apiError("adm.e.kvMissing", 502) : apiError("adm.e.readRules", 502);
  }
}

export async function PUT(req: Request) {
  if (!isAdminRequest(req)) return apiError("adm.e.auth", 401);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("adm.e.badFormat", 400);
  }
  const checked = validateRules(typeof body === "object" && body !== null ? (body as Record<string, unknown>).rules : undefined);
  if (!checked.ok) return apiError(checked.key, 400, checked.vars);
  try {
    await kv(["SET", "gc:rules", JSON.stringify(checked.rules)]);
    return NextResponse.json({ ok: true, count: checked.rules.length });
  } catch (e) {
    return e instanceof KvUnavailable ? apiError("adm.e.kvMissing", 502) : apiError("adm.e.saveRules", 502);
  }
}
