// Cân nặng và số đo theo ngày, để vẽ xu hướng. Hàm thuần, không đọc Date.now().
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const BODY_KEY = "gymcoach.body.v1";
const MAX_ENTRIES = 365;

export interface BodyEntry {
  /** Ngày ghi nhận, YYYY-MM-DD theo giờ địa phương. */
  date: string;
  weightKg: number;
  waistCm?: number;
  hipCm?: number;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const inRange = (v: unknown, min: number, max: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;

export function isBodyEntry(v: unknown): v is BodyEntry {
  if (typeof v !== "object" || v === null) return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.date === "string" &&
    DATE_RE.test(e.date) &&
    inRange(e.weightKg, 20, 300) &&
    (e.waistCm === undefined || inRange(e.waistCm, 20, 250)) &&
    (e.hipCm === undefined || inRange(e.hipCm, 20, 250))
  );
}

export const isBodyList = (v: unknown): v is BodyEntry[] => Array.isArray(v) && v.every(isBodyEntry);

export function loadBody(store?: StorageLike): BodyEntry[] {
  return sortByDate(readJSON(BODY_KEY, isBodyList, [], store));
}

export function saveBody(list: readonly BodyEntry[], store?: StorageLike): boolean {
  return writeJSON(BODY_KEY, sortByDate(list).slice(-MAX_ENTRIES), store);
}

/** Ghi đè nếu đã có mục cùng ngày: mỗi ngày chỉ giữ một lần cân. */
export function upsertBody(list: readonly BodyEntry[], entry: BodyEntry): BodyEntry[] {
  return sortByDate([...list.filter((e) => e.date !== entry.date), entry]);
}

export function sortByDate(list: readonly BodyEntry[]): BodyEntry[] {
  return [...list].sort((a, b) => a.date.localeCompare(b.date));
}

/** Biến động cân nặng so với lần ghi trước đó gần nhất (kg), null khi chưa có đủ hai lần. */
export function weightChange(list: readonly BodyEntry[]): number | null {
  const sorted = sortByDate(list);
  if (sorted.length < 2) return null;
  const last = sorted[sorted.length - 1].weightKg;
  const prev = sorted[sorted.length - 2].weightKg;
  return Math.round((last - prev) * 10) / 10;
}
