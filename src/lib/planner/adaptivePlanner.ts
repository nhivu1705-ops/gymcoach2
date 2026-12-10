// Gợi ý buổi tập theo ngày: xoay vòng nhóm cơ theo độ phục hồi, lịch sử tập và lựa chọn nhanh trong ngày.
// Hàm thuần: thời gian truyền vào qua `now`, không đọc Date.now hay localStorage, không gọi AI.
import { isExerciseEnabled, type ExerciseId } from "../pose/exercises";
import type { InjuryZone } from "../pose/exercises/types";
import { isUnsafeFor, zoneNames } from "../session/injury";
import { needsGear } from "../session/equipment";
import { GOALS, isHoldExercise, targetOf, type Goal, type SetPlan } from "../session/plan";
import { localDateKey, type SessionRecord } from "../progress/history";
import { FOCUS_OPTIONS, type DailyContext, type FocusOverride } from "./daily-context";

export type Cluster = "lower" | "upper" | "core" | "cardio";

export const CLUSTER_ORDER: readonly Cluster[] = ["lower", "upper", "core", "cardio"];
export const CLUSTER_LABEL: Record<Cluster, string> = {
  lower: "Chân & Mông",
  upper: "Tay, Vai & Ngực",
  core: "Core & Bụng",
  cardio: "Cardio",
};

/** Bài AI thuộc cụm nào. Kiểu Record bắt buộc đủ mọi bài: thêm bài AI mới thì phải khai báo cụm ở đây. */
export const CLUSTER_MEMBERS: Record<Cluster, readonly ExerciseId[]> = {
  lower: ["squat", "sumo-squat", "lunge", "step-up", "chair-squat", "wall-sit", "glute-bridge", "romanian-deadlift", "donkey-kick", "side-leg-raise", "single-leg-squat", "reverse-lunge", "split-squat", "single-leg-bridge", "single-leg-rdl", "chair-pose", "warrior-two", "hip-flexor-stretch", "quad-stretch", "hip-thrust", "leg-press", "deadlift", "sissy-squat", "bulgarian-split-squat", "lateral-lunge", "curtsy-lunge", "calf-raise", "pigeon-pose", "towel-curl", "reverse-hyper", "cossack-squat", "tree-pose", "calf-stretch", "triangle-pose"],
  upper: ["pushup", "pike-pushup", "tricep-dip", "overhead-press", "lateral-raise", "bicep-curl", "decline-push-up", "close-grip-push-up", "kneeling-push-up", "hammer-curl", "concentration-curl", "zottman-curl", "front-raise", "dumbbell-row", "dumbbell-floor-press", "downward-dog", "bench-press", "lat-pulldown", "seated-cable-row", "pull-up", "dips", "triceps-pushdown", "overhead-triceps-extension", "barbell-row", "inverted-row", "archer-push-up", "face-pull", "cable-crossover", "dumbbell-pullover", "cuban-press", "side-lying-rear-delt-raise", "chest-supported-row", "spider-curl", "scaption-raise", "dumbbell-snatch", "incline-dumbbell-curl", "towel-door-row", "prone-pulldown", "farmers-carry", "overhead-carry", "wrist-curl", "dumbbell-shrug", "prone-y-raise", "scapula-push-up", "incline-push-up", "incline-dumbbell-press", "neutral-grip-dumbbell-press", "arnold-press", "dumbbell-fly", "incline-dumbbell-fly", "rear-delt-fly", "upright-row", "triceps-kickback"],
  core: ["plank", "crunch", "lying-leg-raise", "side-plank", "child-pose", "seated-forward-fold", "knee-to-chest", "cable-crunch", "ab-wheel", "cat-cow", "cobra", "bird-dog", "russian-twist", "plank-shoulder-tap", "body-up", "dumbbell-side-bend", "superman", "dead-bug"],
  cardio: ["high-knees", "jumping-jack", "burpee", "kettlebell-swing", "brisk-walk", "jump-rope", "stationary-cycling", "mountain-climber"],
};

