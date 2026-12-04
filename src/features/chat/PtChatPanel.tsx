"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PT_MSG_MAX, type PtMessage } from "@/lib/pt-chat/thread";

const POLL_MS = 15_000;

// Chat với PT người thật: tin nhắn lưu trên máy chủ, PT trả lời trong giao diện admin.
export function PtChatPanel() {
  const [messages, setMessages] = useState<PtMessage[] | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const load = () =>
    fetch("/api/pt-chat", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ messages?: PtMessage[]; waiting?: boolean; error?: string }>)
      .then((d) => {
        if (d.error) setError(d.error);
        else {
          setMessages(d.messages ?? []);
          setWaiting(Boolean(d.waiting));
          setError(null);
        }
      })
      .catch(() => setError("Không kết nối được tới máy chủ."));

  useEffect(() => {
    let alive = true;
    const tick = () =>
      fetch("/api/pt-chat", { cache: "no-store" })
        .then((r) => r.json() as Promise<{ messages?: PtMessage[]; waiting?: boolean; error?: string }>)
        .then((d) => {
          if (!alive) return;
          if (d.error) setError(d.error);
          else {
            setMessages(d.messages ?? []);
            setWaiting(Boolean(d.waiting));
            setError(null);
          }
        })
        .catch(() => alive && setError("Không kết nối được tới máy chủ."));
    tick();
    const timer = window.setInterval(tick, POLL_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  const send = async () => {
    const body = input.trim();
    if (!body || busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/pt-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body }) });
      const d = (await r.json()) as { error?: string };
      if (!r.ok) setError(d.error ?? "Không gửi được.");
      else {
        setInput("");
        await load();
      }
    } catch {
      setError("Không kết nối được tới máy chủ.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs leading-relaxed text-muted">
        PT thật trả lời trong ngày, có thể chậm hơn AI. PT có thể đọc tin nhắn này. Không gửi số điện thoại hay thông tin nhạy cảm. Nếu đau hoặc chóng mặt, dừng tập và gặp bác sĩ.
      </p>

      <div ref={listRef} className="flex max-h-[50vh] min-h-64 flex-col gap-3 overflow-y-auto rounded-3xl border border-white/[0.08] bg-card p-4" aria-live="polite">
        {messages === null && <p className="text-sm text-muted">Đang tải…</p>}
        {messages?.length === 0 && <p className="text-sm text-muted">Chưa có tin nhắn. Hãy hỏi PT điều bạn cần.</p>}
        {messages?.map((m) => (
          <div key={m.id} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === "user" ? "ml-auto bg-accent text-accent-ink" : "bg-surface-2 text-text"}`}>
            {m.from === "pt" && <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-accent">PT</div>}
            {m.body}
          </div>
        ))}
      </div>

      {waiting && <p className="text-xs text-muted">Đã gửi. Đang chờ PT trả lời.</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      <Card className="p-3">
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
          <label className="sr-only" htmlFor="pt-input">Nhắn PT</label>
          <input
            id="pt-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={PT_MSG_MAX}
            placeholder="Nhắn cho PT…"
            className="min-w-0 flex-1 rounded-full border border-border bg-surface px-4 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
          />
          <button type="submit" disabled={busy || !input.trim()} className="rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40">
            Gửi
          </button>
        </form>
      </Card>
    </div>
  );
}
