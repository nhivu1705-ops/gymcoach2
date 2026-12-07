import { describe, expect, it } from "vitest";
import { DISHES } from "@/data/dishes";
import { generateDay, MAX_SCALE, MIN_SCALE, mulberry32, suggestedScale } from "@/lib/nutrition/meal-plan";
import { setSlotDish, setSlotScale } from "@/lib/nutrition/plan-tools";

const plan = generateDay(2000, mulberry32(7));

describe("chỉnh thủ công thực đơn", () => {
  it("chọn món khác cho một bữa, các bữa khác giữ nguyên", () => {
    const target = DISHES.find((d) => d.slot === "lunch" && d.id !== plan.meals.find((m) => m.slot === "lunch")?.dishId)!;
    const next = setSlotDish(plan, "lunch", target.id);
    expect(next.meals.find((m) => m.slot === "lunch")?.dishId).toBe(target.id);
    expect(next.meals.filter((m) => m.slot !== "lunch")).toEqual(plan.meals.filter((m) => m.slot !== "lunch"));
  });
  it("món không đúng bữa bị bỏ qua", () => {
    const dinnerDish = DISHES.find((d) => d.slot === "dinner")!;
    expect(setSlotDish(plan, "breakfast", dinnerDish.id)).toBe(plan);
    expect(setSlotDish(plan, "breakfast", "khong-co")).toBe(plan);
  });
  it("tổng calo được tính lại sau khi đổi", () => {
    const next = setSlotScale(plan, "dinner", 2);
    const sum = next.meals.reduce((s, m) => s + m.kcal, 0);
    expect(next.kcal).toBe(sum);
  });
  it("khẩu phần tăng thì calo của bữa tăng, và bị kẹp trong khoảng cho phép", () => {
    const at = (scale: number) => setSlotScale(plan, "dinner", scale).meals.find((m) => m.slot === "dinner")!;
    expect(at(2).kcal).toBeGreaterThan(at(1).kcal);
    expect(setSlotScale(plan, "dinner", 99).meals.find((m) => m.slot === "dinner")!.scale).toBe(MAX_SCALE);
    expect(setSlotScale(plan, "dinner", 0).meals.find((m) => m.slot === "dinner")!.scale).toBe(MIN_SCALE);
  });
  it("khẩu phần gợi ý nằm trong khoảng cho phép", () => {
    for (const d of DISHES) {
      const s = suggestedScale(d, d.slot, 2000);
      expect(s).toBeGreaterThanOrEqual(MIN_SCALE);
      expect(s).toBeLessThanOrEqual(MAX_SCALE);
    }
  });
});
