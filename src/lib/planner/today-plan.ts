import { TEMP_CHANGES_KEY, isTempChangeList, travelOn, type TempChange } from "../session/temporary";
// Nguồn duy nhất cho "buổi tập hôm nay": Tổng quan, /coach và Chat cùng gọi hàm này nên luôn ra cùng một buổi.
// Hàm thuần: thời gian và dữ liệu truyền vào; chỉ loadTodayInputs đọc store (có tham số để test).
import { EXERCISES, type ExerciseId } from "../pose/exercises";
import type { InjuryZone } from "../pose/exercises/types";
import { type Onboarding, loadOnboarding } from "../onboarding/onboarding";
import { HISTORY_KEY, isSessionRecord, progressionTargets, type SessionRecord } from "../progress/history";
import { GOALS, type Goal } from "../session/plan";
import { INJURY_KEY, isZoneList } from "../session/injury";
import { readJSON, type StorageLike } from "../storage";
import { planDaily, type DailyPlan } from "./adaptivePlanner";
import { DURATION_OPTIONS, loadDailyOverrides, resolveDailyContext, type DailyContext, type DailyDuration, type DailyOverrides } from "./daily-context";

/** Chọn thời lượng gần nhất trong các mức của app. Hoà thì lấy mức dài hơn. */
export function nearestDuration(minutes: number): DailyDuration {
  let best: DailyDuration = DURATION_OPTIONS[0];
  for (const d of DURATION_OPTIONS) if (Math.abs(d - minutes) <= Math.abs(best - minutes)) best = d;
  return best;
}

export const GOAL_KEY = "gymcoach.goal.v1";
/** Số lần đã bấm "Đổi gợi ý" trong ngày. Theo ngày nên hôm sau tự về 0. */
export const DAILY_VARIANT_KEY = "gymcoach.dailyvariant.v1";

export interface StoredVariant {
  date: string;
  n: number;
}

export const NO_VARIANT: StoredVariant = { date: "", n: 0 };

export function isStoredVariant(v: unknown): v is StoredVariant {
  if (typeof v !== "object" || v === null) return false;
  const s = v as Record<string, unknown>;
  return typeof s.date === "string" && Number.isInteger(s.n) && (s.n as number) >= 0 && (s.n as number) < 10_000;
}

/** Số lần đổi gợi ý của ngày `dayKey`. Dữ liệu của ngày khác coi như chưa đổi. */
export function variantFor(stored: StoredVariant, dayKey: string): number {
  return stored.date === dayKey ? stored.n : 0;
}

export interface TodayInputs {
  history: readonly SessionRecord[];
  /** Thay đổi tạm thời (công tác, ốm, giảm tải). Mặc định là không có. */
  tempChanges?: readonly TempChange[];
  injuries: readonly InjuryZone[];
  onboarding: Onboarding | null;
  goal: Goal;
  overrides: DailyOverrides;
  variant: StoredVariant;
}

const isGoal = (v: unknown): v is Goal => typeof v === "string" && v in GOALS;

export function loadTodayInputs(store?: StorageLike): TodayInputs {
  return {
    history: readJSON<SessionRecord[]>(HISTORY_KEY, (v): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord), [], store),
    injuries: readJSON(INJURY_KEY, isZoneList, [], store),
    onboarding: loadOnboarding(store),
    goal: readJSON<Goal>(GOAL_KEY, isGoal, "base", store),
    overrides: loadDailyOverrides(store),
    variant: readJSON(DAILY_VARIANT_KEY, isStoredVariant, NO_VARIANT, store),
    tempChanges: readJSON(TEMP_CHANGES_KEY, isTempChangeList, [], store),
  };
}

export interface TodayResult {
  context: DailyContext;
  plan: DailyPlan;
  /** Đang đi công tác: lịch dùng bài không cần dụng cụ. */
  travelToday: boolean;
}

/**
 * Lập buổi tập hôm nay. `dayKey` là ngày địa phương YYYY-MM-DD dùng để reset số lần đổi gợi ý.
 * `pinned` chỉ dùng ở /coach khi người dùng mở từ thư viện, nên các trang khác không truyền.
 */
export function buildTodayPlan(inputs: TodayInputs, now: Date, dayKey: string, pinned?: ExerciseId): TodayResult {
  // Đi công tác: ép về không dụng cụ trong khoảng đã nhập, hết khoảng thì trở lại lựa chọn thường
  const travelToday = travelOn(dayKey, inputs.tempChanges ?? []);
  const overrides: DailyOverrides = travelToday ? { ...inputs.overrides, equipment: "none" } : inputs.overrides;
  const context = resolveDailyContext(overrides, inputs.onboarding?.equipment ?? null);
  // Thời lượng mặc định theo bảng hỏi, trừ khi người dùng đã chọn khác hôm nay
  const onboardingMinutes = inputs.onboarding ? nearestDuration(inputs.onboarding.minutesPerSession) : null;
  if (overrides.durationMinutes === undefined && onboardingMinutes !== null) context.durationMinutes = onboardingMinutes;
  const profile = inputs.onboarding ? { level: inputs.onboarding.level, daysPerWeek: inputs.onboarding.daysPerWeek } : undefined;
  const plan = planDaily({
    history: inputs.history,
    now,
    goal: inputs.goal,
    injuries: inputs.injuries,
    context,
    profile,
    progression: progressionTargets(inputs.history),
    pinned,
    variant: variantFor(inputs.variant, dayKey),
  });
  return { context, plan, travelToday };
}

/** Một dòng tóm tắt buổi tập cho ngữ cảnh chat, ví dụ "Chân & Mông: Squat, Lunge (≈ 20 phút)". */
export function todayPlanSummary(plan: DailyPlan): string {
  if (plan.items.length === 0) return plan.focusLabel;
  const names = plan.items.map((it) => EXERCISES[it.exercise].name).join(", ");
  return `${plan.focusLabel}: ${names} (≈ ${plan.totalMinutes} phút)`;
}
