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
import { translate } from "@/lib/i18n/i18n";
import { REGIONS } from "@/lib/progress/heatmap";
import { CHAT_HISTORY_KEY, isChatMessageList } from "@/lib/coach-chat/history";
import { useStoredValue } from "@/hooks/useStoredValue";
import { EXPERT_TOPICS, expertText, type ExpertTopic } from "@/data/expert-topics";
import { PtChatPanel } from "./PtChatPanel";
import { MemoryPanel } from "./MemoryPanel";
import { isMemoryList, MEMORY_KEY, type MemoryNote } from "@/lib/coach-chat/memory";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { translateApiMessage } from "@/lib/i18n/api-messages";
import type { MessageKey } from "@/lib/i18n/i18n";

const GOAL_KEY = "gymcoach.goal.v1";
const CLIENT_TIMEOUT_MS = 30_000;
const isGoal = (v: unknown): v is Goal => typeof v === "string" && v in GOALS;
const CHIP_KEYS: MessageKey[] = ["chat.chip.1", "chat.chip.2", "chat.chip.3", "chat.chip.4"];

type Translate = (key: MessageKey, vars?: Record<string, string | number>) => string;

function greeting(name: string, t: Translate): ChatMessage {
  return {
    role: "assistant",
    text: t("chat.greeting", { name: name || t("chat.greeting.fallback") }),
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
      ? `${translate("vi", SORENESS_LABEL[todaySoreness.level])}${todaySoreness.regions.length ? `: ${todaySoreness.regions.map(regionLabel).join(", ")}` : ""}`
      : null,
  };
}

