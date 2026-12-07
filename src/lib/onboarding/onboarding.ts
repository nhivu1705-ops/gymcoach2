// Bảng hỏi ban đầu: tên, mục tiêu, cân nặng, trình độ, số buổi, thời gian mỗi buổi, vùng đau, dụng cụ. Hàm thuần.
import type { InjuryZone } from "../pose/exercises/types";
import { GOALS, type Goal } from "../session/plan";
import { readJSON, writeJSON, type StorageLike } from "../storage";

// v2: thêm tên, cân nặng và thời gian rảnh. Dữ liệu v1 không còn dùng, người dùng làm lại bảng hỏi.
export const ONBOARDING_KEY = "gymcoach.onboarding.v2";

export type FitnessLevel = "beginner" | "intermediate" | "advanced";
export type Equipment = "floor" | "dumbbell" | "gym";

export const LEVEL_LABEL: Record<FitnessLevel, string> = { beginner: "Mới tập", intermediate: "Đã quen", advanced: "Nâng cao" };
export const EQUIPMENT_LABEL: Record<Equipment, string> = { floor: "Chỉ có thảm", dumbbell: "Có tạ đơn hoặc ghế", gym: "Phòng gym" };
export const DAYS_RANGE = { min: 1, max: 7 } as const;
export const MINUTES_OPTIONS = [7, 15, 25, 45] as const;
export const NAME_MAX = 30;
export const AGE_RANGE = { min: 14, max: 90 } as const;
export const HEIGHT_RANGE = { min: 120, max: 230 } as const;

export type Sex = "male" | "female";

export interface Onboarding {
  name: string;
  goal: Goal;
  weightKg: number;
  /** Thêm sau v2 nên không bắt buộc khi đọc: dữ liệu cũ vẫn hợp lệ. Bước "Thông tin cơ thể" luôn điền đủ ba trường. */
  sex?: Sex;
  age?: number;
  heightCm?: number;
  level: FitnessLevel;
  daysPerWeek: number;
  /** Thời gian rảnh mỗi buổi, phút. */
  minutesPerSession: number;
  injuries: InjuryZone[];
  equipment: Equipment;
}

/** Đủ ba trường thông tin cơ thể để tính calo. Dùng cho bước hỏi và kiểm tra nút Tiếp tục. */
export function hasBodyInfo(o: Onboarding): o is Onboarding & { sex: Sex; age: number; heightCm: number } {
  return o.sex !== undefined && o.age !== undefined && o.heightCm !== undefined;
}

const INJURY_ZONE_IDS: readonly string[] = ["knee", "wrist", "lowerBack", "shoulder"];

export function isOnboarding(v: unknown): v is Onboarding {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.name === "string" &&
    o.name.trim().length > 0 &&
    o.name.length <= NAME_MAX &&
    typeof o.goal === "string" &&
    o.goal in GOALS &&
    typeof o.weightKg === "number" &&
    o.weightKg >= 20 &&
    o.weightKg <= 300 &&
    (o.sex === undefined || o.sex === "male" || o.sex === "female") &&
    (o.age === undefined || (typeof o.age === "number" && Number.isInteger(o.age) && o.age >= AGE_RANGE.min && o.age <= AGE_RANGE.max)) &&
    (o.heightCm === undefined || (typeof o.heightCm === "number" && o.heightCm >= HEIGHT_RANGE.min && o.heightCm <= HEIGHT_RANGE.max)) &&
    ["beginner", "intermediate", "advanced"].includes(o.level as string) &&
    typeof o.daysPerWeek === "number" &&
    Number.isInteger(o.daysPerWeek) &&
    o.daysPerWeek >= DAYS_RANGE.min &&
    o.daysPerWeek <= DAYS_RANGE.max &&
    (MINUTES_OPTIONS as readonly number[]).includes(o.minutesPerSession as number) &&
    Array.isArray(o.injuries) &&
    o.injuries.every((z) => typeof z === "string" && INJURY_ZONE_IDS.includes(z)) &&
    ["floor", "dumbbell", "gym"].includes(o.equipment as string)
  );
}

export function loadOnboarding(store?: StorageLike): Onboarding | null {
  return readJSON<Onboarding | null>(ONBOARDING_KEY, (v): v is Onboarding | null => v === null || isOnboarding(v), null, store);
}

export function saveOnboarding(data: Onboarding, store?: StorageLike): boolean {
  return writeJSON(ONBOARDING_KEY, data, store);
}

export const DEFAULT_ONBOARDING: Onboarding = {
  name: "",
  goal: "base",
  weightKg: 65,
  level: "beginner",
  daysPerWeek: 3,
  minutesPerSession: 15,
  injuries: [],
  equipment: "floor",
};