/** Trọng tâm thủ công map sang các cụm. "full" lấy mọi cụm và xen kẽ để buổi đủ cả thân. */
const FOCUS_CLUSTERS: Record<Exclude<FocusOverride, "auto">, readonly Cluster[]> = {
  lower: ["lower"],
  upper: ["upper"],
  core: ["core", "cardio"],
  full: CLUSTER_ORDER,
};

// ---- Hằng số chấm điểm. Đơn vị ghi rõ trong tên hoặc chú thích ----
/** Cửa sổ nhìn lại khi tính tải và độ phục hồi (ngày). Quá cửa sổ thì coi như đã nghỉ đủ. */
const WINDOW_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const BASE_SCORE = 50;
/** Tập trong 24 giờ qua: cụm đang phục hồi, trừ mạnh. */
const RECOVERING_HOURS = 24;
const RECOVERING_PENALTY = 45;
/** Tập trong 24–48 giờ qua: vẫn còn mỏi, trừ nhẹ hơn. */
const LATE_RECOVERY_HOURS = 48;
const LATE_RECOVERY_PENALTY = 20;
/** Mỗi ngày nghỉ cộng thêm điểm, tối đa WINDOW_DAYS ngày. Chưa tập trong cửa sổ = điểm tối đa. */
const RECENCY_POINTS_PER_DAY = 6;
const NEVER_TRAINED_POINTS = WINDOW_DAYS * RECENCY_POINTS_PER_DAY;
/** Mỗi hiệp trong tuần trừ 1 điểm, tối đa 15 điểm: nhóm đã tập nhiều thì bớt ưu tiên. */
const LOAD_PENALTY_PER_SET = 1;
const MAX_LOAD_PENALTY = 15;
/** Điểm cụm tốt nhất dưới mức này thì các ngày dự kiến ghi "Nghỉ chủ động". */
const REST_SCORE = 45;
const PREVIEW_DAYS = 7;
const PREVIEW_LABELS = ["Ngày mai", "Ngày kia", "Ngày sau nữa", "Ngày thứ 4", "Ngày thứ 5", "Ngày thứ 6", "Ngày thứ 7"] as const;
/** Sau bấy nhiêu ngày tập liền nhau thì xen một ngày nhẹ. */
const TRAINING_STREAK_BEFORE_LIGHT = 3;
const LIGHT_DAY_EXERCISES = 2;
const LIGHT_DAY_SETS = 2;

/** Buổi 30 phút cần đủ bài; với mục tiêu Nền tảng (2 hiệp) 5 bài chưa lấp đủ thời gian. */
const MAX_EXERCISES = 8;
/** Buổi dài hơn khả năng của mục tiêu thì thêm tối đa 2 hiệp (không thêm rep), để khớp thời lượng người dùng chọn. */
const EXTRA_SETS_FOR_LONG_SESSION = 2;
/** Thời gian chuẩn bị mỗi hiệp (vào tư thế, lau mồ hôi). Khớp với timebox. */
const SETUP_SEC = 15;
/** Mỗi rep khoảng 3 giây, khớp với lib/session/plan. */
const REP_SEC = 3;
const MIN_REPS = 5;
const MIN_HOLD_SEC = 10;
/** Số bài tối thiểu trong trọng tâm thủ công; ít hơn thì bổ sung bài từ cụm khác. */
const MIN_FOCUS_POOL = 2;

/** Hệ số rep và nghỉ theo cường độ. Easy: hơi mệt hoặc hôm qua tập nặng. */
const EASY_REP_FACTOR = 0.75;
/** Chu kỳ 4 tuần: tuần 1 nền, tuần 2–3 tăng dần, tuần 4 là tuần nhẹ (deload). */
export const BLOCK_WEEKS = 4;
const BLOCK_REP_BONUS: readonly number[] = [0, 1, 2, 0];
const BLOCK_HOLD_BONUS_SEC = 5;

export interface BlockInfo {
  /** Tuần trong chu kỳ, từ 1 đến BLOCK_WEEKS. */
  week: number;
  deload: boolean;
}

/** Thứ Hai của tuần chứa ngày, theo khoá YYYY-MM-DD. */
function mondayKey(d: Date): string {
  return localDateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
}

