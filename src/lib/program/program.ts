// Lộ trình cá nhân 4 tuần: sinh từ bảng hỏi (mục tiêu, số buổi, thời gian, dụng cụ, vùng đau, nhóm ưu tiên).
// Hàm thuần: id và ngày tạo truyền vào, không đọc Date.now hay localStorage.
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { EXERCISES, isExerciseEnabled, type ExerciseId } from "../pose/exercises";
import type { InjuryZone } from "../pose/exercises/types";
import { CLUSTER_LABEL, CLUSTER_MEMBERS, CLUSTER_ORDER, type Cluster } from "../planner/adaptivePlanner";
import { type Equipment, type FitnessLevel, MINUTES_OPTIONS, type Onboarding, PACE_OPTIONS, type Pace } from "../onboarding/onboarding";
import { needsGear } from "../session/equipment";
import { isUnsafeFor, INJURY_ZONES } from "../session/injury";
import { buildCustomSets, estimateMinutes, GOALS, isHoldExercise, targetOf, type Goal } from "../session/plan";
import type { Routine, RoutineItem } from "../routine/routine";
import { readJSON, writeJSON, type StorageLike } from "../storage";

export const PROGRAM_KEY = "gymcoach.program.v1";
export const PROGRAM_WEEKS = 4;
export const DAYS_PER_WEEK_RANGE = { min: 2, max: 6 } as const;
/** Khớp với giới hạn số bài của một buổi tập tùy chỉnh (routine). */
export const MAX_ITEMS_PER_DAY = 8;
/** Tuần 3 tăng thêm bao nhiêu rep (hoặc giây với bài giữ tư thế). */
const PEAK_EXTRA_REPS = 2;
const PEAK_EXTRA_HOLD_SEC = 5;
/** Số hiệp tối đa khi tăng dần, tránh buổi quá dài với người mới. */
const MAX_SETS = 5;

export interface ProgramInput {
  goal: Goal;
  level: FitnessLevel;
  daysPerWeek: number;
  minutesPerSession: number;
  equipment: Equipment;
  injuries: InjuryZone[];
  /** Nhóm cơ muốn ưu tiên: được thêm một bài ở mỗi buổi có nhóm đó. */
  focus: Cluster[];
  /** Quay lại sau một thời gian nghỉ: tuần 1 chỉ tập một nửa số hiệp. Thiếu trường nghĩa là không. */
  returnToTraining?: boolean;
  /** Ưu tiên bài ít va đập: bỏ bài nhảy và chạy, thường đặt khi BMI từ thừa cân trở lên. Thiếu trường nghĩa là không. */
  lowImpact?: boolean;
  /** Tốc độ đạt mục tiêu: chậm thì không tăng rep ở tuần 3, nhanh thì tăng gấp đôi. Thiếu trường nghĩa là vừa phải. */
  pace?: Pace;
  /** Ngủ dưới 5 tiếng: tuần 1 chỉ làm một nửa số hiệp để không quá sức. Thiếu trường nghĩa là không. */
  gentleStart?: boolean;
}

/** Hệ số nhân phần tăng ở tuần 3 theo tốc độ đã chọn. */
const PACE_PEAK_MULT: Record<Pace, number> = { steady: 0, moderate: 1, fast: 2 };

/** Bài có va đập mạnh lên khớp, bỏ khi chọn ít va đập. */
export const IMPACT_IDS: readonly string[] = ["jumping-jack", "high-knees", "burpee", "mountain-climber"];
/** Cụm cardio chỉ có bài nhảy, nên khi ít va đập thì thay bằng bài tim mạch nhẹ không nhảy. */
const LOW_IMPACT_CARDIO: readonly ExerciseId[] = ["step-up", "chair-squat"];

export interface ProgramItem {
  exercise: ExerciseId;
  sets: number;
  target: number;
  restSec: number;
}

export interface ProgramDay {
  label: string;
  items: ProgramItem[];
  estimatedMinutes: number;
}

export interface ProgramWeek {
  /** Bắt đầu từ 0. */
  index: number;
  /** Tuần giảm tải: giảm một nửa số hiệp để hồi phục. */
  deload: boolean;
  days: ProgramDay[];
}

