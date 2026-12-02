// Lắp buổi tập vừa khít số phút người dùng có. Hàm thuần, thời gian tính bằng giây.
import type { ExerciseId } from "../pose/exercises";
import { isHoldExercise, type SetPlan } from "./plan";

export type Energy = "tired" | "normal" | "strong";

export const ENERGY_LABEL: Record<Energy, string> = {
  tired: "Hơi mệt",
  normal: "Bình thường",
  strong: "Sung sức",
};

/** Hệ số áp lên rep, số hiệp tối đa và thời gian nghỉ theo mức năng lượng. */
const ENERGY_RULE: Record<Energy, { repFactor: number; maxSets: number; restFactor: number }> = {
  tired: { repFactor: 0.75, maxSets: 2, restFactor: 1.25 },
  normal: { repFactor: 1, maxSets: 3, restFactor: 1 },
  strong: { repFactor: 1.15, maxSets: 3, restFactor: 0.9 },
};

export const TIMEBOX_MIN = 5;
export const TIMEBOX_MAX = 30;
const BASE_REPS = 8;
const BASE_HOLD_SEC = 20;
/** Thời gian chuẩn bị cho mỗi hiệp (vào tư thế, lau mồ hôi...). */
const SETUP_SEC = 15;
const MAX_EXERCISES = 5;
/** Thời gian nghỉ được thử theo thứ tự ưu tiên, từ dài tới ngắn. */
const REST_OPTIONS = [60, 45, 30, 20];

export interface TimeBoxPlan {
  minutes: number;
  energy: Energy;
  exercises: ExerciseId[];
  setsEach: number;
  restSec: number;
  totalSec: number;
  sets: SetPlan[];
}

function targetFor(id: ExerciseId, energy: Energy): number {
  const f = ENERGY_RULE[energy].repFactor;
  return isHoldExercise(id) ? Math.max(10, Math.round(BASE_HOLD_SEC * f)) : Math.max(5, Math.round(BASE_REPS * f));
}

function workSecOf(id: ExerciseId, target: number): number {
  return isHoldExercise(id) ? target : target * 3;
}

/** Tổng thời gian của một cấu hình: mỗi hiệp gồm làm và chuẩn bị, giữa các hiệp có nghỉ. */
function totalFor(exercises: readonly ExerciseId[], setsEach: number, restSec: number, energy: Energy): number {
  const work = exercises.reduce((sum, id) => sum + setsEach * (workSecOf(id, targetFor(id, energy)) + SETUP_SEC), 0);
  const totalSets = exercises.length * setsEach;
  return work + Math.max(0, totalSets - 1) * restSec;
}

/**
 * Chọn số bài, số hiệp và thời gian nghỉ để tổng thời gian không vượt quá ngân sách
 * nhưng càng gần càng tốt. Ưu tiên nhiều bài hơn khi tổng thời gian bằng nhau.
 * Trả về null khi không có bài nào vừa ngân sách.
 */
export function planTimeBox(minutesInput: number, energy: Energy, pool: readonly ExerciseId[]): TimeBoxPlan | null {
  const minutes = Math.min(TIMEBOX_MAX, Math.max(TIMEBOX_MIN, Math.round(minutesInput)));
  const budget = minutes * 60;
  const candidates = pool.slice(0, MAX_EXERCISES);
  if (candidates.length === 0) return null;

  const rule = ENERGY_RULE[energy];
  let best: { exercises: ExerciseId[]; setsEach: number; restSec: number; totalSec: number } | null = null;
  for (let k = 1; k <= candidates.length; k++) {
    const exercises = candidates.slice(0, k);
    for (let setsEach = 1; setsEach <= rule.maxSets; setsEach++) {
      for (const base of REST_OPTIONS) {
        const restSec = Math.round(base * rule.restFactor);
        const totalSec = totalFor(exercises, setsEach, restSec, energy);
        if (totalSec > budget) continue;
        if (!best || totalSec > best.totalSec || (totalSec === best.totalSec && k > best.exercises.length)) {
          best = { exercises, setsEach, restSec, totalSec };
        }
      }
    }
  }
  if (!best) return null;

  const sets: SetPlan[] = [];
  for (const exercise of best.exercises) {
    for (let n = 1; n <= best.setsEach; n++) {
      sets.push({
        index: sets.length,
        exercise,
        setNumber: n,
        setsTotal: best.setsEach,
        targetReps: targetFor(exercise, energy),
        restSec: best.restSec,
        isLast: false,
      });
    }
  }
  const finalSets = sets.map((s, i) => ({ ...s, isLast: i === sets.length - 1 }));
  return { minutes, energy, exercises: best.exercises, setsEach: best.setsEach, restSec: best.restSec, totalSec: best.totalSec, sets: finalSets };
}
