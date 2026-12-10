// Buổi tập tùy chỉnh (Custom Routine): chọn nhiều bài AI, sắp thứ tự, lưu lại. Hàm thuần.
import { EXERCISES, type ExerciseId } from "../pose/exercises";
import { buildCustomSets, type SetPlan } from "../session/plan";
import type { StorageLike } from "../storage";
import { readJSON, writeJSON } from "../storage";
import type { MessageKey } from "@/lib/i18n/i18n";

export interface RoutineItem {
  exercise: ExerciseId;
  sets: number;
  /** Rep chuẩn, hoặc số giây với bài giữ tư thế. */
  target: number;
  restSec: number;
}

export interface Routine {
  id: string;
  name: string;
  items: RoutineItem[];
}

export const MAX_ITEMS = 8;
export const ROUTINES_KEY = "gymcoach.routines.v1";

const isItem = (v: unknown): v is RoutineItem => {
  if (typeof v !== "object" || v === null) return false;
  const i = v as Record<string, unknown>;
  return (
    typeof i.exercise === "string" &&
    i.exercise in EXERCISES &&
    typeof i.sets === "number" &&
    typeof i.target === "number" &&
    typeof i.restSec === "number"
  );
};

export function isRoutine(v: unknown): v is Routine {
  if (typeof v !== "object" || v === null) return false;
  const r = v as Record<string, unknown>;
  return typeof r.id === "string" && typeof r.name === "string" && Array.isArray(r.items) && r.items.every(isItem);
}

export const isRoutineList = (v: unknown): v is Routine[] => Array.isArray(v) && v.every(isRoutine);

export function loadRoutines(store?: StorageLike): Routine[] {
  return readJSON<Routine[]>(ROUTINES_KEY, isRoutineList, [], store);
}

export function saveRoutines(list: Routine[], store?: StorageLike): boolean {
  return writeJSON(ROUTINES_KEY, list.slice(0, 30), store);
}

/** Kiểm tra trước khi lưu: tên, số bài và bài phải là bài AI. Trả về danh sách lỗi. */
/** Lỗi kiểm tra buổi tập: khoá dịch và tham số, UI tự dịch theo ngôn ngữ đang chọn. */
export interface RoutineError {
  key: MessageKey;
  vars?: Record<string, number>;
}

export function validateRoutine(r: Pick<Routine, "name" | "items">): RoutineError[] {
  const errors: RoutineError[] = [];
  if (!r.name.trim()) errors.push({ key: "rt.err.name" });
  if (r.items.length === 0) errors.push({ key: "rt.err.empty" });
  if (r.items.length > MAX_ITEMS) errors.push({ key: "rt.err.max", vars: { max: MAX_ITEMS } });
  return errors;
}

export function moveItem(items: readonly RoutineItem[], index: number, delta: -1 | 1): RoutineItem[] {
  const j = index + delta;
  if (j < 0 || j >= items.length) return [...items];
  const out = [...items];
  [out[index], out[j]] = [out[j], out[index]];
  return out;
}

/** Chuyển buổi tập thành danh sách hiệp liên tiếp, đánh số lại và đánh dấu hiệp cuối. */
export function flattenRoutine(r: Routine): SetPlan[] {
  const all: SetPlan[] = [];
  for (const item of r.items) {
    all.push(...buildCustomSets(item.exercise, item.sets, item.target, item.restSec));
  }
  return all.map((s, i) => ({ ...s, index: i, isLast: i === all.length - 1 }));
}

export function newRoutineId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `r${Date.now()}${Math.floor(Math.random() * 1000)}`;
}
