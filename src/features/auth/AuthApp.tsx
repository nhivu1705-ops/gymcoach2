"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SESSION_CHANGED } from "./SyncBridge";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { translateApiMessage } from "@/lib/i18n/api-messages";
import type { MessageKey } from "@/lib/i18n/i18n";

const RESULT_KEY: Record<string, { ok: boolean; key: MessageKey }> = {
  done: { ok: true, key: "auth.result.done" },
  expired: { ok: false, key: "auth.result.expired" },
  bad: { ok: false, key: "auth.result.bad" },
};

const FIELD =
  "w-full rounded-2xl border border-border bg-surface-2 px-4 py-3.5 text-base text-text outline-none transition-colors placeholder:text-muted focus:border-accent";

function Logo() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-soft shadow-[0_0_30px_rgba(198,255,0,0.35)]">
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
  const { t } = useLocale();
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
        setError(data.error ? translateApiMessage(data.error, t) : t("auth.error.generic"));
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
      setError(t("auth.error.network"));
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
      setNotice(d.mailError ? t("auth.notice.mailError", { error: d.mailError }) : d.message ? translateApiMessage(d.message, t) : t("auth.notice.requestSent"));
    } catch {
      setNotice(t("auth.notice.resendFail"));
    } finally {
      setBusy(false);
    }
  };

  const result = verifiedParam ? RESULT_KEY[verifiedParam] : undefined;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <Logo />

      {result && <Banner ok={result.ok}>{t(result.key)}</Banner>}

      {sentTo ? (
        <div className="flex flex-col items-center gap-5 rounded-3xl border border-white/[0.08] bg-card p-7 text-center shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/15 text-accent">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 7l9 6 9-6" />
            </svg>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-black">{t("auth.sent.title")}</h2>
            {sentTo.mailSent ? (
              <p className="text-sm text-muted">
                {t("auth.sent.okBefore")}<b className="text-text">{sentTo.email}</b>{t("auth.sent.okAfter")}
              </p>
            ) : (
              <div className="flex flex-col gap-2 text-sm">
                <p className="text-warn">
                  {t("auth.sent.failBefore")}<b className="text-text">{sentTo.email}</b>.
                </p>
                {sentTo.mailError && <p className="rounded-xl bg-warn/10 px-3 py-2 text-xs text-warn">{sentTo.mailError}</p>}
              </div>
            )}
          </div>
          <button type="button" disabled={busy} onClick={() => resend(sentTo.email)} className="w-full rounded-full bg-accent px-5 py-3.5 font-black text-accent-ink disabled:opacity-40">
            {t("auth.resend")}
          </button>
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              switchMode("login");
            }}
            className="text-sm font-semibold text-muted hover:text-text"
          >
            {t("auth.sent.back")}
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
                className={`rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${mode === m ? "bg-accent text-accent-ink shadow-[0_0_20px_rgba(198,255,0,0.25)]" : "text-muted hover:text-text"}`}
              >
                {m === "login" ? t("auth.tab.login") : t("auth.tab.signup")}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1 text-center">
            <h1 className="text-2xl font-black tracking-tight">{mode === "signup" ? t("auth.h.signup") : t("auth.h.login")}</h1>
            <p className="text-sm text-muted">
              {mode === "signup" ? t("auth.sub.signup") : t("auth.sub.login")}
            </p>
          </div>

          <form onSubmit={submit} className="flex flex-col gap-4 rounded-3xl border border-white/[0.08] bg-card p-6 shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
            {mode === "signup" && (
              <label className="flex flex-col gap-2 text-sm font-semibold">
                {t("auth.name.label")}
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoComplete="given-name" placeholder={t("auth.name.placeholder")} required className={FIELD} />
              </label>
            )}
            <label className="flex flex-col gap-2 text-sm font-semibold">
              {t("auth.email")}
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" placeholder={t("auth.email.placeholder")} required className={FIELD} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              <span className="flex items-center justify-between">
                {t("auth.password")}
                {mode === "signup" && <span className="text-xs font-normal text-muted">{t("auth.password.hint")}</span>}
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
                <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-bold text-muted hover:text-text" aria-label={showPw ? t("auth.password.hide") : t("auth.password.show")}>
                  {showPw ? t("auth.password.hideBtn") : t("auth.password.showBtn")}
                </button>
              </span>
            </label>

            {error && <Banner ok={false}>{error}</Banner>}
            {unverified && (
              <button type="button" disabled={busy} onClick={() => resend(email)} className="w-full rounded-full border border-accent/60 bg-accent/10 px-5 py-3 text-sm font-bold text-accent transition-colors hover:bg-accent/20 disabled:opacity-40">
                {t("auth.resend")}
              </button>
            )}

            <button type="submit" disabled={busy} className="mt-1 w-full rounded-full bg-accent px-5 py-3.5 text-base font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.25)] transition-transform active:scale-[0.99] disabled:opacity-40">
              {busy ? t("auth.busy") : mode === "signup" ? t("auth.submit.signup") : t("auth.submit.login")}
            </button>
            {notice && <p role="status" className="text-center text-sm text-muted">{notice}</p>}
          </form>

          <p className="text-center text-xs leading-relaxed text-muted">
            {t("auth.footer")}
          </p>
        </>
      )}
    </div>
  );
}
