import { describe, expect, it } from "vitest";
import { generateDay, mulberry32 } from "@/lib/nutrition/meal-plan";
import {
  eatenProgress,
  favoriteFrom,
  isFavoriteList,
  loadEaten,
  planFromFavorite,
  rerollSlot,
  toggleEaten,
  totalsOf,
} from "@/lib/nutrition/plan-tools";
import type { StorageLike } from "@/lib/storage";

function memory(): StorageLike {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe("đổi lẻ một bữa", () => {
  it("chỉ thay đúng bữa được chọn, các bữa khác giữ nguyên", () => {
    const plan = generateDay(2200, mulberry32(7));
    const next = rerollSlot(plan, "lunch", 99);
    expect(next.meals.find((m) => m.slot === "breakfast")).toEqual(plan.meals.find((m) => m.slot === "breakfast"));
    expect(next.meals.find((m) => m.slot === "dinner")).toEqual(plan.meals.find((m) => m.slot === "dinner"));
  });
  it("món mới khác món cũ khi còn lựa chọn, và tổng calo được tính lại", () => {
    const plan = generateDay(2200, mulberry32(7));
    const oldLunch = plan.meals.find((m) => m.slot === "lunch")!.dishId;
    const next = rerollSlot(plan, "lunch", 12345);
    expect(next.meals.find((m) => m.slot === "lunch")!.dishId).not.toBe(oldLunch);
    expect(next.kcal).toBe(totalsOf(next.meals).kcal);
  });
});

describe("tick đã ăn", () => {
  it("bật, tắt và tính tiến độ calo thực tế", () => {
    const store = memory();
    toggleEaten("2026-12-03", "breakfast", store);
    toggleEaten("2026-12-03", "lunch", store);
    expect(loadEaten("2026-12-03", store)).toEqual(["breakfast", "lunch"]);
    toggleEaten("2026-12-03", "breakfast", store);
    expect(loadEaten("2026-12-03", store)).toEqual(["lunch"]);
  });
  it("sang ngày mới thì danh sách đã ăn trống", () => {
    const store = memory();
    toggleEaten("2026-12-03", "dinner", store);
    expect(loadEaten("2026-12-04", store)).toEqual([]);
  });
  it("tiến độ cộng calo của đúng các bữa đã tick", () => {
    const plan = generateDay(2000, mulberry32(3));
    const p = eatenProgress(plan.meals, ["breakfast", "dinner"]);
    const expected = plan.meals.filter((m) => m.slot === "breakfast" || m.slot === "dinner").reduce((s, m) => s + m.kcal, 0);
    expect(p.eatenKcal).toBe(expected);
    expect(p.doneCount).toBe(2);
    expect(p.planKcal).toBe(plan.kcal);
  });
});

describe("thực đơn yêu thích", () => {
  it("lưu và dựng lại đúng thực đơn", () => {
    const plan = generateDay(2000, mulberry32(21));
    const fav = favoriteFrom(plan, "Thực đơn tuần", "f1");
    expect(isFavoriteList([fav])).toBe(true);
    const rebuilt = planFromFavorite(fav, 2000);
    expect(rebuilt.kcal).toBe(plan.kcal);
    expect(rebuilt.meals.map((m) => m.dishId)).toEqual(plan.meals.map((m) => m.dishId));
  });
  it("dữ liệu yêu thích có món không tồn tại bị loại", () => {
    expect(isFavoriteList([{ id: "x", name: "y", items: [{ slot: "lunch", dishId: "khong-co", scale: 1 }] }])).toBe(false);
  });
});
