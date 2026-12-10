import { NextResponse } from "next/server";
import { validateFlags } from "@/lib/admin/flags";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { loadFlags, saveFlags } from "@/lib/server/flags";
import { kvReady } from "@/lib/server/kv";
import { adminError } from "@/lib/server/admin-error";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return adminError("adm.e.auth", 401);
  return NextResponse.json({ flags: await loadFlags(), kvReady: kvReady() });
}

export async function PUT(req: Request) {
  if (!isAdminRequest(req)) return adminError("adm.e.auth", 401);
  if (!kvReady()) return adminError("adm.e.kvFlags", 503);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return adminError("adm.e.badFormat", 400);
  }
  const checked = validateFlags(body);
  if (!checked.ok) return adminError(checked.key, 400, checked.vars);
  try {
    await saveFlags(checked.flags);
    return NextResponse.json({ ok: true, flags: checked.flags });
  } catch {
    return adminError("adm.e.saveFlags", 502);
  }
}
