"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { SESSION_CHANGED } from "./SyncBridge";

const RESULT_TEXT: Record<string, { ok: boolean; text: string }> = {
  done: { ok: true, text: "Email đã được xác nhận. Hãy đăng nhập để bắt đầu." },
  expired: { ok: false, text: "Link xác nhận đã hết hạn. Đăng nhập rồi bấm gửi lại thư." },
  bad: { ok: false, text: "Link xác nhận không hợp lệ." },
};

// Đăng ký rồi xác nhận qua Gmail, sau đó đăng nhập. Đăng nhập xong mới tới bảng hỏi.
export function AuthApp() {
  const router = useRouter();
  const params = useSearchParams();
  const verifiedParam = params.get("verified");
  const [mode, setMode] = useState<"login" | "signup">(params.get("signup") === "1" ? "signup" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState(false);
  const [sentTo, setSentTo] = useState<{ email: string; mailSent: boolean } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setUnverified(false);
    try {
      const res = await fetch(mode === "signup" ? "/api/auth/signup" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "signup" ? { name, email, password } : { email, password }),
      });
      const data = (await res.json()) as { error?: string; code?: string; role?: "user" | "admin"; needsVerify?: boolean; mailSent?: boolean; email?: string };
      if (!res.ok) {
        setError(data.error ?? "Không thực hiện được. Thử lại sau.");
        setUnverified(data.code === "unverified");
        return;
      }
      if (data.needsVerify) {
        setSentTo({ email: data.email ?? email, mailSent: data.mailSent ?? false });
        return;
      }
      window.dispatchEvent(new Event(SESSION_CHANGED));
      router.push(data.role === "admin" ? "/admin" : "/");
      router.refresh();
    } catch {
      setError("Không kết nối được tới máy chủ. Kiểm tra mạng rồi thử lại.");
    } finally {
      setBusy(false);
    }
  };

  const resend = async (target: string) => {
    setBusy(true);
    setNotice(null);
    try {
      const r = await fetch("/api/auth/resend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: target }) });
      const d = (await r.json()) as { message?: string };
      setNotice(d.message ?? "Đã gửi yêu cầu.");
    } catch {
      setNotice("Không gửi được yêu cầu. Thử lại sau.");
    } finally {
      setBusy(false);
    }
  };

  const result = verifiedParam ? RESULT_TEXT[verifiedParam] : undefined;

  return (
    <>
      <PageHeader eyebrow="Tài khoản" title={sentTo ? "Kiểm tra Gmail" : mode === "signup" ? "Tạo tài khoản" : "Đăng nhập"} description="Email được xác nhận qua Gmail trước khi đăng nhập lần đầu." />
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 p-5 md:p-8">
        {result && (
          <p role="status" className={`rounded-2xl border px-4 py-3 text-sm ${result.ok ? "border-ok/40 bg-ok/10 text-ok" : "border-danger/40 bg-danger/10 text-danger"}`}>
            {result.text}
          </p>
        )}

        {sentTo ? (
          <Card className="flex flex-col gap-4">
            {sentTo.mailSent ? (
              <p className="text-sm">Đã gửi thư xác nhận tới <b>{sentTo.email}</b>. Mở Gmail, bấm link trong thư (kiểm tra mục spam nếu không thấy). Link có hiệu lực 24 giờ.</p>
            ) : (
              <p className="text-sm text-warn">Tài khoản đã tạo nhưng chưa gửi được thư tới <b>{sentTo.email}</b>. Bấm gửi lại.</p>
            )}
            <button type="button" disabled={busy} onClick={() => resend(sentTo.email)} className="rounded-full bg-accent px-5 py-3 font-black text-accent-ink disabled:opacity-40">
              Gửi lại thư xác nhận
            </button>
            <button type="button" onClick={() => { setSentTo(null); setMode("login"); setNotice(null); }} className="text-sm text-muted hover:text-text">
              Đã xác nhận, chuyển sang đăng nhập
            </button>
            {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
          </Card>
        ) : (
          <>
            <div role="tablist" className="grid grid-cols-2 gap-2 rounded-full border border-white/10 p-1">
              {(["login", "signup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => {
                    setMode(m);
                    setError(null);
                    setUnverified(false);
                  }}
                  className={`rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${mode === m ? "bg-accent text-accent-ink" : "text-muted hover:text-text"}`}
                >
                  {m === "login" ? "Đăng nhập" : "Đăng ký"}
                </button>
              ))}
            </div>

            <Card>
              <form onSubmit={submit} className="flex flex-col gap-4">
                {mode === "signup" && (
                  <label className="flex flex-col gap-1.5 text-sm">
                    <span className="text-muted">Tên hiển thị</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoComplete="given-name" required className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-text outline-none focus:border-accent" />
                  </label>
                )}
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="text-muted">Email Gmail</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-text outline-none focus:border-accent" />
                </label>
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="text-muted">Mật khẩu {mode === "signup" && "(ít nhất 8 ký tự)"}</span>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} required className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-text outline-none focus:border-accent" />
                </label>
                {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                <button type="submit" disabled={busy} className="rounded-full bg-accent px-5 py-3.5 text-base font-black text-accent-ink disabled:opacity-40">
                  {busy ? "Đang xử lý…" : mode === "signup" ? "Tạo tài khoản" : "Đăng nhập"}
                </button>
                {unverified && (
                  <button type="button" disabled={busy} onClick={() => resend(email)} className="text-sm font-semibold text-accent hover:underline">
                    Gửi lại thư xác nhận tới {email}
                  </button>
                )}
                {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
              </form>
            </Card>

            <p className="text-xs text-muted">Thư xác nhận được gửi từ Gmail của GymCoach. Không chia sẻ link này cho người khác.</p>
          </>
        )}
      </div>
    </>
  );
}