/** Thẻ giải thích những gì AI nhận được. Dòng hiện đúng như gửi đi, tính khi người dùng mở thẻ. */
function AiContextPanel({ history }: { history: readonly SessionRecord[] }) {
  const { t } = useLocale();
  const [lines, setLines] = useState<string[] | null>(null);
  return (
    <details
      className="rounded-2xl border border-border bg-surface px-4 py-3 text-sm"
      onToggle={(e) => {
        if (e.currentTarget.open) setLines(contextLines(collectContext(history)));
      }}
    >
      <summary className="cursor-pointer font-bold">{t("chat.ai.title")}</summary>
      <div className="mt-3 flex flex-col gap-2 text-muted">
        <p>
          {t("chat.ai.desc", { pt: PT_KNOWLEDGE.length, n: Object.keys(EXERCISES).length })}
        </p>
        {lines ? (
          <ul className="flex flex-col gap-1 whitespace-pre-wrap font-mono text-xs">
            {lines.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs">{t("chat.ai.loading")}</p>
        )}
      </div>
    </details>
  );
}

const LINKS: { href: string; label: MessageKey }[] = [
  { href: "/coach", label: "chat.link.session" },
  { href: "/progress", label: "chat.link.progress" },
  { href: "/onboarding", label: "chat.link.goal" },
];

export function ChatApp() {
  const { t, locale } = useLocale();
  // "ai": hỏi trợ lý AI như trước. "pt": nhắn PT người thật, PT trả lời trong trang admin.
  const [mode, setMode] = useState<"ai" | "pt">("ai");
  const [rules, setRules] = useState<readonly AutoRule[]>(CHAT_RULES);
  const [history] = useStoredValue<SessionRecord[]>("gymcoach.history.v1", (v): v is SessionRecord[] => Array.isArray(v), []);
  // Hội thoại lưu trên máy; chưa có thì bắt đầu bằng lời chào
  const [stored, setStored] = useStoredValue<ChatMessage[] | null>(CHAT_HISTORY_KEY, (v): v is ChatMessage[] | null => v === null || isChatMessageList(v), null);
  // Tên đọc qua hook để máy chủ và trình duyệt dựng cùng một nội dung
  const [onboarding] = useStoredValue<Onboarding | null>(ONBOARDING_KEY, (v): v is Onboarding | null => v === null || isOnboarding(v), null);
  const messages: ChatMessage[] = stored && stored.length ? stored : [greeting(onboarding?.name ?? "", t)];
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

  // Câu hỏi mẫu (từ Góc chuyên gia cũ) hiện câu trả lời tĩnh ngay trong hội thoại, không gọi AI
  const showFaq = (topic: ExpertTopic) => {
    if (busy) return;
    setError(null);
    setRetryText(null);
    const text = expertText(topic, locale);
    setMessages([...messages, { role: "user", text: text.label }, { role: "assistant", text: text.answer, auto: true }]);
    scrollDown();
  };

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
          body: JSON.stringify({ messages: sendHistory, context: collectContext(history), lang: locale }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(data.error ? translateApiMessage(data.error, t) : t("chat.error.noReply"));
        setRetryText(text);
      } else {
        setMessages([...base, { role: "assistant", text: data.reply! }]);
      }
    } catch (err) {
      setError(err instanceof DOMException && err.name === "AbortError" ? t("chat.error.timeout") : t("chat.error.network"));
      setRetryText(text);
    } finally {
      setBusy(false);
      scrollDown();
    }
  };

  const clear = () => {
    const fresh = [greeting(onboarding?.name ?? "", t)];
    setMessages(fresh);
    setError(null);
    setRetryText(null);
  };

  const last = messages[messages.length - 1];

  return (
    <>
      <PageHeader
        eyebrow={t("chat.header.eyebrow")}
        title={t("chat.header.title")}
        description={t("chat.header.desc")}
        action={
          <button type="button" onClick={clear} className="rounded-full border border-border px-4 py-2 text-sm font-bold text-muted hover:text-text">
            {t("chat.clear")}
          </button>
        }
      />
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-5 md:p-8">
        {mode === "ai" && <AiContextPanel history={history} />}
        {mode === "ai" && <MemoryPanel />}
        <div role="tablist" aria-label={t("chat.tabs.label")} className="grid grid-cols-2 gap-1 rounded-full border border-border bg-surface p-1">
          {([["ai", "chat.tab.ai"], ["pt", "chat.tab.pt"]] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => setMode(key)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${mode === key ? "bg-accent text-accent-ink" : "text-muted hover:text-text"}`}
            >
              {t(label)}
            </button>
          ))}
        </div>
        {mode === "pt" ? <PtChatPanel /> : (<>
        <div ref={listRef} className="flex max-h-[55vh] min-h-72 flex-col gap-3 overflow-y-auto rounded-3xl border border-white/[0.08] bg-card p-4" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "ml-auto bg-accent text-accent-ink" : "bg-surface-2 text-text"}`}>
              {m.text}
              {m.auto && <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted">{t("chat.auto")}</div>}
            </div>
          ))}
          {busy && <div className="w-fit rounded-2xl bg-surface-2 px-4 py-2.5 text-sm text-muted">{t("chat.typing")}</div>}
        </div>

        {last?.role === "assistant" && !busy && (
          <div className="flex flex-wrap gap-2">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-full border border-accent/50 px-3.5 py-1.5 text-xs font-bold text-accent hover:bg-accent/10">
                {t(l.label)}
              </Link>
            ))}
          </div>
        )}

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            <span>{error}</span>
            {retryText && (
              <button type="button" onClick={() => send(retryText)} className="rounded-full bg-danger px-3 py-1.5 text-xs font-black text-text">
                {t("chat.retry")}
              </button>
            )}
          </div>
        )}

        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1" aria-label={t("chat.faq.label")}>
          {EXPERT_TOPICS.map((topic) => (
            <button key={topic.id} type="button" disabled={busy} onClick={() => showFaq(topic)} className="shrink-0 rounded-full border border-accent/40 px-3.5 py-1.5 text-sm font-bold text-accent transition-colors hover:bg-accent/10 disabled:opacity-40">
              {expertText(topic, locale).label}
            </button>
          ))}
        </div>

        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {CHIP_KEYS.map((k) => {
            const c = t(k);
            return (
            <button key={k} type="button" disabled={busy} onClick={() => send(c)} className="shrink-0 rounded-full border border-border px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-accent/40 hover:text-text disabled:opacity-40">
              {c}
            </button>
            );
          })}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
          <label className="sr-only" htmlFor="chat-input">{t("chat.input.label")}</label>
          <input
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("chat.input.placeholder")}
            maxLength={800}
            className="min-w-0 flex-1 rounded-full border border-border bg-surface px-5 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent"
          />
          <button type="submit" disabled={busy || input.trim() === ""} className="rounded-full bg-accent px-5 py-3 text-sm font-black text-accent-ink disabled:opacity-40">
            {t("chat.send")}
          </button>
        </form>

        <p className="text-xs text-muted">
          {t("chat.footer")}
        </p>
        </>)}
      </div>
    </>
  );
}
