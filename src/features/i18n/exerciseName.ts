import { EXERCISES as POSE_EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { EXERCISES as LIBRARY } from "@/data/exercises";
import type { Locale } from "@/lib/i18n/i18n";

// Tên bài theo ngôn ngữ, lấy từ thư viện (có nameEn). Bài không có trong thư viện thì dùng tên kỹ thuật.
export function exerciseNameFor(id: ExerciseId, locale: Locale): string {
  const found = LIBRARY.find((x) => x.id === id);
  if (!found) return POSE_EXERCISES[id].name;
  return locale === "en" ? found.nameEn : found.nameVi;
}
