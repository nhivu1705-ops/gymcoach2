// Lộ trình tuần: mỗi ngày trọng tâm một nhóm cơ, gồm các bài AI. Hàm thuần.
import { EXERCISES, type ExerciseId } from "../pose/exercises";

export interface DayFocus {
  label: string;
  exercises: ExerciseId[];
}

// Chỉ số 0 = Thứ Hai ... 6 = Chủ nhật. Mỗi buổi tập trung một nhóm mục tiêu.
export const WEEK: readonly DayFocus[] = [
  { label: "Thân dưới & Mông", exercises: ["squat", "sumo-squat", "romanian-deadlift", "glute-bridge"] },
  { label: "Tay Vai & Ngực", exercises: ["bicep-curl", "overhead-press", "lateral-raise", "pushup"] },
  { label: "Core & Đốt mỡ", exercises: ["plank", "lying-leg-raise", "high-knees", "jumping-jack"] },
  { label: "Hông & Mông", exercises: ["donkey-kick", "side-leg-raise", "glute-bridge", "wall-sit"] },
  { label: "Chân & Đốt mỡ", exercises: ["lunge", "wall-sit", "high-knees", "jumping-jack"] },
  { label: "Toàn thân", exercises: ["squat", "pushup", "plank", "high-knees", "jumping-jack"] },
  { label: "Nghỉ nhẹ", exercises: ["plank", "lying-leg-raise"] },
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
