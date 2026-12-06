// Ghi nhanh theo ngày: mức năng lượng, ngày nghỉ và thời lượng tự ghi. Hàm thuần, store truyền vào.
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const DAILY_KEY = "gymcoach.daily.v1";
export const MAX_ENTRIES = 400;
export const DURATION_RANGE = { min: 1, max: 300 } as const;

export const ENERGY_VALUES = ["low", "ok", "high"] as const;
export type Energy = (typeof ENERGY_VALUES)[number];
export const ENERGY_LABEL: Record<Energy, string> = { low: "Mệt", ok: "Vừa sức", high: "Sung sức" };

export interface DailyEntry {
  /** YYYY-MM-DD theo giờ địa phương. Mỗi ngày có tối đa một mục. */
  date: string;
  energy: Energy | null;
  restDay: boolean;
  /** Thời lượng tự ghi, phút. Null nếu chưa ghi. */
  durationMin: number | null;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDailyEntry(v: unknown): v is DailyEntry {
  if (typeof v !== "object" || v === null) return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.date === "string" &&
    DATE_RE.test(e.date) &&
    (e.energy === null || (ENERGY_VALUES as readonly unknown[]).includes(e.energy)) &&
    typeof e.restDay === "boolean" &&
    (e.durationMin === null ||
      (Number.isInteger(e.durationMin) && (e.durationMin as number) >= DURATION_RANGE.min && (e.durationMin as number) <= DURATION_RANGE.max))
  );
}

export const isDailyEntryList = (v: unknown): v is DailyEntry[] => Array.isArray(v) && v.every(isDailyEntry);

export function loadDailyEntries(store?: StorageLike): DailyEntry[] {
  return readJSON<DailyEntry[]>(DAILY_KEY, isDailyEntryList, [], store);
}

export function saveDailyEntries(list: DailyEntry[], store?: StorageLike): boolean {
  return writeJSON(DAILY_KEY, list.slice(-MAX_ENTRIES), store);
}

/** Mục của một ngày, hoặc null. */
export function entryFor(list: readonly DailyEntry[], date: string): DailyEntry | null {
  return list.find((e) => e.date === date) ?? null;
}

/** Gộp thay đổi vào mục của ngày (tạo mới nếu chưa có). Trả về danh sách mới, không đổi đầu vào. */
export function patchEntry(list: readonly DailyEntry[], date: string, patch: Partial<Omit<DailyEntry, "date">>): DailyEntry[] {
  const current = entryFor(list, date) ?? { date, energy: null, restDay: false, durationMin: null };
  const next: DailyEntry = { ...current, ...patch, date };
  return [...list.filter((e) => e.date !== date), next].sort((a, b) => a.date.localeCompare(b.date));
}

/** Mức năng lượng "Vừa sức" thì gợi ý phiên bản ngắn của buổi theo lịch. */
export function suggestsShortVersion(energy: Energy | null): boolean {
  return energy === "ok";
}

/** Ngày có dữ liệu ghi nhanh coi như đã tập nếu có thời lượng tự ghi. */
export function manualTrainedDates(list: readonly DailyEntry[]): Set<string> {
  return new Set(list.filter((e) => e.durationMin !== null).map((e) => e.date));
}
