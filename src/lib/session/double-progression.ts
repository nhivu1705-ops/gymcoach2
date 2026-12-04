// Gợi ý tăng khối lượng theo khoảng rep (double progression), cho bài tập tự trọng. Hàm thuần.
// Quy tắc: mọi hiệp đạt đỉnh khoảng thì tăng độ khó hoặc thêm hiệp; dưới đáy thì giữ nguyên.
import type { SessionRecord } from "../progress/history";
import type { ExerciseId } from "../pose/exercises";

export const REP_RANGE = { low: 8, high: 12 } as const;

export interface ProgressionAdvice {
  exercise: ExerciseId;
  action: "increase" | "hold" | "none";
  message: string;
}

/** Các hiệp gần nhất của một bài, tính từ buổi mới nhất. */
function lastSetsOf(sessions: readonly SessionRecord[], exercise: ExerciseId) {
  const ordered = [...sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  for (const s of ordered) {
    const sets = s.sets.filter((x) => x.exercise === exercise);
    if (sets.length) return sets;
  }
  return [];
}

export function doubleProgression(sessions: readonly SessionRecord[], exercise: ExerciseId): ProgressionAdvice {
  const sets = lastSetsOf(sessions, exercise);
  if (sets.length === 0) return { exercise, action: "none", message: "Chưa có dữ liệu, làm một buổi để có gợi ý." };
  const reps = sets.map((x) => x.validReps);
  const allAtTop = reps.every((r) => r >= REP_RANGE.high);
  const anyBelow = reps.some((r) => r < REP_RANGE.low);
  if (allAtTop) {
    return { exercise, action: "increase", message: `Mọi hiệp đều đạt ${REP_RANGE.high} rep chuẩn. Lần này nâng độ khó hoặc thêm một hiệp.` };
  }
  if (anyBelow) {
    return { exercise, action: "hold", message: `Có hiệp dưới ${REP_RANGE.low} rep. Giữ nguyên mức này cho tới khi ổn định.` };
  }
  return { exercise, action: "hold", message: `Đang trong khoảng ${REP_RANGE.low}–${REP_RANGE.high} rep. Tăng dần số rep chuẩn.` };
}
