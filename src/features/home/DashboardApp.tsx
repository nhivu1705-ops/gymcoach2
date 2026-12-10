"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { MuscleHeatmap } from "@/features/progress/MuscleHeatmap";
import { PoseFigure } from "@/features/library/PoseFigure";
import { useStoredValue } from "@/hooks/useStoredValue";
import { useTodayPlan } from "@/features/planner/useTodayPlan";
import { dashboardStats, dashboardTip, type DashboardStats } from "@/lib/home/dashboard";
import { muscleHeatStats } from "@/lib/progress/heatmap";
import { SorenessCard } from "./SorenessCard";
import { TodayPanel } from "./TodayPanel";
import { deloadAdvice } from "@/lib/session/deload";
import type { DailyPlan } from "@/lib/planner/adaptivePlanner";
import { EXERCISES } from "@/lib/pose/exercises";
import { HISTORY_KEY, isSessionRecord, type SessionRecord } from "@/lib/progress/history";
import { GOALS } from "@/lib/session/plan";
import { isTempChangeList, TEMP_CHANGES_KEY, tempNoticeKey, type TempChange } from "@/lib/session/temporary";
import type { Onboarding } from "@/lib/onboarding/onboarding";

const EMPTY: SessionRecord[] = [];
const isHistoryList = (v: unknown): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord);
const NO_CHANGES: TempChange[] = [];

export function DashboardApp({ onboarding }: { onboarding: Onboarding }) {
  const { t } = useLocale();
  // Lịch hôm nay lấy từ cùng nguồn với /coach và Chat, nên ba nơi luôn hiện cùng một buổi
  const { todayKey, plan, goal, injuries } = useTodayPlan();
  const [history] = useStoredValue<SessionRecord[]>(HISTORY_KEY, isHistoryList, EMPTY);
  const [tempChanges] = useStoredValue<TempChange[]>(TEMP_CHANGES_KEY, isTempChangeList, NO_CHANGES);

  if (todayKey === null || plan === null) {
    return <PageHeader eyebrow={t("dash.eyebrow")} title={t("dash.hello")} description={t("dash.loading")} />;
  }

  const tempNotice = tempNoticeKey(todayKey, tempChanges);
  const [y, m, d] = todayKey.split("-").map(Number);
  const now = new Date(y, m - 1, d, 12);
  const stats = dashboardStats(history, now, onboarding.daysPerWeek);
  const heat = muscleHeatStats(history, todayKey, 7);

  const advice = deloadAdvice(history);
  // Một tín hiệu quan trọng nhất hôm nay, giống ý tưởng "the one signal that matters today"
  const signal = advice.recommend ? advice.reason : dashboardTip(stats, injuries.length);

  return (
    <>
      {/* Thanh trên cùng giữ tên trang và lối vào trợ lý khi cuộn. pr-16 chừa chỗ cho nút ngôn ngữ trên điện thoại */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-surface/90 py-3 pl-5 pr-16 backdrop-blur-xl md:px-8">
        <span className="text-sm font-bold">{t("dash.title")}</span>
        <Link href="/chat" className="tap-target inline-flex items-center text-sm font-bold text-accent">
          {t("nav.chat")}
        </Link>
      </div>
      <PageHeader
        eyebrow={t("dash.eyebrowToday", { focus: plan.focusLabel })}
        title={t("dash.title")}
        description={`${onboarding.name ? t("dash.greet", { name: onboarding.name }) : ""}${t("dash.goalLine", { goal: GOALS[goal].label, days: onboarding.daysPerWeek })}`}
        action={
          <Link href="/lo-trinh" className="tap-target inline-flex items-center rounded-full border border-border bg-surface px-4 text-sm font-bold text-accent">
            {t("dash.personalize")}
          </Link>
        }
      />
      <div className="flex flex-col gap-10 p-5 md:p-8">
        <HeroCard plan={plan} onboarding={onboarding} />
        <TodayPanel />
        <Section id="sec-today" title={t("dash.sec.today")} hint={t("dash.sec.todayHint")}>
          {/* Thông báo lời khuyên khi có thay đổi tạm thời đang diễn ra. Lịch tập chưa tự đổi theo thông báo này. */}
          {tempNotice && (
            <Card className="border-warn/40 bg-warn/10 text-sm font-semibold">
              <p>{t(tempNotice)}</p>
            </Card>
          )}
          <Card className="flex flex-col gap-2 border-accent/30 bg-accent/10">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("dash.signal")}</div>
            <p className="text-base font-semibold text-text">{signal}</p>
            <Link href="/onboarding" className="w-fit text-sm font-semibold text-accent hover:underline">
              {t("dash.tip.change")}
            </Link>
          </Card>
          <TodayCard plan={plan} />
        </Section>

        <Section id="sec-week" title={t("dash.sec.week")} hint={t("dash.sec.weekHint")}>
          {/* Desktop: số liệu và biểu đồ đặt cạnh nhau, điện thoại: xếp dọc */}
          <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch">
            <StatRow stats={stats} />
            <ActivityCard stats={stats} />
          </div>
        </Section>

        <Section id="sec-body" title={t("dash.sec.body")} hint={t("dash.sec.bodyHint")}>
          <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
            <MuscleHeatmap sessions={history} todayKey={todayKey} />
            <SorenessCard todayKey={todayKey} heat={heat} />
          </div>
        </Section>

        <Section id="sec-ask" title={t("dash.sec.ask")} hint={t("dash.sec.askHint")}>
          <Link href="/chat" className="group flex items-center justify-between gap-4 rounded-3xl border border-border bg-card p-5 transition-colors hover:border-accent/40">
            <div>
              <div className="font-black">{t("dash.ai.title")}</div>
              <p className="text-sm text-muted">{t("dash.ai.text")}</p>
            </div>
            <span className="text-accent transition-transform group-hover:translate-x-1" aria-hidden>→</span>
          </Link>
        </Section>
      </div>
    </>
  );
}

