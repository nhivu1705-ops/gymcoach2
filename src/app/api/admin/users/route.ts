import { NextResponse } from "next/server";
import { getAccount, getUserData, listEmails } from "@/lib/server/accounts";
import { isAdminRequest } from "@/lib/server/admin-auth";
import { summarizeUserData } from "@/lib/admin/user-summary";
import { adminError } from "@/lib/server/admin-error";

// Danh sách người dùng và tóm tắt dữ liệu của từng người. Chỉ admin.
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return adminError("adm.e.auth", 401);
  try {
    const emails = await listEmails();
    const users = await Promise.all(
      emails.map(async (email) => {
        const acc = await getAccount(email);
        const raw = await getUserData(email);
        const data = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
        return { email, name: acc?.name ?? "", createdAt: acc?.createdAt ?? "", verified: acc?.verified !== false, summary: summarizeUserData(data) };
      }),
    );
    return NextResponse.json({ users });
  } catch {
    return adminError("adm.e.readList", 502);
  }
}
