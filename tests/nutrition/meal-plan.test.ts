import { describe, expect, it } from "vitest";
import { DISHES } from "@/data/dishes";
import { FOODS } from "@/data/foods";
import { dishIdsOf, generateDay, mulberry32, SLOT_ORDER } from "@/lib/nutrition/meal-plan";
import { rerollSlot } from "@/lib/nutrition/plan-tools";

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

describe("bản tiếng Anh của dữ liệu", () => {
  it("mọi món và thực phẩm đều có tên tiếng Anh, mọi món có cách nấu tiếng Anh", () => {
    for (const d of DISHES) {
      expect(d.nameEn, d.id).toBeTruthy();
      expect(d.howEn, d.id).toBeTruthy();
    }
    for (const f of Object.values(FOODS)) expect(f.nameEn, f.id).toBeTruthy();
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

describe("đa dạng thực đơn", () => {
  it("mỗi bữa xuất hiện ít nhất 4 món khác nhau khi đổi hạt giống", () => {
    for (const slot of SLOT_ORDER) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 60; seed++) {
        for (const id of dishIdsOf(generateDay(2000, mulberry32(seed)))) {
          if (DISHES.find((d) => d.id === id)?.slot === slot) seen.add(id);
        }
      }
      expect(seen.size, slot).toBeGreaterThanOrEqual(4);
    }
  });

  it("bữa trưa và bữa tối dùng nhiều loại đạm chính khác nhau", () => {
    const mainProtein = (id: string) => DISHES.find((d) => d.id === id)!.ingredients[0].foodId;
    for (const slot of ["lunch", "dinner"] as const) {
      const proteins = new Set<string>();
      for (let seed = 1; seed <= 60; seed++) {
        for (const id of dishIdsOf(generateDay(2000, mulberry32(seed)))) {
          if (DISHES.find((d) => d.id === id)?.slot === slot) proteins.add(mainProtein(id));
        }
      }
      expect(proteins.size, slot).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("bám mục tiêu đạm và béo", () => {
  // Mục tiêu calo, đạm, béo tương ứng với người tập ở nhiều mức khác nhau.
  const cases = [
    { kcal: 1800, protein: 110, fat: 54 },
    { kcal: 2470, protein: 117, fat: 74 },
    { kcal: 1500, protein: 90, fat: 45 },
    { kcal: 2900, protein: 150, fat: 85 },
  ];

  it("tổng đạm và béo trong ngày sát mục tiêu, và calo vẫn bám mục tiêu", () => {
    for (const { kcal, protein, fat } of cases) {
      let proteinOk = 0;
      let fatOk = 0;
      const seeds = 60;
      for (let seed = 1; seed <= seeds; seed++) {
        const day = generateDay(kcal, mulberry32(seed), [], { protein, fat });
        expect(Math.abs(day.deviationPct), `kcal ${kcal}, seed ${seed}`).toBeLessThan(8);
        if (Math.abs(day.protein - protein) / protein <= 0.15) proteinOk++;
        if (Math.abs(day.fat - fat) / fat <= 0.2) fatOk++;
      }
      expect(proteinOk / seeds, `protein ${protein} at kcal ${kcal}`).toBeGreaterThanOrEqual(0.7);
      expect(fatOk / seeds, `fat ${fat} at kcal ${kcal}`).toBeGreaterThanOrEqual(0.7);
    }
  });

  it("giữ mục tiêu khi đổi lẻ một bữa", () => {
    const goals = { protein: 117, fat: 74 };
    const day = generateDay(2470, mulberry32(5), [], goals);
    expect(day.goals).toEqual(goals);
    const next = rerollSlot(day, "dinner", 9);
    expect(next.goals).toEqual(goals);
  });

  it("không đặt mục tiêu thì hành vi cũ không đổi", () => {
    const a = generateDay(2200, mulberry32(42));
    expect(a.goals).toBeUndefined();
  });
});
