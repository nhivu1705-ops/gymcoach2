import { describe, expect, it } from "vitest";
import { accuracy, EVAL_CASES, withinRange } from "./food-eval";

describe("bộ ca thử ước lượng calo", () => {
  it("mỗi ca có khoảng hợp lệ và mã duy nhất", () => {
    const ids = new Set(EVAL_CASES.map((c) => c.id));
    expect(ids.size).toBe(EVAL_CASES.length);
    for (const c of EVAL_CASES) expect(c.kcalRange[0]).toBeLessThan(c.kcalRange[1]);
  });

  it("kiểm tra nằm trong khoảng, biên được tính", () => {
    expect(withinRange(146, [146, 244])).toBe(true);
    expect(withinRange(145, [146, 244])).toBe(false);
    expect(withinRange(Number.NaN, [0, 100])).toBe(false);
  });

  it("tính tỉ lệ đúng, không có ca thì null", () => {
    expect(accuracy([])).toBeNull();
    expect(
      accuracy([
        { id: "com-150g", kcal: 195 },
        { id: "trung-ga-1", kcal: 300 },
      ]),
    ).toBe(0.5);
  });
});
