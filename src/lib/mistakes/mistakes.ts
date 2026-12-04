// Danh sách các lỗi form đã chụp: thông tin mô tả và ghi chú. Ảnh lưu riêng trên thiết bị. Hàm thuần.
import type { ExerciseId } from "../pose/exercises";
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const MISTAKES_KEY = "gymcoach.mistakes.v1";
export const MAX_MISTAKES = 200;
export const MAX_NOTE = 300;

export interface MistakeRecord {
  id: string;
  /** Thời điểm chụp, ISO. */
  at: string;
  exercise: ExerciseId;
  setNumber: number;
  /** Câu nhắc đã hiển thị lúc đó, ví dụ "Hạ chậm lại để vào cơ". */
  cue: string;
  /** Ghi chú của người dùng, tự viết sau khi xem lại. */
  note: string;
}

const EXERCISE_IDS: readonly string[] = ["squat", "pushup", "lunge", "glute-bridge", "wall-sit", "plank", "jumping-jack", "high-knees", "bicep-curl", "overhead-press", "lateral-raise", "romanian-deadlift", "donkey-kick", "side-leg-raise", "sumo-squat", "lying-leg-raise"];

export function isMistake(v: unknown): v is MistakeRecord {
  if (typeof v !== "object" || v === null) return false;
  const m = v as Record<string, unknown>;
  return (
    typeof m.id === "string" &&
    m.id.length > 0 &&
    m.id.length <= 60 &&
    typeof m.at === "string" &&
    !Number.isNaN(Date.parse(m.at)) &&
    typeof m.exercise === "string" &&
    EXERCISE_IDS.includes(m.exercise) &&
    typeof m.setNumber === "number" &&
    Number.isInteger(m.setNumber) &&
    m.setNumber >= 1 &&
    typeof m.cue === "string" &&
    m.cue.length <= 200 &&
    typeof m.note === "string" &&
    m.note.length <= MAX_NOTE
  );
}

export const isMistakeList = (v: unknown): v is MistakeRecord[] => Array.isArray(v) && v.every(isMistake);

export function loadMistakes(store?: StorageLike): MistakeRecord[] {
  return readJSON(MISTAKES_KEY, isMistakeList, [], store);
}

/** Thêm mới, giữ tối đa MAX_MISTAKES bản ghi gần nhất. */
export function addMistake(list: readonly MistakeRecord[], rec: MistakeRecord): MistakeRecord[] {
  return [...list, rec].slice(-MAX_MISTAKES);
}

export function setNote(list: readonly MistakeRecord[], id: string, note: string): MistakeRecord[] {
  return list.map((m) => (m.id === id ? { ...m, note: note.slice(0, MAX_NOTE) } : m));
}

export function removeMistake(list: readonly MistakeRecord[], id: string): MistakeRecord[] {
  return list.filter((m) => m.id !== id);
}

export function saveMistakes(list: readonly MistakeRecord[], store?: StorageLike): boolean {
  return writeJSON(MISTAKES_KEY, list.slice(-MAX_MISTAKES), store);
}

/** Mới nhất lên đầu, để người dùng xem lại buổi gần đây trước. */
export function newestFirst(list: readonly MistakeRecord[]): MistakeRecord[] {
  return [...list].sort((a, b) => b.at.localeCompare(a.at));
}
