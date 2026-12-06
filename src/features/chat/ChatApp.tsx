"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { localDateKey, type SessionRecord } from "@/lib/progress/history";
import { loadInjuries } from "@/lib/session/injury";
import { buildTodayPlan, loadTodayInputs, todayPlanSummary } from "@/lib/planner/today-plan";
import { isOnboarding, loadOnboarding, ONBOARDING_KEY, type Onboarding } from "@/lib/onboarding/onboarding";
import { contextLines, summarizeRecent, type ChatMessage, type CoachContext } from "@/lib/coach-chat/context";
import { PT_KNOWLEDGE } from "@/data/pt-knowledge";
import { EXERCISES } from "@/lib/pose/exercises";
import { matchAutoReply, type AutoRule } from "@/lib/coach-chat/auto-reply";
import { CHAT_RULES } from "@/data/chat-rules";
import { GOALS, type Goal } from "@/lib/session/plan";
import { readJSON } from "@/lib/storage";
import { correctionTips } from "@/lib/coach/corrections";
import { deloadAdvice } from "@/lib/session/deload";
import { goalProgress, loadGoals } from "@/lib/progress/goals";
import { loadSoreness, SORENESS_LABEL } from "@/lib/recovery/soreness";
import { REGIONS } from "@/lib/progress/heatmap";
import { CHAT_HISTORY_KEY, isChatMessageList } from "@/lib/coach-chat/history";
import { useStoredValue } from "@/hooks/useStoredValue";
import { PtChatPanel } from "./PtChatPanel";
import { MemoryPanel } from "./MemoryPanel";
import { isMemoryList, MEMORY_KEY, type MemoryNote } from "@/lib/coach-chat/memory";

const GOAL_KEY = "gymcoach.goal.v1";
const CLIENT_TIMEOUT_MS = 30_000;
const isGoal = (v: unknown): v is Goal => typeof v === "string" && v in GOALS;
const CHIPS = [
  "Hôm nay tôi chỉ có 10 phút và hơi mệt",
  "Điều chỉnh lịch tập tuần này",
  "Hôm qua ăn dư 400 kcal, bù thế nào?",
  "Thay bài tập khi đau đầu gối",
];

function greeting(name: string): ChatMessage {
  return {
    role: "assistant",
    text: `Chào ${name || "bạn"}! Hôm nay bạn muốn tập gì? Mình đọc được lịch sử, lỗi form hay gặp và mục tiêu của bạn để gợi ý.`,
  };
}

// Ngữ cảnh lấy từ dữ liệu trên máy, tóm tắt trước khi gửi đi
function collectContext(history: readonly SessionRecord[]): CoachContext {
  const onboarding = loadOnboarding();
  const now = new Date();
  const today = localDateKey(now);
  // Cùng nguồn với Tổng quan và /coach, nên chat nói đúng buổi người dùng đang thấy
  const { plan } = buildTodayPlan(loadTodayInputs(), now, today);
  const goals = goalProgress(loadGoals(), history);
  const todaySoreness = loadSoreness().find((e) => e.date === today) ?? null;
  const regionLabel = (id: string) => REGIONS.find((r) => r.id === id)?.label ?? id;
  const deload = deloadAdvice(history);
  return {
    goal: readJSON<Goal>(GOAL_KEY, isGoal, "base"),
    level: onboarding?.level ?? null,
    daysPerWeek: onboarding?.daysPerWeek ?? null,
    equipment: onboarding?.equipment ?? null,
    injuries: loadInjuries(),
    todayFocus: todayPlanSummary(plan),
    recent: summarizeRecent(history),
    faults: correctionTips(history, 3).map((t) => `${t.exerciseName}: ${t.label}`),
    deload: deload.recommend ? deload.reason : null,
    goals: goals.map((g) => ({ exercise: g.exercise, target: g.target, done: g.done })),
    memory: readJSON<MemoryNote[]>(MEMORY_KEY, isMemoryList, []).map((n) => n.text),
    soreness: todaySoreness && todaySoreness.level > 0
      ? `${SORENESS_LABEL[todaySoreness.level]}${todaySoreness.regions.length ? `: ${todaySoreness.regions.map(regionLabel).join(", ")}` : ""}`
      : null,
  };
}

