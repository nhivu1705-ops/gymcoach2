import { NextResponse } from "next/server";
import { isExpired, tokenMatches } from "@/lib/auth/verify";
import { getAccount, saveAccount } from "@/lib/server/accounts";
import { hasSessionSecret, issueSession, SESSION_COOKIE } from "@/lib/server/session";
import { normalizeEmail } from "@/lib/auth/auth";

// Link trong email: xác nhận rồi đăng nhập luôn, không phải nhập lại mật khẩu.
// Lỗi thì chuyển về trang đăng nhập với thông báo.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const email = normalizeEmail(url.searchParams.get("email") ?? "");
  const token = url.searchParams.get("token") ?? "";
  const back = (result: string) => NextResponse.redirect(new URL(`/auth?verified=${result}`, url.origin));
  if (!email || !token) return back("bad");
  try {
    const acc = await getAccount(email);
    if (!acc || acc.verified !== false || !acc.verifyHash) return back(acc?.verified ? "done" : "bad");
    if (!tokenMatches(token, acc.verifyHash)) return back("bad");
    if (isExpired(acc.verifyExpires, Date.now())) return back("expired");
    await saveAccount({ ...acc, verified: true, verifyHash: undefined, verifyExpires: undefined });
    if (!hasSessionSecret()) return back("done");
    const session = issueSession(acc.email);
    const res = NextResponse.redirect(new URL("/", url.origin));
    res.cookies.set(SESSION_COOKIE, session ?? "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return res;
  } catch {
    return back("bad");
  }
}
