"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { useStoredValue } from "@/hooks/useStoredValue";
import { doubleProgression } from "@/lib/session/double-progression";
import { EXERCISES as AI_EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { EXERCISE_GOALS_KEY, goalProgress, saveGoals, type ExerciseGoals } from "@/lib/progress/goals";
import { writeJSON } from "@/lib/storage";
import type { SessionRecord } from "@/lib/progress/history";
import { useLocale } from "@/features/i18n/LocaleProvider";
import { exerciseNameFor } from "@/features/i18n/exerciseName";

const EMPTY: ExerciseGoals = {};
const isGoalsValue = (v: unknown): v is ExerciseGoals => {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  return Object.values(v).every((n) => typeof n === "number" && Number.isInteger(n) && n >= 1);
};

// Mục tiêu rep chuẩn cho từng bài, kèm gợi ý tăng khối lượng theo khoảng rep
export function GoalsCard({ sessions }: { sessions: readonly SessionRecord[] }) {
  const { t, locale } = useLocale();
  const [goals, setGoals] = useStoredValue<ExerciseGoals>(EXERCISE_GOALS_KEY, isGoalsValue, EMPTY);
  const [exercise, setExercise] = useState<ExerciseId>("squat");
  const [target, setTarget] = useState("100");
  const progress = goalProgress(goals, sessions);
  const ids = Object.keys(AI_EXERCISES) as ExerciseId[];

  const add = () => {
    const n = Number(target);
    if (!Number.isInteger(n) || n < 1 || n > 100000) return;
    const next = { ...goals, [exercise]: n };
    saveGoals(next);
    writeJSON(EXERCISE_GOALS_KEY, next);
    setGoals(next);
  };
  const remove = (id: ExerciseId) => {
    const next = { ...goals };
    delete next[id];
    saveGoals(next);
    setGoals(next);
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("gol.title")}</div>
        <p className="mt-1 text-sm text-muted">{t("gol.desc")}</p>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs font-semibold">
          {t("gol.exercise")}
          <select value={exercise} onChange={(e) => setExercise(e.target.value as ExerciseId)} className="rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text">
            {ids.map((id) => (
              <option key={id} value={id}>{exerciseNameFor(id, locale)}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold">
          {t("gol.target")}
          <input inputMode="numeric" value={target} onChange={(e) => setTarget(e.target.value)} className="w-28 rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm text-text" />
        </label>
        <button type="button" onClick={add} className="rounded-full bg-accent px-4 py-2.5 text-sm font-black text-accent-ink">{t("gol.set")}</button>
      </div>

      {progress.length === 0 ? (
        <p className="text-sm text-muted">{t("gol.empty")}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {progress.map((p) => {
            const advice = doubleProgression(sessions, p.exercise);
            return (
              <li key={p.exercise} className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-bold">{exerciseNameFor(p.exercise, locale)}</span>
                  <span className="text-xs text-muted tabular-nums">{p.done}/{p.target} · {p.pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={p.target} aria-valuenow={Math.min(p.done, p.target)} aria-label={t("gol.progressAria", { name: exerciseNameFor(p.exercise, locale) })}>
                  <div className="h-full rounded-full bg-[image:var(--gradient-lime)]" style={{ width: `${p.pct}%` }} />
                </div>
                <p className="text-xs text-muted">{advice.message}</p>
                <button type="button" onClick={() => remove(p.exercise)} className="w-fit text-xs font-semibold text-danger hover:underline">{t("gol.remove")}</button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
