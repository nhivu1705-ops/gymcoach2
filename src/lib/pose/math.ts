// Hình học 2D trên tọa độ chuẩn hoá của ảnh (x, y trong khoảng 0..1, y tăng xuống dưới).
// Hàm thuần: không đọc DOM, không đọc thời gian, không đổi input.

export interface Point {
  x: number;
  y: number;
  /** Độ tin cậy của MediaPipe, 0..1. Thiếu thì coi như 1. */
  visibility?: number;
}

const RAD_TO_DEG = 180 / Math.PI;

/**
 * Góc tại điểm B tạo bởi đoạn B→A và B→C, tính bằng độ (0..180).
 * Trả về null khi A hoặc C trùng B (không xác định được góc).
 */
export function angleDeg(a: Point, b: Point, c: Point): number | null {
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const norm = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y);
  if (norm === 0) return null;
  const cos = Math.min(1, Math.max(-1, (v1x * v2x + v1y * v2y) / norm));
  return Math.acos(cos) * RAD_TO_DEG;
}

/**
 * Độ lệch khỏi đường thẳng của ba điểm A-B-C, tính bằng độ.
 * 0 nghĩa là ba điểm thẳng hàng (góc tại B là 180°). Lớn hơn 0 nghĩa là bị gập,
 * ví dụ hông võng hoặc gù lưng khi nhìn ngang.
 */
export function lineDeviationDeg(a: Point, b: Point, c: Point): number | null {
  const angle = angleDeg(a, b, c);
  return angle === null ? null : 180 - angle;
}

/**
 * Góc của đoạn bottom→top so với phương thẳng đứng, tính bằng độ (0 = đứng thẳng).
 * Dùng để đo độ nghiêng thân: top là vai, bottom là hông.
 */
export function leanFromVerticalDeg(top: Point, bottom: Point): number | null {
  const dx = top.x - bottom.x;
  const dy = bottom.y - top.y;
  if (dx === 0 && dy === 0) return null;
  return Math.atan2(Math.abs(dx), dy) * RAD_TO_DEG;
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function mean(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}
