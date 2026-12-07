import { describe, expect, it } from "vitest";
import { BUILD_SHAPE, DREAM_OPTIONS } from "@/lib/onboarding/dream";
import { GOALS } from "@/lib/session/plan";

describe("vóc dáng mơ ước", () => {
  it("mỗi mục tiêu có đúng một hình minh họa, không thiếu và không trùng", () => {
    const goals = DREAM_OPTIONS.map((o) => o.goal).sort();
    expect(goals).toEqual((Object.keys(GOALS) as string[]).sort());
    expect(new Set(DREAM_OPTIONS.map((o) => o.build)).size).toBe(DREAM_OPTIONS.length);
  });

  it("hình càng vạm vỡ thì vai, tay và chân càng rộng", () => {
    const lean = BUILD_SHAPE.lean;
    const toned = BUILD_SHAPE.toned;
    const strong = BUILD_SHAPE.strong;
    expect(lean.shoulder).toBeLessThan(toned.shoulder);
    expect(toned.shoulder).toBeLessThan(strong.shoulder);
    expect(lean.arm).toBeLessThan(toned.arm);
    expect(toned.arm).toBeLessThan(strong.arm);
    expect(lean.leg).toBeLessThan(strong.leg);
  });

  it("eo luôn hẹp hơn vai, để hình có dáng người", () => {
    for (const b of Object.values(BUILD_SHAPE)) expect(b.waist).toBeLessThan(b.shoulder);
  });
});
