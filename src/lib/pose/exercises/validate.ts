import type { ExerciseConfig } from "./types";
import type { Issue } from "../issue";

/**
 * Kiểm tra một cấu hình có đủ điều kiện để chạy không. Trả về danh sách lỗi (rỗng nếu hợp lệ).
 * Dùng trong test để bắt cấu hình sai sớm.
 */
export function validateExercise(cfg: ExerciseConfig): Issue[] {
  const errors: Issue[] = [];
  if (!cfg.metrics.primary) errors.push({ key: "cfg.noPrimary" });
  // Bài đếm rep: bắt đầu khi góc xuống dưới descendBelow, kết thúc khi vượt ascendAbove.
  // Bài giữ tư thế (hold) không dùng các ngưỡng này.
  if (cfg.mode !== "hold") {
    if (cfg.descendBelow >= cfg.ascendAbove) {
      errors.push({ key: "cfg.hysteresis" });
    }
    if (cfg.goalAngle >= cfg.descendBelow) {
      errors.push({ key: "cfg.goalDepth" });
    }
  }
  const ids = new Set<string>();
  for (const f of cfg.faults) {
    if (ids.has(f.id)) errors.push({ key: "cfg.dupFault", vars: { id: f.id } });
    ids.add(f.id);
    if (!(f.metric in cfg.metrics)) errors.push({ key: "cfg.noMetric", vars: { id: f.id, metric: f.metric } });
    if (!f.cue.trim()) errors.push({ key: "cfg.noCue", vars: { id: f.id } });
  }
  return errors;
}
