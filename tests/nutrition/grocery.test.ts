import { describe, expect, it } from "vitest";
import { addManualItem, formatAmount, groceryList, removeManualItem, weekPlans } from "@/lib/nutrition/grocery";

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

describe("thêm và xoá món tự nhập", () => {
  it("thêm món, bỏ khoảng trắng thừa, không đổi mảng gốc", () => {
    const base = [{ id: "a", name: "Sữa", amount: "1 hộp" }];
    const next = addManualItem(base, "  Sữa chua  ", " 2 hộp ", "b");
    expect(next).toEqual([{ id: "a", name: "Sữa", amount: "1 hộp" }, { id: "b", name: "Sữa chua", amount: "2 hộp" }]);
    expect(base).toHaveLength(1);
  });
  it("tên trống hoặc toàn khoảng trắng không thêm gì", () => {
    expect(addManualItem([], "   ", "2 gói", "x")).toEqual([]);
  });
  it("món không ghi số lượng vẫn được thêm, số lượng để trống", () => {
    expect(addManualItem([], "Muối", "", "x")).toEqual([{ id: "x", name: "Muối", amount: "" }]);
  });
  it("xoá đúng món theo id", () => {
    const list = [{ id: "a", name: "A", amount: "" }, { id: "b", name: "B", amount: "" }];
    expect(removeManualItem(list, "a")).toEqual([{ id: "b", name: "B", amount: "" }]);
  });
});
