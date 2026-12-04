// Lựa chọn nhanh trong ngày (thời gian, thể trạng, dụng cụ, trọng tâm). Chỉ lưu các trường người dùng đã tự chỉnh;
// phần còn lại lấy mặc định, và dụng cụ mặc định đọc từ bảng hỏi. Hàm thuần, nhận store làm tham số.
import type { Equipment } from "../onboarding/onboarding";
import { readJSON, writeJSON, type StorageLike } from "../storage";

// Khoá v2: bản v1 lưu cả dụng cụ mặc định nên không phân biệt được với lựa chọn của người dùng
export const DAILY_CONTEXT_KEY = "gymcoach.dailycontext.v2";

export const DURATION_OPTIONS = [10, 20, 30] as const;
export type DailyDuration = (typeof DURATION_OPTIONS)[number];

export const ENERGY_OPTIONS = ["low", "normal", "high"] as const;
export type DailyEnergy = (typeof ENERGY_OPTIONS)[number];
export const ENERGY_LABEL: Record<DailyEnergy, string> = { low: "Hơi mệt", normal: "Bình thường", high: "Sung sức" };

export const EQUIPMENT_OPTIONS = ["none", "dumbbell"] as const;
export type DailyEquipment = (typeof EQUIPMENT_OPTIONS)[number];
export const DAILY_EQUIPMENT_LABEL: Record<DailyEquipment, string> = { none: "Không dụng cụ", dumbbell: "Có tạ đơn" };

export type FocusOverride = "auto" | "lower" | "upper" | "core" | "full";
/** Nhãn hiển thị của từng lựa chọn trọng tâm. "auto" để app tự chọn theo độ phục hồi. */
export const FOCUS_OPTIONS: readonly { value: FocusOverride; label: string }[] = [
  { value: "auto", label: "Tự động" },
  { value: "lower", label: "Chân & Mông" },
  { value: "upper", label: "Tay & Vai" },
  { value: "core", label: "Core & Đốt mỡ" },
  { value: "full", label: "Toàn thân" },
];

export interface DailyContext {
  durationMinutes: DailyDuration;
  energy: DailyEnergy;
  equipment: DailyEquipment;
  focusOverride: FocusOverride;
}

/** Chỉ các trường người dùng đã tự chỉnh. Trường không có nghĩa là dùng mặc định. */
export type DailyOverrides = Partial<DailyContext>;

export const DEFAULT_DAILY_CONTEXT: DailyContext = {
  durationMinutes: 20,
  energy: "normal",
  equipment: "dumbbell",
  focusOverride: "auto",
};

const FIELDS = ["durationMinutes", "energy", "equipment", "focusOverride"] as const;
const isOneOf = <T extends string | number>(options: readonly T[], v: unknown): v is T => options.includes(v as T);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Kiểm tra lựa chọn đã lưu: chỉ nhận các trường đã biết và đúng giá trị cho phép. */
export function isDailyOverrides(v: unknown): v is DailyOverrides {
  if (!isObj(v)) return false;
  if (!Object.keys(v).every((k) => (FIELDS as readonly string[]).includes(k))) return false;
  return (
    (v.durationMinutes === undefined || isOneOf(DURATION_OPTIONS, v.durationMinutes)) &&
    (v.energy === undefined || isOneOf(ENERGY_OPTIONS, v.energy)) &&
    (v.equipment === undefined || isOneOf(EQUIPMENT_OPTIONS, v.equipment)) &&
    (v.focusOverride === undefined || FOCUS_OPTIONS.some((f) => f.value === v.focusOverride))
  );
}

/** Dụng cụ mặc định theo bảng hỏi: chỉ có thảm thì không dụng cụ, còn lại coi như có tạ đơn. Chưa có bảng hỏi thì giữ mặc định chung. */
export function defaultEquipmentFor(level: Equipment | null | undefined): DailyEquipment {
  if (level === undefined || level === null) return DEFAULT_DAILY_CONTEXT.equipment;
  return level === "floor" ? "none" : "dumbbell";
}

/** Ghép lựa chọn người dùng với mặc định. Dụng cụ theo bảng hỏi khi người dùng chưa tự chỉnh. */
export function resolveDailyContext(overrides: DailyOverrides, onboardingEquipment: Equipment | null | undefined): DailyContext {
  return {
    ...DEFAULT_DAILY_CONTEXT,
    equipment: defaultEquipmentFor(onboardingEquipment),
    ...overrides,
  };
}

export function loadDailyOverrides(store?: StorageLike): DailyOverrides {
  return readJSON<DailyOverrides>(DAILY_CONTEXT_KEY, isDailyOverrides, {}, store);
}

export function saveDailyOverrides(overrides: DailyOverrides, store?: StorageLike): boolean {
  return writeJSON(DAILY_CONTEXT_KEY, overrides, store);
}
