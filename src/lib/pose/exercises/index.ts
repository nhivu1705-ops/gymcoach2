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
import { BENCH_PRESS } from "./bench-press";
import { LAT_PULLDOWN } from "./lat-pulldown";
import { SEATED_CABLE_ROW } from "./seated-cable-row";
import { HIP_THRUST } from "./hip-thrust";
import { LEG_PRESS } from "./leg-press";
import { PULL_UP } from "./pull-up";
import { DIPS } from "./dips";
import { TRICEPS_PUSHDOWN } from "./triceps-pushdown";
import { OVERHEAD_TRICEPS_EXTENSION } from "./overhead-triceps-extension";
import { BARBELL_ROW } from "./barbell-row";
import { DEADLIFT } from "./deadlift";
import { INVERTED_ROW } from "./inverted-row";
import { CHAIR_POSE } from "./chair-pose";
import { WARRIOR_TWO } from "./warrior-two";
import { DOWNWARD_DOG } from "./downward-dog";
import { CHILD_POSE } from "./child-pose";
import { SEATED_FORWARD_FOLD } from "./seated-forward-fold";
import { INCLINE_PUSH_UP } from "./incline-push-up";
import { COSSACK_SQUAT } from "./cossack-squat";
import { DEAD_BUG } from "./dead-bug";
import { MOUNTAIN_CLIMBER } from "./mountain-climber";
import { TREE_POSE } from "./tree-pose";
import { CALF_STRETCH } from "./calf-stretch";
import { TRIANGLE_POSE } from "./triangle-pose";
import { INCLINE_DUMBBELL_PRESS } from "./incline-dumbbell-press";
import { NEUTRAL_GRIP_DUMBBELL_PRESS } from "./neutral-grip-dumbbell-press";
import { ARNOLD_PRESS } from "./arnold-press";
import { DUMBBELL_FLY } from "./dumbbell-fly";
import { INCLINE_DUMBBELL_FLY } from "./incline-dumbbell-fly";
import { REAR_DELT_FLY } from "./rear-delt-fly";
import { UPRIGHT_ROW } from "./upright-row";
import { TRICEPS_KICKBACK } from "./triceps-kickback";
import { HIP_FLEXOR_STRETCH } from "./hip-flexor-stretch";
import { QUAD_STRETCH } from "./quad-stretch";
import { KNEE_TO_CHEST } from "./knee-to-chest";
import { SINGLE_LEG_SQUAT } from "./single-leg-squat";
import { REVERSE_LUNGE } from "./reverse-lunge";
import { SPLIT_SQUAT } from "./split-squat";
import { SINGLE_LEG_BRIDGE } from "./single-leg-bridge";
import { SINGLE_LEG_RDL } from "./single-leg-rdl";
import { DECLINE_PUSH_UP } from "./decline-push-up";
import { CLOSE_GRIP_PUSH_UP } from "./close-grip-push-up";
import { KNEELING_PUSH_UP } from "./kneeling-push-up";
import { HAMMER_CURL } from "./hammer-curl";
import { CONCENTRATION_CURL } from "./concentration-curl";
import { ZOTTMAN_CURL } from "./zottman-curl";
import { FRONT_RAISE } from "./front-raise";
import { DUMBBELL_ROW } from "./dumbbell-row";
import { DUMBBELL_FLOOR_PRESS } from "./dumbbell-floor-press";
import { SIDE_PLANK } from "./side-plank";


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
  "chair-pose": CHAIR_POSE,
  "warrior-two": WARRIOR_TWO,
  "downward-dog": DOWNWARD_DOG,
  "child-pose": CHILD_POSE,
  "seated-forward-fold": SEATED_FORWARD_FOLD,
  "hip-flexor-stretch": HIP_FLEXOR_STRETCH,
  "quad-stretch": QUAD_STRETCH,
  "knee-to-chest": KNEE_TO_CHEST,
  "bench-press": BENCH_PRESS,
  "lat-pulldown": LAT_PULLDOWN,
  "seated-cable-row": SEATED_CABLE_ROW,
  "hip-thrust": HIP_THRUST,
  "leg-press": LEG_PRESS,
  "pull-up": PULL_UP,
  "dips": DIPS,
  "triceps-pushdown": TRICEPS_PUSHDOWN,
  "overhead-triceps-extension": OVERHEAD_TRICEPS_EXTENSION,
  "barbell-row": BARBELL_ROW,
  "deadlift": DEADLIFT,
  "inverted-row": INVERTED_ROW,
  "single-leg-squat": SINGLE_LEG_SQUAT,
  "reverse-lunge": REVERSE_LUNGE,
  "split-squat": SPLIT_SQUAT,
  "single-leg-bridge": SINGLE_LEG_BRIDGE,
  "single-leg-rdl": SINGLE_LEG_RDL,
  "decline-push-up": DECLINE_PUSH_UP,
  "close-grip-push-up": CLOSE_GRIP_PUSH_UP,
  "kneeling-push-up": KNEELING_PUSH_UP,
  "hammer-curl": HAMMER_CURL,
  "concentration-curl": CONCENTRATION_CURL,
  "zottman-curl": ZOTTMAN_CURL,
  "front-raise": FRONT_RAISE,
  "dumbbell-row": DUMBBELL_ROW,
  "dumbbell-floor-press": DUMBBELL_FLOOR_PRESS,
  "side-plank": SIDE_PLANK,
  "incline-push-up": INCLINE_PUSH_UP,
  "cossack-squat": COSSACK_SQUAT,
  "dead-bug": DEAD_BUG,
  "mountain-climber": MOUNTAIN_CLIMBER,
  "tree-pose": TREE_POSE,
  "calf-stretch": CALF_STRETCH,
  "triangle-pose": TRIANGLE_POSE,
  "incline-dumbbell-press": INCLINE_DUMBBELL_PRESS,
  "neutral-grip-dumbbell-press": NEUTRAL_GRIP_DUMBBELL_PRESS,
  "arnold-press": ARNOLD_PRESS,
  "dumbbell-fly": DUMBBELL_FLY,
  "incline-dumbbell-fly": INCLINE_DUMBBELL_FLY,
  "rear-delt-fly": REAR_DELT_FLY,
  "upright-row": UPRIGHT_ROW,
  "triceps-kickback": TRICEPS_KICKBACK,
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