export interface Program {
  id: string;
  /** Ngày tạo, YYYY-MM-DD (giờ địa phương). */
  createdAt: string;
  input: ProgramInput;
  weeks: ProgramWeek[];
}

/** Mẫu buổi tập theo số ngày: mỗi buổi là danh sách nhóm cơ. */
const TEMPLATES: Record<number, Cluster[][]> = {
  2: [["lower", "upper", "core"], ["lower", "upper", "core"]],
  3: [["lower", "upper", "core"], ["lower", "upper", "core"], ["lower", "upper", "core"]],
  4: [["lower", "core"], ["upper", "core"], ["lower", "cardio"], ["upper", "core"]],
  5: [["lower", "core"], ["upper", "core"], ["lower", "cardio"], ["upper", "core"], ["lower", "upper", "core"]],
  6: [["lower", "core"], ["upper", "core"], ["lower", "cardio"], ["upper", "core"], ["lower", "core"], ["upper", "cardio"]],
};

const LEVEL_ALLOWS: Record<FitnessLevel, readonly string[]> = {
  beginner: ["basic"],
  intermediate: ["basic", "intermediate"],
  advanced: ["basic", "intermediate", "advanced"],
};

/** Bài dùng được cho người này: đang bật, không đụng vùng đau, đúng dụng cụ và trình độ. */
export function usableExercises(cluster: Cluster, input: Pick<ProgramInput, "level" | "equipment" | "injuries"> & { lowImpact?: boolean }): ExerciseId[] {
  const members = input.lowImpact === true && cluster === "cardio" ? LOW_IMPACT_CARDIO : CLUSTER_MEMBERS[cluster];
  return members.filter((id) => {
    if (!isExerciseEnabled(id)) return false;
    if (input.lowImpact === true && IMPACT_IDS.includes(id)) return false;
    if (isUnsafeFor(id, input.injuries)) return false;
    if (needsGear(id, input.equipment)) return false;
    const difficulty = LIBRARY.find((e) => e.id === id)?.difficulty ?? "basic";
    return LEVEL_ALLOWS[input.level].includes(difficulty);
  });
}

/** Số hiệp và rep của một bài trong tuần `week` (0-based). Chỉ đổi theo tuần, không đổi theo buổi. */
export function weekParams(goal: Goal, id: ExerciseId, week: number, eased = false, pace: Pace = "moderate"): { sets: number; target: number } {
  const base = GOALS[goal].sets;
  const baseTarget = targetOf(goal, id);
  const hold = isHoldExercise(id);
  const mult = PACE_PEAK_MULT[pace];
  const peakTarget = baseTarget + (hold ? PEAK_EXTRA_HOLD_SEC : PEAK_EXTRA_REPS) * mult;
  // Quay lại sau nghỉ: tuần đầu một nửa số hiệp (tối thiểu 1), rep giữ nguyên để cơ thể làm quen lại
  if (week === 0) return eased ? { sets: Math.max(1, Math.ceil(base / 2)), target: baseTarget } : { sets: base, target: baseTarget };
  if (week === 1) return { sets: Math.min(MAX_SETS, base + 1), target: baseTarget };
  if (week === 2) return { sets: Math.min(MAX_SETS, base + 1), target: peakTarget };
  return { sets: Math.max(1, Math.ceil(base / 2)), target: baseTarget };
}

function itemsFor(goal: Goal, exercises: readonly ExerciseId[], week: number, eased = false, pace: Pace = "moderate"): ProgramItem[] {
  return exercises.map((exercise) => {
    const p = weekParams(goal, exercise, week, eased, pace);
    return { exercise, sets: p.sets, target: p.target, restSec: GOALS[goal].restSec };
  });
}

function minutesOf(items: readonly ProgramItem[]): number {
  return estimateMinutes(items.flatMap((i) => buildCustomSets(i.exercise, i.sets, i.target, i.restSec)));
}

/** Số bài tối đa mỗi nhóm cơ trong một buổi. Không chọn nhóm ưu tiên thì chia đều; có chọn thì nhóm ưu tiên nhiều hơn, nhóm khác ít hơn. */
const CLUSTER_CAP_PLAIN = 3;
const CLUSTER_CAP_FOCUS = 4;
const CLUSTER_CAP_OTHER = 2;

