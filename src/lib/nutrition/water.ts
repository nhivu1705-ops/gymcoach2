// Theo dõi uống nước trong ngày. Mục tiêu = cân nặng × 35 ml, làm tròn tới 100 ml. Hàm thuần.
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const WATER_KEY = "gymcoach.water.v1";
export const WATER_STEP_ML = 250;
const MAX_ML = 10000;

export interface WaterDay {
  /** Ngày đang đếm, YYYY-MM-DD. Sang ngày mới thì bộ đếm tự về 0. */
  date: string;
  ml: number;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isWaterDay = (v: unknown): v is WaterDay =>
  typeof v === "object" &&
  v !== null &&
  typeof (v as WaterDay).date === "string" &&
  DATE_RE.test((v as WaterDay).date) &&
  typeof (v as WaterDay).ml === "number" &&
  Number.isInteger((v as WaterDay).ml) &&
  (v as WaterDay).ml >= 0 &&
  (v as WaterDay).ml <= MAX_ML;

export function loadWater(store?: StorageLike): WaterDay | null {
  return readJSON<WaterDay | null>(WATER_KEY, (v): v is WaterDay | null => v === null || isWaterDay(v), null, store);
}

export function saveWater(day: WaterDay, store?: StorageLike): boolean {
  return writeJSON(WATER_KEY, day, store);
}

/** Mục tiêu theo cân nặng: 35 ml/kg, làm tròn tới 100 ml gần nhất. */
export function waterTargetMl(weightKg: number): number {
  return Math.round((weightKg * 35) / 100) * 100;
}

/** Lượng đã uống của đúng ngày hôm nay. Ngày khác thì coi như 0. */
export function waterToday(day: WaterDay | null, todayKey: string): number {
  return day && day.date === todayKey ? day.ml : 0;
}

/** Cộng hoặc trừ một lượng cho hôm nay, không xuống dưới 0 và không vượt MAX_ML. */
export function addWater(day: WaterDay | null, todayKey: string, deltaMl: number): WaterDay {
  const current = waterToday(day, todayKey);
  const ml = Math.min(MAX_ML, Math.max(0, current + deltaMl));
  return { date: todayKey, ml };
}
