"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { EXERCISES, isExerciseEnabled } from "@/lib/pose/exercises";
import { BLOCK_WEEKS } from "@/lib/planner/adaptivePlanner";
import { isHoldExercise } from "@/lib/session/plan";
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { localizedExercise } from "@/data/exercises-en";
import { GOALS, type Goal } from "@/lib/session/plan";
import type { ExerciseId } from "@/lib/pose/exercises";
import type { ModelState } from "./useMediaPipe";
import { INJURY_ZONES } from "@/lib/session/injury";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import { TimeBoxPanel } from "./TimeBoxPanel";
import {
  DAILY_EQUIPMENT_LABEL,
  DURATION_OPTIONS,
  ENERGY_LABEL,
  ENERGY_OPTIONS,
  EQUIPMENT_OPTIONS,
  FOCUS_OPTIONS,
  type DailyContext,
} from "@/lib/planner/daily-context";
import type { DailyPlan } from "@/lib/planner/adaptivePlanner";
import type { SetPlan } from "@/lib/session/plan";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { GOAL_KEY, INJURY_MSG_KEY } from "@/features/i18n/labelKeys";
import { tutorialUrl } from "@/lib/library/youtube";

export interface QuickWorkout {
  exercise: ExerciseId;
  sets: number;
  target: number;
  restSec: number;
}

