import { describe, expect, it } from "vitest";
import { buildTodayPlan, type TodayInputs } from "@/lib/planner/today-plan";
import { needsGear } from "@/lib/session/equipment";
import type { ExerciseId } from "@/lib/pose/exercises";
import type { TempChange } from "@/lib/session/temporary";

const NOW = new Date(2026, 11, 8, 9, 0);
const DAY = "2026-12-08";
const trip: TempChange = { kind: "travel", start: "2026-12-07", end: "2026-12-09" };

const base: TodayInputs = {
  history: [],
  injuries: [],
  onboarding: null,
  goal: "base",
  overrides: {},
  variant: { date: DAY, n: 0 },
};

describe("đi công tác đổi lịch sang bài không dụng cụ", () => {
  it("trong khoảng công tác, lịch không có bài cần dụng cụ", () => {
    const { plan, context, travelToday } = buildTodayPlan({ ...base, tempChanges: [trip] }, NOW, DAY);
    expect(travelToday).toBe(true);
    expect(context.equipment).toBe("none");
    for (const it of plan.items) expect(needsGear(it.exercise as ExerciseId, "floor"), it.exercise).toBe(false);
  });

  it("ngoài khoảng công tác thì giữ lựa chọn thường", () => {
    const after = buildTodayPlan({ ...base, tempChanges: [trip] }, NOW, "2026-12-12");
    expect(after.travelToday).toBe(false);
    const none = buildTodayPlan(base, NOW, DAY);
    expect(none.travelToday).toBe(false);
  });

  it("ốm hoặc giảm tải không đổi dụng cụ", () => {
    const illness: TempChange = { kind: "illness", start: "2026-12-07", end: "2026-12-09" };
    const r = buildTodayPlan({ ...base, tempChanges: [illness] }, NOW, DAY);
    expect(r.travelToday).toBe(false);
    expect(r.context.equipment).toBe(buildTodayPlan(base, NOW, DAY).context.equipment);
  });
});
