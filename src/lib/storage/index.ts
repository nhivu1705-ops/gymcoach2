// Lưu trữ phía trình duyệt. Mọi thao tác đều có try/catch: bộ nhớ có thể bị chặn.
import type { ExerciseId } from "../pose/exercises";
import type { Feeling } from "../session/workout";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function readJSON<T>(key: string, validate: (v: unknown) => v is T, fallback: T, store?: StorageLike): T {
  try {
    const s = store ?? (globalThis as { localStorage?: StorageLike }).localStorage;
    if (!s) return fallback;
    const raw = s.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown, store?: StorageLike): boolean {
  try {
    const s = store ?? (globalThis as { localStorage?: StorageLike }).localStorage;
    if (!s) return false;
    s.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export interface FeelingEntry {
  at: string;
  exercise: ExerciseId;
  setNumber: number;
  feeling: Feeling;
  validReps: number;
  totalAttempts: number;
}

const FEELINGS: readonly Feeling[] = ["light", "moderate", "hard"];
const EXERCISE_IDS: readonly ExerciseId[] = ["squat", "pushup"];

function isFeelingEntry(v: unknown): v is FeelingEntry {
  if (typeof v !== "object" || v === null) return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.at === "string" &&
    EXERCISE_IDS.includes(e.exercise as ExerciseId) &&
    typeof e.setNumber === "number" &&
    FEELINGS.includes(e.feeling as Feeling) &&
    typeof e.validReps === "number" &&
    typeof e.totalAttempts === "number"
  );
}

const FEELINGS_KEY = "gymcoach.feelings.v1";
const isFeelingList = (v: unknown): v is FeelingEntry[] => Array.isArray(v) && v.every(isFeelingEntry);

export function loadFeelings(store?: StorageLike): FeelingEntry[] {
  return readJSON(FEELINGS_KEY, isFeelingList, [], store);
}

export function saveFeeling(entry: FeelingEntry, store?: StorageLike): boolean {
  const all = loadFeelings(store);
  return writeJSON(FEELINGS_KEY, [...all, entry].slice(-500), store);
}
