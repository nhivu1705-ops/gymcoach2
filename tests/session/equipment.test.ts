import { describe, expect, it } from "vitest";
import { adjustForEquipment, needsGear } from "@/lib/session/equipment";

describe("dụng cụ", () => {
  it("chỉ có thảm thì bài cần tạ bị đánh dấu, bài không cần thì không", () => {
    expect(needsGear("bicep-curl", "floor")).toBe(true);
    expect(needsGear("squat", "floor")).toBe(false);
  });
  it("có tạ hoặc phòng gym thì không giới hạn bài nào", () => {
    expect(needsGear("bicep-curl", "dumbbell")).toBe(false);
    expect(needsGear("bicep-curl", "gym")).toBe(false);
  });
  it("thay bài cần tạ bằng bài không cần dụng cụ, không trùng bài đã có", () => {
    const r = adjustForEquipment(["bicep-curl", "squat"], "floor");
    expect(r.exercises).toHaveLength(2);
    expect(r.exercises[1]).toBe("squat");
    expect(r.exercises[0]).not.toBe("bicep-curl");
    expect(needsGear(r.exercises[0], "floor")).toBe(false);
    expect(new Set(r.exercises).size).toBe(r.exercises.length);
    expect(r.adjustments).toEqual([{ from: "bicep-curl", to: r.exercises[0] }]);
  });
  it("không đổi gì khi có dụng cụ", () => {
    const plan = ["bicep-curl", "squat"] as const;
    expect(adjustForEquipment(plan, "dumbbell")).toEqual({ exercises: ["bicep-curl", "squat"], adjustments: [] });
  });
});
