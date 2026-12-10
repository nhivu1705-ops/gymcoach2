import { describe, expect, it } from "vitest";
import { nearestDuration } from "@/lib/planner/today-plan";

describe("thời lượng theo bảng hỏi", () => {
  it("chọn mức gần nhất trong 10, 20, 30 phút", () => {
    expect(nearestDuration(7)).toBe(10);
    expect(nearestDuration(15)).toBe(20);
    expect(nearestDuration(25)).toBe(30);
    expect(nearestDuration(45)).toBe(30);
  });
});