/**
 * Chọn bài cho một buổi. Vòng tròn qua các nhóm cơ, nhóm ưu tiên đi trước.
 * Dừng khi đủ thời gian, hết bài, hoặc mọi nhóm đã đạt giới hạn của mình.
 * `pointers` giữ vị trí bài kế tiếp của từng nhóm qua các buổi, để buổi sau không lặp lại bài buổi trước.
 */
function pickDay(input: ProgramInput, clusters: Cluster[], pointers: Map<Cluster, number>): ExerciseId[] {
  const ordered = [...clusters].sort((a, b) => Number(input.focus.includes(b)) - Number(input.focus.includes(a)));
  const capFor = (c: Cluster): number => {
    if (input.focus.length === 0) return CLUSTER_CAP_PLAIN;
    return input.focus.includes(c) ? CLUSTER_CAP_FOCUS : CLUSTER_CAP_OTHER;
  };
  const chosen: ExerciseId[] = [];
  const perCluster = new Map<Cluster, number>();
  const pool = new Map<Cluster, ExerciseId[]>(ordered.map((c) => [c, usableExercises(c, input)]));
  const peakWeek = 2;
  let progressed = true;
  while (progressed && chosen.length < MAX_ITEMS_PER_DAY) {
    progressed = false;
    for (const c of ordered) {
      const n = perCluster.get(c) ?? 0;
      if (n >= capFor(c)) continue;
      const list = pool.get(c) ?? [];
      const used = new Set(chosen);
      const ptr = pointers.get(c) ?? 0;
      let pick: ExerciseId | undefined;
      for (let k = 0; k < list.length; k++) {
        const cand = list[(ptr + k) % list.length];
        if (!used.has(cand)) {
          pick = cand;
          break;
        }
      }
      if (!pick) {
        perCluster.set(c, capFor(c));
        continue;
      }
      if (minutesOf(itemsFor(input.goal, [...chosen, pick], peakWeek, false, input.pace ?? "moderate")) > input.minutesPerSession) return chosen;
      chosen.push(pick);
      perCluster.set(c, n + 1);
      pointers.set(c, ptr + 1);
      progressed = true;
    }
  }
  return chosen;
}

/** Sinh lộ trình 4 tuần. Các buổi giữ nguyên bài qua các tuần để người dùng thấy tiến bộ rõ. */
/** Điền sẵn form lộ trình từ bảng hỏi: mục tiêu, trình độ, số buổi, thời gian, dụng cụ và vùng đau. */
export function programInputFromOnboarding(o: Onboarding): ProgramInput {
  return {
    goal: o.goal,
    level: o.level,
    daysPerWeek: o.daysPerWeek,
    minutesPerSession: o.minutesPerSession,
    equipment: o.equipment,
    injuries: [...o.injuries],
    focus: [],
    pace: o.pace,
    gentleStart: o.sleep === "lt5" ? true : undefined,
  };
}

export function buildProgram(input: ProgramInput, id: string, createdAt: string): Program {
  const template = TEMPLATES[input.daysPerWeek] ?? TEMPLATES[3];
  const pointers = new Map<Cluster, number>();
  const baseDays = template.map((base) => {
    // Nhóm ưu tiên được đưa vào mọi buổi, kể cả buổi mẫu không có nhóm đó
    const clusters = [...base, ...input.focus.filter((c) => !base.includes(c))];
    const exercises = pickDay(input, clusters, pointers);
    const label = clusters.map((c) => CLUSTER_LABEL[c]).join(" · ");
    return { label, exercises };
  });

  const eased = input.returnToTraining === true || input.gentleStart === true;
  const pace = input.pace ?? "moderate";
  const weeks: ProgramWeek[] = Array.from({ length: PROGRAM_WEEKS }, (_, w) => ({
    index: w,
    deload: w === PROGRAM_WEEKS - 1,
    days: baseDays.map((d) => {
      const items = itemsFor(input.goal, d.exercises, w, eased, pace);
      return { label: d.label, items, estimatedMinutes: minutesOf(items) };
    }),
  }));
  return { id, createdAt, input: { ...input, injuries: [...input.injuries], focus: [...input.focus] }, weeks };
}

