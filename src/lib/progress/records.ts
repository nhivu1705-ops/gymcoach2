// Kỷ lục cá nhân: số rep (hoặc giây) chuẩn cao nhất trong một hiệp, cho từng bài. Hàm thuần.
import type { ExerciseId } from "../pose/exercises";
import { localDateKey, type SessionRecord } from "./history";
import { estimatedOneRm } from "../session/load";

export interface PersonalRecord {
  exercise: ExerciseId;
  /** Rep hoặc giây chuẩn trong một hiệp. */
  best: number;
  /** Ngày đạt, YYYY-MM-DD. */
  date: string;
  /** Bài giữ tư thế tính bằng giây. */
  hold: boolean;
}

export function personalRecords(sessions: readonly SessionRecord[], holdIds: ReadonlySet<string> = new Set(["plank"])): PersonalRecord[] {
  const best = new Map<ExerciseId, PersonalRecord>();
  for (const s of sessions) {
    const date = localDateKey(new Date(s.startedAt));
    for (const set of s.sets) {
      if (set.validReps <= 0) continue;
      const cur = best.get(set.exercise);
      if (!cur || set.validReps > cur.best || (set.validReps === cur.best && date > cur.date)) {
        best.set(set.exercise, { exercise: set.exercise, best: set.validReps, date, hold: holdIds.has(set.exercise) });
      }
    }
  }
  return [...best.values()].sort((a, b) => b.best - a.best);
}

export interface OneRmRecord {
  exercise: ExerciseId;
  /** 1RM ước lượng tốt nhất (Epley), kg. */
  oneRm: number;
  weightKg: number;
  reps: number;
  date: string;
}

/**
 * 1RM ước lượng cao nhất cho từng bài có ghi tạ. Chỉ tính hiệp có rep chuẩn và tạ hợp lệ;
 * bài giữ tư thế (giây) không có 1RM nên bị bỏ qua.
 */
export function bestOneRmByExercise(
  sessions: readonly SessionRecord[],
  holdIds: ReadonlySet<string> = new Set(["plank"]),
): OneRmRecord[] {
  const best = new Map<ExerciseId, OneRmRecord>();
  for (const s of sessions) {
    const date = localDateKey(new Date(s.startedAt));
    for (const set of s.sets) {
      if (holdIds.has(set.exercise)) continue;
      const weightKg = set.weightKg;
      if (typeof weightKg !== "number" || weightKg <= 0 || set.validReps <= 0) continue;
      const oneRm = estimatedOneRm(weightKg, set.validReps);
      if (oneRm === null) continue;
      const cur = best.get(set.exercise);
      if (!cur || oneRm > cur.oneRm || (oneRm === cur.oneRm && date > cur.date)) {
        best.set(set.exercise, { exercise: set.exercise, oneRm, weightKg, reps: set.validReps, date });
      }
    }
  }
  return [...best.values()].sort((a, b) => b.oneRm - a.oneRm);
}
