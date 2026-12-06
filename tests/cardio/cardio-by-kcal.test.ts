import { describe, expect, it } from "vitest";
import { minutesForKcal } from "@/lib/cardio/cardio-by-kcal";

describe("minutesForKcal", () => {
  it("đi bộ 3,5 MET, 70 kg, 200 kcal ≈ 49 phút, làm tròn lên 50", () => {
    expect(minutesForKcal("walk", 200, 70)).toBe(50);
  });

  it("chạy bộ đốt nhanh hơn nên ít phút hơn cho cùng số kcal", () => {
    const walk = minutesForKcal("walk", 300, 70)!;
    const run = minutesForKcal("run", 300, 70)!;
    expect(run).toBeLessThan(walk);
  });

  it("làm tròn lên bội 5 phút", () => {
    expect(minutesForKcal("cycle", 100, 70)! % 5).toBe(0);
  });

  it("từ chối số liệu vô lý", () => {
    expect(minutesForKcal("walk", 0, 70)).toBeNull();
    expect(minutesForKcal("walk", 6000, 70)).toBeNull();
    expect(minutesForKcal("walk", 200, 10)).toBeNull();
    expect(minutesForKcal("walk", Number.NaN, 70)).toBeNull();
  });
});