/**
 * Tuần thứ mấy trong chu kỳ. Đếm số tuần đã có buổi tập trước tuần này, để tuần vắng không làm lệch chu kỳ.
 * Chưa có lịch sử thì là tuần 1.
 */
export function blockOf(history: readonly SessionRecord[], now: Date): BlockInfo {
  const current = mondayKey(now);
  const past = new Set<string>();
  for (const s of history) {
    const at = new Date(s.startedAt);
    if (Number.isNaN(at.getTime())) continue;
    const key = mondayKey(at);
    if (key < current) past.add(key);
  }
  const week = (past.size % BLOCK_WEEKS) + 1;
  return { week, deload: week === BLOCK_WEEKS };
}
const HIGH_REP_FACTOR = 1.1;
const EASY_MAX_SETS = 2;
const EASY_REST_FACTOR = 1.25;
const HIGH_REST_FACTOR = 0.9;
/** Hôm qua được coi là nặng nếu có từ 8 hiệp trở lên hoặc từ 2 hiệp cảm thấy "Nặng". */
const HEAVY_SETS = 8;
const HEAVY_HARD_SETS = 2;

/** Bài nhảy, gây áp lực khớp cao: khi buổi nhẹ thì xếp xuống cuối. */
const HIGH_IMPACT: readonly ExerciseId[] = ["high-knees", "jumping-jack"];

export type Intensity = "easy" | "normal" | "high";

export interface PlanInput {
  history: readonly SessionRecord[];
  now: Date;
  goal: Goal;
  injuries: readonly InjuryZone[];
  context: DailyContext;
  /** Mục tiêu đã tăng theo cảm nhận "Nhẹ" của buổi trước. */
  progression?: Partial<Record<ExerciseId, number>>;
  /** Bài được chọn từ thư viện, đặt lên đầu nếu còn dùng được. */
  pinned?: ExerciseId;
  /** Tăng số này để xoay sang tổ hợp bài khác cùng nhóm cơ. */
  variant?: number;
  /** Mặc định lấy từ lib/pose/exercises. Truyền vào để test không phụ thuộc tinh chỉnh runtime. */
  isEnabled?: (id: ExerciseId) => boolean;
  /** Hồ sơ từ bảng hỏi ban đầu. Không truyền thì không giới hạn theo hồ sơ. */
  profile?: PlanProfile;
}

/** Trình độ và lịch tập người dùng đã khai báo. */
export interface PlanProfile {
  level: "beginner" | "intermediate" | "advanced";
  daysPerWeek: number;
}

/** Số hiệp tối đa theo trình độ: người mới làm ít hiệp hơn để học kỹ thuật và tránh quá sức. */
const LEVEL_MAX_SETS: Record<PlanProfile["level"], number> = { beginner: 2, intermediate: 99, advanced: 99 };

export interface PlanItem {
  exercise: ExerciseId;
  setsEach: number;
  targetReps: number;
  restSec: number;
}

export interface UpcomingDay {
  label: string;
  /** null khi là ngày nghỉ chủ động. */
  cluster: Cluster | null;
  title: string;
  /** Các bài dự kiến trong ngày. Rỗng khi nghỉ. */
  exercises: ExerciseId[];
  /** Ngày nhẹ xen sau nhiều ngày tập liền nhau để phục hồi. */
  light: boolean;
  /** Số hiệp dự kiến trong ngày, theo mục tiêu và cường độ ngày nhẹ. */
  sets: number;
}

/** Tóm tắt cả tuần dự kiến để người dùng biết khối lượng trước khi tập. */
export interface WeekSummary {
  trainingDays: number;
  lightDays: number;
  restDays: number;
  totalSets: number;
}

export interface DailyPlan {
  focusLabel: string;
  primary: Cluster | null;
  items: PlanItem[];
  sets: SetPlan[];
  totalSec: number;
  totalMinutes: number;
  /** Các bài còn dùng được theo thứ tự ưu tiên. Dùng cho tập theo thời gian rảnh. */
  pool: ExerciseId[];
  reason: string;
  notes: string[];
  upcoming: UpcomingDay[];
  week: WeekSummary;
  /** Vị trí trong chu kỳ 4 tuần và mục tiêu từng tuần của các bài hôm nay. */
  block: BlockInfo;
  blockTargets: { exercise: ExerciseId; targets: number[] }[];
}

