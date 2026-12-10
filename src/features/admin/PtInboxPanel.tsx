"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { PT_MSG_MAX, type PtMessage } from "@/lib/pt-chat/thread";
import { type ApiErr, errText, pick } from "@/features/i18n/api-error";

interface Thread { email: string; lastAt: string | null; unanswered: number; last: string }

// Hộp thư PT: danh sách người đã nhắn bên trái, cuộc trò chuyện và ô trả lời bên phải
export function PtInboxPanel() {
  const { t, locale } = useLocale();
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<PtMessage[]>([]);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiErr | null>(null);
  const [netErr, setNetErr] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const loadThreads = () =>
    fetch("/api/admin/pt-chat", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ threads?: Thread[]; error?: string }>)
      .then((d) => {
        if (d.error) setError(d);
        else setThreads(d.threads ?? []);
      })
      .catch(() => setError({ errorKey: "adm.noConn" }));

  const loadThread = (email: string) =>
    fetch(`/api/admin/pt-chat?email=${encodeURIComponent(email)}`, { cache: "no-store" })
      .then((r) => r.json() as Promise<{ messages?: PtMessage[]; error?: string }>)
      .then((d) => {
        if (d.error) setError(d);
        else setMessages(d.messages ?? []);
      })
      .catch(() => setError({ errorKey: "adm.noConn" }));

  useEffect(() => {
    let alive = true;
    const tick = () => {
      fetch("/api/admin/pt-chat", { cache: "no-store" })
        .then((r) => r.json() as Promise<{ threads?: Thread[]; error?: string }>)
        .then((d) => {
          if (!alive) return;
          if (d.error) setError(d);
          else {
            setThreads(d.threads ?? []);
            setNetErr(false);
          }
        })
        .catch(() => {
          if (alive) setNetErr(true);
        });
    };
    tick();
    const timer = window.setInterval(tick, 20_000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    let alive = true;
    const tick = () =>
      fetch(`/api/admin/pt-chat?email=${encodeURIComponent(selected)}`, { cache: "no-store" })
        .then((r) => r.json() as Promise<{ messages?: PtMessage[]; error?: string }>)
        .then((d) => {
          if (!alive) return;
          if (!d.error) setMessages(d.messages ?? []);
        })
        .catch(() => undefined);
    tick();
    const timer = window.setInterval(tick, 15_000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [selected]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  const open = (email: string) => {
    setSelected(email);
    setMessages([]);
    setError(null);
    loadThread(email);
  };

  const send = async () => {
    if (!selected || !reply.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/admin/pt-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: selected, body: reply }) });
      const d = (await r.json()) as { error?: string };
      if (!r.ok) setError(pick(d, "adm.sendFail"));
      else {
        setReply("");
        await loadThread(selected);
        await loadThreads();
      }
    } catch {
      setError({ errorKey: "adm.noConn" });
    } finally {
      setBusy(false);
    }
  };

  if (threads === null && !error && !netErr) return <Card>{t("adm.p.loading")}</Card>;

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <Card className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto p-3">
        <h2 className="px-2 text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("adm.p.list", { n: threads?.length ?? 0 })}</h2>
        {threads?.length === 0 && <p className="px-2 text-sm text-muted">{t("adm.p.none")}</p>}
        {threads?.map((th) => (
          <button
            key={th.email}
            type="button"
            onClick={() => open(th.email)}
            className={`flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors ${selected === th.email ? "border-accent/40 bg-accent/10" : "border-border hover:border-border"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-bold">{th.email}</span>
              {th.unanswered > 0 && <span className="shrink-0 rounded-full bg-warn px-2 py-0.5 text-[11px] font-black text-cta-ink">{th.unanswered}</span>}
            </div>
            <span className="truncate text-xs text-muted">{th.last || "—"}</span>
          </button>
        ))}
      </Card>

      <Card className="flex min-h-80 flex-col gap-3">
        {!selected && <p className="text-sm text-muted">{t("adm.p.pick")}</p>}
        {selected && (
          <>
            <div className="text-sm font-black">{selected}</div>
            <div ref={listRef} className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto rounded-2xl border border-border bg-surface-2/60 p-3">
              {messages.length === 0 && <p className="text-sm text-muted">{t("adm.p.noMsgs")}</p>}
              {messages.map((m) => (
                <div key={m.id} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${m.from === "pt" ? "ml-auto bg-accent text-accent-ink" : "bg-surface-2 text-text"}`}>
                  {m.body}
                  <div className="mt-1 text-[10px] opacity-70">{new Date(m.at).toLocaleString(locale === "en" ? "en-US" : "vi-VN")}</div>
                </div>
              ))}
            </div>
            {(error || netErr) && <p role="alert" className="text-sm text-danger">{errText(error, t) ?? t("adm.noConn")}</p>}
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
              <input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                maxLength={PT_MSG_MAX}
                placeholder={t("adm.p.placeholder")}
                className="min-w-0 flex-1 rounded-full border border-border bg-surface px-4 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
              />
              <button type="submit" disabled={busy || !reply.trim()} className="rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40">
                {t("adm.p.send")}
              </button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}
