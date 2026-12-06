"use client";

import { useMemo } from "react";
import { useStoredValue } from "@/hooks/useStoredValue";
import { useTodayKey } from "@/hooks/useTodayKey";
import type { ExerciseId } from "@/lib/pose/exercises";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import { HISTORY_KEY, isSessionRecord, type SessionRecord } from "@/lib/progress/history";
import { isOnboarding, ONBOARDING_KEY, type Onboarding } from "@/lib/onboarding/onboarding";
import { GOALS, type Goal } from "@/lib/session/plan";
import { INJURY_KEY, isZoneList } from "@/lib/session/injury";
import { buildTodayPlan, DAILY_VARIANT_KEY, GOAL_KEY, isStoredVariant, NO_VARIANT, variantFor, type StoredVariant } from "@/lib/planner/today-plan";
import { DAILY_CONTEXT_KEY, isDailyOverrides, type DailyContext, type DailyOverrides } from "@/lib/planner/daily-context";
import { isTempChangeList, TEMP_CHANGES_KEY, type TempChange } from "@/lib/session/temporary";

const EMPTY_HISTORY: SessionRecord[] = [];
const EMPTY_ZONES: InjuryZone[] = [];
const EMPTY_OVERRIDES: DailyOverrides = {};
const EMPTY_CHANGES: TempChange[] = [];
const isHistoryList = (v: unknown): v is SessionRecord[] => Array.isArray(v) && v.every(isSessionRecord);
const isGoal = (v: unknown): v is Goal => typeof v === "string" && v in GOALS;
const isOnboardingOrNull = (v: unknown): v is Onboarding | null => v === null || isOnboarding(v);

/**
 * Buổi tập hôm nay dùng chung cho Tổng quan, /coach và Chat.
 * Trả về null khi chưa có ngày (lúc prerender), để giao diện chờ thay vì hiện số sai.
 * `pinned` chỉ truyền ở /coach khi mở từ thư viện.
 */
export function useTodayPlan(pinned?: ExerciseId) {
  const todayKey = useTodayKey();
  const [history] = useStoredValue<SessionRecord[]>(HISTORY_KEY, isHistoryList, EMPTY_HISTORY);
  const [injuries] = useStoredValue<InjuryZone[]>(INJURY_KEY, isZoneList, EMPTY_ZONES);
  const [onboarding] = useStoredValue<Onboarding | null>(ONBOARDING_KEY, isOnboardingOrNull, null);
  const [goal, chooseGoal] = useStoredValue<Goal>(GOAL_KEY, isGoal, "base");
  const [overrides, setOverrides] = useStoredValue<DailyOverrides>(DAILY_CONTEXT_KEY, isDailyOverrides, EMPTY_OVERRIDES);
  const [variant, setVariant] = useStoredValue<StoredVariant>(DAILY_VARIANT_KEY, isStoredVariant, NO_VARIANT);
  const [tempChanges] = useStoredValue<TempChange[]>(TEMP_CHANGES_KEY, isTempChangeList, EMPTY_CHANGES);

  const result = useMemo(() => {
    if (todayKey === null) return null;
    return buildTodayPlan({ history, injuries, onboarding, goal, overrides, variant, tempChanges }, new Date(), todayKey, pinned);
    // Lập lại khi đổi dữ liệu đầu vào. Ngày mới được phản ánh qua todayKey.
  }, [todayKey, history, injuries, onboarding, goal, overrides, variant, tempChanges, pinned]);

  const updateContext = (patch: Partial<DailyContext>) => setOverrides({ ...overrides, ...patch });
  const shuffle = () => {
    if (todayKey === null) return;
    setVariant({ date: todayKey, n: variantFor(variant, todayKey) + 1 });
  };

  return { todayKey, plan: result?.plan ?? null, context: result?.context ?? null, travelToday: result?.travelToday ?? false, goal, chooseGoal, updateContext, shuffle, injuries, onboarding, history };
}