/** Thẻ giải thích những gì AI nhận được. Dòng hiện đúng như gửi đi, tính khi người dùng mở thẻ. */
function AiContextPanel({ history }: { history: readonly SessionRecord[] }) {
  const [lines, setLines] = useState<string[] | null>(null);
  return (
    <details
      className="rounded-2xl border border-border bg-surface px-4 py-3 text-sm"
      onToggle={(e) => {
        if (e.currentTarget.open) setLines(contextLines(collectContext(history)));
      }}
    >
      <summary className="cursor-pointer font-bold">AI thấy gì?</summary>
      <div className="mt-3 flex flex-col gap-2 text-muted">
        <p>
          Mỗi câu hỏi kèm tóm tắt dưới đây, cộng {PT_KNOWLEDGE.length} mục kiến thức PT và danh mục {Object.keys(EXERCISES).length} bài AI của app. Không gửi toàn bộ lịch sử.
        </p>
        {lines ? (
          <ul className="flex flex-col gap-1 whitespace-pre-wrap font-mono text-xs">
            {lines.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs">Đang tải…</p>
        )}
      </div>
    </details>
  );
}

const LINKS = [
  { href: "/coach", label: "Vào buổi tập" },
  { href: "/progress", label: "Xem tiến độ và lỗi" },
  { href: "/onboarding", label: "Đổi mục tiêu" },
];

export function ChatApp() {
  // "ai": hỏi trợ lý AI như trước. "pt": nhắn PT người thật, PT trả lời trong trang admin.
  const [mode, setMode] = useState<"ai" | "pt">("ai");
  const [rules, setRules] = useState<readonly AutoRule[]>(CHAT_RULES);
  const [history] = useStoredValue<SessionRecord[]>("gymcoach.history.v1", (v): v is SessionRecord[] => Array.isArray(v), []);
  // Hội thoại lưu trên máy; chưa có thì bắt đầu bằng lời chào
  const [stored, setStored] = useStoredValue<ChatMessage[] | null>(CHAT_HISTORY_KEY, (v): v is ChatMessage[] | null => v === null || isChatMessageList(v), null);
  // Tên đọc qua hook để máy chủ và trình duyệt dựng cùng một nội dung
  const [onboarding] = useStoredValue<Onboarding | null>(ONBOARDING_KEY, (v): v is Onboarding | null => v === null || isOnboarding(v), null);
  const messages: ChatMessage[] = stored && stored.length ? stored : [greeting(onboarding?.name ?? "")];
  const setMessages = (next: ChatMessage[]) => setStored(next.slice(-40));
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryText, setRetryText] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/rules")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { rules?: AutoRule[] } | null) => {
        if (d?.rules) setRules(d.rules);
      })
      .catch(() => {});
  }, []);

  const scrollDown = () => setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }), 50);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    setError(null);
    setRetryText(null);
    setInput("");
    const base: ChatMessage[] = [...messages, { role: "user", text }];

    // Câu hỏi thường gặp được trả lời ngay, không gọi AI
    const auto = matchAutoReply(text, rules);
    if (auto) {
      setMessages([...base, { role: "assistant", text: auto.answer, auto: true }]);
      return scrollDown();
    }

    setMessages(base);
    setBusy(true);
    scrollDown();
    // Gửi kèm tối đa 12 tin gần nhất, bỏ các tin của AI ở đầu vì hội thoại phải bắt đầu bằng tin của bạn
    const sendHistory = base.slice(-12);
    while (sendHistory.length > 1 && sendHistory[0].role === "assistant") sendHistory.shift();
    try {
      // Chờ tối đa 30 giây, sau đó báo lỗi và cho bấm "Thử lại" thay vì kẹt ở "Đang trả lời…"
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
      let res: Response;
      try {
        res = await fetch("/api/coach-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: sendHistory, context: collectContext(history) }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(data.error ?? "Không nhận được trả lời.");
        setRetryText(text);
      } else {
        setMessages([...base, { role: "assistant", text: data.reply! }]);
      }
    } catch (err) {
      setError(err instanceof DOMException && err.name === "AbortError" ? "AI trả lời quá lâu. Bấm Thử lại." : "Không kết nối được tới máy chủ. Kiểm tra mạng rồi thử lại.");
      setRetryText(text);
    } finally {
      setBusy(false);
      scrollDown();
    }
  };

  const clear = () => {
    const fresh = [greeting(onboarding?.name ?? "")];
    setMessages(fresh);
    setError(null);
    setRetryText(null);
  };

  const last = messages[messages.length - 1];

  return (
    <>
      <PageHeader
        eyebrow="Hỏi PT AI"
        title="Chat với PT"
        description="Hỏi về lịch tập, cách sửa khi mệt hoặc đau, và dinh dưỡng cơ bản."
        action={
          <button type="button" onClick={clear} className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">
            Xoá hội thoại
          </button>
        }
      />
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-5 md:p-8">
        {mode === "ai" && <AiContextPanel history={history} />}
        {mode === "ai" && <MemoryPanel />}
        <div role="tablist" aria-label="Kiểu trò chuyện" className="grid grid-cols-2 gap-1 rounded-full border border-border bg-surface p-1">
          {([["ai", "Hỏi AI"], ["pt", "Nhắn PT thật"]] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => setMode(key)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${mode === key ? "bg-accent text-accent-ink" : "text-muted hover:text-text"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {mode === "pt" ? <PtChatPanel /> : (<>
        <div ref={listRef} className="flex max-h-[55vh] min-h-72 flex-col gap-3 overflow-y-auto rounded-3xl border border-white/[0.08] bg-card p-4" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "ml-auto bg-accent text-accent-ink" : "bg-surface-2 text-text"}`}>
              {m.text}
              {m.auto && <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted">Trả lời tự động</div>}
            </div>
          ))}
          {busy && <div className="w-fit rounded-2xl bg-surface-2 px-4 py-2.5 text-sm text-muted">Đang trả lời…</div>}
        </div>

        {last?.role === "assistant" && !busy && (
          <div className="flex flex-wrap gap-2">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-full border border-accent/50 px-3.5 py-1.5 text-xs font-bold text-accent hover:bg-accent/10">
                {l.label}
              </Link>
            ))}
          </div>
        )}

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            <span>{error}</span>
            {retryText && (
              <button type="button" onClick={() => send(retryText)} className="rounded-full bg-danger px-3 py-1.5 text-xs font-black text-text">
                Thử lại
              </button>
            )}
          </div>
        )}

        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {CHIPS.map((c) => (
            <button key={c} type="button" disabled={busy} onClick={() => send(c)} className="shrink-0 rounded-full border border-border px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-accent/40 hover:text-text disabled:opacity-40">
              {c}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
          <label className="sr-only" htmlFor="chat-input">Nhập câu hỏi</label>
          <input
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi..."
            maxLength={800}
            className="min-w-0 flex-1 rounded-full border border-border bg-surface px-5 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
          />
          <button type="submit" disabled={busy || input.trim() === ""} className="rounded-full bg-accent px-5 py-3 text-sm font-black text-accent-ink disabled:opacity-40">
            Gửi
          </button>
        </form>

        <p className="text-xs text-muted">
          Câu hỏi và tóm tắt buổi tập, lỗi form, mục tiêu được gửi tới máy chủ để AI trả lời, không lưu trên máy chủ. Hội thoại chỉ lưu trên thiết bị này. Nếu đau hoặc chóng mặt, dừng tập và gặp bác sĩ.
        </p>
        </>)}
      </div>
    </>
  );
}
