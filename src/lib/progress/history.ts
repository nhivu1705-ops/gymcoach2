// Lịch sử buổi tập, streak, tiến độ và gợi ý tăng độ khó. Hàm thuần, không đọc DOM.
import { EXERCISES, type ExerciseId } from "../pose/exercises";
import { isHoldExercise, type Goal } from "../session/plan";
import { faultLabel, type Feeling } from "../session/workout";
import { readJSON, writeJSON, type StorageLike } from "../storage";
import { isLoadKg, isRir } from "../session/load";
import type { MessageKey } from "../i18n/i18n";

export interface SessionSet {
  exercise: ExerciseId;
  setNumber: number;
  /** Mục tiêu của hiệp (rep, hoặc giây với bài giữ tư thế). */
  targetReps: number;
  validReps: number;
  totalAttempts: number;
  feeling: Feeling | null;
  faultCounts: Record<string, number>;
  /** Tạ đã dùng, kg. Thiếu hoặc null nghĩa là không ghi. Dữ liệu cũ không có trường này vẫn hợp lệ. */
  weightKg?: number | null;
  /** RIR của hiệp. Thiếu hoặc null nghĩa là không ghi. */
  rir?: number | null;
}

export interface SessionRecord {
  id: string;
  startedAt: string;
  endedAt: string;
  goal: Goal;
  sets: SessionSet[];
}

const FEELINGS: readonly (Feeling | null)[] = ["light", "moderate", "hard", null];
const EXERCISE_IDS = Object.keys(EXERCISES);
const GOALS: readonly Goal[] = ["base", "fatloss", "muscle"];

function isSet(v: unknown): v is SessionSet {
  if (typeof v !== "object" || v === null) return false;
  const s = v as Record<string, unknown>;
  return (
    typeof s.exercise === "string" &&
    EXERCISE_IDS.includes(s.exercise) &&
    typeof s.setNumber === "number" &&
    typeof s.targetReps === "number" &&
    typeof s.validReps === "number" &&
    typeof s.totalAttempts === "number" &&
    FEELINGS.includes(s.feeling as Feeling | null) &&
    typeof s.faultCounts === "object" &&
    s.faultCounts !== null &&
    (s.weightKg === undefined || s.weightKg === null || isLoadKg(s.weightKg)) &&
    (s.rir === undefined || s.rir === null || isRir(s.rir))
  );
}

export function isSessionRecord(v: unknown): v is SessionRecord {
  if (typeof v !== "object" || v === null) return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.startedAt === "string" &&
    typeof r.endedAt === "string" &&
    GOALS.includes(r.goal as Goal) &&
    Array.isArray(r.sets) &&
    r.sets.every(isSet)
  );
}

export const HISTORY_KEY = "gymcoach.history.v1";
const MAX_SESSIONS = 300;

export function loadHistory(store?: StorageLike): SessionRecord[] {
  return readJSON<SessionRecord[]>(HISTORY_KEY, (v): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord), [], store);
}

/** Thêm một buổi vào lịch sử, giữ tối đa MAX_SESSIONS buổi gần nhất. */
export function saveSession(record: SessionRecord, store?: StorageLike): boolean {
  const all = loadHistory(store);
  return writeJSON(HISTORY_KEY, [...all, record].slice(-MAX_SESSIONS), store);
}

// ---- Ngày theo giờ địa phương ----
export function localDateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const dayOf = (iso: string) => localDateKey(new Date(iso));

/** Tổng hợp một buổi: rep (hoặc giây) chuẩn, tổng lần thực hiện, tỷ lệ form chuẩn và lỗi hay gặp. */
export function summarizeSession(r: SessionRecord) {
  const validTotal = r.sets.reduce((s, x) => s + x.validReps, 0);
  const attemptTotal = r.sets.reduce((s, x) => s + x.totalAttempts, 0);
  return {
    validTotal,
    attemptTotal,
    formPct: attemptTotal > 0 ? Math.round((validTotal / attemptTotal) * 100) : 0,
  };
}

