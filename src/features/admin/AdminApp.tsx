"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMe } from "@/features/auth/useMe";
import { SESSION_CHANGED } from "@/features/auth/SyncBridge";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import type { AutoRule } from "@/lib/coach-chat/auto-reply";
import type { DayStat } from "@/lib/admin/stats";

interface TopItem { text: string; count: number }
type Tab = "users" | "rules" | "questions" | "usage";

export function AdminApp() {
  const me = useMe();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("users");

  if (me.state === "loading") return <PageHeader eyebrow="Admin" title="Đang kiểm tra…" />;
  if (me.state !== "admin") {
    return (
      <>
        <PageHeader eyebrow="Admin" title="Chỉ dành cho quản trị viên" />
        <div className="p-5 md:p-8">
          <Card className="flex flex-col gap-3">
            <p className="text-sm text-muted">Đăng nhập bằng tài khoản quản trị để vào khu này.</p>
            <Link href="/auth" className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink">Đăng nhập</Link>
          </Card>
        </div>
      </>
    );
  }

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.dispatchEvent(new Event(SESSION_CHANGED));
    router.push("/auth");
    router.refresh();
  };

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Quản trị GymCoach"
        description={`Đang đăng nhập: ${me.email}`}
        action={
          <button type="button" onClick={logout} className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-muted hover:text-text">
            Đăng xuất
          </button>
        }
      />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <div role="tablist" aria-label="Mục quản trị" className="flex flex-wrap gap-2">
          {([["users", "Người dùng"], ["rules", "Quy tắc trả lời"], ["questions", "Câu hỏi hay gặp"], ["usage", "Nhu cầu & lỗi"]] as const).map(([id, label]) => (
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
        {tab === "users" && <UsersPanel />}
        {tab === "rules" && <RulesEditor />}
        {tab === "questions" && <QuestionsPanel />}
        {tab === "usage" && <UsagePanel />}
      </div>
    </>
  );
}

interface UserRow {
  email: string;
  name: string;
  createdAt: string;
  verified: boolean;
  summary: { goal: string | null; sessions: number; lastSession: string | null; latestWeightKg: number | null; injuries: string[]; mistakes: number; hasOnboarding: boolean };
}

function UsersPanel() {
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/admin/users", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { users?: UserRow[]; error?: string }) => {
        if (d.error) setErr(d.error);
        setUsers(d.users ?? []);
      });
  }, []);
  if (users === null) return <Card>Đang tải…</Card>;
  const unverified = users.filter((u) => !u.verified).length;
  const resendAll = async () => {
    if (!window.confirm(`Gửi lại thư xác nhận cho ${unverified} tài khoản chưa xác nhận?`)) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/admin/resend-verify", { method: "POST" });
      const d = (await r.json()) as { sent?: number; failed?: number; pending?: number; error?: string };
      if (!r.ok) setMsg(d.error ?? "Không gửi được.");
      else setMsg(`Đã gửi ${d.sent} thư${d.failed ? `, lỗi ${d.failed}` : ""}${d.pending ? `. Còn ${d.pending} tài khoản, bấm lại để gửi tiếp` : ""}.`);
    } catch {
      setMsg("Không kết nối được tới máy chủ.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-black">Người dùng ({users.length})</h2>
        {unverified > 0 && (
          <button type="button" disabled={busy} onClick={resendAll} className="rounded-full bg-accent px-4 py-2 text-sm font-black text-accent-ink disabled:opacity-40">
            Gửi lại thư xác nhận cho {unverified} tài khoản
          </button>
        )}
      </div>
      <p className="text-xs text-muted">Chỉ hiện tóm tắt. Không hiện mật khẩu.</p>
      {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
      {err && <p className="text-sm text-danger">{err}</p>}
      {users.length === 0 && !err && <p className="text-sm text-muted">Chưa có tài khoản nào.</p>}
      <ul className="flex flex-col divide-y divide-white/[0.06]">
        {users.map((u) => (
          <li key={u.email} className="flex flex-col gap-1 py-3 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-bold">{u.name || "(chưa đặt tên)"} {!u.verified && <span className="ml-1 rounded-full bg-warn/15 px-2 py-0.5 text-[10px] font-bold text-warn">chưa xác nhận</span>}</span>
              <span className="text-xs text-muted">{u.email}</span>
            </div>
            <div className="text-xs text-muted">
              {u.summary.hasOnboarding ? "Đã làm bảng hỏi" : "Chưa làm bảng hỏi"} · {u.summary.sessions} buổi · lỗi đã chụp {u.summary.mistakes}
              {u.summary.latestWeightKg !== null ? ` · ${u.summary.latestWeightKg} kg` : ""}
              {u.summary.injuries.length ? ` · vùng đau: ${u.summary.injuries.join(", ")}` : ""}
            </div>
            <div className="text-[11px] text-muted">Tạo lúc {u.createdAt ? u.createdAt.slice(0, 10) : "—"}{u.summary.lastSession ? ` · buổi gần nhất ${u.summary.lastSession.slice(0, 10)}` : ""}</div>
          </li>
        ))}
      </ul>
    </Card>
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