// Banner đầu trang kiểu Studio: chữ bên trái trên nền tối, ảnh minh họa mờ dần sang phải
function HeroCard({ plan, onboarding }: { plan: DailyPlan; onboarding: Onboarding }) {
  const { t } = useLocale();
  return (
    <section aria-label={t("dash.title")} className="relative overflow-hidden rounded-3xl bg-ink-strong text-accent-ink">
      <div aria-hidden className="absolute inset-0 bg-cover bg-right" style={{ backgroundImage: "url(/library/banner.webp)" }} />
      <div aria-hidden className="absolute inset-0 bg-linear-to-r from-ink-strong via-ink-strong/85 to-ink-strong/10" />
      <div className="relative flex min-h-64 flex-col justify-center gap-4 p-6 md:min-h-80 md:max-w-2xl md:p-10">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-cta">{t("dash.eyebrowToday", { focus: plan.focusLabel })}</div>
        <div className="text-3xl font-black leading-tight tracking-tight md:text-5xl">{plan.focusLabel}</div>
        <p className="text-sm opacity-80">
          {t("dash.today.line", { minutes: plan.totalMinutes, n: plan.items.length })}
          {onboarding.name ? ` · ${t("dash.greet", { name: onboarding.name }).trim()}` : ""}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link href="/coach" className="tap-target inline-flex items-center rounded-full bg-cta px-5 text-sm font-black text-cta-ink transition-transform active:scale-[0.98]">
            {t("dash.startWorkout")}
          </Link>
          <Link href="/onboarding" className="tap-target inline-flex items-center rounded-full border border-white/40 px-5 text-sm font-bold">
            {t("dash.tip.change")}
          </Link>
        </div>
      </div>
    </section>
  );
}

