// Mô phỏng nhiều tuần: người dùng tập theo kế hoạch 3 buổi mỗi tuần, lịch được ghi lại vào lịch sử.
// Kiểm tra các điều kiện an toàn và đa dạng luôn đúng qua thời gian, không chỉ với một ngày cố định.
import { describe, expect, it } from "vitest";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { planDaily, type PlanInput } from "@/lib/planner/adaptivePlanner";
import { DEFAULT_DAILY_CONTEXT, type DailyContext } from "@/lib/planner/daily-context";
import { needsGear } from "@/lib/session/equipment";
import { isUnsafeFor } from "@/lib/session/injury";
import type { InjuryZone } from "@/lib/pose/exercises/types";
import type { SessionRecord, SessionSet } from "@/lib/progress/history";

const DAY = 86_400_000;
const START = new Date(2026, 11, 1, 9, 0); // 1/12/2026 09:00, cố định để test lặp lại được

function runWeeks(weeks: number, ctx: Partial<DailyContext>, injuries: InjuryZone[]) {
  const history: SessionRecord[] = [];
  const days: { plan: ReturnType<typeof planDaily>; now: Date }[] = [];
  for (let d = 0; d < weeks * 7; d++) {
    // Tập thứ Hai, thứ Tư, thứ Sáu, nghỉ các ngày còn lại
    const dow = (START.getDay() + d + 6) % 7;
    if (![0, 2, 4].includes(dow)) continue;
    const now = new Date(START.getTime() + d * DAY);
    const input: PlanInput = {
      history,
      now,
      goal: "base",
      injuries,
      context: { ...DEFAULT_DAILY_CONTEXT, durationMinutes: 20, energy: "normal", ...ctx },
    };
    const plan = planDaily(input);
    days.push({ plan, now });
    // Giả lập đã tập đúng kế hoạch
    const sets: SessionSet[] = plan.items.flatMap((it) =>
      Array.from({ length: it.setsEach }, (_, i) => ({
        exercise: it.exercise,
        setNumber: i + 1,
        targetReps: it.targetReps,
        validReps: it.targetReps,
        totalAttempts: it.targetReps,
        feeling: null,
        faultCounts: {},
      })),
    );
    history.push({
      id: `sim-${d}`,
      startedAt: new Date(now.getTime()).toISOString(),
      endedAt: new Date(now.getTime() + 25 * 60_000).toISOString(),
      goal: "base",
      sets,
    });
  }
  return days;
}

describe("mô phỏng 4 tuần", () => {
  it("không đưa bài không an toàn cho vùng đau đã chọn, và mỗi buổi không lặp bài", () => {
    for (const zones of [["knee"], ["wrist", "lowerBack"]] as InjuryZone[][]) {
      for (const { plan } of runWeeks(4, {}, zones)) {
        const ids = plan.items.map((i) => i.exercise as ExerciseId);
        expect(new Set(ids).size, "bài trùng trong một buổi").toBe(ids.length);
        for (const id of ids) expect(isUnsafeFor(id, zones), `${id} với ${zones.join(",")}`).toBe(false);
      }
    }
  });

  it("không dùng bài cần dụng cụ khi không có dụng cụ", () => {
    for (const { plan } of runWeeks(4, { equipment: "none" }, [])) {
      for (const it of plan.items) expect(needsGear(it.exercise as ExerciseId, "floor"), it.exercise).toBe(false);
    }
  });

  it("trong 4 tuần, thực đơn luyện nhiều bài khác nhau, không lặp một bài mãi", () => {
    const seen = new Set<string>();
    for (const { plan } of runWeeks(4, {}, [])) for (const it of plan.items) seen.add(it.exercise);
    expect(seen.size).toBeGreaterThanOrEqual(12);
    expect(seen.size).toBeLessThanOrEqual(Object.keys(EXERCISES).length);
  });

  it("tổng thời gian mỗi buổi không vượt quá thời gian rảnh quá 5 phút", () => {
    for (const { plan } of runWeeks(4, { durationMinutes: 20 }, [])) {
      expect(plan.totalMinutes).toBeLessThanOrEqual(25);
    }
  });
});