interface LoadEvent {
  at: number;
  exercise: ExerciseId;
}

const clusterOf = (id: ExerciseId): Cluster => {
  for (const c of CLUSTER_ORDER) if (CLUSTER_MEMBERS[c].includes(id)) return c;
  return "lower";
};

function toEvents(history: readonly SessionRecord[]): LoadEvent[] {
  const out: LoadEvent[] = [];
  for (const s of history) {
    const at = Date.parse(s.startedAt);
    if (Number.isNaN(at)) continue;
    for (const set of s.sets) out.push({ at, exercise: set.exercise });
  }
  return out;
}

/** Sự kiện gần nhất thoả điều kiện, hoặc null nếu chưa có. */
function lastEventWhere(events: readonly LoadEvent[], pred: (e: LoadEvent) => boolean): LoadEvent | null {
  let last: LoadEvent | null = null;
  for (const e of events) if (pred(e) && (last === null || e.at > last.at)) last = e;
  return last;
}

function lastAt(events: readonly LoadEvent[], pred: (e: LoadEvent) => boolean): number | null {
  return lastEventWhere(events, pred)?.at ?? null;
}

/** Điểm phục hồi của một cụm tại thời điểm `at`. Cao hơn nghĩa là nên tập cụm này hơn. */
export function clusterScore(cluster: Cluster, events: readonly LoadEvent[], at: number): number {
  const inCluster = (e: LoadEvent) => clusterOf(e.exercise) === cluster;
  let score = BASE_SCORE;
  const last = lastAt(events, inCluster);
  if (last === null) {
    score += NEVER_TRAINED_POINTS;
  } else {
    const hours = Math.max(0, (at - last) / HOUR_MS);
    if (hours < RECOVERING_HOURS) score -= RECOVERING_PENALTY;
    else if (hours < LATE_RECOVERY_HOURS) score -= LATE_RECOVERY_PENALTY;
    score += Math.min(hours / 24, WINDOW_DAYS) * RECENCY_POINTS_PER_DAY;
  }
  const weeklySets = events.filter((e) => inCluster(e) && at - e.at >= 0 && at - e.at <= WINDOW_DAYS * DAY_MS).length;
  score -= Math.min(weeklySets * LOAD_PENALTY_PER_SET, MAX_LOAD_PENALTY);
  return score;
}

/** Số ngày từ lần tập gần nhất của một bài. Chưa tập thì bằng WINDOW_DAYS. */
function daysSinceExercise(id: ExerciseId, events: readonly LoadEvent[], at: number): number {
  const last = lastAt(events, (e) => e.exercise === id);
  if (last === null) return WINDOW_DAYS;
  return Math.min(Math.max(0, at - last) / DAY_MS, WINDOW_DAYS);
}

/** Cụm có ít nhất một bài dùng được, xếp theo điểm giảm dần. Điểm bằng nhau thì giữ thứ tự cố định. */
function rankClusters(events: readonly LoadEvent[], at: number, usable: (id: ExerciseId) => boolean): Cluster[] {
  const available = CLUSTER_ORDER.filter((c) => CLUSTER_MEMBERS[c].some(usable));
  return [...available].sort((a, b) => clusterScore(b, events, at) - clusterScore(a, events, at) || CLUSTER_ORDER.indexOf(a) - CLUSTER_ORDER.indexOf(b));
}

/** Bài trong một cụm, bài lâu chưa tập đứng trước. `variant` xoay vòng để ra tổ hợp khác. */
function orderedMembers(cluster: Cluster, events: readonly LoadEvent[], at: number, usable: (id: ExerciseId) => boolean, variant: number): ExerciseId[] {
  const members = CLUSTER_MEMBERS[cluster].filter(usable);
  const sorted = [...members].sort(
    (a, b) => daysSinceExercise(b, events, at) - daysSinceExercise(a, events, at) || CLUSTER_MEMBERS[cluster].indexOf(a) - CLUSTER_MEMBERS[cluster].indexOf(b),
  );
  if (sorted.length === 0) return sorted;
  const k = ((variant % sorted.length) + sorted.length) % sorted.length;
  return [...sorted.slice(k), ...sorted.slice(0, k)];
}

