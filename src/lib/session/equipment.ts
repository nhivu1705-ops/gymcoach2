// Lọc theo dụng cụ: người chỉ có thảm sẽ được thay các bài cần tạ bằng bài không cần dụng cụ. Hàm thuần.
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { EXERCISES as AI_EXERCISES, type ExerciseId } from "../pose/exercises";
import type { Equipment } from "../onboarding/onboarding";
import type { AdjustedPlan } from "./injury";

/** Bài có cần dụng cụ mà người này không có không. Chỉ người chỉ có thảm bị giới hạn. */
export function needsGear(id: ExerciseId, level: Equipment): boolean {
  if (level !== "floor") return false;
  const gear = LIBRARY.find((e) => e.id === id)?.equipment ?? [];
  return gear.length > 0;
}

const ALL_IDS = Object.keys(AI_EXERCISES) as ExerciseId[];

/**
 * Thay bài cần dụng cụ bằng bài không cần, ưu tiên bài đã nằm trong buổi nếu có.
 * Bài không tìm được thay thế thì bị bỏ, và được ghi lại trong adjustments.
 */
export function adjustForEquipment(exercises: readonly ExerciseId[], level: Equipment): AdjustedPlan {
  if (level !== "floor") return { exercises: [...exercises], adjustments: [] };
  const used = new Set<ExerciseId>(exercises.filter((id) => !needsGear(id, level)));
  const result: ExerciseId[] = [];
  const adjustments: AdjustedPlan["adjustments"] = [];
  for (const id of exercises) {
    if (!needsGear(id, level)) {
      result.push(id);
      continue;
    }
    const to = ALL_IDS.find((c) => !used.has(c) && !needsGear(c, level)) ?? null;
    if (to) {
      used.add(to);
      result.push(to);
    }
    adjustments.push({ from: id, to });
  }
  return { exercises: result, adjustments };
}
