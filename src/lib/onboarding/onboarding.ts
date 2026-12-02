// Bảng hỏi ban đầu: mục tiêu, trình độ, số buổi mỗi tuần, vùng đau, dụng cụ. Hàm thuần.
import type { InjuryZone } from "../pose/exercises/types";
import { GOALS, type Goal } from "../session/plan";
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const ONBOARDING_KEY = "gymcoach.onboarding.v1";

export type FitnessLevel = "beginner" | "intermediate" | "advanced";
export type Equipment = "floor" | "dumbbell" | "gym";

export const LEVEL_LABEL: Record<FitnessLevel, string> = { beginner: "Mới tập", intermediate: "Đã quen", advanced: "Nâng cao" };
export const EQUIPMENT_LABEL: Record<Equipment, string> = { floor: "Chỉ có thảm", dumbbell: "Có tạ đơn hoặc ghế", gym: "Phòng gym" };
export const DAYS_RANGE = { min: 1, max: 7 } as const;

export interface Onboarding {
  goal: Goal;
  level: FitnessLevel;
  daysPerWeek: number;
  injuries: InjuryZone[];
  equipment: Equipment;
}

const INJURY_ZONE_IDS: readonly string[] = ["knee", "wrist", "lowerBack", "shoulder"];

export function isOnboarding(v: unknown): v is Onboarding {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.goal === "string" &&
    o.goal in GOALS &&
    ["beginner", "intermediate", "advanced"].includes(o.level as string) &&
    typeof o.daysPerWeek === "number" &&
    Number.isInteger(o.daysPerWeek) &&
    o.daysPerWeek >= DAYS_RANGE.min &&
    o.daysPerWeek <= DAYS_RANGE.max &&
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
  goal: "base",
  level: "beginner",
  daysPerWeek: 3,
  injuries: [],
  equipment: "floor",
};
