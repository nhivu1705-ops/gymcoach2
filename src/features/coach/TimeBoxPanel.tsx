"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { EXERCISES } from "@/lib/pose/exercises";
import type { ExerciseId } from "@/lib/pose/exercises";
import { ENERGY_LABEL, planTimeBox, TIMEBOX_MAX, TIMEBOX_MIN, type Energy } from "@/lib/session/timebox";
import type { SetPlan } from "@/lib/session/plan";

const ENERGIES: readonly Energy[] = ["tired", "normal", "strong"];

// Chọn số phút rảnh và mức năng lượng, app lắp buổi tập vừa khít thời gian đó.
// Số phút mặc định lấy từ bảng hỏi ban đầu, người dùng vẫn kéo được tuỳ ý.
export function TimeBoxPanel({ pool, onStart, defaultMinutes }: { pool: readonly ExerciseId[]; onStart: (sets: SetPlan[]) => void; defaultMinutes?: number }) {
  const [minutes, setMinutes] = useState(Math.min(TIMEBOX_MAX, Math.max(TIMEBOX_MIN, defaultMinutes ?? 15)));
  const [energy, setEnergy] = useState<Energy>("normal");
  const plan = useMemo(() => planTimeBox(minutes, energy, pool), [minutes, energy, pool]);

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Tập theo thời gian rảnh</div>
        <p className="mt-1 text-sm text-muted">Chọn số phút và mức năng lượng, app sẽ lắp buổi tập vừa khít.</p>
      </div>

      <label className="flex flex-col gap-2 text-sm">
        <span className="flex items-baseline justify-between">
          <span className="font-bold">Hôm nay tôi có</span>
          <span className="text-lg font-black text-accent">{minutes} phút</span>
        </span>
        <input
          type="range"
          min={TIMEBOX_MIN}
          max={TIMEBOX_MAX}
          step={1}
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          className="w-full accent-[var(--color-accent)]"
          aria-label="Số phút có thể tập"
        />
      </label>

      <div role="group" aria-label="Mức năng lượng" className="grid grid-cols-3 gap-2">
        {ENERGIES.map((e) => {
          const active = e === energy;
          return (
            <button
              key={e}
              type="button"
              aria-pressed={active}
              onClick={() => setEnergy(e)}
              className={`rounded-xl border px-2 py-2.5 text-sm font-bold transition-colors ${
                active ? "border-text bg-text text-bg" : "border-white/10 text-muted hover:border-white/25 hover:text-text"
              }`}
            >
              {ENERGY_LABEL[e]}
            </button>
          );
        })}
      </div>

      {plan ? (
        <>
          <div className="rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm">
            <span className="font-bold">≈ {Math.round(plan.totalSec / 60)} phút</span>
            <span className="text-muted"> · {plan.exercises.length} bài · {plan.setsEach} hiệp mỗi bài · nghỉ {plan.restSec} giây</span>
          </div>
          <ul className="flex flex-col gap-1 text-sm">
            {plan.exercises.map((id) => (
              <li key={id} className="flex justify-between gap-2">
                <span>{EXERCISES[id].name}</span>
                <span className="text-muted">
                  {plan.sets.find((s) => s.exercise === id)?.targetReps}
                  {EXERCISES[id].mode === "hold" ? " giây" : " rep"}
                </span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => onStart(plan.sets)} className="rounded-full bg-accent px-4 py-3 text-sm font-black text-accent-ink">
            Bắt đầu buổi này
          </button>
        </>
      ) : (
        <p className="text-sm text-muted">Không đủ bài để lắp trong thời gian này. Thử tăng số phút.</p>
      )}
    </Card>
  );
}
