// Kế hoạch tuần để in: mỗi ngày là trọng tâm, danh sách bài với số hiệp, mục tiêu và thời gian nghỉ. Hàm thuần.
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { EXERCISES, type ExerciseId } from "../pose/exercises";
import { WEEK } from "./week";
import { buildSets, estimateMinutes, GOALS, type Goal, validUnit, targetOf } from "./plan";

export const WEEKDAY_LABELS = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ nhật"] as const;

export interface PrintRow {
  name: string;
  sets: number;
  target: number;
  unit: string;
  restSec: number;
}

export interface PrintDay {
  weekday: string;
  focus: string;
  rows: PrintRow[];
  minutes: number;
}

export function buildPrintPlan(goal: Goal): PrintDay[] {
  return WEEK.map((day, i) => {
    const ids = day.exercises as readonly ExerciseId[];
    const sets = buildSets(goal, ids);
    const rows: PrintRow[] = ids.map((id) => ({
      name: LIBRARY.find((e) => e.id === id)?.nameVi ?? EXERCISES[id].name,
      sets: GOALS[goal].sets,
      target: targetOf(goal, id),
      unit: validUnit(id),
      restSec: GOALS[goal].restSec,
    }));
    return { weekday: WEEKDAY_LABELS[i], focus: day.label, rows, minutes: estimateMinutes(sets) };
  });
}
