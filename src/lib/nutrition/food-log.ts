// Nhật ký món ăn chụp ảnh. Chỉ hiển thị món của ngày hôm nay; dữ liệu cũ vẫn giữ để sao lưu.
import type { FoodAnalysis, Macro } from "./food";
import { sumMacros } from "./food";
import type { StorageLike } from "../storage";
import { readJSON, writeJSON } from "../storage";

export const FOOD_LOG_KEY = "gymcoach.foodlog.v1";
const MAX_ENTRIES = 300;

export interface FoodLogEntry {
  id: string;
  at: string;
  date: string;
  dishName: string;
  thumb: string;
  items: FoodAnalysis["items"];
  total: Macro;
  factor: number;
}

export const isFoodEntry = (v: unknown): v is FoodLogEntry => {
  if (typeof v !== "object" || v === null) return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.at === "string" &&
    typeof e.date === "string" &&
    typeof e.dishName === "string" &&
    typeof e.thumb === "string" &&
    Array.isArray(e.items) &&
    typeof e.total === "object" && e.total !== null &&
    typeof e.factor === "number"
  );
};
export const isFoodLog = (v: unknown): v is FoodLogEntry[] => Array.isArray(v) && v.every(isFoodEntry);

export function loadFoodLog(store?: StorageLike): FoodLogEntry[] {
  return readJSON<FoodLogEntry[]>(FOOD_LOG_KEY, isFoodLog, [], store);
}

export function saveFoodLog(list: FoodLogEntry[], store?: StorageLike): boolean {
  return writeJSON(FOOD_LOG_KEY, list.slice(-MAX_ENTRIES), store);
}

export function entriesOn(list: readonly FoodLogEntry[], date: string): FoodLogEntry[] {
  return list.filter((e) => e.date === date);
}

export function totalOf(list: readonly FoodLogEntry[]): Macro {
  return sumMacros(list.map((e) => e.total));
}

export function removeEntry(list: readonly FoodLogEntry[], id: string): FoodLogEntry[] {
  return list.filter((e) => e.id !== id);
}