/** Một buổi trong lộ trình thành routine để chạy ở /coach. Id cố định nên bấm lại sẽ ghi đè đúng buổi đó. */
export function programDayRoutine(p: Program, week: number, day: number): Routine {
  const d = p.weeks[week].days[day];
  const items: RoutineItem[] = d.items.map((i) => ({ exercise: i.exercise, sets: i.sets, target: i.target, restSec: i.restSec }));
  return { id: `prog-${p.id}-${week + 1}-${day + 1}`, name: `Tuần ${week + 1} · ${d.label}`, items };
}

// ---- Kiểm tra kiểu khi đọc từ localStorage hoặc file sao lưu ----
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isExerciseId = (v: unknown): v is ExerciseId => typeof v === "string" && v in EXERCISES;
const isCluster = (v: unknown): v is Cluster => typeof v === "string" && (CLUSTER_ORDER as readonly string[]).includes(v);

function isInput(v: unknown): v is ProgramInput {
  if (!isObj(v)) return false;
  return (
    typeof v.goal === "string" &&
    v.goal in GOALS &&
    ["beginner", "intermediate", "advanced"].includes(v.level as string) &&
    Number.isInteger(v.daysPerWeek) &&
    (v.daysPerWeek as number) >= DAYS_PER_WEEK_RANGE.min &&
    (v.daysPerWeek as number) <= DAYS_PER_WEEK_RANGE.max &&
    (MINUTES_OPTIONS as readonly number[]).includes(v.minutesPerSession as number) &&
    ["floor", "dumbbell", "gym"].includes(v.equipment as string) &&
    (v.lowImpact === undefined || typeof v.lowImpact === "boolean") &&
    Array.isArray(v.injuries) &&
    v.injuries.every((z) => typeof z === "string" && (INJURY_ZONES as readonly string[]).includes(z)) &&
    Array.isArray(v.focus) &&
    v.focus.every(isCluster) &&
    (v.returnToTraining === undefined || typeof v.returnToTraining === "boolean") &&
    (v.gentleStart === undefined || typeof v.gentleStart === "boolean") &&
    (v.pace === undefined || (PACE_OPTIONS as readonly string[]).includes(v.pace as string))
  );
}

function isItem(v: unknown): boolean {
  return (
    isObj(v) &&
    isExerciseId(v.exercise) &&
    Number.isInteger(v.sets) &&
    typeof v.target === "number" &&
    typeof v.restSec === "number"
  );
}

function isDay(v: unknown): boolean {
  return (
    isObj(v) &&
    typeof v.label === "string" &&
    typeof v.estimatedMinutes === "number" &&
    Array.isArray(v.items) &&
    v.items.length <= MAX_ITEMS_PER_DAY &&
    v.items.every(isItem)
  );
}

function isWeek(v: unknown): boolean {
  return isObj(v) && typeof v.index === "number" && typeof v.deload === "boolean" && Array.isArray(v.days) && v.days.every(isDay);
}

export function isProgram(v: unknown): v is Program {
  if (!isObj(v)) return false;
  return (
    typeof v.id === "string" &&
    v.id.length > 0 &&
    typeof v.createdAt === "string" &&
    isInput(v.input) &&
    Array.isArray(v.weeks) &&
    v.weeks.length === PROGRAM_WEEKS &&
    v.weeks.every(isWeek)
  );
}

export function loadProgram(store?: StorageLike): Program | null {
  return readJSON<Program | null>(PROGRAM_KEY, (v): v is Program | null => v === null || isProgram(v), null, store);
}

export function saveProgram(p: Program | null, store?: StorageLike): boolean {
  return writeJSON(PROGRAM_KEY, p, store);
}

/** Nhãn ngắn của lộ trình, hiện ở đầu trang. */
export function programLabel(goal: Goal, daysPerWeek: number): string {
  return `${GOALS[goal].label} · ${daysPerWeek} buổi/tuần`;
}
