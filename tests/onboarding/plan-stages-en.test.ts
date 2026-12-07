import { describe, expect, it } from "vitest";
import { planStages } from "@/lib/onboarding/plan-stages";

import type { Onboarding } from "@/lib/onboarding/onboarding";

const base: Pick<Onboarding, "goal" | "daysPerWeek" | "equipment" | "injuries"> = {
  goal: "base",
  daysPerWeek: 4,
  equipment: "gym",
  injuries: [],
};

describe("planStages bản tiếng Anh", () => {
  it("giữ cùng số dòng và nội dung như bản tiếng Việt", () => {
    const en = planStages(base, "en");
    expect(en).toHaveLength(planStages(base).length);
    expect(en[1]).toBe("Schedule: 4 sessions a week");
    expect(en[2]).toBe("Equipment: Gym");
  });

  it("liệt kê vùng cần tránh bằng tiếng Anh", () => {
    const line = planStages({ ...base, injuries: ["knee", "wrist"] }, "en").join("\n");
    expect(line).toContain("Avoid loading: knee pain, wrist pain");
    expect(planStages({ ...base, injuries: [] }, "en").join("\n")).toContain("No areas to avoid");
  });

  it("mặc định vẫn là tiếng Việt", () => {
    expect(planStages(base)[1]).toBe("Lịch: 4 buổi mỗi tuần");
  });
});
