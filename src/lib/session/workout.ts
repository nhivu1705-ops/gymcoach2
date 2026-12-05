// Máy trạng thái của một buổi tập: plan → calibrate → active → rest → ... → done.
// Hàm thuần: mọi thời gian và kết quả rep được truyền vào qua sự kiện.
import { EXERCISES, type ExerciseId } from "../pose/exercises";
import { buildSets, type Goal, type SetPlan, TODAY_EXERCISES } from "./plan";
import { isLoadKg, isRir } from "./load";

export type Stage = "plan" | "calibrate" | "active" | "rest" | "done";
export type Feeling = "light" | "moderate" | "hard";

export const FEELING_LABEL: Record<Feeling, string> = {
  light: "Nhẹ",
  moderate: "Vừa sức",
  hard: "Nặng",
};

/** Tổng kết của một hiệp. "Form trước, số sau": validReps là số hiển thị chính. */
export interface SetStats {
  validReps: number;
  totalAttempts: number;
  faultCounts: Record<string, number>;
}

export interface SetRecord extends SetStats {
  setIndex: number;
  exercise: ExerciseId;
  setNumber: number;
  feeling: Feeling | null;
  /** Tạ đã dùng, kg. Null nếu không ghi (bài bodyweight hoặc bỏ qua). */
  weightKg: number | null;
  /** Số rep còn có thể làm thêm khi dừng hiệp. Null nếu không ghi. */
  rir: number | null;
}

export interface WorkoutState {
  goal: Goal;
  sets: SetPlan[];
  cursor: number;
  stage: Stage;
  records: SetRecord[];
  restLeft: number;
}

export type WorkoutEvent =
  | {
      type: "START";
      goal: Goal;
      exercises?: readonly ExerciseId[];
      customSets?: SetPlan[];
      overrides?: Partial<Record<ExerciseId, number>>;
    }
  | { type: "CALIBRATED" }
  | { type: "SET_DONE"; stats: SetStats }
  | { type: "FEEL"; feeling: Feeling }
  | { type: "LOAD"; weightKg: number | null; rir: number | null }
  | { type: "TICK" }
  | { type: "ADD_REST"; seconds: number }
  | { type: "SKIP_REST" }
  | { type: "ABORT" };

export const MAX_REST_SEC = 300;

export function createWorkout(
  goal: Goal,
  exercises: readonly ExerciseId[] = TODAY_EXERCISES,
  overrides: Partial<Record<ExerciseId, number>> = {},
): WorkoutState {
  return { goal, sets: buildSets(goal, exercises, overrides), cursor: 0, stage: "plan", records: [], restLeft: 0 };
}

function advance(state: WorkoutState): WorkoutState {
  if (state.cursor + 1 >= state.sets.length) return { ...state, stage: "done", restLeft: 0 };
  return { ...state, cursor: state.cursor + 1, stage: "calibrate", restLeft: 0 };
}

export function workoutReducer(state: WorkoutState, ev: WorkoutEvent): WorkoutState {
  switch (ev.type) {
    case "START": {
      const base = createWorkout(ev.goal, ev.exercises, ev.overrides);
      const sets = ev.customSets && ev.customSets.length ? ev.customSets : base.sets;
      return { ...base, sets, stage: "calibrate" };
    }

    case "CALIBRATED":
      return state.stage === "calibrate" ? { ...state, stage: "active" } : state;

    case "SET_DONE": {
      if (state.stage !== "active") return state;
      const set = state.sets[state.cursor];
      const record: SetRecord = {
        ...ev.stats,
        setIndex: state.cursor,
        exercise: set.exercise,
        setNumber: set.setNumber,
        feeling: null,
        weightKg: null,
        rir: null,
      };
      return {
        ...state,
        stage: "rest",
        records: [...state.records, record],
        restLeft: set.isLast ? 0 : set.restSec,
      };
    }

    case "FEEL": {
      if (state.stage !== "rest") return state;
      return {
        ...state,
        records: state.records.map((r) => (r.setIndex === state.cursor ? { ...r, feeling: ev.feeling } : r)),
      };
    }

    case "LOAD": {
      if (state.stage !== "rest") return state;
      // Giá trị sai bị đưa về null ngay trong reducer, để mọi nơi gọi đều an toàn
      const weightKg = ev.weightKg !== null && isLoadKg(ev.weightKg) ? ev.weightKg : null;
      const rir = ev.rir !== null && isRir(ev.rir) ? ev.rir : null;
      return {
        ...state,
        records: state.records.map((r) => (r.setIndex === state.cursor ? { ...r, weightKg, rir } : r)),
      };
    }

    case "TICK": {
      if (state.stage !== "rest" || state.restLeft <= 0) return state;
      const restLeft = state.restLeft - 1;
      const next = { ...state, restLeft };
      // Hết giờ nghỉ của hiệp không phải cuối thì tự sang hiệp kế tiếp
      return restLeft === 0 && !state.sets[state.cursor].isLast ? advance(next) : next;
    }

    case "ADD_REST":
      if (state.stage !== "rest" || state.sets[state.cursor].isLast) return state;
      return { ...state, restLeft: Math.min(MAX_REST_SEC, state.restLeft + ev.seconds) };

    case "SKIP_REST":
      return state.stage === "rest" ? advance(state) : state;

    case "ABORT":
      return { ...createWorkout(state.goal) };
  }
}

/** Cộng một rep đã kết thúc vào bộ đếm lỗi. Lỗi nặng và nhẹ đều được đếm. */
export function recordRep(
  counts: Record<string, number>,
  rep: { reachedGoal: boolean; majorFaults: readonly string[]; minorFaults: readonly string[] },
): Record<string, number> {
  const out = { ...counts };
  const bump = (id: string) => {
    out[id] = (out[id] ?? 0) + 1;
  };
  if (!rep.reachedGoal) bump("depth");
  for (const id of [...rep.majorFaults, ...rep.minorFaults]) bump(id);
  return out;
}

export function faultLabel(exercise: ExerciseId, id: string): string {
  if (id === "depth") return "Chưa đủ sâu";
  return EXERCISES[exercise].faults.find((f) => f.id === id)?.label ?? id;
}

/** Các lỗi hay gặp nhất của một hoặc nhiều hiệp, sắp theo số lần giảm dần. */
export function topFaults(
  records: readonly SetRecord[],
  n = 2,
): Array<{ exercise: ExerciseId; id: string; label: string; count: number }> {
  const totals = new Map<string, { exercise: ExerciseId; id: string; count: number }>();
  for (const r of records) {
    for (const [id, count] of Object.entries(r.faultCounts)) {
      const key = `${r.exercise}:${id}`;
      const cur = totals.get(key) ?? { exercise: r.exercise, id, count: 0 };
      cur.count += count;
      totals.set(key, cur);
    }
  }
  return [...totals.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, n)
    .map((t) => ({ ...t, label: faultLabel(t.exercise, t.id) }));
}
