// Vùng đau/nhạy cảm và thay bài an toàn trong lộ trình tuần. Hàm thuần, không đọc DOM.
import { EXERCISES, type ExerciseId } from "../pose/exercises";
import type { InjuryZone } from "../pose/exercises/types";
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const INJURY_KEY = "gymcoach.injuries.v1";

export const INJURY_LABEL: Record<InjuryZone, string> = {
  knee: "Đau đầu gối",
  wrist: "Đau cổ tay",
  lowerBack: "Đau lưng dưới",
  shoulder: "Đau vai",
};

/** Tên ngắn dùng trong câu thông báo, ví dụ "đã điều chỉnh cho vùng đầu gối". */
export const INJURY_SHORT: Record<InjuryZone, string> = {
  knee: "đầu gối",
  wrist: "cổ tay",
  lowerBack: "lưng dưới",
  shoulder: "vai",
};

export const INJURY_ZONES: readonly InjuryZone[] = ["knee", "wrist", "lowerBack", "shoulder"];

const isZone = (v: unknown): v is InjuryZone => typeof v === "string" && (INJURY_ZONES as readonly string[]).includes(v);

export const isZoneList = (v: unknown): v is InjuryZone[] =>
  Array.isArray(v) && v.every(isZone) && new Set(v).size === v.length;

export function loadInjuries(store?: StorageLike): InjuryZone[] {
  return readJSON(INJURY_KEY, isZoneList, [], store);
}

export function saveInjuries(zones: readonly InjuryZone[], store?: StorageLike): boolean {
  return writeJSON(INJURY_KEY, sortZones(zones), store);
}

/** Bật/tắt một vùng và giữ thứ tự cố định để so sánh và sao lưu ổn định. */
export function toggleZone(zones: readonly InjuryZone[], zone: InjuryZone): InjuryZone[] {
  const next = zones.includes(zone) ? zones.filter((z) => z !== zone) : [...zones, zone];
  return sortZones(next);
}

function sortZones(zones: readonly InjuryZone[]): InjuryZone[] {
  return INJURY_ZONES.filter((z) => zones.includes(z));
}

/**
 * Bài thay thế ưu tiên theo từng vùng: chọn bài ít tải lên đúng vùng đó.
 * Nếu các bài ưu tiên đều không dùng được thì lấy bài AI bất kỳ còn an toàn.
 */
const PREFERRED: Record<InjuryZone, ExerciseId[]> = {
  knee: ["glute-bridge", "side-leg-raise", "lying-leg-raise"],
  wrist: ["wall-sit", "side-leg-raise", "glute-bridge"],
  lowerBack: ["side-leg-raise", "wall-sit", "glute-bridge"],
  shoulder: ["wall-sit", "side-leg-raise", "glute-bridge"],
};

const ALL_IDS = Object.keys(EXERCISES) as ExerciseId[];

/** Bài có đụng vùng đang đau không. Bài không có khai báo thì coi là an toàn. */
export function isUnsafeFor(id: ExerciseId, zones: readonly InjuryZone[]): boolean {
  const tags = EXERCISES[id].avoidForInjuries ?? [];
  return tags.some((t) => zones.includes(t));
}

export interface Adjustment {
  from: ExerciseId;
  /** null khi không còn bài an toàn nào để thay, khi đó bài bị bỏ khỏi buổi. */
  to: ExerciseId | null;
}

export interface AdjustedPlan {
  exercises: ExerciseId[];
  adjustments: Adjustment[];
}

function pickSubstitute(zones: readonly InjuryZone[], used: ReadonlySet<ExerciseId>): ExerciseId | null {
  const preferred = zones.flatMap((z) => PREFERRED[z]);
  const candidates = [...preferred, ...ALL_IDS];
  for (const id of candidates) {
    if (!used.has(id) && !isUnsafeFor(id, zones)) return id;
  }
  return null;
}

/** Thay mọi bài đụng vùng đau bằng bài an toàn chưa có trong buổi. Trả về danh sách mới, không đổi đầu vào. */
export function adjustForInjuries(exercises: readonly ExerciseId[], zones: readonly InjuryZone[]): AdjustedPlan {
  if (zones.length === 0) return { exercises: [...exercises], adjustments: [] };
  const used = new Set<ExerciseId>(exercises.filter((id) => !isUnsafeFor(id, zones)));
  const result: ExerciseId[] = [];
  const adjustments: Adjustment[] = [];
  for (const id of exercises) {
    if (!isUnsafeFor(id, zones)) {
      result.push(id);
      continue;
    }
    const to = pickSubstitute(zones, used);
    if (to) {
      used.add(to);
      result.push(to);
    }
    adjustments.push({ from: id, to });
  }
  return { exercises: result, adjustments };
}

/** Nhãn hiển thị: "đầu gối, cổ tay". */
export function zoneNames(zones: readonly InjuryZone[]): string {
  return sortZones(zones).map((z) => INJURY_SHORT[z]).join(", ");
}
