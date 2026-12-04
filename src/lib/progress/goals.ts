// Mục tiêu theo từng bài (số rep chuẩn mục tiêu) và tiến độ so với mục tiêu. Hàm thuần.
import type { ExerciseId } from "../pose/exercises";
import type { SessionRecord } from "./history";
import { totalValidOf } from "./challenges";
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const EXERCISE_GOALS_KEY = "gymcoach.exercisegoals.v1";
export type ExerciseGoals = Partial<Record<ExerciseId, number>>;

export const isGoalsValue = (v: unknown): v is ExerciseGoals => {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  return Object.values(v).every((n) => typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 100000);
};

export function loadGoals(store?: StorageLike): ExerciseGoals {
  return readJSON<ExerciseGoals>(EXERCISE_GOALS_KEY, isGoalsValue, {}, store);
}

export function saveGoals(goals: ExerciseGoals, store?: StorageLike): boolean {
  return writeJSON(EXERCISE_GOALS_KEY, goals, store);
}

export interface GoalProgress {
  exercise: ExerciseId;
  target: number;
  done: number;
  pct: number;
}

export function goalProgress(goals: ExerciseGoals, sessions: readonly SessionRecord[]): GoalProgress[] {
  return (Object.entries(goals) as [ExerciseId, number][]).map(([exercise, target]) => {
    const done = totalValidOf(sessions, exercise);
    return { exercise, target, done, pct: Math.min(100, Math.round((done / target) * 100)) };
  });
}