/** Hôm qua tập nặng: có nhiều hiệp hoặc nhiều hiệp cảm thấy "Nặng". */
function wasHeavyYesterday(history: readonly SessionRecord[], now: Date): boolean {
  const yesterday = localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const sets = history.filter((s) => localDateKey(new Date(s.startedAt)) === yesterday).flatMap((s) => s.sets);
  const hard = sets.filter((x) => x.feeling === "hard").length;
  return sets.length >= HEAVY_SETS || hard >= HEAVY_HARD_SETS;
}

function intensityOf(energy: DailyContext["energy"], heavy: boolean): Intensity {
  if (energy === "low" || heavy) return "easy";
  if (energy === "high") return "high";
  return "normal";
}

function targetFor(id: ExerciseId, goal: Goal, intensity: Intensity, progression: Partial<Record<ExerciseId, number>>, bonus = 0): number {
  const hold = isHoldExercise(id);
  const base = (progression[id] ?? targetOf(goal, id)) + (hold ? bonus * BLOCK_HOLD_BONUS_SEC : bonus);
  const factor = intensity === "easy" ? EASY_REP_FACTOR : intensity === "high" ? HIGH_REP_FACTOR : 1;
  const floor = hold ? MIN_HOLD_SEC : MIN_REPS;
  return Math.max(floor, Math.round(base * factor));
}

function workSec(id: ExerciseId, target: number): number {
  return isHoldExercise(id) ? target : target * REP_SEC;
}

/** Tổng thời gian ước tính: mỗi hiệp gồm làm và chuẩn bị, giữa các hiệp có nghỉ. */
function secondsOf(items: readonly PlanItem[]): number {
  const work = items.reduce((sum, it) => sum + it.setsEach * (workSec(it.exercise, it.targetReps) + SETUP_SEC), 0);
  const totalSets = items.reduce((sum, it) => sum + it.setsEach, 0);
  const rest = items.length ? items[0].restSec : 0;
  return work + Math.max(0, totalSets - 1) * rest;
}

/**
 * Chọn số bài và số hiệp sao cho tổng thời gian không vượt ngân sách và càng gần càng tốt.
 * Bài đứng trước trong `pool` được ưu tiên. Hiệp và rep lấy từ mục tiêu, đã điều chỉnh theo cường độ.
 */
function fitToBudget(pool: readonly ExerciseId[], budgetSec: number, goal: Goal, intensity: Intensity, progression: Partial<Record<ExerciseId, number>>, bonus: number, level: PlanProfile["level"] | null = null): PlanItem[] {
  if (pool.length === 0) return [];
  const g = GOALS[goal];
  const levelCap = level ? LEVEL_MAX_SETS[level] : 99;
  const maxSets = Math.min(levelCap, intensity === "easy" ? Math.min(g.sets, EASY_MAX_SETS) : g.sets + EXTRA_SETS_FOR_LONG_SESSION);
  const restFactor = intensity === "easy" ? EASY_REST_FACTOR : intensity === "high" ? HIGH_REST_FACTOR : 1;
  const restSec = Math.round(g.restSec * restFactor);

  let best: { items: PlanItem[]; total: number } | null = null;
  for (let n = 1; n <= Math.min(MAX_EXERCISES, pool.length); n++) {
    for (let setsEach = 1; setsEach <= maxSets; setsEach++) {
      const items = pool.slice(0, n).map((exercise) => ({
        exercise,
        setsEach,
        targetReps: targetFor(exercise, goal, intensity, progression, bonus),
        restSec,
      }));
      const total = secondsOf(items);
      if (total > budgetSec) continue;
      if (!best || total > best.total || (total === best.total && items.length > best.items.length)) best = { items, total };
    }
  }
  // Ngân sách quá nhỏ cho mọi tổ hợp: vẫn trả về một bài, hiệp đầu tiên, để người dùng có buổi tập
  if (!best) return [{ exercise: pool[0], setsEach: 1, targetReps: targetFor(pool[0], goal, intensity, progression, bonus), restSec }];
  return best.items;
}

