// Máy tính đĩa tạ: với tổng tải và tạ thanh, tính đĩa cho mỗi bên. Hàm thuần.

/** Đĩa có sẵn (kg), từ lớn tới nhỏ. Có thể đổi theo phòng tập. */
export const DEFAULT_PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25] as const;

export interface PlateResult {
  /** Đĩa cho MỘT bên, theo thứ tự từ ngoài vào trong. */
  perSide: number[];
  /** Tổng tải thực tế đặt được (kg). Có thể thấp hơn mục tiêu nếu thiếu đĩa nhỏ. */
  achievedKg: number;
  /** Phần tải không đặt được (kg), 0 nếu khớp. */
  leftoverKg: number;
}

export function platesPerSide(targetKg: number, barKg = 20, available: readonly number[] = DEFAULT_PLATES_KG): PlateResult {
  const plates = [...available].sort((a, b) => b - a);
  const loadPerSide = Math.max(0, (targetKg - barKg) / 2);
  const perSide: number[] = [];
  let remaining = Math.round(loadPerSide * 100) / 100;
  for (const p of plates) {
    while (remaining + 1e-9 >= p) {
      perSide.push(p);
      remaining = Math.round((remaining - p) * 100) / 100;
    }
  }
  const achievedKg = barKg + perSide.reduce((s, p) => s + p, 0) * 2;
  const leftoverKg = Math.round((targetKg - achievedKg) * 100) / 100;
  return { perSide, achievedKg: Math.round(achievedKg * 100) / 100, leftoverKg };
}
