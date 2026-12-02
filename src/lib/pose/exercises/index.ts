import type { ExerciseConfig } from "./types";
import { SQUAT } from "./squat";
import { PUSHUP } from "./pushup";
import { LUNGE } from "./lunge";
import { JUMPING_JACK } from "./jumping-jack";
import { PLANK } from "./plank";
import { GLUTE_BRIDGE } from "./glute-bridge";
import { BICEP_CURL } from "./bicep-curl";
import { OVERHEAD_PRESS } from "./overhead-press";
import { LATERAL_RAISE } from "./lateral-raise";
import { ROMANIAN_DEADLIFT } from "./romanian-deadlift";
import { DONKEY_KICK } from "./donkey-kick";
import { SIDE_LEG_RAISE } from "./side-leg-raise";
import { SUMO_SQUAT } from "./sumo-squat";
import { WALL_SIT } from "./wall-sit";
import { LYING_LEG_RAISE } from "./lying-leg-raise";
import { HIGH_KNEES } from "./high-knees";


export type { ExerciseConfig, FaultRule, Severity } from "./types";

/**
 * Thêm bài mới: tạo một file cấu hình trong thư mục này rồi thêm vào danh sách dưới.
 * Không cần sửa bộ đếm rep hay UI.
 */
export const EXERCISES = {
  squat: SQUAT,
  pushup: PUSHUP,
  lunge: LUNGE,
  "jumping-jack": JUMPING_JACK,
  plank: PLANK,
  "glute-bridge": GLUTE_BRIDGE,
  "bicep-curl": BICEP_CURL,
  "overhead-press": OVERHEAD_PRESS,
  "lateral-raise": LATERAL_RAISE,
  "romanian-deadlift": ROMANIAN_DEADLIFT,
  "donkey-kick": DONKEY_KICK,
  "side-leg-raise": SIDE_LEG_RAISE,
  "sumo-squat": SUMO_SQUAT,
  "wall-sit": WALL_SIT,
  "lying-leg-raise": LYING_LEG_RAISE,
  "high-knees": HIGH_KNEES,
} satisfies Record<string, ExerciseConfig>;

export type ExerciseId = keyof typeof EXERCISES;

export function getExercise(id: ExerciseId): ExerciseConfig {
  return EXERCISES[id];
}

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
