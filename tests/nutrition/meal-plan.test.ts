import { describe, expect, it } from "vitest";
import { DISHES } from "@/data/dishes";
import { FOODS } from "@/data/foods";
import { dishIdsOf, generateDay, mulberry32, SLOT_ORDER } from "@/lib/nutrition/meal-plan";

describe("dữ liệu món ăn", () => {
  it("mọi nguyên liệu đều có trong bảng thực phẩm", () => {
    for (const d of DISHES) for (const i of d.ingredients) expect(FOODS[i.foodId], `${d.id}:${i.foodId}`).toBeDefined();
  });

  it("mỗi bữa có ít nhất 2 món để đổi thực đơn", () => {
    for (const slot of SLOT_ORDER) expect(DISHES.filter((d) => d.slot === slot).length, slot).toBeGreaterThanOrEqual(2);
  });

  it("khẩu phần chuẩn của mỗi món nằm trong khoảng hợp lý (100–700 kcal)", () => {
    for (const d of DISHES) {
      const kcal = d.ingredients.reduce((s, i) => s + (FOODS[i.foodId].kcal * i.grams) / 100, 0);
      expect(kcal, d.id).toBeGreaterThan(100);
      expect(kcal, d.id).toBeLessThan(700);
    }
  });
});

describe("generateDay", () => {
  it("cho mỗi bữa đúng một món, theo đúng thứ tự Sáng-Trưa-Phụ-Tối", () => {
    const day = generateDay(2000, mulberry32(7));
    expect(day.meals.map((m) => m.slot)).toEqual(["breakfast", "lunch", "snack", "dinner"]);
  });

  it("tổng calo bám sát mục tiêu trong khoảng từ 1400 đến 3000 kcal (±8%)", () => {
    for (const target of [1400, 1800, 2000, 2400, 2800, 3000]) {
      for (let seed = 1; seed <= 30; seed++) {
        const day = generateDay(target, mulberry32(seed));
        expect(Math.abs(day.deviationPct), `target ${target}, seed ${seed}`).toBeLessThan(8);
      }
    }
  });

  it("hạt giống giống nhau thì cho cùng một thực đơn", () => {
    const a = generateDay(2200, mulberry32(42));
    const b = generateDay(2200, mulberry32(42));
    expect(a).toEqual(b);
  });

  it("tránh các món trong danh sách avoid khi còn lựa chọn khác", () => {
    const first = generateDay(2000, mulberry32(3));
    const avoid = dishIdsOf(first);
    for (let seed = 1; seed <= 20; seed++) {
      const next = generateDay(2000, mulberry32(seed), avoid);
      for (const id of dishIdsOf(next)) expect(avoid.includes(id), `seed ${seed}`).toBe(false);
    }
  });

  it("nguyên liệu và macros trong bữa cộng lại đúng tổng ngày", () => {
    const day = generateDay(2000, mulberry32(11));
    const sum = day.meals.reduce((s, m) => s + m.kcal, 0);
    expect(Math.abs(sum - day.kcal)).toBeLessThanOrEqual(4);
    for (const m of day.meals) {
      const ing = m.ingredients.reduce((s, i) => s + i.kcal, 0);
      expect(Math.abs(ing - m.kcal)).toBeLessThanOrEqual(4);
      for (const i of m.ingredients) expect(i.grams % 5).toBe(0);
    }
  });
});
