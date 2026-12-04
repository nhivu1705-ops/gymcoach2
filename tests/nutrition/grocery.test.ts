import { describe, expect, it } from "vitest";
import { formatAmount, groceryList, weekPlans } from "@/lib/nutrition/grocery";

describe("đổi đơn vị khi mua", () => {
  it("trứng đổi sang số quả, khối lượng lớn đổi sang kg", () => {
    expect(formatAmount("egg", 500)).toBe("10 quả");
    expect(formatAmount("chicken", 1200)).toBe("1.2 kg");
    expect(formatAmount("chicken", 350)).toBe("350 g");
  });
});

describe("danh sách đi chợ", () => {
  it("cộng dồn các ngày, không có mục trùng tên thực phẩm", () => {
    const plans = weekPlans(2200, 3, 5);
    const list = groceryList(plans);
    const ids = list.map((i) => i.foodId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(list.length).toBeGreaterThan(0);
  });
  it("tổng gam của một thực phẩm bằng tổng qua các ngày", () => {
    const plans = weekPlans(2200, 2, 9);
    const perDay = plans.map((p) => p.meals.flatMap((m) => m.ingredients).filter((i) => i.foodId === plans[0].meals[0].ingredients[0].foodId));
    const id = plans[0].meals[0].ingredients[0].foodId;
    const expected = plans.flatMap((p) => p.meals.flatMap((m) => m.ingredients)).filter((i) => i.foodId === id).reduce((s, i) => s + i.grams, 0);
    const item = groceryList(plans).find((i) => i.foodId === id)!;
    expect(item.grams).toBe(Math.round(expected));
    expect(perDay.length).toBe(2);
  });
  it("kết quả ổn định với cùng mục tiêu và hạt giống", () => {
    expect(groceryList(weekPlans(2000, 3, 1))).toEqual(groceryList(weekPlans(2000, 3, 1)));
  });
});
