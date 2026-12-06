// Lộ trình buổi tập: mục tiêu quyết định số hiệp, số rep và thời gian nghỉ.
import { EXERCISES, type ExerciseId } from "../pose/exercises";

export type Goal = "base" | "fatloss" | "muscle";

export const GOALS: Record<Goal, { label: string; description: string; sets: number; targetReps: number; restSec: number }> = {
  base: { label: "Cải thiện vóc dáng", description: "Làm quen kỹ thuật, nhịp vừa phải.", sets: 2, targetReps: 8, restSec: 45 },
  fatloss: { label: "Giảm cân", description: "Nhiều rep hơn, nghỉ ngắn để giữ nhịp tim.", sets: 3, targetReps: 12, restSec: 30 },
  muscle: { label: "Tăng cân và tăng cơ", description: "Ít rep nặng hơn, nghỉ dài để hồi sức.", sets: 4, targetReps: 8, restSec: 60 },
};

/** Số giây giữ tư thế cho mỗi mục tiêu (bài plank, không đếm rep). */
export const HOLD_TARGET_SEC: Record<Goal, number> = { base: 20, fatloss: 30, muscle: 40 };

export const TODAY_EXERCISES: readonly ExerciseId[] = ["squat", "pushup"];

export const isHoldExercise = (id: ExerciseId): boolean => EXERCISES[id].mode === "hold";

/** Mục tiêu của một bài: số rep chuẩn, hoặc số giây với bài giữ tư thế. */
export function targetOf(goal: Goal, id: ExerciseId): number {
  return isHoldExercise(id) ? HOLD_TARGET_SEC[goal] : GOALS[goal].targetReps;
}

/** Nhãn đơn vị hiển thị: "rep chuẩn" hoặc "giây chuẩn". */
export function validUnit(id: ExerciseId): string {
  return isHoldExercise(id) ? "giây chuẩn" : "rep chuẩn";
}

export function attemptUnit(id: ExerciseId): string {
  return isHoldExercise(id) ? "giây" : "lần";
}

export interface SetPlan {
  /** Vị trí hiệp trong cả buổi, bắt đầu từ 0. */
  index: number;
  exercise: ExerciseId;
  /** Số thứ tự hiệp của bài này, bắt đầu từ 1. */
  setNumber: number;
  setsTotal: number;
  targetReps: number;
  restSec: number;
  isLast: boolean;
}

export function buildSets(
  goal: Goal,
  exercises: readonly ExerciseId[] = TODAY_EXERCISES,
  overrides: Partial<Record<ExerciseId, number>> = {},
): SetPlan[] {
  const g = GOALS[goal];
  const sets: SetPlan[] = [];
  for (const exercise of exercises) {
    for (let n = 1; n <= g.sets; n++) {
      sets.push({
        index: sets.length,
        exercise,
        setNumber: n,
        setsTotal: g.sets,
        targetReps: overrides[exercise] ?? targetOf(goal, exercise),
        restSec: g.restSec,
        isLast: false,
      });
    }
  }
  return sets.map((s, i) => ({ ...s, isLast: i === sets.length - 1 }));
}

/** Ước lượng thời lượng: mỗi rep khoảng 3 giây (bài giữ tư thế tính đúng số giây), cộng nghỉ và 20 giây chuẩn bị. */
export function estimateMinutes(sets: readonly SetPlan[]): number {
  const work = (s: SetPlan) => (isHoldExercise(s.exercise) ? s.targetReps : s.targetReps * 3);
  const seconds = sets.reduce((sum, s) => sum + work(s) + 20 + (s.isLast ? 0 : s.restSec), 0);
  return Math.ceil(seconds / 60);
}

/** Buổi tập nhanh: một bài, số hiệp và mục tiêu tự chọn (rep hoặc giây). */
export function buildCustomSets(exercise: ExerciseId, setsCount: number, target: number, restSec: number): SetPlan[] {
  const n = Math.min(10, Math.max(1, Math.round(setsCount)));
  const t = Math.min(isHoldExercise(exercise) ? 600 : 200, Math.max(1, Math.round(target)));
  const r = Math.min(300, Math.max(0, Math.round(restSec)));
  return Array.from({ length: n }, (_, i) => ({
    index: i,
    exercise,
    setNumber: i + 1,
    setsTotal: n,
    targetReps: t,
    restSec: r,
    isLast: i === n - 1,
  }));
}

export function exerciseName(id: ExerciseId): string {
  return EXERCISES[id].name;
}