/** Các ngày (YYYY-MM-DD) có ít nhất một buổi tập. */
export function trainedDays(sessions: readonly SessionRecord[]): Set<string> {
  return new Set(sessions.map((s) => dayOf(s.startedAt)));
}

/** Chuỗi ngày liên tiếp kết thúc hôm nay (hoặc hôm qua nếu hôm nay chưa tập). */
export function currentStreak(days: ReadonlySet<string>, now: Date): number {
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (days.has(localDateKey(cursor))) {
    n += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return n;
}

/** Chuỗi dài nhất từng có. */
export function longestStreak(days: ReadonlySet<string>): number {
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const key of sorted) {
    const [y, m, d] = key.split("-").map(Number);
    const cur = new Date(y, m - 1, d);
    run = prev && (cur.getTime() - prev.getTime()) / 86400000 === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = cur;
  }
  return best;
}

/** Tuần hiện tại từ thứ Hai đến Chủ nhật, đánh dấu ngày đã tập và hôm nay. */
export function weekStatus(days: ReadonlySet<string>, now: Date) {
  const offset = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
  const labelKeys: MessageKey[] = ["wk.short.0", "wk.short.1", "wk.short.2", "wk.short.3", "wk.short.4", "wk.short.5", "wk.short.6"];
  const today = localDateKey(now);
  return labelKeys.map((labelKey, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const key = localDateKey(d);
    return { labelKey, key, done: days.has(key), isToday: key === today };
  });
}

/** Tỷ lệ form chuẩn theo thời gian, lấy n buổi gần nhất, cũ trước mới sau. */
export function formSeries(sessions: readonly SessionRecord[], n = 15) {
  return [...sessions]
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .slice(-n)
    .map((s) => ({ startedAt: s.startedAt, pct: summarizeSession(s).formPct }));
}

/** Lỗi hay mắc nhất qua các buổi, kèm nhãn tiếng Việt. */
export function topFaultsAcross(sessions: readonly SessionRecord[], n = 3) {
  const totals = new Map<string, { exercise: ExerciseId; id: string; count: number }>();
  for (const s of sessions) {
    for (const set of s.sets) {
      for (const [id, count] of Object.entries(set.faultCounts)) {
        const key = `${set.exercise}:${id}`;
        const cur = totals.get(key) ?? { exercise: set.exercise, id, count: 0 };
        cur.count += count;
        totals.set(key, cur);
      }
    }
  }
  return [...totals.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, n)
    .map((t) => ({ ...t, label: faultLabel(t.exercise, t.id) }));
}

// ---- Gợi ý tăng độ khó ----
const MAX_REPS = 50;
const MAX_SEC = 180;

/**
 * Nếu buổi gần nhất có bài này và hiệp cuối của bài được chọn "Nhẹ",
 * gợi ý mục tiêu mới: +2 rep, hoặc +10 giây với bài giữ tư thế.
 */
export function progressionFor(sessions: readonly SessionRecord[], exercise: ExerciseId): number | null {
  const latest = [...sessions]
    .filter((s) => s.sets.some((x) => x.exercise === exercise))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
  if (!latest) return null;
  const sets = latest.sets.filter((x) => x.exercise === exercise);
  const last = sets[sets.length - 1];
  if (last.feeling !== "light") return null;
  const hold = isHoldExercise(exercise);
  const next = last.targetReps + (hold ? 10 : 2);
  return Math.min(hold ? MAX_SEC : MAX_REPS, next);
}

/** Mục tiêu đã tăng cho các bài có gợi ý, dùng khi tạo buổi tập kế tiếp. */
export function progressionTargets(sessions: readonly SessionRecord[]): Partial<Record<ExerciseId, number>> {
  const out: Partial<Record<ExerciseId, number>> = {};
  for (const id of EXERCISE_IDS as ExerciseId[]) {
    const next = progressionFor(sessions, id);
    if (next !== null) out[id] = next;
  }
  return out;
}
