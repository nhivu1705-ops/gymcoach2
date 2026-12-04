import { NextResponse } from "next/server";
import { validateFlags } from "@/lib/admin/flags";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { loadFlags, saveFlags } from "@/lib/server/flags";
import { kvReady } from "@/lib/server/kv";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  return NextResponse.json({ flags: await loadFlags(), kvReady: kvReady() });
}

export async function PUT(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  if (!kvReady()) return NextResponse.json({ error: "Chưa kết nối kho dữ liệu nên không lưu được cài đặt." }, { status: 503 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không đúng định dạng." }, { status: 400 });
  }
  const checked = validateFlags(body);
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
  try {
    await saveFlags(checked.flags);
    return NextResponse.json({ ok: true, flags: checked.flags });
  } catch {
    return NextResponse.json({ error: "Không lưu được cài đặt." }, { status: 502 });
  }
}
