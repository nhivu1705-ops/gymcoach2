"use client";

import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { loadHistory, localDateKey } from "@/lib/progress/history";
import { loadInjuries } from "@/lib/session/injury";
import { focusForDate } from "@/lib/session/week";
import { loadOnboarding } from "@/lib/onboarding/onboarding";
import { summarizeRecent, type ChatMessage } from "@/lib/coach-chat/context";
import { matchAutoReply } from "@/lib/coach-chat/auto-reply";
import { CHAT_RULES } from "@/data/chat-rules";
import type { AutoRule } from "@/lib/coach-chat/auto-reply";
import { GOALS, type Goal } from "@/lib/session/plan";
import { readJSON } from "@/lib/storage";

const GOAL_KEY = "gymcoach.goal.v1";
const isGoal = (v: unknown): v is Goal => typeof v === "string" && v in GOALS;
const CHIPS = [
  "Hôm nay tôi chỉ có 10 phút và hơi mệt",
  "Điều chỉnh lịch tập tuần này",
  "Hôm qua ăn dư 400 kcal, bù thế nào?",
  "Thay bài tập khi đau đầu gối",
];
const GREETING: ChatMessage = { role: "assistant", text: "Chào bạn! Hôm nay bạn muốn tập gì? Tôi có thể đọc lịch sử tập và vùng cần chú ý của bạn để gợi ý." };

// Ngữ cảnh lấy từ trình duyệt rồi tóm tắt, chỉ gửi những gì cần để trả lời.
function collectContext() {
  const onboarding = loadOnboarding();
  const today = localDateKey(new Date());
  return {
    goal: readJSON<Goal>(GOAL_KEY, isGoal, "base"),
    level: onboarding?.level ?? null,
    daysPerWeek: onboarding?.daysPerWeek ?? null,
    equipment: onboarding?.equipment ?? null,
    injuries: loadInjuries(),
    todayFocus: focusForDate(today).label,
    recent: summarizeRecent(loadHistory()),
  };
}

export function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  // Quy tắc từ máy chủ nếu admin đã lưu, không thì dùng bộ mặc định trong code
  const [rules, setRules] = useState<readonly AutoRule[]>(CHAT_RULES);
  useEffect(() => {
    fetch("/api/rules")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { rules?: AutoRule[] } | null) => {
        if (d?.rules) setRules(d.rules);
      })
      .catch(() => {});
  }, []);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    // Câu hỏi thường gặp được trả lời ngay, không gọi AI
    const auto = matchAutoReply(text, rules);
    if (auto) {
      setMessages([...messages, { role: "user", text }, { role: "assistant", text: auto.answer, auto: true }]);
      setInput("");
      return;
    }
    const next: ChatMessage[] = [...messages, { role: "user", text }];
    // Gửi kèm tối đa 12 tin gần nhất, bỏ các tin của AI ở đầu vì hội thoại phải bắt đầu bằng tin của bạn
    const history = next.slice(-12);
    while (history.length > 1 && history[0].role === "assistant") history.shift();
    setMessages(next);
    setInput("");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/coach-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, context: collectContext() }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(data.error ?? "Không nhận được trả lời.");
      } else {
        setMessages((m) => [...m, { role: "assistant", text: data.reply! }]);
      }
    } catch {
      setError("Không kết nối được tới máy chủ. Kiểm tra mạng rồi thử lại.");
    } finally {
      setBusy(false);
      setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }), 50);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Hỏi PT AI" title="Chat với PT" description="Hỏi về lịch tập, cách điều chỉnh khi mệt hoặc đau, và dinh dưỡng cơ bản." />
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-5 md:p-8">
        <div ref={listRef} className="flex max-h-[55vh] min-h-72 flex-col gap-3 overflow-y-auto rounded-2xl border border-white/[0.08] bg-card p-4" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "ml-auto bg-accent text-accent-ink" : "bg-surface-2 text-text"}`}>
              {m.text}
              {m.auto && <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted">Trả lời tự động</div>}
            </div>
          ))}
          {busy && <div className="w-fit rounded-2xl bg-surface-2 px-4 py-2.5 text-sm text-muted">Đang trả lời…</div>}
        </div>

        {error && <p role="alert" className="text-sm text-danger">{error}</p>}

        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {CHIPS.map((c) => (
            <button key={c} type="button" disabled={busy} onClick={() => send(c)} className="shrink-0 rounded-full border border-white/10 px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-accent/40 hover:text-text disabled:opacity-40">
              {c}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex gap-2"
        >
          <label className="sr-only" htmlFor="chat-input">Nhập câu hỏi</label>
          <input
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi..."
            maxLength={800}
            className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
          />
          <button type="submit" disabled={busy || input.trim() === ""} className="rounded-full bg-accent px-5 py-3 text-sm font-black text-accent-ink disabled:opacity-40">
            Gửi
          </button>
        </form>

        <p className="text-xs text-muted">
          Câu hỏi và tóm tắt buổi tập gần đây được gửi tới máy chủ để AI trả lời. Không lưu trên máy chủ. Nếu đau hoặc chóng mặt, dừng tập và gặp bác sĩ.
        </p>
      </div>
    </>
  );
}
