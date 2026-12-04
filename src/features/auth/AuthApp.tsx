"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SESSION_CHANGED } from "./SyncBridge";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";

// Đăng nhập và đăng ký bằng email và mật khẩu. Sau đăng ký đi tới bảng hỏi cá nhân.
export function AuthApp() {
  const params = useSearchParams();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">(params.get("signup") === "1" ? "signup" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(mode === "signup" ? "/api/auth/signup" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "signup" ? { name, email, password } : { email, password }),
      });
      const data = (await res.json()) as { error?: string; role?: "user" | "admin" };
      if (!res.ok) {
        setError(data.error ?? "Không thực hiện được. Thử lại sau.");
        return;
      }
      window.dispatchEvent(new Event(SESSION_CHANGED));
      router.push(data.role === "admin" ? "/admin" : mode === "signup" ? "/onboarding" : "/");
      router.refresh();
    } catch {
      setError("Không kết nối được tới máy chủ. Kiểm tra mạng rồi thử lại.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Tài khoản" title={mode === "signup" ? "Tạo tài khoản" : "Đăng nhập"} description="Dữ liệu tập của bạn được lưu theo tài khoản và đồng bộ giữa các máy." />
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 p-5 md:p-8">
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
              <span className="text-muted">Email</span>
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
          </form>
        </Card>

        <p className="text-xs text-muted">
          Email chưa được xác nhận. Nếu quên mật khẩu, liên hệ quản trị viên để đặt lại.
        </p>
      </div>
    </>
  );
}
