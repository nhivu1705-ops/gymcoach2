// Mức đau cơ mỗi ngày và gợi ý nghỉ hay tập nhẹ. Hàm thuần: ngày và số liệu truyền vào, không đọc giờ hệ thống.
import type { RegionId, RegionStat } from "../progress/heatmap";
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const SORENESS_KEY = "gymcoach.soreness.v1";
const MAX_ENTRIES = 120;
const REGION_IDS: readonly RegionId[] = ["chest", "arms", "core", "back", "hips", "legs"];

export type SorenessLevel = 0 | 1 | 2 | 3;
export const SORENESS_LABEL: Record<SorenessLevel, string> = {
  0: "Không đau",
  1: "Hơi mỏi",
  2: "Đau rõ",
  3: "Rất đau",
};

export interface SorenessEntry {
  /** YYYY-MM-DD theo giờ địa phương. */
  date: string;
  level: SorenessLevel;
  /** Vùng đang đau, có thể để trống. */
  regions: RegionId[];
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isSorenessEntry(v: unknown): v is SorenessEntry {
  if (typeof v !== "object" || v === null) return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.date === "string" &&
    DATE_RE.test(e.date) &&
    [0, 1, 2, 3].includes(e.level as number) &&
    Array.isArray(e.regions) &&
    e.regions.every((r) => typeof r === "string" && REGION_IDS.includes(r as RegionId))
  );
}

export const isSorenessList = (v: unknown): v is SorenessEntry[] => Array.isArray(v) && v.every(isSorenessEntry);

export function loadSoreness(store?: StorageLike): SorenessEntry[] {
  return readJSON(SORENESS_KEY, isSorenessList, [], store);
}

export function saveSoreness(list: readonly SorenessEntry[], store?: StorageLike): boolean {
  return writeJSON(SORENESS_KEY, list.slice(-MAX_ENTRIES), store);
}

/** Mỗi ngày chỉ có một lần ghi: lần sau thay lần trước. */
export function upsertSoreness(list: readonly SorenessEntry[], entry: SorenessEntry): SorenessEntry[] {
  return [...list.filter((e) => e.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date));
}

export interface RecoveryAdvice {
  mode: "rest" | "light" | "normal";
  message: string;
  /** Vùng nên tránh hôm nay. */
  avoid: RegionId[];
}

/** Số hiệp trong 7 ngày từ mức này trở lên thì coi là tải nặng cho vùng đó. */
export const HEAVY_SETS = 8;

export function recoveryAdvice(today: SorenessEntry | null, heat: readonly RegionStat[]): RecoveryAdvice {
  const level = today?.level ?? 0;
  const sore = today?.regions ?? [];
  if (level >= 3) {
    return { mode: "rest", message: "Đau rõ nhiều: hôm nay nghỉ tập, chỉ đi bộ nhẹ hoặc giãn cơ.", avoid: sore };
  }
  if (level === 2) {
    return {
      mode: "light",
      message: "Đau rõ: tập nhẹ, giảm số rep một nửa và tránh vùng đang đau.",
      avoid: sore,
    };
  }
  // Vùng đã tập nặng trong tuần: nên dành cho các vùng khác hôm nay
  const overloaded = heat.filter((r) => r.sets >= HEAVY_SETS).map((r) => r.id);
  if (level === 1) {
    return { mode: "light", message: "Hơi mỏi: khởi động kỹ hơn, tập bình thường nhưng dừng nếu đau tăng.", avoid: [] };
  }
  if (overloaded.length > 0) {
    return {
      mode: "normal",
      message: "Tuần này một số vùng đã tập khá nhiều. Hôm nay ưu tiên các vùng còn lại.",
      avoid: overloaded,
    };
  }
  return { mode: "normal", message: "Cơ thể đang ổn. Tập theo lịch hôm nay.", avoid: [] };
}
