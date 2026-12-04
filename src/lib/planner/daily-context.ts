// Lựa chọn nhanh trong ngày (thời gian, thể trạng, dụng cụ, trọng tâm) và cách lưu lại làm mặc định. Hàm thuần, nhận store làm tham số.
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const DAILY_CONTEXT_KEY = "gymcoach.dailycontext.v1";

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

export const DEFAULT_DAILY_CONTEXT: DailyContext = {
  durationMinutes: 20,
  energy: "normal",
  equipment: "dumbbell",
  focusOverride: "auto",
};

const isOneOf = <T extends string | number>(options: readonly T[], v: unknown): v is T => options.includes(v as T);

export function isDailyContext(v: unknown): v is DailyContext {
  if (typeof v !== "object" || v === null) return false;
  const c = v as Record<string, unknown>;
  return (
    isOneOf(DURATION_OPTIONS, c.durationMinutes) &&
    isOneOf(ENERGY_OPTIONS, c.energy) &&
    isOneOf(EQUIPMENT_OPTIONS, c.equipment) &&
    FOCUS_OPTIONS.some((f) => f.value === c.focusOverride)
  );
}

export function loadDailyContext(store?: StorageLike): DailyContext {
  return readJSON(DAILY_CONTEXT_KEY, isDailyContext, DEFAULT_DAILY_CONTEXT, store);
}

export function saveDailyContext(ctx: DailyContext, store?: StorageLike): boolean {
  return writeJSON(DAILY_CONTEXT_KEY, ctx, store);
}

/** Trả về bản mới với một trường đổi, không sửa đầu vào. */
export function withContext(ctx: DailyContext, patch: Partial<DailyContext>): DailyContext {
  return { ...ctx, ...patch };
}
