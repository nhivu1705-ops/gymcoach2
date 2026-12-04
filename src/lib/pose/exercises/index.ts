import type { ExerciseConfig } from "./types";
import { applyTuning, DEFAULT_COOLDOWN_MS, type TuningFile } from "../tuning";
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
import { CHAIR_SQUAT } from "./chair-squat";
import { TRICEP_DIP } from "./tricep-dip";
import { CRUNCH } from "./crunch";
import { STEP_UP } from "./step-up";
import { PIKE_PUSHUP } from "./pike-pushup";


export type { ExerciseConfig, FaultRule, Severity } from "./types";
export { validateExercise } from "./validate";

/**
 * Thêm bài mới: tạo một file cấu hình trong thư mục này rồi thêm vào danh sách dưới.
 * Không cần sửa bộ đếm rep hay UI.
 */
/** Cấu hình gốc trong code. Không sửa trực tiếp khi chạy; tinh chỉnh được áp vào EXERCISES. */
export const BASE_EXERCISES = {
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
  "chair-squat": CHAIR_SQUAT,
  "tricep-dip": TRICEP_DIP,
  crunch: CRUNCH,
  "step-up": STEP_UP,
  "pike-pushup": PIKE_PUSHUP,
} satisfies Record<string, ExerciseConfig>;

export type ExerciseId = keyof typeof BASE_EXERCISES;

/**
 * Bảng đang dùng khi tập. Bắt đầu bằng cấu hình gốc; khi tải tinh chỉnh từ máy chủ thì
 * applyRuntimeTuning thay từng bài. Mọi chỗ đọc EXERCISES[id] đều thấy giá trị mới nhất.
 */
export const EXERCISES: { -readonly [K in ExerciseId]: ExerciseConfig } = { ...BASE_EXERCISES };

let runtimeCooldownMs = DEFAULT_COOLDOWN_MS;
const runtimeEnabled: Partial<Record<ExerciseId, boolean>> = {};

/** Áp tinh chỉnh đã kiểm tra (qua parseTuningFile). Gọi lại được; luôn bắt đầu từ cấu hình gốc. */
export function applyRuntimeTuning(file: TuningFile): void {
  for (const id of Object.keys(BASE_EXERCISES) as ExerciseId[]) {
    const t = file.exercises[id];
    EXERCISES[id] = applyTuning(BASE_EXERCISES[id], t);
    runtimeEnabled[id] = t?.enabled ?? true;
  }
  runtimeCooldownMs = file.cueCooldownMs;
}

/** Bài có đang được bật cho người dùng không. Bài bị tắt không hiện trong buổi tập và tập nhanh. */
export function isExerciseEnabled(id: ExerciseId): boolean {
  return runtimeEnabled[id] !== false;
}

export function getCueCooldownMs(): number {
  return runtimeCooldownMs;
}

export function getExercise(id: ExerciseId): ExerciseConfig {
  return EXERCISES[id];
}

