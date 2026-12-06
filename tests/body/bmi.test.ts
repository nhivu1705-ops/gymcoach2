import { describe, expect, it } from "vitest";
import { bmiCategory, bmiOf, suggestsLowImpact } from "@/lib/body/bmi";

describe("bmiOf", () => {
  it("computes BMI rounded to one decimal", () => {
    expect(bmiOf(70, 175)).toBe(22.9);
    expect(bmiOf(55, 160)).toBe(21.5);
  });

  it("rejects implausible height or weight", () => {
    expect(bmiOf(70, 90)).toBeNull();
    expect(bmiOf(70, 260)).toBeNull();
    expect(bmiOf(20, 170)).toBeNull();
    expect(bmiOf(NaN, 170)).toBeNull();
  });
});

describe("bmiCategory", () => {
  it("uses WHO cut-offs", () => {
    expect(bmiCategory(18.4)).toBe("under");
    expect(bmiCategory(18.5)).toBe("normal");
    expect(bmiCategory(24.9)).toBe("normal");
    expect(bmiCategory(25)).toBe("over");
    expect(bmiCategory(29.9)).toBe("over");
    expect(bmiCategory(30)).toBe("obese");
  });

  it("suggests low-impact work only from overweight upward", () => {
    expect(suggestsLowImpact("under")).toBe(false);
    expect(suggestsLowImpact("normal")).toBe(false);
    expect(suggestsLowImpact("over")).toBe(true);
    expect(suggestsLowImpact("obese")).toBe(true);
  });
});
