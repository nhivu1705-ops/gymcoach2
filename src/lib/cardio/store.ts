// Lưu các buổi chạy và đạp xe đã nhập. Giữ tối đa 200 buổi gần nhất.
import { readJSON, writeJSON, type StorageLike } from "../storage";
import type { CardioActivity } from "./activity";

export const CARDIO_KEY = "gymcoach.cardio.v1";
const MAX = 200;

export const isCardioActivity = (v: unknown): v is CardioActivity => {
  if (typeof v !== "object" || v === null) return false;
  const a = v as Record<string, unknown>;
  return (
    typeof a.id === "string" &&
    typeof a.name === "string" &&
    typeof a.startedAt === "string" &&
    !Number.isNaN(Date.parse(a.startedAt)) &&
    typeof a.durationSec === "number" &&
    typeof a.distanceM === "number" &&
    typeof a.avgSpeed === "number"
  );
};

export const isCardioList = (v: unknown): v is CardioActivity[] => Array.isArray(v) && v.every(isCardioActivity);

export function loadCardio(store?: StorageLike): CardioActivity[] {
  return readJSON(CARDIO_KEY, isCardioList, [], store);
}

export function saveCardio(list: readonly CardioActivity[], store?: StorageLike): boolean {
  return writeJSON(CARDIO_KEY, list.slice(-MAX), store);
}
