// Kế hoạch tuần để in: mỗi ngày là trọng tâm, danh sách bài với số hiệp, mục tiêu và thời gian nghỉ. Hàm thuần.
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { EXERCISES, type ExerciseId } from "../pose/exercises";
import { WEEK } from "./week";
import type { MessageKey } from "../i18n/i18n";
import { buildSets, estimateMinutes, GOALS, type Goal, validUnit, targetOf } from "./plan";

/** Khoá dịch tên thứ; UI gọi t() để hiển thị theo ngôn ngữ đang chọn. */
export const WEEKDAY_LABELS: readonly MessageKey[] = ["wk.day.0", "wk.day.1", "wk.day.2", "wk.day.3", "wk.day.4", "wk.day.5", "wk.day.6"];

export interface PrintRow {
  name: string;
  sets: number;
  target: number;
  unit: string;
  restSec: number;
}

export interface PrintDay {
  /** Khoá dịch: thứ và trọng tâm của ngày. */
  weekday: MessageKey;
  focus: MessageKey;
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
    return { weekday: WEEKDAY_LABELS[i], focus: day.labelKey, rows, minutes: estimateMinutes(sets) };
  });
}
