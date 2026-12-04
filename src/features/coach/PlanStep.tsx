"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { EXERCISES, isExerciseEnabled } from "@/lib/pose/exercises";
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { GOALS, type Goal, validUnit } from "@/lib/session/plan";
import type { ExerciseId } from "@/lib/pose/exercises";
import type { ModelState } from "./useMediaPipe";
import { INJURY_LABEL, INJURY_ZONES, zoneNames } from "@/lib/session/injury";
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
export function PlanStep({ goal, onGoal, model, onStart, onQuickStart, plan, context, onContext, onShuffle, injuries, onToggleInjury, onTimeBoxStart, defaultMinutes }: Props) {
  const [quickEx, setQuickEx] = useState<ExerciseId>("squat");
  const [quickSets, setQuickSets] = useState(2);
  const [quickTarget, setQuickTarget] = useState(10);
  const [quickRest, setQuickRest] = useState(45);
  const holdQuick = EXERCISES[quickEx].mode === "hold";
  const g = GOALS[goal];
  const canStart = plan.sets.length > 0;

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-muted">Mục tiêu</h2>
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
                {GOALS[key].label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-muted">{g.description}</p>
      </section>

      <section>
        <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-muted">Vùng cần chú ý</h2>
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
                {INJURY_LABEL[z]}
              </button>
            );
          })}
        </div>
        {injuries.length > 0 && (
          <p className="mt-2 text-sm text-muted">
            Bài nào gây áp lực lên {zoneNames(injuries)} sẽ không được đưa vào buổi.
          </p>
        )}
      </section>

      <section aria-label="Buổi tập hôm nay">
        <Card className="flex flex-col gap-4 border-accent/30">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Buổi tập hôm nay · {plan.focusLabel}</div>
              {plan.reason && <p className="mt-1.5 text-sm leading-relaxed text-muted">{plan.reason}</p>}
            </div>
            <span className="shrink-0 text-sm font-bold text-text">≈ {plan.totalMinutes} phút</span>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-2 p-3">
            <ControlRow label="Thời gian">
              {DURATION_OPTIONS.map((m) => (
                <Pill key={m} active={context.durationMinutes === m} onClick={() => onContext({ durationMinutes: m })}>
                  {m} phút
                </Pill>
              ))}
            </ControlRow>
            <ControlRow label="Thể trạng">
              {ENERGY_OPTIONS.map((e) => (
                <Pill key={e} active={context.energy === e} onClick={() => onContext({ energy: e })}>
                  {ENERGY_LABEL[e]}
                </Pill>
              ))}
            </ControlRow>
            <ControlRow label="Dụng cụ">
              {EQUIPMENT_OPTIONS.map((eq) => (
                <Pill key={eq} active={context.equipment === eq} onClick={() => onContext({ equipment: eq })}>
                  {DAILY_EQUIPMENT_LABEL[eq]}
                </Pill>
              ))}
            </ControlRow>
            <ControlRow label="Trọng tâm">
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
                const tip = LIBRARY.find((e) => e.id === id)?.cameraTip;
                return (
                  <li key={id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3">
                    <div className="min-w-0">
                      <div className="font-bold">{EXERCISES[id].name}</div>
                      {tip && <div className="mt-1 text-xs text-accent/90">📷 {tip}</div>}
                      <div className="text-sm text-muted">
                        {it.setsEach} hiệp × {it.targetReps} {validUnit(id)} · nghỉ {it.restSec}s
                      </div>
                    </div>
                    <div className="shrink-0 text-2xl font-black text-accent">{it.setsEach}×{it.targetReps}</div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="rounded-xl border border-border px-3 py-3 text-sm text-muted">Chưa có bài phù hợp với lựa chọn này. Thử đổi trọng tâm hoặc dụng cụ.</p>
          )}

          <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm">
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">Dự kiến những ngày tới</div>
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <span className="text-muted">Hôm nay:</span> <span className="font-bold">{plan.focusLabel}</span>
              </li>
              {plan.upcoming.map((u) => (
                <li key={u.label} className="flex items-center gap-2">
                  <span aria-hidden className="text-muted">→</span>
                  <span className="text-muted">{u.label}:</span>
                  <span className={u.cluster ? "font-bold" : "italic text-muted"}>{u.title}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={onShuffle} className="rounded-2xl border border-border px-4 py-4 text-sm font-bold text-text hover:border-accent">
              Đổi gợi ý
            </button>
            <button
              type="button"
              onClick={onStart}
              disabled={!canStart}
              className="flex-1 rounded-2xl bg-accent px-5 py-4 text-base font-black text-accent-ink disabled:opacity-40"
            >
              Bắt đầu tập
            </button>
          </div>
        </Card>
      </section>

      <section>
        <TimeBoxPanel pool={plan.pool} onStart={onTimeBoxStart} defaultMinutes={defaultMinutes} />
      </section>

      <section>
        <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-muted">Tập nhanh</h2>
        <Card className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted">Bài tập</span>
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
              <span className="text-muted">Số hiệp</span>
              <input type="number" min={1} max={10} value={quickSets} onChange={(e) => setQuickSets(Number(e.target.value))} className="rounded-xl border border-border bg-surface-2 px-2 py-2 text-text" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-muted">{holdQuick ? "Giây/hiệp" : "Rep/hiệp"}</span>
              <input type="number" min={1} value={quickTarget} onChange={(e) => setQuickTarget(Number(e.target.value))} className="rounded-xl border border-border bg-surface-2 px-2 py-2 text-text" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-muted">Nghỉ (giây)</span>
              <input type="number" min={0} value={quickRest} onChange={(e) => setQuickRest(Number(e.target.value))} className="rounded-xl border border-border bg-surface-2 px-2 py-2 text-text" />
            </label>
          </div>
          <button
            type="button"
            disabled={model.status !== "ready"}
            onClick={() => onQuickStart({ exercise: quickEx, sets: quickSets, target: quickTarget, restSec: quickRest })}
            className="rounded-xl border border-accent px-4 py-3 text-sm font-bold text-accent disabled:opacity-40"
          >
            Tập ngay bài này
          </button>
        </Card>
      </section>

      <Link href="/in-ke-hoach" className="w-fit text-sm font-bold text-accent hover:underline">
        In kế hoạch tuần (PDF)
      </Link>

      <div
        role="status"
        className={`rounded-xl border px-3 py-2 text-sm ${
          model.status === "error" ? "border-danger/60 text-danger" : "border-border text-muted"
        }`}
      >
        {model.status === "loading" && "Đang tải mô hình AI ngầm. Bạn có thể khởi động trước, AI sẵn sàng khi tới bước vào vị trí."}
        {model.status === "ready" && "AI đã sẵn sàng. Bấm bắt đầu khi bạn đã có chỗ tập."}
        {model.status === "error" && model.message}
      </div>
    </div>
  );
}
