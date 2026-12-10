"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { PT_MSG_MAX, type PtMessage } from "@/lib/pt-chat/thread";

const POLL_MS = 15_000;

// Chat với PT người thật: tin nhắn lưu trên máy chủ, PT trả lời trong giao diện admin.
// Lỗi phía trình duyệt đi qua mã cố định để hiển thị đúng ngôn ngữ đang chọn.
const CONNECT_ERR = "__connect__";
const SEND_ERR = "__send__";

export function PtChatPanel() {
  const { t } = useLocale();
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
      .catch(() => setError(CONNECT_ERR));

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
        .catch(() => alive && setError(CONNECT_ERR));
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
      if (!r.ok) setError(d.error ?? SEND_ERR);
      else {
        setInput("");
        await load();
      }
    } catch {
      setError(CONNECT_ERR);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs leading-relaxed text-muted">
        {t("pt.disclaimer")}
      </p>

      <div ref={listRef} className="flex max-h-[50vh] min-h-64 flex-col gap-3 overflow-y-auto rounded-3xl border border-white/[0.08] bg-card p-4" aria-live="polite">
        {messages === null && <p className="text-sm text-muted">{t("pt.loading")}</p>}
        {messages?.length === 0 && <p className="text-sm text-muted">{t("pt.empty")}</p>}
        {messages?.map((m) => (
          <div key={m.id} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === "user" ? "ml-auto bg-accent text-accent-ink" : "bg-surface-2 text-text"}`}>
            {m.from === "pt" && <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted">PT</div>}
            {m.body}
          </div>
        ))}
      </div>

      {waiting && <p className="text-xs text-muted">{t("pt.waiting")}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error === CONNECT_ERR ? t("pt.err.connect") : error === SEND_ERR ? t("pt.err.send") : error}</p>}

      <Card className="p-3">
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
          <label className="sr-only" htmlFor="pt-input">{t("pt.srLabel")}</label>
          <input
            id="pt-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={PT_MSG_MAX}
            placeholder={t("pt.ph")}
            className="min-w-0 flex-1 rounded-full border border-border bg-surface px-4 py-2.5 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
          />
          <button type="submit" disabled={busy || !input.trim()} className="rounded-full bg-accent px-5 py-2.5 text-sm font-black text-accent-ink disabled:opacity-40">
            {t("pt.send")}
          </button>
        </form>
      </Card>
    </div>
  );
}
