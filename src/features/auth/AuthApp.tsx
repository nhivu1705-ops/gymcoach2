"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SESSION_CHANGED } from "./SyncBridge";

const RESULT_TEXT: Record<string, { ok: boolean; text: string }> = {
  done: { ok: true, text: "Email đã được xác nhận. Hãy đăng nhập để bắt đầu." },
  expired: { ok: false, text: "Link xác nhận đã hết hạn. Đăng nhập rồi bấm gửi lại thư." },
  bad: { ok: false, text: "Link xác nhận không hợp lệ." },
};

const FIELD =
  "w-full rounded-2xl border border-white/10 bg-surface-2 px-4 py-3.5 text-base text-text outline-none transition-colors placeholder:text-muted focus:border-accent";

function Logo() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-soft shadow-[0_0_30px_rgba(16,185,129,0.35)]">
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-accent-ink" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden>
          <path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12" />
        </svg>
      </div>
      <div className="text-lg font-black tracking-tight">
        GYM<span className="text-accent">COACH</span>
      </div>
    </div>
  );
}

function Banner({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <div role={ok ? "status" : "alert"} className={`rounded-2xl border px-4 py-3 text-sm ${ok ? "border-ok/30 bg-ok/10 text-ok" : "border-danger/30 bg-danger/10 text-danger"}`}>
      {children}
    </div>
  );
}

// Đăng ký rồi xác nhận qua Gmail. Bấm link trong thư là đăng nhập luôn.
export function AuthApp() {
  const router = useRouter();
  const params = useSearchParams();
  const verifiedParam = params.get("verified");
  const [mode, setMode] = useState<"login" | "signup">(params.get("signup") === "1" ? "signup" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState(false);
  const [sentTo, setSentTo] = useState<{ email: string; mailSent: boolean; mailError?: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const switchMode = (m: "login" | "signup") => {
    setMode(m);
    setError(null);
    setUnverified(false);
    setNotice(null);
  };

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
      const data = (await res.json()) as { error?: string; code?: string; role?: "user" | "admin"; needsVerify?: boolean; mailSent?: boolean; mailError?: string; email?: string };
      if (!res.ok) {
        setError(data.error ?? "Không thực hiện được. Thử lại sau.");
        setUnverified(data.code === "unverified");
        return;
      }
      if (data.needsVerify) {
        setSentTo({ email: data.email ?? email, mailSent: data.mailSent ?? false, mailError: data.mailError });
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
      const d = (await r.json()) as { message?: string; mailError?: string };
      setNotice(d.mailError ? `Chưa gửi được thư: ${d.mailError}` : d.message ?? "Đã gửi yêu cầu.");
    } catch {
      setNotice("Không gửi được yêu cầu. Thử lại sau.");
    } finally {
      setBusy(false);
    }
  };

  const result = verifiedParam ? RESULT_TEXT[verifiedParam] : undefined;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <Logo />

      {result && <Banner ok={result.ok}>{result.text}</Banner>}

      {sentTo ? (
        <div className="flex flex-col items-center gap-5 rounded-3xl border border-white/[0.08] bg-card p-7 text-center shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/15 text-accent">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 7l9 6 9-6" />
            </svg>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-black">Kiểm tra Gmail của bạn</h2>
            {sentTo.mailSent ? (
              <p className="text-sm text-muted">
                Đã gửi thư xác nhận tới <b className="text-text">{sentTo.email}</b>. Bấm nút trong thư để xác nhận, app sẽ tự đăng nhập cho bạn. Link có hiệu lực 24 giờ, nếu không thấy thư hãy kiểm tra mục spam.
              </p>
            ) : (
              <div className="flex flex-col gap-2 text-sm">
                <p className="text-warn">
                  Tài khoản đã tạo nhưng chưa gửi được thư tới <b className="text-text">{sentTo.email}</b>.
                </p>
                {sentTo.mailError && <p className="rounded-xl bg-warn/10 px-3 py-2 text-xs text-warn">{sentTo.mailError}</p>}
              </div>
            )}
          </div>
          <button type="button" disabled={busy} onClick={() => resend(sentTo.email)} className="w-full rounded-full bg-accent px-5 py-3.5 font-black text-accent-ink disabled:opacity-40">
            Gửi lại thư xác nhận
          </button>
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              switchMode("login");
            }}
            className="text-sm font-semibold text-muted hover:text-text"
          >
            Quay lại đăng nhập
          </button>
          {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
        </div>
      ) : (
        <>
          <div role="tablist" className="grid grid-cols-2 gap-1 rounded-full bg-surface-2 p-1">
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={`rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${mode === m ? "bg-accent text-accent-ink shadow-[0_0_20px_rgba(16,185,129,0.25)]" : "text-muted hover:text-text"}`}
              >
                {m === "login" ? "Đăng nhập" : "Đăng ký"}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1 text-center">
            <h1 className="text-2xl font-black tracking-tight">{mode === "signup" ? "Tạo tài khoản mới" : "Chào mừng quay lại"}</h1>
            <p className="text-sm text-muted">
              {mode === "signup" ? "Chỉ cần vài thông tin, rồi xác nhận email là xong." : "Đăng nhập để tiếp tục buổi tập của bạn."}
            </p>
          </div>

          <form onSubmit={submit} className="flex flex-col gap-4 rounded-3xl border border-white/[0.08] bg-card p-6 shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
            {mode === "signup" && (
              <label className="flex flex-col gap-2 text-sm font-semibold">
                Tên hiển thị
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoComplete="given-name" placeholder="Ví dụ: Hà Nhi" required className={FIELD} />
              </label>
            )}
            <label className="flex flex-col gap-2 text-sm font-semibold">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" placeholder="ten@email.com" required className={FIELD} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              <span className="flex items-center justify-between">
                Mật khẩu
                {mode === "signup" && <span className="text-xs font-normal text-muted">ít nhất 8 ký tự</span>}
              </span>
              <span className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                  className={`${FIELD} pr-16`}
                />
                <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-bold text-muted hover:text-text" aria-label={showPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}>
                  {showPw ? "Ẩn" : "Hiện"}
                </button>
              </span>
            </label>

            {error && <Banner ok={false}>{error}</Banner>}
            {unverified && (
              <button type="button" disabled={busy} onClick={() => resend(email)} className="w-full rounded-full border border-accent/60 bg-accent/10 px-5 py-3 text-sm font-bold text-accent transition-colors hover:bg-accent/20 disabled:opacity-40">
                Gửi lại thư xác nhận
              </button>
            )}

            <button type="submit" disabled={busy} className="mt-1 w-full rounded-full bg-accent px-5 py-3.5 text-base font-black text-accent-ink shadow-[0_0_24px_rgba(16,185,129,0.25)] transition-transform active:scale-[0.99] disabled:opacity-40">
              {busy ? "Đang xử lý…" : mode === "signup" ? "Tạo tài khoản" : "Đăng nhập"}
            </button>
            {notice && <p role="status" className="text-center text-sm text-muted">{notice}</p>}
          </form>

          <p className="text-center text-xs leading-relaxed text-muted">
            Bằng việc tiếp tục, bạn đồng ý dùng email để nhận thư xác nhận và đăng nhập. Không chia sẻ link xác nhận cho người khác.
          </p>
        </>
      )}
    </div>
  );
}
