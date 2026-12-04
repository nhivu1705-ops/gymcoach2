"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { EXERCISES, isExerciseEnabled } from "@/lib/pose/exercises";
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { buildSets, estimateMinutes, GOALS, type Goal, targetOf, validUnit } from "@/lib/session/plan";
import type { ExerciseId } from "@/lib/pose/exercises";
import type { ModelState } from "./useMediaPipe";
import { type Adjustment, INJURY_LABEL, INJURY_ZONES, zoneNames } from "@/lib/session/injury";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import type { SetPlan } from "@/lib/session/plan";
import { TimeBoxPanel } from "./TimeBoxPanel";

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
  exercises: readonly ExerciseId[];
  /** Mục tiêu đã tăng theo cảm nhận buổi trước. */
  targets: Partial<Record<ExerciseId, number>>;
  /** Trọng tâm của ngày, ví dụ "Chân & Mông". */
  focusLabel?: string;
  /** Vùng đang đau người dùng đã chọn. */
  injuries: readonly InjuryZone[];
  onToggleInjury: (z: InjuryZone) => void;
  /** Các bài đã được thay vì đụng vùng đau. */
  adjustments: readonly Adjustment[];
  /** Bắt đầu buổi đã lắp theo thời gian rảnh. */
  onTimeBoxStart: (sets: SetPlan[]) => void;
  defaultMinutes?: number;
}


// Bước 1: lộ trình tuần. Chọn mục tiêu, xem buổi tập hôm nay, rồi bắt đầu.
export function PlanStep({ goal, onGoal, model, onStart, onQuickStart, exercises, targets, focusLabel, injuries, onToggleInjury, adjustments, onTimeBoxStart, defaultMinutes }: Props) {
  const [quickEx, setQuickEx] = useState<ExerciseId>("squat");
  const [quickSets, setQuickSets] = useState(2);
  const [quickTarget, setQuickTarget] = useState(10);
  const [quickRest, setQuickRest] = useState(45);
  const holdQuick = EXERCISES[quickEx].mode === "hold";
  const g = GOALS[goal];
  const sets = buildSets(goal, exercises, targets);
  const minutes = estimateMinutes(sets);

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
            Bài nào gây áp lực lên {zoneNames(injuries)} sẽ được thay bằng bài nhẹ hơn.
          </p>
        )}
        {adjustments.length > 0 && (
          <ul className="mt-2 flex flex-col gap-1 rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-sm text-text">
            <li className="font-bold text-warn">Đã điều chỉnh{injuries.length ? ` cho vùng ${zoneNames(injuries)}` : " theo dụng cụ"}</li>
            {adjustments.map((a) => (
              <li key={a.from}>
                {EXERCISES[a.from].name} → {a.to ? EXERCISES[a.to].name : "bỏ khỏi buổi (không còn bài an toàn)"}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Buổi tập hôm nay{focusLabel ? ` · ${focusLabel}` : ""}</h2>
          <span className="text-sm text-muted">≈ {minutes} phút</span>
        </div>
        <div className="flex flex-col gap-2">
          {exercises.map((id) => (
            <Card key={id} className="flex items-center justify-between gap-3 p-4">
              <div>
                <div className="font-bold">{EXERCISES[id].name}</div>
                {LIBRARY.find((e) => e.id === id)?.cameraTip && (
                  <div className="mt-1 text-xs text-accent/90">📷 {LIBRARY.find((e) => e.id === id)?.cameraTip}</div>
                )}
                <div className="text-sm text-muted">
                  {g.sets} hiệp × {targets[id] ?? targetOf(goal, id)} {validUnit(id)} · nghỉ {g.restSec}s
                  {targets[id] !== undefined && <span className="ml-2 text-accent">↑ tăng theo cảm nhận Nhẹ</span>}
                </div>
              </div>
              <div className="text-2xl font-black text-accent">{g.sets}×{targets[id] ?? targetOf(goal, id)}</div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <TimeBoxPanel pool={exercises} onStart={onTimeBoxStart} defaultMinutes={defaultMinutes} />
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

      <div className="flex flex-col gap-2">
        <div
          role="status"
          className={`rounded-xl border px-3 py-2 text-sm ${
            model.status === "error" ? "border-danger/60 text-danger" : "border-border text-muted"
          }`}
        >
          {model.status === "loading" && "Đang tải mô hình AI ngầm. Bạn có thể khởi động trước, AI sẽ sẵn sàng khi tới bước vào vị trí."}
          {model.status === "ready" && "AI đã sẵn sàng. Bấm bắt đầu khi bạn đã có chỗ tập."}
          {model.status === "error" && model.message}
        </div>
        <button
          type="button"
          onClick={onStart}
          className="rounded-2xl bg-accent px-5 py-4 text-base font-black text-accent-ink disabled:opacity-40"
        >
          Bắt đầu tập
        </button>
      </div>
    </div>
  );
}
