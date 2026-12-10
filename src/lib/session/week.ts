// Lộ trình tuần: mỗi ngày trọng tâm một nhóm cơ, gồm các bài AI. Hàm thuần.
import { EXERCISES, type ExerciseId } from "../pose/exercises";
import type { MessageKey } from "../i18n/i18n";

export interface DayFocus {
  /** Khoá dịch của tên trọng tâm, ví dụ "wk.focus.0". */
  labelKey: MessageKey;
  exercises: ExerciseId[];
}

// Chỉ số 0 = Thứ Hai ... 6 = Chủ nhật. Mỗi buổi tập trung một nhóm mục tiêu.
export const WEEK: readonly DayFocus[] = [
  { labelKey: "wk.focus.0", exercises: ["squat", "sumo-squat", "romanian-deadlift", "glute-bridge"] },
  { labelKey: "wk.focus.1", exercises: ["bicep-curl", "overhead-press", "lateral-raise", "pushup"] },
  { labelKey: "wk.focus.2", exercises: ["plank", "lying-leg-raise", "high-knees", "jumping-jack"] },
  { labelKey: "wk.focus.3", exercises: ["donkey-kick", "side-leg-raise", "glute-bridge", "wall-sit"] },
  { labelKey: "wk.focus.4", exercises: ["lunge", "wall-sit", "high-knees", "jumping-jack"] },
  { labelKey: "wk.focus.5", exercises: ["squat", "pushup", "plank", "high-knees", "jumping-jack"] },
  { labelKey: "wk.focus.6", exercises: ["plank", "lying-leg-raise"] },
];

/** Trọng tâm của ngày theo khoá YYYY-MM-DD (giờ địa phương). */
export function focusForDate(key: string): DayFocus {
  const [y, m, d] = key.split("-").map(Number);
  const weekday = (new Date(y, m - 1, d).getDay() + 6) % 7;
  return WEEK[weekday];
}

/** Mọi bài trong lộ trình đều phải là bài AI có cấu hình. */
export function weekExercisesAreAi(): boolean {
  return WEEK.every((day) => day.exercises.every((id) => id in EXERCISES));
}
