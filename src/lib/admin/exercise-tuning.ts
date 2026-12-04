// Chuyển giữa giá trị mặc định, nháp đang sửa trên màn hình và phần override lưu trong kho. Hàm thuần.
import type { ExerciseTuning } from "@/lib/pose/tuning";

export interface DefaultFault {
  id: string;
  label: string;
  metric: string;
  when: "above" | "below";
  threshold: number;
  cue: string;
}

export interface DefaultExercise {
  id: string;
  name: string;
  mode: "reps" | "hold";
  descendBelow: number;
  ascendAbove: number;
  goalAngle: number;
  faults: DefaultFault[];
}

/** Giá trị đang sửa trên màn hình cho một bài. */
export interface Draft {
  enabled: boolean;
  descendBelow: number;
  ascendAbove: number;
  goalAngle: number;
  faults: Record<string, number>;
}

/** Nháp ban đầu: lấy phần override nếu có, còn lại là mặc định. */
export function draftFrom(def: DefaultExercise, t?: ExerciseTuning): Draft {
  return {
    enabled: t?.enabled ?? true,
    descendBelow: t?.descendBelow ?? def.descendBelow,
    ascendAbove: t?.ascendAbove ?? def.ascendAbove,
    goalAngle: t?.goalAngle ?? def.goalAngle,
    faults: Object.fromEntries(def.faults.map((f) => [f.id, t?.faults?.[f.id] ?? f.threshold])),
  };
}

/**
 * Chỉ giữ các trường khác mặc định làm override. Nhờ vậy khi mặc định trong code đổi,
 * bài không bị đóng băng ở giá trị cũ. Không có gì khác mặc định thì trả về null.
 */
export function overrideFor(def: DefaultExercise, draft: Draft): ExerciseTuning | null {
  const out: ExerciseTuning = {};
  if (!draft.enabled) out.enabled = false;
  if (draft.descendBelow !== def.descendBelow) out.descendBelow = draft.descendBelow;
  if (draft.ascendAbove !== def.ascendAbove) out.ascendAbove = draft.ascendAbove;
  if (draft.goalAngle !== def.goalAngle) out.goalAngle = draft.goalAngle;
  const faults: Record<string, number> = {};
  for (const f of def.faults) {
    const v = draft.faults[f.id];
    if (v !== undefined && v !== f.threshold) faults[f.id] = v;
  }
  if (Object.keys(faults).length) out.faults = faults;
  return Object.keys(out).length ? out : null;
}
