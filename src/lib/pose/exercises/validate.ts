import type { ExerciseConfig } from "./types";

/**
 * Kiểm tra một cấu hình có đủ điều kiện để chạy không. Trả về danh sách lỗi (rỗng nếu hợp lệ).
 * Dùng trong test để bắt cấu hình sai sớm.
 */
export function validateExercise(cfg: ExerciseConfig): string[] {
  const errors: string[] = [];
  if (!cfg.metrics.primary) errors.push("Thiếu chỉ số 'primary'.");
  // Bài đếm rep: bắt đầu khi góc xuống dưới descendBelow, kết thúc khi vượt ascendAbove.
  // Bài giữ tư thế (hold) không dùng các ngưỡng này.
  if (cfg.mode !== "hold") {
    if (cfg.descendBelow >= cfg.ascendAbove) {
      errors.push("descendBelow phải nhỏ hơn ascendAbove để có vùng hysteresis hợp lệ.");
    }
    if (cfg.goalAngle >= cfg.descendBelow) {
      errors.push("goalAngle phải nhỏ hơn descendBelow (phải gập đủ sâu).");
    }
  }
  const ids = new Set<string>();
  for (const f of cfg.faults) {
    if (ids.has(f.id)) errors.push(`Trùng mã lỗi: ${f.id}.`);
    ids.add(f.id);
    if (!(f.metric in cfg.metrics)) errors.push(`Lỗi ${f.id} dùng chỉ số không tồn tại: ${f.metric}.`);
    if (!f.cue.trim()) errors.push(`Lỗi ${f.id} thiếu câu nhắc.`);
  }
  return errors;
}
