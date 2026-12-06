// BMI và gợi ý theo nhóm. Hàm thuần. Ngưỡng theo WHO: <18.5, <25, <30, từ 30 trở lên.
// BMI chỉ là chỉ số sàng lọc, không đo được cơ hay mỡ, nên chỉ dùng để gợi ý mức va đập và mức tập ban đầu.

export const HEIGHT_RANGE = { min: 100, max: 250 } as const;
export const WEIGHT_RANGE = { min: 30, max: 300 } as const;

export type BmiCategory = "under" | "normal" | "over" | "obese";

/** BMI làm tròn một chữ số, hoặc null nếu số đo nằm ngoài khoảng hợp lý. */
export function bmiOf(weightKg: number, heightCm: number): number | null {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm)) return null;
  if (weightKg < WEIGHT_RANGE.min || weightKg > WEIGHT_RANGE.max) return null;
  if (heightCm < HEIGHT_RANGE.min || heightCm > HEIGHT_RANGE.max) return null;
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return "under";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "over";
  return "obese";
}

export const BMI_LABEL: Record<BmiCategory, string> = {
  under: "Thiếu cân",
  normal: "Bình thường",
  over: "Thừa cân",
  obese: "Béo phì",
};

/** Thừa cân trở lên nên ưu tiên bài ít va đập (không nhảy, không chạy) để giảm áp lực lên khớp. */
export function suggestsLowImpact(category: BmiCategory): boolean {
  return category === "over" || category === "obese";
}
