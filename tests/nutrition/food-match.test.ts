import { describe, expect, it } from "vitest";
import { FOODS } from "@/data/foods";
import { matchFood, normalizeName, reconcileItems, rescaleItem, totalOf } from "@/lib/nutrition/food-match";
import type { FoodItem } from "@/lib/nutrition/food";

const item = (name: string, grams: number, kcal: number): FoodItem => ({ name, grams, kcal, protein: 10, carbs: 5, fat: 2 });

describe("normalizeName", () => {
  it("bỏ dấu, đổi đ, viết thường", () => {
    expect(normalizeName("Ức Gà Áp Chảo")).toBe("uc ga ap chao");
    expect(normalizeName("Đậu hũ")).toBe("dau hu");
  });
});

describe("matchFood", () => {
  it("khớp món có dấu và không dấu", () => {
    expect(matchFood("ức gà áp chảo")?.id).toBe("chicken");
    expect(matchFood("uc ga")?.id).toBe("chicken");
    expect(matchFood("Trứng luộc")?.id).toBe("egg");
  });

  it("từ khoá dài hơn được ưu tiên: trứng gà không bị nhầm thành gà", () => {
    expect(matchFood("trứng gà ốp la")?.id).toBe("egg");
  });

  it("khớp theo từ, không khớp chuỗi con: 'gan' không phải 'gà'", () => {
    expect(matchFood("gan heo")).toBeNull();
    expect(matchFood("bánh cuốn")).toBeNull();
  });
});

describe("reconcileItems", () => {
  it("món khớp bảng được tính lại theo khối lượng, món không khớp giữ ước lượng AI", () => {
    const out = reconcileItems([item("Ức gà", 200, 999), item("Bánh cuốn", 150, 195)]);
    expect(out[0].source).toBe("table");
    expect(out[0].kcal).toBe(Math.round(FOODS.chicken.kcal * 2));
    expect(out[1]).toMatchObject({ source: "ai", kcal: 195 });
  });

  it("món có khối lượng bằng 0 không tính lại được, giữ ước lượng AI", () => {
    const out = reconcileItems([item("Ức gà", 0, 50)]);
    expect(out[0]).toMatchObject({ source: "ai", kcal: 50 });
  });
});

describe("rescaleItem và totalOf", () => {
  it("đổi khối lượng giữ đúng tỉ lệ so với ước lượng cũ", () => {
    const [base] = reconcileItems([item("Ức gà", 100, 0)]);
    const doubled = rescaleItem(base, 200);
    expect(doubled.kcal).toBe(base.kcal * 2);
    expect(doubled.grams).toBe(200);
  });

  it("khối lượng không hợp lệ thì không đổi", () => {
    const [base] = reconcileItems([item("Ức gà", 100, 0)]);
    expect(rescaleItem(base, 0)).toBe(base);
    expect(rescaleItem(base, Number.NaN)).toBe(base);
  });

  it("tổng là tổng các thành phần", () => {
    expect(totalOf([item("a", 1, 100), item("b", 1, 50)]).kcal).toBe(150);
  });
});