interface Props {
  goal: Goal;
  onGoal: (g: Goal) => void;
  model: ModelState;
  onStart: () => void;
  onQuickStart: (q: QuickWorkout) => void;
  /** Buổi tập gợi ý hôm nay, tính từ lịch sử và lựa chọn nhanh. */
  plan: DailyPlan;
  context: DailyContext;
  onContext: (patch: Partial<DailyContext>) => void;
  /** Xoay sang tổ hợp bài khác cùng nhóm cơ. */
  onShuffle: () => void;
  /** Vùng đau/nhạy cảm đã chọn. */
  injuries: readonly InjuryZone[];
  onToggleInjury: (z: InjuryZone) => void;
  /** Bắt đầu buổi đã lắp theo thời gian rảnh. */
  onTimeBoxStart: (sets: SetPlan[]) => void;
  defaultMinutes?: number;
  /** Bài mở từ thư viện: thẻ Tập nhanh bắt đầu với bài này thay vì squat. */
  pinned?: ExerciseId;
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
        active ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface text-muted hover:border-accent hover:text-text"
      }`}
    >
      {children}
    </button>
  );
}

function ControlRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{label}</span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

// Bước 1: lộ trình tuần. Chọn mục tiêu, xem buổi tập gợi ý hôm nay, rồi bắt đầu.
export function PlanStep({ goal, onGoal, model, onStart, onQuickStart, plan, context, onContext, onShuffle, injuries, onToggleInjury, onTimeBoxStart, defaultMinutes, pinned }: Props) {
  const { t, locale } = useLocale();
  const [quickEx, setQuickEx] = useState<ExerciseId>(pinned ?? "squat");
  const [quickSets, setQuickSets] = useState(2);
  const [quickTarget, setQuickTarget] = useState(10);
  const [quickRest, setQuickRest] = useState(45);
  const holdQuick = EXERCISES[quickEx].mode === "hold";
  const canStart = plan.sets.length > 0;

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("co.plan.goal")}</h2>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(GOALS) as Goal[]).map((key) => {
            const active = key === goal;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => onGoal(key)}
                className={`rounded-xl border px-2 py-3 text-sm font-bold transition-colors ${
                  active ? "border-accent bg-accent text-accent-ink" : "border-border bg-surface text-text hover:border-accent"
                }`}
              >
                {t(GOAL_KEY[key].label)}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-muted">{t(GOAL_KEY[goal].desc)}</p>
      </section>

      <section>
        <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("co.plan.zones")}</h2>
        <div className="flex flex-wrap gap-2">
          {INJURY_ZONES.map((z) => {
            const on = injuries.includes(z);
            return (
              <button
                key={z}
                type="button"
                aria-pressed={on}
                onClick={() => onToggleInjury(z)}
                className={`rounded-full border px-3 py-1.5 text-sm font-bold transition-colors ${
                  on ? "border-warn bg-warn/15 text-warn" : "border-border bg-surface text-muted hover:border-accent"
                }`}
              >
                {t(INJURY_MSG_KEY[z])}
              </button>
            );
          })}
        </div>
        {injuries.length > 0 && (
          <p className="mt-2 text-sm text-muted">
            {t("co.plan.zoneNote", { zones: injuries.map((z) => t(INJURY_MSG_KEY[z])).join(", ") })}
          </p>
        )}
      </section>

      <section aria-label={t("co.plan.today")}>
        <Card className="flex flex-col gap-4 border-accent/30">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("co.plan.today")} · {plan.focusLabel}</div>
              {plan.reason && <p className="mt-1.5 text-sm leading-relaxed text-muted">{plan.reason}</p>}
            </div>
            <span className="shrink-0 text-sm font-bold text-text">≈ {t("co.tb.minutes", { n: plan.totalMinutes })}</span>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-2 p-3">
            <ControlRow label={t("co.plan.time")}>
              {DURATION_OPTIONS.map((m) => (
                <Pill key={m} active={context.durationMinutes === m} onClick={() => onContext({ durationMinutes: m })}>
                  {t("co.tb.minutes", { n: m })}
                </Pill>
              ))}
            </ControlRow>
            <ControlRow label={t("co.plan.condition")}>
              {ENERGY_OPTIONS.map((e) => (
                <Pill key={e} active={context.energy === e} onClick={() => onContext({ energy: e })}>
                  {ENERGY_LABEL[e]}
                </Pill>
              ))}
            </ControlRow>
            <ControlRow label={t("co.plan.equipment")}>
              {EQUIPMENT_OPTIONS.map((eq) => (
                <Pill key={eq} active={context.equipment === eq} onClick={() => onContext({ equipment: eq })}>
                  {DAILY_EQUIPMENT_LABEL[eq]}
                </Pill>
              ))}
            </ControlRow>
            <ControlRow label={t("co.plan.focus")}>
              {FOCUS_OPTIONS.map((f) => (
                <Pill key={f.value} active={context.focusOverride === f.value} onClick={() => onContext({ focusOverride: f.value })}>
                  {f.label}
                </Pill>
              ))}
            </ControlRow>
          </div>

          {plan.notes.length > 0 && (
            <ul className="flex flex-col gap-1 rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-sm text-text">
              {plan.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}

          {canStart ? (
            <ul className="flex flex-col gap-2">
              {plan.items.map((it) => {
                const id = it.exercise;
                const libEntry = LIBRARY.find((e) => e.id === id);
                const tip = libEntry ? localizedExercise(libEntry, locale).cameraTip : undefined;
                return (
                  <li key={id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3">
                    <div className="min-w-0">
                      <div className="font-bold">{EXERCISES[id].name}</div>
                      {tip && <div className="mt-1 text-xs text-accent/90">📷 {tip}</div>}
                      {LIBRARY.find((e) => e.id === id) && (
                        <a href={tutorialUrl(LIBRARY.find((e) => e.id === id)!)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs font-semibold text-accent underline underline-offset-2">
                          {t("co.video")}
                        </a>
                      )}
                      <div className="text-sm text-muted">
                        {t("co.plan.setsLine", { sets: it.setsEach, reps: it.targetReps, unit: EXERCISES[id].mode === "hold" ? t("prog.unit.sec") : t("prog.unit.rep"), rest: it.restSec })}
                      </div>
                    </div>
                    <div className="shrink-0 text-2xl font-black text-accent">{it.setsEach}×{it.targetReps}</div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="rounded-xl border border-border px-3 py-3 text-sm text-muted">{t("co.plan.noMatch")}</p>
          )}

          <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm">
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{t("co.plan.upcoming")}</div>
            <div className="mb-2 text-xs text-muted">
              <div className="font-bold text-text">
                {t("co.plan.blockWeek", { week: plan.block.week, total: BLOCK_WEEKS })}
                {plan.block.deload && <span className="ml-1 font-normal text-warn">{t("co.plan.deload")}</span>}
              </div>
              {plan.blockTargets.map((b) => (
                <div key={b.exercise}>
                  {t("co.plan.blockTargets", {
                    name: EXERCISES[b.exercise].name,
                    targets: b.targets.map((v) => (isHoldExercise(b.exercise) ? `${v}s` : `${v}`)).join(" → "),
                  })}
                </div>
              ))}
            </div>
            <p className="mb-2 text-xs text-muted">
              {t("co.plan.weekLine", { train: plan.week.trainingDays, light: plan.week.lightDays, rest: plan.week.restDays, sets: plan.week.totalSets })}
            </p>
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <span className="text-muted">{t("co.plan.todayLabel")}</span> <span className="font-bold">{plan.focusLabel}</span>
              </li>
              {plan.upcoming.map((u) => (
                <li key={u.label} className="flex items-center gap-2">
                  <span aria-hidden className="text-muted">→</span>
                  <span className="text-muted">{u.label}:</span>
                  <span className={u.cluster ? "font-bold" : "italic text-muted"}>{u.title}</span>
                  {u.exercises.length > 0 && (
                    <span className="text-xs text-muted">({u.exercises.map((id) => EXERCISES[id].name).join(", ")})</span>
                  )}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={onShuffle} className="rounded-2xl border border-border px-4 py-4 text-sm font-bold text-text hover:border-accent">
              {t("co.plan.shuffle")}
            </button>
            <button
              type="button"
              onClick={onStart}
              disabled={!canStart}
              className="flex-1 rounded-2xl bg-accent px-5 py-4 text-base font-black text-accent-ink disabled:opacity-40"
            >
              {t("co.plan.start")}
            </button>
          </div>
        </Card>
      </section>

      <section>
        <TimeBoxPanel pool={plan.pool} onStart={onTimeBoxStart} defaultMinutes={defaultMinutes} />
      </section>

      <section>
        <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("co.plan.quick")}</h2>
        <Card className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted">{t("co.plan.exercise")}</span>
            <select
              value={quickEx}
              onChange={(e) => {
                const id = e.target.value as ExerciseId;
                setQuickEx(id);
                setQuickTarget(EXERCISES[id].mode === "hold" ? 30 : 10);
              }}
              className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text"
            >
              {(Object.keys(EXERCISES) as ExerciseId[]).filter((id) => isExerciseEnabled(id)).map((id) => (
                <option key={id} value={id}>
                  {EXERCISES[id].name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-3 gap-2 text-sm">
            <label className="flex flex-col gap-1">
              <span className="text-muted">{t("co.plan.sets")}</span>
              <input type="number" min={1} max={10} value={quickSets} onChange={(e) => setQuickSets(Number(e.target.value))} className="rounded-xl border border-border bg-surface-2 px-2 py-2 text-text" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-muted">{holdQuick ? t("co.plan.secPerSet") : t("co.plan.repPerSet")}</span>
              <input type="number" min={1} value={quickTarget} onChange={(e) => setQuickTarget(Number(e.target.value))} className="rounded-xl border border-border bg-surface-2 px-2 py-2 text-text" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-muted">{t("co.plan.restSec")}</span>
              <input type="number" min={0} value={quickRest} onChange={(e) => setQuickRest(Number(e.target.value))} className="rounded-xl border border-border bg-surface-2 px-2 py-2 text-text" />
            </label>
          </div>
          <button
            type="button"
            disabled={model.status !== "ready"}
            onClick={() => onQuickStart({ exercise: quickEx, sets: quickSets, target: quickTarget, restSec: quickRest })}
            className="rounded-xl border border-accent px-4 py-3 text-sm font-bold text-accent disabled:opacity-40"
          >
            {t("co.plan.startNow")}
          </button>
        </Card>
      </section>

      <Link href="/in-ke-hoach" className="w-fit text-sm font-bold text-accent hover:underline">
        {t("co.plan.print")}
      </Link>

      <div
        role="status"
        className={`rounded-xl border px-3 py-2 text-sm ${
          model.status === "error" ? "border-danger/60 text-danger" : "border-border text-muted"
        }`}
      >
        {model.status === "loading" && t("co.plan.modelLoading")}
        {model.status === "ready" && t("co.plan.modelReady")}
        {model.status === "error" && model.message}
      </div>
    </div>
  );
}
