"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { DEFAULT_FLAGS, PHOTO_LIMIT_MAX, type Flags } from "@/lib/admin/flags";
import { SectionTitle } from "./AdminUI";
import type { ModelCheck } from "@/lib/coach-chat/gemini-text";

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-2xl border border-white/[0.08] bg-surface-2 p-4">
      <span className="flex flex-col gap-1">
        <span className="font-bold">{label}</span>
        <span className="text-xs text-muted">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-5 w-9 shrink-0 accent-[var(--color-accent)]"
      />
    </label>
  );
}

// Bật/tắt tính năng và giới hạn ảnh mỗi người mỗi ngày. Lưu xong có hiệu lực ngay, không cần deploy.
export function SettingsPanel() {
  const [flags, setFlags] = useState<Flags | null>(null);
  const [kvReady, setKvReady] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checks, setChecks] = useState<ModelCheck[] | null>(null);
  const [checking, setChecking] = useState(false);

  const runCheck = async () => {
    setChecking(true);
    setChecks(null);
    try {
      const res = await fetch("/api/admin/gemini-check", { method: "POST" });
      const d = (await res.json()) as { results?: ModelCheck[]; error?: string };
      if (d.results) setChecks(d.results);
      else setErr(d.error ?? "Không kiểm tra được.");
    } catch {
      setErr("Không kết nối được tới máy chủ.");
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    fetch("/api/admin/flags", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { flags?: Flags; kvReady?: boolean; error?: string }) => {
        if (d.error) setErr(d.error);
        setKvReady(d.kvReady !== false);
        setFlags(d.flags ?? DEFAULT_FLAGS);
      })
      .catch(() => {
        setErr("Không tải được cài đặt.");
        setFlags(DEFAULT_FLAGS);
      });
  }, []);

  if (flags === null) return <Card>Đang tải…</Card>;

  const save = async () => {
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/flags", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(flags) });
      const d = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok) setMsg("Đã lưu. Có hiệu lực ngay.");
      else setErr(d.error ?? "Không lưu được.");
    } catch {
      setErr("Không kết nối được tới máy chủ.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {!kvReady && <p className="text-sm text-warn">Chưa kết nối kho dữ liệu nên không lưu được cài đặt. Thêm Upstash trên Vercel rồi Redeploy.</p>}
      <Card className="flex flex-col gap-3">
        <SectionTitle>Công tắc tính năng</SectionTitle>
        <Toggle
          label="Chụp ảnh tính calo"
          hint="Tắt khi gần chạm hạn mức Gemini. Người dùng vẫn nhập món bằng tay."
          checked={flags.photoEnabled}
          onChange={(v) => setFlags({ ...flags, photoEnabled: v })}
        />
        <Toggle
          label="Chat với PT"
          hint="Tắt thì không gọi AI. Các câu trả lời tự động vẫn hoạt động."
          checked={flags.chatEnabled}
          onChange={(v) => setFlags({ ...flags, chatEnabled: v })}
        />
      </Card>
      <Card className="flex flex-col gap-3">
        <SectionTitle>Giới hạn</SectionTitle>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-bold">Số ảnh mỗi người mỗi ngày</span>
          <span className="text-xs text-muted">Áp dụng cho người đã đăng nhập. Đặt 0 để không giới hạn (không khuyến nghị khi dùng gói miễn phí).</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={PHOTO_LIMIT_MAX}
            value={flags.photoDailyLimit}
            onChange={(e) => setFlags({ ...flags, photoDailyLimit: Number(e.target.value) })}
            className="w-32 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text"
          />
        </label>
      </Card>
      <Card className="flex flex-col gap-3">
        <SectionTitle>Kết nối Gemini (chat)</SectionTitle>
        <p className="text-xs text-muted">Gọi thử từng model với key trên Vercel để xem model nào đang dùng được. Mỗi lần bấm tốn vài lượt gọi.</p>
        <button type="button" disabled={checking} onClick={runCheck} className="w-fit rounded-full border border-accent px-4 py-2 text-sm font-bold text-accent disabled:opacity-40">
          {checking ? "Đang kiểm tra…" : "Kiểm tra kết nối"}
        </button>
        {checks && (
          <ul className="flex flex-col gap-2 text-sm">
            {checks.map((c) => (
              <li key={c.model} className="rounded-xl bg-surface-2 p-3">
                <div className="font-bold">
                  <span className={c.ok ? "text-ok" : "text-danger"}>{c.ok ? "✓" : "✗"}</span> {c.model}
                  {c.status !== null && <span className="ml-2 text-xs text-muted">mã {c.status}</span>}
                </div>
                <div className="text-xs text-muted">{c.message}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy} onClick={save} className="rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40">
          Lưu cài đặt
        </button>
        {msg && <span role="status" className="text-sm text-ok">{msg}</span>}
        {err && <span role="alert" className="text-sm text-danger">{err}</span>}
      </div>
    </div>
  );
}
