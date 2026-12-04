"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import type { AutoRule } from "@/lib/coach-chat/auto-reply";
import type { DayStat } from "@/lib/admin/stats";

interface TopItem { text: string; count: number }
type Tab = "rules" | "questions" | "usage";

export function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("rules");

  useEffect(() => {
    fetch("/api/admin/rules", { cache: "no-store" })
      .then((r) => setAuthed(r.ok))
      .catch(() => setAuthed(false));
  }, []);

  if (authed === null) return <PageHeader eyebrow="Admin" title="Đang kiểm tra…" />;
  if (!authed) return <Login onOk={() => setAuthed(true)} />;

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
  };

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Quản trị GymCoach"
        description="Sửa câu trả lời tự động của chat PT và xem nhu cầu người dùng."
        action={
          <button type="button" onClick={logout} className="rounded-xl border border-white/15 px-4 py-2 text-sm font-bold text-muted hover:text-text">
            Đăng xuất
          </button>
        }
      />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <div role="tablist" aria-label="Mục quản trị" className="flex gap-2">
          {([["rules", "Quy tắc trả lời"], ["questions", "Câu hỏi hay gặp"], ["usage", "Nhu cầu & lỗi"]] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${tab === id ? "border-text bg-text text-bg" : "border-white/10 text-muted hover:text-text"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === "rules" && <RulesEditor />}
        {tab === "questions" && <QuestionsPanel />}
        {tab === "usage" && <UsagePanel />}
      </div>
    </>
  );
}

function Login({ onOk }: { onOk: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) onOk();
    else setError(((await res.json()) as { error?: string }).error ?? "Không đăng nhập được.");
  };
  return (
    <>
      <PageHeader eyebrow="Admin" title="Đăng nhập" />
      <div className="p-5 md:p-8">
        <Card className="mx-auto flex max-w-sm flex-col gap-4">
          <form onSubmit={submit} className="flex flex-col gap-3">
            <label className="flex flex-col gap-2 text-sm">
              <span className="text-muted">Mật khẩu admin</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-text outline-none focus:border-accent"
              />
            </label>
            <button type="submit" disabled={password.length === 0} className="rounded-full bg-accent px-4 py-3 font-black text-accent-ink disabled:opacity-40">
              Vào
            </button>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          </form>
        </Card>
      </div>
    </>
  );
}

function RulesEditor() {
  const [rules, setRules] = useState<AutoRule[] | null>(null);
  const [source, setSource] = useState<string>("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/rules", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { rules: AutoRule[]; source: string; kvReady: boolean; error?: string }) => {
        if (d.error) setErr(d.error);
        setRules(d.rules);
        setSource(d.kvReady === false ? "Chưa có kho dữ liệu: đang xem bộ mặc định trong code." : d.source === "server" ? "Đang dùng quy tắc đã lưu." : "Chưa lưu lần nào: đang dùng bộ mặc định.");
      });
  }, []);

  if (rules === null) return <Card>Đang tải…</Card>;

  const update = (i: number, patch: Partial<AutoRule>) => setRules(rules.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const save = async () => {
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/rules", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rules }) });
    const d = (await res.json()) as { ok?: boolean; error?: string; count?: number };
    if (res.ok) setMsg(`Đã lưu ${d.count} quy tắc.`);
    else setErr(d.error ?? "Không lưu được.");
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{source}</p>
      {rules.map((r, i) => (
        <Card key={`${r.id}-${i}`} className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <input
              aria-label="Mã quy tắc"
              value={r.id}
              onChange={(e) => update(i, { id: e.target.value })}
              className="rounded-lg border border-border bg-surface-2 px-3 py-1.5 font-mono text-sm text-text"
            />
            <label className="flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" checked={!!r.safety} onChange={(e) => update(i, { safety: e.target.checked })} />
              Quy tắc an toàn
            </label>
            <button type="button" onClick={() => setRules(rules.filter((_, j) => j !== i))} className="text-xs text-danger hover:underline">
              Xoá
            </button>
          </div>
          <label className="flex flex-col gap-1 text-xs text-muted">
            Từ khoá (cách nhau bằng dấu phẩy, không cần dấu tiếng Việt)
            <input
              value={r.keywords.join(", ")}
              onChange={(e) => update(i, { keywords: e.target.value.split(",").map((k) => k.trim()).filter(Boolean) })}
              className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            Câu trả lời
            <textarea
              value={r.answer}
              rows={3}
              onChange={(e) => update(i, { answer: e.target.value })}
              className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text"
            />
          </label>
        </Card>
      ))}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setRules([...rules, { id: `rule-${rules.length + 1}`, keywords: ["từ khoá"], answer: "Câu trả lời" }])}
          className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-bold"
        >
          + Thêm quy tắc
        </button>
        <button type="button" onClick={save} className="rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink">
          Lưu thay đổi
        </button>
      </div>
      {msg && <p role="status" className="text-sm text-ok">{msg}</p>}
      {err && <p role="alert" className="text-sm text-danger">{err}</p>}
    </div>
  );
}

function QuestionsPanel() {
  const [top, setTop] = useState<TopItem[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { top?: TopItem[]; error?: string; kvReady?: boolean }) => {
        if (d.error) setErr(d.error);
        else if (d.kvReady === false) setErr("Chưa có kho dữ liệu. Xem hướng dẫn kết nối Upstash trên Vercel.");
        setTop(d.top ?? []);
      });
  }, []);
  if (top === null) return <Card>Đang tải…</Card>;
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-black">Câu hỏi hay gặp</h2>
      <p className="text-xs text-muted">Câu hỏi đã bỏ dấu và cắt 80 ký tự, không có tên hay mã người dùng.</p>
      {err && <p className="text-sm text-danger">{err}</p>}
      <ol className="flex flex-col gap-2 text-sm">
        {top.map((t) => (
          <li key={t.text} className="flex justify-between gap-3">
            <span className="truncate">{t.text}</span>
            <span className="font-bold text-accent">{t.count}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function UsagePanel() {
  const [days, setDays] = useState<DayStat[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { days?: DayStat[]; error?: string; kvReady?: boolean }) => {
        if (d.error) setErr(d.error);
        else if (d.kvReady === false) setErr("Chưa có kho dữ liệu.");
        setDays(d.days ?? []);
      });
  }, []);
  if (days === null) return <Card>Đang tải…</Card>;
  const max = Math.max(1, ...days.map((d) => d.chats + d.errors));
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-black">Lượt chat và lỗi 14 ngày</h2>
      {err && <p className="text-sm text-danger">{err}</p>}
      <div className="flex h-44 items-end gap-1.5" role="img" aria-label="Lượt chat và lỗi theo ngày">
        {days.map((d) => (
          <div key={d.date} className="flex flex-1 flex-col items-center gap-1" title={`${d.date}: ${d.chats} lượt, ${d.errors} lỗi`}>
            <div className="flex w-full flex-col justify-end" style={{ height: 150 }}>
              <div className="w-full rounded-t bg-danger" style={{ height: Math.round((d.errors / max) * 150) }} />
              <div className="w-full bg-accent" style={{ height: Math.round((d.chats / max) * 150) }} />
            </div>
            <span className="text-[10px] text-muted">{d.date.slice(8)}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">Lime là lượt chat thành công, đỏ là lỗi (thiếu key, mất mạng, AI lỗi).</p>
    </Card>
  );
}
