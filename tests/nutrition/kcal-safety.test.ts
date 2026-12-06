import { describe, expect, it } from "vitest";
import { computeTargets, kcalFloor, MAX_KCAL_STEP, safeKcalChange } from "@/lib/nutrition/tdee";

describe("sàn calo theo BMR", () => {
  it("giảm mỡ không bao giờ thấp hơn BMR, kể cả khi ít vận động", () => {
    const r = computeTargets({ sex: "female", age: 40, heightCm: 160, weightKg: 75, frequency: "none", goal: "fatloss" });
    if (!r.ok) throw new Error("hồ sơ phải hợp lệ");
    expect(r.targets.kcal).toBeGreaterThanOrEqual(kcalFloor(r.targets.bmr));
  });
});

describe("safeKcalChange", () => {
  it("không xuống dưới BMR", () => {
    expect(safeKcalChange(1400, 1500, 1000)).toEqual({ kcal: 1400, clamped: true });
  });

  it("mỗi lần đổi tối đa 300 kcal, theo cả hai chiều", () => {
    expect(safeKcalChange(1000, 2000, 1000)).toEqual({ kcal: 2000 - MAX_KCAL_STEP, clamped: true });
    expect(safeKcalChange(1000, 2000, 2600)).toEqual({ kcal: 2000 + MAX_KCAL_STEP, clamped: true });
  });

  it("đề xuất trong giới hạn thì giữ nguyên", () => {
    expect(safeKcalChange(1400, 2000, 2200)).toEqual({ kcal: 2200, clamped: false });
  });

  it("làm tròn sàn BMR lên bội 10", () => {
    expect(kcalFloor(1401)).toBe(1410);
    expect(kcalFloor(1400)).toBe(1400);
  });
});
