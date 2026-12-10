"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/i18n";
import type { AutoRule } from "@/lib/coach-chat/auto-reply";
import { avgSeconds, photoSuccessPct, type DayStat } from "@/lib/admin/stats";
import { StatTile } from "./AdminUI";
import { type ApiErr, errText, pick } from "@/features/i18n/api-error";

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
const USER_FILTERS: { key: UserFilter; label: MessageKey }[] = [
  { key: "all", label: "adm.u.filter.all" },
  { key: "unverified", label: "adm.u.filter.unverified" },
  { key: "noOnboarding", label: "adm.u.filter.noOnboarding" },
];

export function UsersPanel() {
  const { t } = useLocale();
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<UserFilter>("all");
  useEffect(() => {
    fetch("/api/admin/users", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { users?: UserRow[]; error?: string }) => {
        if (d.error) setErr(d);
        setUsers(d.users ?? []);
      });
  }, []);
  if (users === null) return <Card>{t("adm.loading")}</Card>;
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
    if (!window.confirm(t("adm.u.resendConfirm", { n: unverified }))) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/admin/resend-verify", { method: "POST" });
      const d = (await r.json()) as { sent?: number; failed?: number; pending?: number; error?: string };
      if (!r.ok) setMsg(errText(pick(d, "adm.sendFail"), t));
      else
        setMsg(
          t("adm.u.sent", { n: d.sent ?? 0 }) +
            (d.failed ? t("adm.u.failedPart", { n: d.failed }) : "") +
            (d.pending ? t("adm.u.pendingPart", { n: d.pending }) : "") +
            ".",
        );
    } catch {
      setMsg(t("adm.noConn"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label={t("adm.u.stat.total")} value={users.length} />
        <StatTile label={t("adm.u.stat.verified")} value={users.length - unverified} tone="accent" />
        <StatTile label={t("adm.u.stat.unverified")} value={unverified} tone={unverified > 0 ? "warn" : "default"} />
        <StatTile label={t("adm.u.stat.noOnboarding")} value={noOnboarding} />
      </div>
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-black">{t("adm.u.list", { shown: shown.length, total: users.length })}</h2>
          {unverified > 0 && (
            <button type="button" disabled={busy} onClick={resendAll} className="rounded-full bg-accent px-4 py-2 text-sm font-black text-accent-ink disabled:opacity-40">
              {t("adm.u.resendBtn", { n: unverified })}
            </button>
          )}
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("adm.u.searchPh")}
            aria-label={t("adm.u.searchAria")}
            className="min-w-0 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-accent md:max-w-xs md:flex-1"
          />
          <div role="group" aria-label={t("adm.u.filterAria")} className="flex flex-wrap gap-2">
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
                {t(f.label)}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted">{t("adm.u.note")}</p>
        {msg && <p role="status" className="text-sm text-muted">{msg}</p>}
        {errText(err, t) && <p className="text-sm text-danger">{errText(err, t)}</p>}
        {users.length === 0 && !err && <p className="text-sm text-muted">{t("adm.u.none")}</p>}
        {selected && <UserDetail key={selected} email={selected} onClose={() => setSelected(null)} />}
        {users.length > 0 && shown.length === 0 && <p className="text-sm text-muted">{t("adm.u.noMatch")}</p>}
        <ul className="flex flex-col gap-2">
          {shown.map((u) => (
            <li key={u.email} className="flex flex-col gap-2 rounded-2xl border border-border bg-surface-2/60 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{u.name || t("adm.u.unnamed")}</span>
                  {!u.verified && <span className="rounded-full bg-warn/15 px-2 py-0.5 text-[10px] font-bold text-warn">{t("adm.u.tag.unverified")}</span>}
                  {!u.summary.hasOnboarding && <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-muted">{t("adm.u.tag.noOnboarding")}</span>}
                </div>
                <span className="text-xs text-muted">{u.email}</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span>{t("adm.u.sessions", { n: u.summary.sessions })}</span>
                <span>{t("adm.u.mistakes", { n: u.summary.mistakes })}</span>
                {u.summary.latestWeightKg !== null && <span>{u.summary.latestWeightKg} kg</span>}
                {u.summary.injuries.length > 0 && <span>{t("adm.u.injuries", { list: u.summary.injuries.join(", ") })}</span>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
                <span>
                  {t("adm.u.created", { date: u.createdAt ? u.createdAt.slice(0, 10) : "—" })}
                  {u.summary.lastSession ? t("adm.u.lastSession", { date: u.summary.lastSession.slice(0, 10) }) : ""}
                </span>
                <button type="button" onClick={() => setSelected(u.email)} className="text-xs font-bold text-accent hover:underline">{t("adm.u.detail")}</button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export function RulesEditor() {
  const { t } = useLocale();
  const [rules, setRules] = useState<AutoRule[] | null>(null);
  const [sourceKey, setSourceKey] = useState<MessageKey | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<ApiErr | null>(null);

  useEffect(() => {
    fetch("/api/admin/rules", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { rules: AutoRule[]; source: string; kvReady: boolean; error?: string }) => {
        if (d.error) setErr(d);
        setRules(d.rules);
        setSourceKey(d.kvReady === false ? "adm.r.srcMissing" : d.source === "server" ? "adm.r.srcServer" : "adm.r.srcDefault");
      });
  }, []);

  if (rules === null) return <Card>{t("adm.loading")}</Card>;

  const update = (i: number, patch: Partial<AutoRule>) => setRules(rules.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const save = async () => {
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/rules", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rules }) });
    const d = (await res.json()) as { ok?: boolean; error?: string; count?: number };
    if (res.ok) setMsg(t("adm.r.saved", { n: d.count ?? 0 }));
    else setErr(pick(d, "adm.saveFail"));
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{sourceKey ? t(sourceKey) : ""}</p>
      {rules.map((r, i) => (
        <Card key={`${r.id}-${i}`} className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <input
              aria-label={t("adm.r.idAria")}
              value={r.id}
              onChange={(e) => update(i, { id: e.target.value })}
              className="rounded-lg border border-border bg-surface-2 px-3 py-1.5 font-mono text-sm text-text"
            />
            <label className="flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" checked={!!r.safety} onChange={(e) => update(i, { safety: e.target.checked })} />
              {t("adm.r.safety")}
            </label>
            <button type="button" onClick={() => setRules(rules.filter((_, j) => j !== i))} className="text-xs text-danger hover:underline">
              {t("adm.delete")}
            </button>
          </div>
          <label className="flex flex-col gap-1 text-xs text-muted">
            {t("adm.r.keywords")}
            <input
              value={r.keywords.join(", ")}
              onChange={(e) => update(i, { keywords: e.target.value.split(",").map((k) => k.trim()).filter(Boolean) })}
              className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            {t("adm.r.answer")}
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
          onClick={() => setRules([...rules, { id: `rule-${rules.length + 1}`, keywords: [t("adm.r.newKeyword")], answer: t("adm.r.newAnswer") }])}
          className="rounded-xl border border-border px-4 py-2.5 text-sm font-bold"
        >
          {t("adm.r.add")}
        </button>
        <button type="button" onClick={save} className="rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink">
          {t("adm.r.save")}
        </button>
      </div>
      {msg && <p role="status" className="text-sm text-ok">{msg}</p>}
      {errText(err, t) && <p role="alert" className="text-sm text-danger">{errText(err, t)}</p>}
    </div>
  );
}

export function QuestionsPanel() {
  const { t } = useLocale();
  const [top, setTop] = useState<TopItem[] | null>(null);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [kvMissing, setKvMissing] = useState(false);
  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { top?: TopItem[]; error?: string; kvReady?: boolean }) => {
        if (d.error) setErr(d);
        else if (d.kvReady === false) setKvMissing(true);
        setTop(d.top ?? []);
      });
  }, []);
  if (top === null) return <Card>{t("adm.loading")}</Card>;
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-black">{t("adm.q.title")}</h2>
      <p className="text-xs text-muted">{t("adm.q.note")}</p>
      {kvMissing && <p className="text-sm text-danger">{t("adm.kv.hint")}</p>}
      {errText(err, t) && <p className="text-sm text-danger">{errText(err, t)}</p>}
      <ol className="flex flex-col gap-2 text-sm">
        {top.map((item) => (
          <li key={item.text} className="flex justify-between gap-3">
            <span className="truncate">{item.text}</span>
            <span className="font-bold text-accent">{item.count}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export function UsagePanel() {
  const { t } = useLocale();
  const [days, setDays] = useState<DayStat[] | null>(null);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [kvMissing, setKvMissing] = useState(false);
  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { days?: DayStat[]; error?: string; kvReady?: boolean }) => {
        if (d.error) setErr(d);
        else if (d.kvReady === false) setKvMissing(true);
        setDays(d.days ?? []);
      });
  }, []);
  if (days === null) return <Card>{t("adm.loading")}</Card>;
  const max = Math.max(1, ...days.map((d) => d.chats + d.errors));
  const maxPhoto = Math.max(1, ...days.map((d) => d.photos));
  const totalPhotos = days.reduce((n, d) => n + d.photos, 0);
  const totalPhotoErr = days.reduce((n, d) => n + d.photoErrors, 0);
  const totalMs = days.reduce((n, d) => n + d.photoMs, 0);
  const pct = photoSuccessPct(totalPhotos, totalPhotoErr);
  const sec = avgSeconds(totalPhotos, totalMs);
  return (
    <div className="flex flex-col gap-5">
      {kvMissing && <p className="text-sm text-danger">{t("adm.kv.short")}</p>}
      {errText(err, t) && <p className="text-sm text-danger">{errText(err, t)}</p>}
      <div className="grid grid-cols-3 gap-3">
        <StatTile label={t("adm.us.photos14")} value={totalPhotos} />
        <StatTile label={t("adm.us.success")} value={pct === null ? "—" : `${pct}%`} tone={pct !== null && pct < 80 ? "warn" : "accent"} />
        <StatTile label={t("adm.us.avg")} value={sec === null ? "—" : `${sec}s`} hint={t("adm.us.responseTime")} />
      </div>
      <Card className="flex flex-col gap-4">
        <h2 className="font-black">{t("adm.us.chatTitle")}</h2>
        <div className="flex h-44 items-end gap-1.5" role="img" aria-label={t("adm.us.chatAria")}>
          {days.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1" title={t("adm.us.chatTip", { date: d.date, n: d.chats, e: d.errors })}>
              <div className="flex w-full flex-col justify-end" style={{ height: 150 }}>
                <div className="w-full rounded-t bg-danger" style={{ height: Math.round((d.errors / max) * 150) }} />
                <div className="w-full bg-accent" style={{ height: Math.round((d.chats / max) * 150) }} />
              </div>
              <span className="text-[10px] text-muted">{d.date.slice(8)}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted">{t("adm.us.chatNote")}</p>
      </Card>
      <Card className="flex flex-col gap-4">
        <h2 className="font-black">{t("adm.us.photoTitle")}</h2>
        <div className="flex h-44 items-end gap-1.5" role="img" aria-label={t("adm.us.photoAria")}>
          {days.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1" title={t("adm.us.photoTip", { date: d.date, n: d.photos, e: d.photoErrors })}>
              <div className="flex w-full flex-col justify-end" style={{ height: 150 }}>
                <div className="w-full rounded-t bg-danger" style={{ height: Math.round((d.photoErrors / maxPhoto) * 150) }} />
                <div className="w-full bg-accent" style={{ height: Math.round(((d.photos - d.photoErrors) / maxPhoto) * 150) }} />
              </div>
              <span className="text-[10px] text-muted">{d.date.slice(8)}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted">{t("adm.us.photoNote")}</p>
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
  const { t } = useLocale();
  const [d, setD] = useState<UserDetailData | null>(null);
  const [err, setErr] = useState<ApiErr | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    fetch(`/api/admin/users/${encodeURIComponent(email)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((x: UserDetailData & { error?: string }) => {
        if (x.error) setErr(x);
        else setD(x);
      })
      .catch(() => setLoadFailed(true));
  }, [email]);
  return (
    <Card className="flex flex-col gap-4 border-accent/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-black">{d?.name || email}</div>
          <div className="text-xs text-muted">{email}</div>
        </div>
        <button type="button" onClick={onClose} className="text-xs font-bold text-muted hover:text-text">{t("adm.d.close")}</button>
      </div>
      {loadFailed && <p className="text-sm text-danger">{t("adm.loadFail")}</p>}
      {errText(err, t) && <p className="text-sm text-danger">{errText(err, t)}</p>}
      {!d && !err && !loadFailed && <p className="text-sm text-muted">{t("adm.loading")}</p>}
      {d && (
        <>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">{t("adm.d.sessions")}</div><div className="font-black">{d.summary.sessions}</div></div>
            <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">{t("adm.d.weight")}</div><div className="font-black">{d.summary.latestWeightKg ?? "—"} kg</div></div>
            <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">{t("adm.d.goal")}</div><div className="font-black">{d.summary.goal ?? "—"}</div></div>
            <div className="rounded-xl bg-surface-2 p-3"><div className="text-xs text-muted">{t("adm.d.mistakes")}</div><div className="font-black">{d.summary.mistakes}</div></div>
          </div>
          <div className="text-sm">
            <div className="font-bold">{t("adm.d.injuries")}</div>
            <div className="text-muted">{d.summary.injuries.length ? d.summary.injuries.join(", ") : t("adm.d.none")}</div>
          </div>
          <div className="text-sm">
            <div className="font-bold">{t("adm.d.goalsByEx")}</div>
            <div className="text-muted">{Object.keys(d.goals).length ? Object.entries(d.goals).map(([k, v]) => `${k}: ${v} rep`).join(" · ") : t("adm.d.notSet")}</div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-sm font-bold">{t("adm.d.recent", { n: d.recent.length })}</div>
            {d.recent.length === 0 && <p className="text-sm text-muted">{t("adm.d.noSessions")}</p>}
            <ul className="flex flex-col divide-y divide-border text-sm">
              {d.recent.map((r) => (
                <li key={r.date + r.exercises.join()} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0 truncate">{r.date} · {r.exercises.join(", ") || "—"}</span>
                  <span className="shrink-0 text-xs text-muted tabular-nums">{t("adm.d.rowStats", { reps: r.validTotal, pct: r.formPct })}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-[11px] text-muted">{t("adm.d.readonly")}</p>
        </>
      )}
    </Card>
  );
}