function toSetPlans(items: readonly PlanItem[]): SetPlan[] {
  const sets: SetPlan[] = [];
  for (const it of items) {
    for (let n = 1; n <= it.setsEach; n++) {
      sets.push({ index: sets.length, exercise: it.exercise, setNumber: n, setsTotal: it.setsEach, targetReps: it.targetReps, restSec: it.restSec, isLast: false });
    }
  }
  return sets.map((s, i) => ({ ...s, isLast: i === sets.length - 1 }));
}

/** Dự kiến 3 ngày tới, giả định mỗi ngày làm theo cụm được gợi ý. Mỗi ngày thêm tải giả vào lịch sử để xoay vòng tiếp. */
function previewDays(events: readonly LoadEvent[], now: number, usable: (id: ExerciseId) => boolean, todayIds: readonly ExerciseId[], goal: Goal, daysPerWeek: number): UpcomingDay[] {
  let sim: LoadEvent[] = [...events, ...todayIds.map((exercise) => ({ at: now, exercise }))];
  const out: UpcomingDay[] = [];
  // Số ngày tập liền nhau tính từ hôm nay (buổi hôm nay đã có trong sim)
  let streak = todayIds.length > 0 ? 1 : 0;
  // Số buổi trong cửa sổ dự kiến không vượt số ngày người dùng muốn tập mỗi tuần
  let trainingCount = todayIds.length > 0 ? 1 : 0;
  for (let d = 1; d <= PREVIEW_DAYS; d++) {
    const at = now + d * DAY_MS;
    const label = PREVIEW_LABELS[d - 1];
    if (trainingCount >= daysPerWeek) {
      out.push({ label, cluster: null, title: "Nghỉ theo lịch", exercises: [], light: false, sets: 0 });
      streak = 0;
      continue;
    }
    const ranking = rankClusters(sim, at, usable);
    const best = ranking[0];
    if (!best || clusterScore(best, sim, at) < REST_SCORE) {
      out.push({ label, cluster: null, title: "Nghỉ chủ động", exercises: [], light: false, sets: 0 });
      streak = 0;
      continue;
    }
    if (streak >= TRAINING_STREAK_BEFORE_LIGHT) {
      const members = orderedMembers(best, sim, at, usable, 0).slice(0, LIGHT_DAY_EXERCISES);
      sim = [...sim, ...members.map((exercise) => ({ at, exercise }))];
      out.push({ label, cluster: best, title: `${CLUSTER_LABEL[best]} (nhẹ)`, exercises: members, light: true, sets: members.length * Math.min(LIGHT_DAY_SETS, GOALS[goal].sets) });
      streak = 0;
      trainingCount += 1;
      continue;
    }
    const members = orderedMembers(best, sim, at, usable, 0).slice(0, 3);
    sim = [...sim, ...members.map((exercise) => ({ at, exercise }))];
    out.push({ label, cluster: best, title: CLUSTER_LABEL[best], exercises: members, light: false, sets: members.length * GOALS[goal].sets });
    streak += 1;
    trainingCount += 1;
  }
  return out;
}

