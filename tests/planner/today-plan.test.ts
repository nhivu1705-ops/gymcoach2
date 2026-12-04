import { describe, expect, it } from "vitest";
import { buildTodayPlan, DAILY_VARIANT_KEY, GOAL_KEY, loadTodayInputs, todayPlanSummary } from "@/lib/planner/today-plan";
import { DAILY_CONTEXT_KEY, saveDailyOverrides } from "@/lib/planner/daily-context";
import { ONBOARDING_KEY, DEFAULT_ONBOARDING } from "@/lib/onboarding/onboarding";
import { HISTORY_KEY } from "@/lib/progress/history";
import { INJURY_KEY } from "@/lib/session/injury";
import type { StorageLike } from "@/lib/storage";
import type { TodayInputs } from "@/lib/planner/today-plan";

const NOW = new Date(2026, 11, 4, 9, 0);
const DAY = "2026-12-04";

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

const base: TodayInputs = {
  history: [],
  injuries: [],
  onboarding: null,
  goal: "base",
  overrides: {},
  variant: { date: "", n: 0 },
};

describe("buổi tập hôm nay dùng chung", () => {
  it("cùng đầu vào thì cho cùng kết quả ở mọi nơi gọi", () => {
    const a = buildTodayPlan(base, NOW, DAY);
    const b = buildTodayPlan({ ...base }, NOW, DAY);
    expect(a.plan.items).toEqual(b.plan.items);
    expect(a.plan.focusLabel).toBe(b.plan.focusLabel);
  });

  it("bảng hỏi chỉ có thảm thì buổi không có bài cần tạ", () => {
    const { plan, context } = buildTodayPlan({ ...base, onboarding: { ...DEFAULT_ONBOARDING, equipment: "floor" }, overrides: { focusOverride: "full" } }, NOW, DAY);
    expect(context.equipment).toBe("none");
    expect(plan.items.some((it) => ["bicep-curl", "overhead-press", "lateral-raise"].includes(it.exercise))).toBe(false);
  });

  it("người dùng đã chọn dụng cụ thì lựa chọn đó thắng bảng hỏi", () => {
    const { context } = buildTodayPlan({ ...base, onboarding: { ...DEFAULT_ONBOARDING, equipment: "floor" }, overrides: { equipment: "dumbbell" } }, NOW, DAY);
    expect(context.equipment).toBe("dumbbell");
  });

  it("đổi gợi ý trong ngày làm đổi tổ hợp bài, sang ngày mới thì về ban đầu", () => {
    const first = buildTodayPlan({ ...base, overrides: { focusOverride: "lower", durationMinutes: 10 } }, NOW, DAY);
    const shuffled = buildTodayPlan({ ...base, overrides: { focusOverride: "lower", durationMinutes: 10 }, variant: { date: DAY, n: 1 } }, NOW, DAY);
    const nextDay = buildTodayPlan({ ...base, overrides: { focusOverride: "lower", durationMinutes: 10 }, variant: { date: DAY, n: 1 } }, NOW, "2026-12-05");
    expect(shuffled.plan.items[0].exercise).not.toBe(first.plan.items[0].exercise);
    expect(nextDay.plan.items).toEqual(first.plan.items);
  });

  it("tóm tắt cho chat có tên trọng tâm, danh sách bài và số phút", () => {
    const { plan } = buildTodayPlan(base, NOW, DAY);
    const text = todayPlanSummary(plan);
    expect(text.startsWith(plan.focusLabel)).toBe(true);
    expect(text).toContain("phút");
    expect(text).toContain(plan.items[0].exercise === "squat" ? "Squat" : "");
  });
});

describe("đọc đầu vào từ bộ nhớ", () => {
  it("gom đủ lịch sử, vùng đau, mục tiêu, lựa chọn và biến thể", () => {
    const store = memory();
    store.setItem(HISTORY_KEY, "[]");
    store.setItem(INJURY_KEY, JSON.stringify(["knee"]));
    store.setItem(GOAL_KEY, JSON.stringify("muscle"));
    saveDailyOverrides({ energy: "high" }, store);
    store.setItem(DAILY_VARIANT_KEY, JSON.stringify({ date: DAY, n: 3 }));
    // Hồ sơ hợp lệ cần có tên; DEFAULT_ONBOARDING có tên rỗng nên bị từ chối, đúng như app
    store.setItem(ONBOARDING_KEY, JSON.stringify({ ...DEFAULT_ONBOARDING, name: "An", equipment: "floor" }));

    const inputs = loadTodayInputs(store);
    expect(inputs.injuries).toEqual(["knee"]);
    expect(inputs.goal).toBe("muscle");
    expect(inputs.overrides).toEqual({ energy: "high" });
    expect(inputs.variant).toEqual({ date: DAY, n: 3 });
    expect(inputs.onboarding?.equipment).toBe(DEFAULT_ONBOARDING.equipment);
    expect(store.data.get(DAILY_CONTEXT_KEY)).toBeDefined();
  });

  it("dữ liệu hỏng thì dùng mặc định, không ném lỗi", () => {
    const store = memory();
    store.setItem(HISTORY_KEY, "{hỏng");
    store.setItem(GOAL_KEY, JSON.stringify("unknown-goal"));
    const inputs = loadTodayInputs(store);
    expect(inputs.history).toEqual([]);
    expect(inputs.goal).toBe("base");
  });
});
