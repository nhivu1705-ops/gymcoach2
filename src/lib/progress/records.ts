// Kỷ lục cá nhân: số rep (hoặc giây) chuẩn cao nhất trong một hiệp, cho từng bài. Hàm thuần.
import type { ExerciseId } from "../pose/exercises";
import { localDateKey, type SessionRecord } from "./history";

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