function StatRow({ stats }: { stats: DashboardStats }) {
  const { t } = useLocale();
  // Mỗi số liệu một gradient riêng, giống dashboard tài chính: số lớn, nhãn nhỏ, một dòng ghi chú
  const items: { label: string; value: string; note: string; tone: "lime" | "violet" | "blue" | "rose" }[] = [
    { label: t("dash.stat.week"), value: `${stats.weekSessions}/${stats.target}`, note: t("dash.stat.weekNote"), tone: "lime" },
    { label: t("dash.stat.minutes"), value: `${stats.weekMinutes}`, note: t("dash.stat.minutesNote"), tone: "violet" },
    { label: t("dash.stat.streak"), value: `${stats.streak}`, note: t("dash.stat.streakNote"), tone: "blue" },
    {
      label: t("dash.stat.today"),
      value: stats.trainedToday ? t("dash.stat.trained") : t("dash.stat.notTrained"),
      note: stats.trainedToday ? t("dash.stat.trainedNote") : t("dash.stat.notTrainedNote"),
      tone: "rose",
    },
  ];
  return (
    <div className="grid grid-cols-2 content-start gap-3">
      {items.map((it) => (
        <Card key={it.label} tone={it.tone} className="flex flex-col gap-1 p-4 glow-lime">
          <span className="text-xs font-semibold opacity-80">{it.label}</span>
          <span className="text-3xl font-black tracking-tight">{it.value}</span>
          <span className="text-[11px] opacity-75">{it.note}</span>
        </Card>
      ))}
    </div>
  );
}

function ActivityCard({ stats }: { stats: DashboardStats }) {
  const { t } = useLocale();
  const max = Math.max(1, ...stats.activity.map((a) => a.sessions));
  return (
    <Card className="flex flex-col gap-4">
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("dash.activity.title")}</div>
      <div className="flex h-40 items-end gap-2" role="img" aria-label={t("dash.activity.aria")}>
        {stats.activity.map((a) => (
          <div key={a.key} className="flex flex-1 flex-col items-center gap-2">
            <div
              className={`w-full rounded-t-lg ${a.sessions > 0 ? "bg-[image:var(--gradient-lime)] glow-lime" : "bg-surface-2"}`}
              style={{ height: a.sessions > 0 ? Math.max(24, Math.round((a.sessions / max) * 120)) : 8 }}
              title={t("dash.activity.count", { n: a.sessions })}
            />
            <span className="text-xs text-muted">{t(a.labelKey)}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TodayCard({ plan }: { plan: DailyPlan }) {
  const { t } = useLocale();
  return (
    <Card className="flex flex-col gap-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("dash.today.title")}</div>
          <div className="mt-1 text-xl font-black">{plan.focusLabel}</div>
          <div className="text-sm text-muted">{t("dash.today.line", { minutes: plan.totalMinutes, n: plan.items.length })}</div>
          {plan.reason && <p className="mt-2 text-sm text-muted">{plan.reason}</p>}
        </div>
        {/* Hình tư thế của bài đầu tiên làm điểm nhấn: vẽ bằng SVG, không tải ảnh ngoài */}
        {plan.items[0] && (
          <div className="w-28 md:w-36">
            <PoseFigure exerciseId={plan.items[0].exercise} label={EXERCISES[plan.items[0].exercise].name} compact />
          </div>
        )}
      </div>
      {plan.notes.length > 0 && (
        <ul className="flex flex-col gap-1 rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-sm">
          {plan.notes.map((n) => <li key={n}>{n}</li>)}
        </ul>
      )}
      {/* Mỗi bài có hình tư thế và số hiệp, để buổi tập nhìn trực quan hơn danh sách chữ */}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {plan.items.map((it) => (
          <li key={it.exercise} className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface p-3 text-center">
            <PoseFigure exerciseId={it.exercise} label={EXERCISES[it.exercise].name} compact />
            <span className="text-sm font-bold leading-tight">{EXERCISES[it.exercise].name}</span>
            <span className="text-xs text-muted">
              {t("dash.today.sets", {
                sets: it.setsEach,
                reps: it.targetReps,
                unit: EXERCISES[it.exercise].mode === "hold" ? t("dash.unit.sec") : t("dash.unit.rep"),
              })}
            </span>
          </li>
        ))}
      </ul>
      <Link href="/coach" className="rounded-xl border border-accent px-4 py-2.5 text-center text-sm font-bold text-accent transition-colors hover:bg-accent/10">
        {t("dash.today.go")}
      </Link>
    </Card>
  );
}
