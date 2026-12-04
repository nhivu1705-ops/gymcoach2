// Tinh chỉnh ngưỡng góc của từng bài mà không sửa code. Hàm thuần: nhận cấu hình gốc và trả về bản mới.
import type { ExerciseConfig } from "./exercises/types";
import { validateExercise } from "./exercises/validate";

export const TUNING_KEY = "gc:tuning";

/** Giới hạn nhập tay. Góc tính bằng độ; ngưỡng lỗi có thể là góc hoặc tỉ lệ, nên giới hạn rộng hơn. */
export const ANGLE_MIN = 30;
export const ANGLE_MAX = 179;
export const FAULT_MIN = 0;
export const FAULT_MAX = 360;
export const COOLDOWN_MIN_MS = 500;
export const COOLDOWN_MAX_MS = 10000;
export const DEFAULT_COOLDOWN_MS = 3000;

export interface ExerciseTuning {
  enabled?: boolean;
  descendBelow?: number;
  ascendAbove?: number;
  goalAngle?: number;
  /** Ngưỡng của từng lỗi, khoá là mã lỗi (FaultRule.id). */
  faults?: Record<string, number>;
}

export interface TuningFile {
  /** Khoảng cách tối thiểu giữa hai câu nhắc lỗi bằng giọng nói. */
  cueCooldownMs: number;
  exercises: Record<string, ExerciseTuning>;
}

export const DEFAULT_TUNING_FILE: TuningFile = { cueCooldownMs: DEFAULT_COOLDOWN_MS, exercises: {} };

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Áp tinh chỉnh lên cấu hình gốc. Trường không có trong tinh chỉnh giữ nguyên giá trị gốc. Không đổi `base`. */
export function applyTuning(base: ExerciseConfig, t: ExerciseTuning | undefined): ExerciseConfig {
  if (!t) return base;
  return {
    ...base,
    descendBelow: t.descendBelow ?? base.descendBelow,
    ascendAbove: t.ascendAbove ?? base.ascendAbove,
    goalAngle: t.goalAngle ?? base.goalAngle,
    faults: base.faults.map((f) => (t.faults && isNum(t.faults[f.id]) ? { ...f, threshold: t.faults[f.id] } : f)),
  };
}

/** Kiểm tra một tinh chỉnh cho một bài. Dùng lại validateExercise để bắt các điều kiện như descendBelow < ascendAbove. */
export function validateExerciseTuning(base: ExerciseConfig, raw: unknown): { ok: true; value: ExerciseTuning } | { ok: false; error: string } {
  if (!isObj(raw)) return { ok: false, error: "Dữ liệu bài tập không đúng định dạng." };
  const out: ExerciseTuning = {};
  if (raw.enabled !== undefined) {
    if (typeof raw.enabled !== "boolean") return { ok: false, error: "Trạng thái bật/tắt phải là true hoặc false." };
    out.enabled = raw.enabled;
  }
  for (const key of ["descendBelow", "ascendAbove", "goalAngle"] as const) {
    const v = raw[key];
    if (v === undefined) continue;
    if (!isNum(v) || v < ANGLE_MIN || v > ANGLE_MAX) return { ok: false, error: `${key} phải là số từ ${ANGLE_MIN} đến ${ANGLE_MAX} độ.` };
    out[key] = v;
  }
  if (raw.faults !== undefined) {
    if (!isObj(raw.faults)) return { ok: false, error: "Ngưỡng lỗi không đúng định dạng." };
    out.faults = {};
    for (const [id, v] of Object.entries(raw.faults)) {
      if (!base.faults.some((f) => f.id === id)) return { ok: false, error: `Không có lỗi "${id}" trong bài này.` };
      if (!isNum(v) || v < FAULT_MIN || v > FAULT_MAX) return { ok: false, error: `Ngưỡng lỗi ${id} phải là số từ ${FAULT_MIN} đến ${FAULT_MAX}.` };
      out.faults[id] = v;
    }
  }
  // Kiểm tra cấu hình sau khi áp dụng, để không lưu một bài không đếm được rep
  const errors = validateExercise(applyTuning(base, out));
  if (errors.length) return { ok: false, error: errors[0] };
  return { ok: true, value: out };
}

/**
 * Đọc tinh chỉnh từ kho. Không bao giờ ném lỗi: id lạ, bài sai bị bỏ qua và dùng mặc định.
 * `base` là bảng cấu hình gốc theo id.
 */
export function parseTuningFile(raw: unknown, base: Record<string, ExerciseConfig>): TuningFile {
  if (!isObj(raw)) return DEFAULT_TUNING_FILE;
  const cooldown = isNum(raw.cueCooldownMs) && raw.cueCooldownMs >= COOLDOWN_MIN_MS && raw.cueCooldownMs <= COOLDOWN_MAX_MS
    ? raw.cueCooldownMs
    : DEFAULT_COOLDOWN_MS;
  const exercises: Record<string, ExerciseTuning> = {};
  if (isObj(raw.exercises)) {
    for (const [id, t] of Object.entries(raw.exercises)) {
      const cfg = base[id];
      if (!cfg) continue;
      const checked = validateExerciseTuning(cfg, t);
      if (checked.ok) exercises[id] = checked.value;
    }
  }
  return { cueCooldownMs: cooldown, exercises };
}

/** Kiểm tra toàn bộ file khi admin lưu. Trả về mọi lỗi để hiển thị. */
export function validateTuningFile(raw: unknown, base: Record<string, ExerciseConfig>): { ok: true; file: TuningFile } | { ok: false; errors: string[] } {
  if (!isObj(raw)) return { ok: false, errors: ["Dữ liệu cấu hình không đúng định dạng."] };
  const errors: string[] = [];
  if (!isNum(raw.cueCooldownMs) || raw.cueCooldownMs < COOLDOWN_MIN_MS || raw.cueCooldownMs > COOLDOWN_MAX_MS) {
    errors.push(`Cooldown nhắc lỗi phải từ ${COOLDOWN_MIN_MS} đến ${COOLDOWN_MAX_MS} ms.`);
  }
  const exercises: Record<string, ExerciseTuning> = {};
  if (!isObj(raw.exercises)) {
    errors.push("Danh sách bài tập không đúng định dạng.");
  } else {
    for (const [id, t] of Object.entries(raw.exercises)) {
      const cfg = base[id];
      if (!cfg) {
        errors.push(`Không có bài "${id}".`);
        continue;
      }
      const checked = validateExerciseTuning(cfg, t);
      if (checked.ok) exercises[id] = checked.value;
      else errors.push(`${cfg.name}: ${checked.error}`);
    }
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, file: { cueCooldownMs: raw.cueCooldownMs as number, exercises } };
}
