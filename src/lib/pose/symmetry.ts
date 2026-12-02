// So sánh hai bên cơ thể: phát hiện người tập lệch, bên mạnh gánh bên yếu. Hàm thuần, góc tính bằng độ.

/** Chênh lệch góc giữa hai bên đủ lớn để nhắc (độ). */
export const SYMMETRY_THRESHOLD_DEG = 12;

export function symmetryGap(leftDeg: number, rightDeg: number): number {
  return Math.abs(leftDeg - rightDeg);
}

/**
 * Nhắc khi hai bên khác nhau nhiều. Góc lớn hơn nghĩa là chưa xuống sâu bằng,
 * nên bên có góc lớn hơn là bên chưa đạt độ sâu.
 */
export function symmetryCue(leftDeg: number, rightDeg: number, threshold = SYMMETRY_THRESHOLD_DEG): string | null {
  if (symmetryGap(leftDeg, rightDeg) < threshold) return null;
  const shallow = leftDeg > rightDeg ? "trái" : "phải";
  const deep = shallow === "trái" ? "phải" : "trái";
  return `Bên ${shallow} chưa xuống sâu bằng bên ${deep}, thử đều hai bên.`;
}
