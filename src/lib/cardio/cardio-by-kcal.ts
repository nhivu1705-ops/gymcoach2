// Đổi số kcal muốn đốt thêm thành số phút vận động. Hàm thuần, không đọc trạng thái.
// Công thức: kcal = MET × cân nặng (kg) × giờ. MET lấy từ Compendium of Physical Activities
// (Ainsworth và cộng sự, 2011), giá trị vận động vừa phải, là con số gần đúng.

export const CARDIO_MET = {
  walk: { label: "Đi bộ nhanh", met: 3.5 },
  cycle: { label: "Đạp xe vừa sức", met: 6.8 },
  run: { label: "Chạy bộ nhẹ", met: 7.0 },
} as const;

export type CardioKind = keyof typeof CARDIO_MET;

/** Làm tròn số phút lên bội 5 để dễ đặt vào lịch. */
export function minutesForKcal(kind: CardioKind, kcal: number, weightKg: number): number | null {
  if (!Number.isFinite(kcal) || kcal <= 0 || kcal > 5000) return null;
  if (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 250) return null;
  const minutes = (kcal / (CARDIO_MET[kind].met * weightKg)) * 60;
  return Math.ceil(minutes / 5) * 5;
}