export function planDaily(input: PlanInput): DailyPlan {
  const { history, now, goal, injuries, context, progression = {}, pinned, variant = 0 } = input;
  const enabled = input.isEnabled ?? isExerciseEnabled;
  const at = now.getTime();
  const events = toEvents(history);
  const heavy = wasHeavyYesterday(history, now);
  const block = blockOf(history, now);
  // Tuần nhẹ của chu kỳ dùng cường độ thấp, còn lại theo năng lượng và buổi trước
  const intensity = block.deload ? "easy" : intensityOf(context.energy, heavy);
  const bonus = BLOCK_REP_BONUS[block.week - 1] ?? 0;
  const equipmentNone = context.equipment === "none";

  // Bài bị loại vì dụng cụ hoặc vùng đau, dùng cho ghi chú. Trọng tâm quyết định bài nào được xét.
  const gearBlocked = (id: ExerciseId) => equipmentNone && needsGear(id, "floor");
  const injuryBlocked = (id: ExerciseId) => isUnsafeFor(id, injuries);
  const usable = (id: ExerciseId) => enabled(id) && !gearBlocked(id) && !injuryBlocked(id);

  const focusClusters: readonly Cluster[] = context.focusOverride === "auto" ? CLUSTER_ORDER : FOCUS_CLUSTERS[context.focusOverride];
  const ranking = rankClusters(events, at, usable);
  const primary: Cluster | null = context.focusOverride === "auto" ? (ranking[0] ?? null) : null;

  // Thứ tự cụm: auto và full theo điểm phục hồi; trọng tâm thủ công xếp các cụm được chọn trước
  const focusRanked = ranking.filter((c) => focusClusters.includes(c));
  const clusterOrder: Cluster[] = context.focusOverride === "auto" ? ranking : focusRanked;

  const perCluster = new Map<Cluster, ExerciseId[]>();
  for (const c of clusterOrder) perCluster.set(c, orderedMembers(c, events, at, usable, variant));

  let pool: ExerciseId[];
  if (context.focusOverride === "full") {
    // Xen kẽ các cụm để buổi toàn thân không dồn hết vào một nhóm
    pool = [];
    const lists = clusterOrder.map((c) => perCluster.get(c) ?? []);
    const longest = Math.max(0, ...lists.map((l) => l.length));
    for (let i = 0; i < longest; i++) for (const l of lists) if (i < l.length) pool.push(l[i]);
  } else {
    pool = clusterOrder.flatMap((c) => perCluster.get(c) ?? []);
  }
  // Trọng tâm thủ công quá ít bài thì bổ sung từ các cụm còn lại
  if (context.focusOverride !== "auto" && context.focusOverride !== "full" && pool.length < MIN_FOCUS_POOL) {
    const rest = ranking.filter((c) => !focusClusters.includes(c));
    for (const c of rest) for (const id of orderedMembers(c, events, at, usable, variant)) if (!pool.includes(id)) pool.push(id);
  }
  if (pinned && usable(pinned)) pool = [pinned, ...pool.filter((id) => id !== pinned)];

  // Buổi nhẹ thì đẩy bài nhảy xuống cuối, giữ nguyên thứ tự còn lại (sort ổn định)
  if (intensity === "easy") {
    const head = pinned && usable(pinned) ? [pinned] : [];
    const tail = pool.filter((id) => !head.includes(id));
    pool = [...head, ...tail.filter((id) => !HIGH_IMPACT.includes(id)), ...tail.filter((id) => HIGH_IMPACT.includes(id))];
  }

  const budgetSec = context.durationMinutes * 60;
  const items = fitToBudget(pool, budgetSec, goal, intensity, progression, bonus, input.profile?.level ?? null);
  // Mục tiêu bốn tuần của từng bài hôm nay, để người dùng thấy tiến độ trước khi tập
  const blockTargets = items.map((it) => ({
    exercise: it.exercise,
    targets: BLOCK_REP_BONUS.map((b, i) =>
      i === BLOCK_WEEKS - 1 ? targetFor(it.exercise, goal, "easy", progression, 0) : targetFor(it.exercise, goal, "normal", progression, b),
    ),
  }));
  const sets = toSetPlans(items);
  const totalSec = secondsOf(items);

  // Ghi chú về bài bị bỏ vì vùng đau hoặc dụng cụ, chỉ tính trong các cụm đang xét
  const focusIds = clusterOrder.flatMap((c) => CLUSTER_MEMBERS[c]).filter((id) => enabled(id));
  const removedInjury = focusIds.filter((id) => injuryBlocked(id) && !gearBlocked(id)).length;
  const removedGear = focusIds.filter((id) => gearBlocked(id)).length;
  const notes: string[] = [];
  if (removedInjury > 0 && injuries.length > 0) notes.push(`Đã bỏ ${removedInjury} bài đụng vùng ${zoneNames(injuries)}.`);
  if (removedGear > 0) notes.push(`Không có tạ nên đã bỏ ${removedGear} bài cần dụng cụ.`);

  const focusLabel = context.focusOverride === "auto"
    ? (primary ? CLUSTER_LABEL[primary] : "Nghỉ nhẹ")
    : (FOCUS_OPTIONS.find((f) => f.value === context.focusOverride)?.label ?? "");

  const reason = buildReason({ events, at, primary, context, intensity, heavy, ranking, injuries, items });
  if (items.length === 0) notes.push("Không còn bài nào phù hợp với lựa chọn hiện tại. Thử đổi trọng tâm hoặc dụng cụ.");

  const upcoming = previewDays(events, at, usable, items.map((it) => it.exercise), goal, input.profile?.daysPerWeek ?? PREVIEW_DAYS);
  const week: WeekSummary = {
    trainingDays: upcoming.filter((u) => u.cluster !== null).length,
    lightDays: upcoming.filter((u) => u.light).length,
    restDays: upcoming.filter((u) => u.cluster === null).length,
    totalSets: upcoming.reduce((sum, u) => sum + u.sets, 0),
  };
  return {
    focusLabel,
    primary,
    items,
    sets,
    totalSec,
    totalMinutes: Math.ceil(totalSec / 60),
    pool,
    reason,
    notes,
    upcoming,
    week,
    block,
    blockTargets,
  };
}

