"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PT_MSG_MAX, type PtMessage } from "@/lib/pt-chat/thread";

interface Thread { email: string; lastAt: string | null; unanswered: number; last: string }

// Hộp thư PT: danh sách người đã nhắn bên trái, cuộc trò chuyện và ô trả lời bên phải
export function PtInboxPanel() {
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<PtMessage[]>([]);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const loadThreads = () =>
    fetch("/api/admin/pt-chat", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ threads?: Thread[]; error?: string }>)
      .then((d) => {
        if (d.error) setError(d.error);
        else setThreads(d.threads ?? []);
      })
      .catch(() => setError("Không kết nối được tới máy chủ."));

  const loadThread = (email: string) =>
    fetch(`/api/admin/pt-chat?email=${encodeURIComponent(email)}`, { cache: "no-store" })
      .then((r) => r.json() as Promise<{ messages?: PtMessage[]; error?: string }>)
      .then((d) => {
        if (d.error) setError(d.error);
        else setMessages(d.messages ?? []);
      })
      .catch(() => setError("Không kết nối được tới máy chủ."));

  useEffect(() => {
    let alive = true;
    const tick = () => {
      fetch("/api/admin/pt-chat", { cache: "no-store" })
        .then((r) => r.json() as Promise<{ threads?: Thread[]; error?: string }>)
        .then((d) => {
          if (!alive) return;
          if (d.error) setError(d.error);
          else setThreads(d.threads ?? []);
        })
        .catch(() => alive && setError("Không kết nối được tới máy chủ."));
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
      if (!r.ok) setError(d.error ?? "Không gửi được.");
      else {
        setReply("");
        await loadThread(selected);
        await loadThreads();
      }
    } catch {
      setError("Không kết nối được tới máy chủ.");
    } finally {
      setBusy(false);
    }
  };

  if (threads === null && !error) return <Card>Đang tải hộp thư…</Card>;

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <Card className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto p-3">
        <h2 className="px-2 text-xs font-bold uppercase tracking-[0.2em] text-muted">Người đã nhắn ({threads?.length ?? 0})</h2>
        {threads?.length === 0 && <p className="px-2 text-sm text-muted">Chưa có tin nhắn nào.</p>}
        {threads?.map((t) => (
          <button
            key={t.email}
            type="button"
            onClick={() => open(t.email)}
            className={`flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors ${selected === t.email ? "border-accent/40 bg-accent/10" : "border-white/[0.06] hover:border-white/15"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-bold">{t.email}</span>
              {t.unanswered > 0 && <span className="shrink-0 rounded-full bg-warn px-2 py-0.5 text-[11px] font-black text-slate-900">{t.unanswered}</span>}
            </div>
            <span className="truncate text-xs text-muted">{t.last || "—"}</span>
          </button>
        ))}
      </Card>

      <Card className="flex min-h-80 flex-col gap-3">
        {!selected && <p className="text-sm text-muted">Chọn một người để xem cuộc trò chuyện.</p>}
        {selected && (
          <>
            <div className="text-sm font-black">{selected}</div>
            <div ref={listRef} className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto rounded-2xl border border-white/[0.06] bg-slate-950/40 p-3">
              {messages.length === 0 && <p className="text-sm text-muted">Chưa có tin nhắn.</p>}
              {messages.map((m) => (
                <div key={m.id} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${m.from === "pt" ? "ml-auto bg-accent text-accent-ink" : "bg-surface-2 text-text"}`}>
                  {m.body}
                  <div className="mt-1 text-[10px] opacity-70">{new Date(m.at).toLocaleString("vi-VN")}</div>
                </div>
              ))}
            </div>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
              <input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                maxLength={PT_MSG_MAX}
                placeholder="Trả lời với tư cách PT…"
                className="min-w-0 flex-1 rounded-full border border-border bg-surface px-4 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
              />
              <button type="submit" disabled={busy || !reply.trim()} className="rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40">
                Gửi
              </button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}
