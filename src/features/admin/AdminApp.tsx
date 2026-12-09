"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import type { AutoRule } from "@/lib/coach-chat/auto-reply";
import { avgSeconds, photoSuccessPct, type DayStat } from "@/lib/admin/stats";
import { StatTile } from "./AdminUI";

export type AdminTab = "overview" | "users" | "rules" | "questions" | "usage" | "settings" | "exercises" | "community" | "ptchat";
interface TopItem { text: string; count: number }

interface UserRow {
  email: string;
  name: string;
  createdAt: string;
  verified: boolean;
  summary: { goal: string | null; sessions: number; lastSession: string | null; latestWeightKg: number | null; injuries: string[]; mistakes: number; hasOnboarding: boolean };
}

type UserFilter = "all" | "unverified" | "noOnboarding";
const USER_FILTERS: { key: UserFilter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "unverified", label: "Chưa xác nhận" },
  { key: "noOnboarding", label: "Chưa làm bảng hỏi" },
];

export function UsersPanel() {
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<UserFilter>("all");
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
  const noOnboarding = users.filter((u) => !u.summary.hasOnboarding).length;
  const q = query.trim().toLowerCase();
  const shown = users.filter((u) => {
    if (filter === "unverified" && u.verified) return false;
    if (filter === "noOnboarding" && u.summary.hasOnboarding) return false;
    if (!q) return true;
    return (u.name || "").toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });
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
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Tổng tài khoản" value={users.length} />
        <StatTile label="Đã xác nhận" value={users.length - unverified} tone="accent" />
        <StatTile label="Chưa xác nhận" value={unverified} tone={unverified > 0 ? "warn" : "default"} />
        <StatTile label="Chưa làm bảng hỏi" value={noOnboarding} />
      </div>
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-black">Danh sách ({shown.length}/{users.length})</h2>
          {unverified > 0 && (
            <button type="button" disabled={busy} onClick={resendAll} className="rounded-full bg-accent px-4 py-2 text-sm font-black text-accent-ink disabled:opacity-40">
              Gửi lại thư xác nhận cho {unverified} tài khoản
            </button>
          )}
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên hoặc email"
            aria-label="Tìm người dùng"
            className="min-w-0 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-accent md:max-w-xs md:flex-1"
          />
          <div role="group" aria-label="Lọc người dùng" className="flex flex-wrap gap-2">
            {USER_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  filter === f.key ? "border-accent bg-accent text-accent-ink" : "border-border text-muted hover:border-accent/50 hover:text-text"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted">Chỉ hiện tóm tắt. Không hiện mật khẩu.</p>
        {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
        {err && <p className="text-sm text-danger">{err}</p>}
        {users.length === 0 && !err && <p className="text-sm text-muted">Chưa có tài khoản nào.</p>}
        {selected && <UserDetail key={selected} email={selected} onClose={() => setSelected(null)} />}
        {users.length > 0 && shown.length === 0 && <p className="text-sm text-muted">Không có tài khoản khớp bộ lọc.</p>}
        <ul className="flex flex-col gap-2">
          {shown.map((u) => (
            <li key={u.email} className="flex flex-col gap-2 rounded-2xl border border-border bg-surface-2/60 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{u.name || "(chưa đặt tên)"}</span>
                  {!u.verified && <span className="rounded-full bg-warn/15 px-2 py-0.5 text-[10px] font-bold text-warn">chưa xác nhận</span>}
                  {!u.summary.hasOnboarding && <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-muted">chưa làm bảng hỏi</span>}
                </div>
                <span className="text-xs text-muted">{u.email}</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span>{u.summary.sessions} buổi</span>
                <span>Lỗi đã chụp: {u.summary.mistakes}</span>
                {u.summary.latestWeightKg !== null && <span>{u.summary.latestWeightKg} kg</span>}
                {u.summary.injuries.length > 0 && <span>Vùng đau: {u.summary.injuries.join(", ")}</span>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
                <span>Tạo lúc {u.createdAt ? u.createdAt.slice(0, 10) : "—"}{u.summary.lastSession ? ` · buổi gần nhất ${u.summary.lastSession.slice(0, 10)}` : ""}</span>
                <button type="button" onClick={() => setSelected(u.email)} className="text-xs font-bold text-accent hover:underline">Xem chi tiết</button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export function RulesEditor() {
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
          className="rounded-xl border border-border px-4 py-2.5 text-sm font-bold"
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

export function QuestionsPanel() {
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

export function UsagePanel() {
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
  const maxPhoto = Math.max(1, ...days.map((d) => d.photos));
  const totalPhotos = days.reduce((n, d) => n + d.photos, 0);
  const totalPhotoErr = days.reduce((n, d) => n + d.photoErrors, 0);
  const totalMs = days.reduce((n, d) => n + d.photoMs, 0);
  const pct = photoSuccessPct(totalPhotos, totalPhotoErr);
  const sec = avgSeconds(totalPhotos, totalMs);
  return (
    <div className="flex flex-col gap-5">
      {err && <p className="text-sm text-danger">{err}</p>}
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Ảnh 14 ngày" value={totalPhotos} />
        <StatTile label="Thành công" value={pct === null ? "—" : `${pct}%`} tone={pct !== null && pct < 80 ? "warn" : "accent"} />
        <StatTile label="Trung bình" value={sec === null ? "—" : `${sec}s`} hint="Thời gian phản hồi" />
      </div>
      <Card className="flex flex-col gap-4">
        <h2 className="font-black">Chat với PT, 14 ngày</h2>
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
      <Card className="flex flex-col gap-4">
        <h2 className="font-black">Chụp ảnh tính calo, 14 ngày</h2>
        <div className="flex h-44 items-end gap-1.5" role="img" aria-label="Số lượt chụp ảnh theo ngày">
          {days.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1" title={`${d.date}: ${d.photos} ảnh, ${d.photoErrors} lỗi`}>
              <div className="flex w-full flex-col justify-end" style={{ height: 150 }}>
                <div className="w-full rounded-t bg-danger" style={{ height: Math.round((d.photoErrors / maxPhoto) * 150) }} />
                <div className="w-full bg-accent" style={{ height: Math.round(((d.photos - d.photoErrors) / maxPhoto) * 150) }} />
              </div>
              <span className="text-[10px] text-muted">{d.date.slice(8)}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted">Lime là ảnh phân tích thành công, đỏ là lỗi (503, timeout, hết hạn mức). Giới hạn và công tắc chỉnh ở mục Cài đặt.</p>
      </Card>
    </div>
  );
}

interface UserDetailData {
  email: string;
  name: string;
  createdAt: string;
  verified: boolean;
  summary: UserRow["summary"];
  recent: { date: string; exercises: string[]; validTotal: number; formPct: number }[];
  goals: Record<string, number>;
}

// Xem dữ liệu của một người dùng: tóm tắt, các buổi gần nhất và mục tiêu. Chỉ đọc.
function UserDetail({ email, onClose }: { email: string; onClose: () => void }) {
  const [d, setD] = useState<UserDetailData | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    fetch(`/api/admin/users/${encodeURIComponent(email)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((x: UserDetailData & { error?: string }) => {
        if (x.error) setErr(x.error);
        else setD(x);
      })
      .catch(() => setErr("Không tải được."));
  }, [email]);
  return (
    <Card className="flex flex-col gap-4 border-accent/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-black">{d?.name || email}</div>
          <div className="text-xs text-muted">{email}</div>
        </div>
        <button type="button" onClick={onClose} className="text-xs font-bold text-muted hover:text-text">Đóng</button>
      </div>
      {err && <p className="text-sm text-danger">{err}</p>}
      {!d && !err && <p className="text-sm text-muted">Đang tải…</p>}
      {d && (
        <>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">Buổi tập</div><div className="font-black">{d.summary.sessions}</div></div>
            <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">Cân nặng gần nhất</div><div className="font-black">{d.summary.latestWeightKg ?? "—"} kg</div></div>
            <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">Mục tiêu</div><div className="font-black">{d.summary.goal ?? "—"}</div></div>
            <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">Lỗi đã chụp</div><div className="font-black">{d.summary.mistakes}</div></div>
          </div>
          <div className="text-sm">
            <div className="font-bold">Vùng đau báo cáo</div>
            <div className="text-muted">{d.summary.injuries.length ? d.summary.injuries.join(", ") : "Không có"}</div>
          </div>
          <div className="text-sm">
            <div className="font-bold">Mục tiêu theo bài</div>
            <div className="text-muted">{Object.keys(d.goals).length ? Object.entries(d.goals).map(([k, v]) => `${k}: ${v} rep`).join(" · ") : "Chưa đặt"}</div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-sm font-bold">{d.recent.length} buổi gần nhất</div>
            {d.recent.length === 0 && <p className="text-sm text-muted">Chưa có buổi tập.</p>}
            <ul className="flex flex-col divide-y divide-border text-sm">
              {d.recent.map((r) => (
                <li key={r.date + r.exercises.join()} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0 truncate">{r.date} · {r.exercises.join(", ") || "—"}</span>
                  <span className="shrink-0 text-xs text-muted tabular-nums">{r.validTotal} rep · form {r.formPct}%</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-[11px] text-muted">Chỉ xem. Không sửa được dữ liệu của người dùng từ đây.</p>
        </>
      )}
    </Card>
  );
}
