"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { MuscleHeatmap } from "@/features/progress/MuscleHeatmap";
import { useStoredValue } from "@/hooks/useStoredValue";
import { useTodayKey } from "@/hooks/useTodayKey";
import { dashboardStats, dashboardTip, type DashboardStats } from "@/lib/home/dashboard";
import { adjustForInjuries, INJURY_KEY, isZoneList } from "@/lib/session/injury";
import { adjustForEquipment } from "@/lib/session/equipment";
import { muscleHeatStats } from "@/lib/progress/heatmap";
import { SorenessCard } from "./SorenessCard";
import { deloadAdvice } from "@/lib/session/deload";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import { EXERCISES } from "@/lib/pose/exercises";
import { HISTORY_KEY, isSessionRecord, type SessionRecord } from "@/lib/progress/history";
import { buildSets, estimateMinutes, GOALS } from "@/lib/session/plan";
import { focusForDate } from "@/lib/session/week";
import type { Onboarding } from "@/lib/onboarding/onboarding";

const EMPTY: SessionRecord[] = [];
const EMPTY_ZONES: InjuryZone[] = [];
const isHistoryList = (v: unknown): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord);

export function DashboardApp({ onboarding }: { onboarding: Onboarding }) {
  const [history] = useStoredValue<SessionRecord[]>(HISTORY_KEY, isHistoryList, EMPTY);
  const [injuries] = useStoredValue<InjuryZone[]>(INJURY_KEY, isZoneList, EMPTY_ZONES);
  const todayKey = useTodayKey();

  if (todayKey === null) {
    return <PageHeader eyebrow="Tổng quan" title="Chào bạn" description="Đang tải số liệu…" />;
  }

  const [y, m, d] = todayKey.split("-").map(Number);
  const now = new Date(y, m - 1, d, 12);
  const stats = dashboardStats(history, now, onboarding.daysPerWeek);
  const focus = focusForDate(todayKey);
  const byInjury = adjustForInjuries(focus.exercises, injuries);
  const plan = adjustForEquipment(byInjury.exercises, onboarding.equipment);
  const adjustedCount = byInjury.adjustments.length + plan.adjustments.length;
  const heat = muscleHeatStats(history, todayKey, 7);
  const minutes = estimateMinutes(buildSets(onboarding.goal, plan.exercises));

  return (
    <>
      <PageHeader
        eyebrow={`Hôm nay · ${focus.label}`}
        title="Tổng quan"
        description={`${onboarding.name ? `Chào ${onboarding.name}. ` : ""}Mục tiêu: ${GOALS[onboarding.goal].label}. Mục tiêu tuần là ${onboarding.daysPerWeek} buổi.`}
        action={
          <Link href="/coach" className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink shadow-[0_0_24px_rgba(198,255,0,0.25)]">
            Bắt đầu buổi tập
          </Link>
        }
      />
      <div className="flex flex-col gap-5 p-5 md:p-8">
        <StatRow stats={stats} />

        <div className="grid gap-5 lg:grid-cols-2">
          <ActivityCard stats={stats} />
          <TodayCard exercises={plan.exercises} minutes={minutes} label={focus.label} adjusted={adjustedCount > 0} />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <MuscleHeatmap sessions={history} todayKey={todayKey} />
            <SorenessCard todayKey={todayKey} heat={heat} />
          </div>
          <div className="flex flex-col gap-5">
            <Card className="flex flex-col gap-2">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Gợi ý hôm nay</div>
              <p className="text-sm text-text">{deloadAdvice(history).recommend ? deloadAdvice(history).reason : dashboardTip(stats, injuries.length)}</p>
              <Link href="/onboarding" className="w-fit text-sm font-semibold text-accent hover:underline">
                Đổi mục tiêu và lịch tập →
              </Link>
            </Card>
            <Link href="/chat" className="group flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-card bg-gradient-to-b from-white/[0.04] to-transparent p-5 transition-colors hover:border-accent/40">
              <div>
                <div className="font-black">Hỏi PT AI</div>
                <p className="text-sm text-muted">Mệt quá, đau chỗ nào, hay muốn đổi bài? Hỏi trực tiếp.</p>
              </div>
              <span className="text-accent transition-transform group-hover:translate-x-1" aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

function StatRow({ stats }: { stats: DashboardStats }) {
  // Mỗi số liệu một gradient riêng, giống dashboard tài chính: số lớn, nhãn nhỏ, một dòng ghi chú
  const items: { label: string; value: string; note: string; tone: "lime" | "violet" | "blue" | "rose" }[] = [
    { label: "Buổi tuần này", value: `${stats.weekSessions}/${stats.target}`, note: "mục tiêu tuần", tone: "lime" },
    { label: "Phút tập tuần này", value: `${stats.weekMinutes}`, note: "phút đã tập", tone: "violet" },
    { label: "Chuỗi ngày", value: `${stats.streak}`, note: "ngày liên tiếp", tone: "blue" },
    { label: "Hôm nay", value: stats.trainedToday ? "Đã tập" : "Chưa tập", note: stats.trainedToday ? "giữ nhịp tốt" : "chọn một buổi nhẹ", tone: "rose" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
  const max = Math.max(1, ...stats.activity.map((a) => a.sessions));
  return (
    <Card className="flex flex-col gap-4">
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Hoạt động tuần này</div>
      <div className="flex h-40 items-end gap-2" role="img" aria-label="Số buổi tập mỗi ngày trong tuần">
        {stats.activity.map((a) => (
          <div key={a.key} className="flex flex-1 flex-col items-center gap-2">
            <div
              className={`w-full rounded-t-lg ${a.sessions > 0 ? "bg-[image:var(--gradient-lime)] glow-lime" : "bg-surface-2"}`}
              style={{ height: a.sessions > 0 ? Math.max(24, Math.round((a.sessions / max) * 120)) : 8 }}
              title={`${a.sessions} buổi`}
            />
            <span className="text-xs text-muted">{a.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TodayCard({ exercises, minutes, label, adjusted }: { exercises: readonly (keyof typeof EXERCISES)[]; minutes: number; label: string; adjusted: boolean }) {
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Trọng tâm hôm nay</div>
        <div className="mt-1 text-xl font-black">{label}</div>
        <div className="text-sm text-muted">≈ {minutes} phút · {exercises.length} bài{adjusted ? " · đã điều chỉnh theo vùng đau" : ""}</div>
      </div>
      <ul className="flex flex-col gap-1.5 text-sm">
        {exercises.map((id) => (
          <li key={id} className="flex justify-between gap-2">
            <span>{EXERCISES[id].name}</span>
            <span className="text-muted">{EXERCISES[id].mode === "hold" ? "giữ tư thế" : "rep"}</span>
          </li>
        ))}
      </ul>
      <Link href="/coach" className="rounded-xl border border-accent px-4 py-2.5 text-center text-sm font-bold text-accent transition-colors hover:bg-accent/10">
        Vào buổi tập
      </Link>
    </Card>
  );
}