interface ReasonInput {
  events: readonly LoadEvent[];
  at: number;
  primary: Cluster | null;
  context: DailyContext;
  intensity: Intensity;
  heavy: boolean;
  ranking: readonly Cluster[];
  injuries: readonly InjuryZone[];
  items: readonly PlanItem[];
}

/** Một câu giải thích chính, cộng thêm một câu về cường độ nếu có. Không dùng thuật ngữ kỹ thuật. */
function buildReason(r: ReasonInput): string {
  const sentences: string[] = [];
  if (r.context.focusOverride !== "auto") {
    const label = FOCUS_OPTIONS.find((f) => f.value === r.context.focusOverride)?.label ?? "";
    sentences.push(`Bạn chọn trọng tâm ${label}.`);
  } else if (r.primary) {
    const weekly = r.events.filter((e) => clusterOf(e.exercise) === r.primary && r.at - e.at >= 0 && r.at - e.at <= WINDOW_DAYS * DAY_MS).length;
    const primary = r.primary;
    const lastOther = lastEventWhere(r.events, (e) => clusterOf(e.exercise) !== primary);
    const hoursOther = lastOther === null ? null : (r.at - lastOther.at) / HOUR_MS;
    const lastPrimary = lastAt(r.events, (e) => clusterOf(e.exercise) === primary);
    if (r.events.length === 0) {
      sentences.push(`Buổi đầu của bạn: tập nhịp vừa phải để làm quen động tác, bắt đầu từ ${CLUSTER_LABEL[primary]}.`);
    } else if (weekly === 0 && lastPrimary === null) {
      sentences.push(`Tuần này bạn chưa tập ${CLUSTER_LABEL[primary]} nhiều, buổi ${r.context.durationMinutes} phút này sẽ giúp cân bằng lại.`);
    } else if (lastOther !== null && hoursOther !== null && hoursOther < LATE_RECOVERY_HOURS) {
      const prevCluster = clusterOf(lastOther.exercise);
      const when = hoursOther < RECOVERING_HOURS ? "Vừa rồi" : "Hôm qua";
      sentences.push(`${when} bạn vừa tập ${CLUSTER_LABEL[prevCluster]}, nên hôm nay ưu tiên ${CLUSTER_LABEL[primary]} để nhóm đó phục hồi.`);
    } else {
      sentences.push(`Hôm nay ưu tiên ${CLUSTER_LABEL[r.primary]} vì nhóm này đã nghỉ lâu nhất.`);
    }
  }
  if (r.context.focusOverride === "auto" && !r.primary) {
    sentences.push("Không có bài nào vừa với lựa chọn hiện tại.");
  }

  if (r.intensity === "easy") {
    sentences.push(r.context.energy === "low" ? "Bạn đang hơi mệt nên hôm nay giảm số hiệp và rep." : "Hôm qua tập nặng nên hôm nay giảm nhẹ số hiệp và rep.");
  } else if (r.intensity === "high") {
    sentences.push("Bạn đang sung sức nên tăng nhẹ rep.");
  }
  return sentences.join(" ");
}

