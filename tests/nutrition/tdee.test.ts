import { describe, expect, it } from "vitest";
import { bmr, computeTargets, tdee, validateProfile, type Profile } from "@/lib/nutrition/tdee";

const base: Profile = { sex: "male", age: 30, heightCm: 175, weightKg: 70, frequency: "3-4", goal: "maintain" };

describe("BMR (Mifflin-St Jeor)", () => {
  it("nam 70 kg, 175 cm, 30 tuổi = 1648.75 kcal", () => {
    expect(bmr(base)).toBeCloseTo(1648.75, 6);
  });
  it("nữ có hằng số −161 thay cho +5", () => {
    expect(bmr({ ...base, sex: "female" })).toBeCloseTo(bmr(base) - 166, 6);
  });
});

describe("TDEE", () => {
  it("nhân hệ số vận động 1.55 cho 3–4 buổi/tuần", () => {
    expect(tdee(base)).toBeCloseTo(1648.75 * 1.55, 6);
  });
  it("tập nhiều hơn thì TDEE cao hơn", () => {
    expect(tdee({ ...base, frequency: "5+" })).toBeGreaterThan(tdee({ ...base, frequency: "1-2" }));
  });
});

describe("mục tiêu calo và macros", () => {
  it("giữ cân: calo bằng TDEE làm tròn đến 10", () => {
    const r = computeTargets(base);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.targets.kcal).toBe(2560);
    expect(r.targets.protein).toBe(126); // 1.8 g/kg
  });

  it("giảm mỡ thấp hơn giữ cân, tăng cơ cao hơn giữ cân", () => {
    const k = (goal: Profile["goal"]) => {
      const r = computeTargets({ ...base, goal });
      if (!r.ok) throw new Error("không hợp lệ");
      return r.targets.kcal;
    };
    expect(k("fatloss")).toBeLessThan(k("maintain"));
    expect(k("muscle")).toBeGreaterThan(k("maintain"));
  });

  it("calo từ macros khớp với tổng calo mục tiêu (sai số do làm tròn gram)", () => {
    for (const goal of ["fatloss", "maintain", "muscle"] as const) {
      const r = computeTargets({ ...base, goal });
      if (!r.ok) throw new Error("không hợp lệ");
      const t = r.targets;
      const fromMacros = t.protein * 4 + t.carbs * 4 + t.fat * 9;
      expect(Math.abs(fromMacros - t.kcal)).toBeLessThan(10);
      expect(t.shares.protein + t.shares.carbs + t.shares.fat).toBeCloseTo(1, 2);
    }
  });

  it("hồ sơ sai thì trả về danh sách lỗi, không tính", () => {
    const r = computeTargets({ ...base, age: 5, weightKg: 500 });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errors.join(" ")).toContain("Tuổi");
    expect(r.errors.join(" ")).toContain("Cân nặng");
  });

  it("validateProfile không báo lỗi với hồ sơ hợp lệ", () => {
    expect(validateProfile(base)).toEqual([]);
  });
});
