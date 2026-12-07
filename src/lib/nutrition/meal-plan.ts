// Sinh thực đơn 1 ngày khớp mức calo mục tiêu. Hàm thuần: truyền rng để test được và đổi được thực đơn.
import { DISHES, type Dish } from "@/data/dishes";
import { FOODS } from "@/data/foods";

export type Slot = "breakfast" | "lunch" | "snack" | "dinner";

export const SLOT_ORDER: readonly Slot[] = ["breakfast", "lunch", "snack", "dinner"];
export const SLOT_LABEL: Record<Slot, string> = { breakfast: "Sáng", lunch: "Trưa", snack: "Chiều/Phụ", dinner: "Tối" };
/** Tỉ lệ calo của từng bữa trong ngày. */
export const SLOT_SHARE: Record<Slot, number> = { breakfast: 0.25, lunch: 0.35, snack: 0.1, dinner: 0.3 };

// Khoảng điều chỉnh khẩu phần, tránh món quá nhỏ hoặc quá to
export const MIN_SCALE = 0.5;
export const MAX_SCALE = 2.5;

/** Bộ sinh số giả ngẫu nhiên có hạt giống (mulberry32): cùng hạt giống thì cùng kết quả. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Macro {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface PlannedIngredient extends Macro {
  foodId: string;
  name: string;
  grams: number;
}

export interface PlannedMeal extends Macro {
  slot: Slot;
  dishId: string;
  dishName: string;
  how: string;
  scale: number;
  ingredients: PlannedIngredient[];
}

export interface DayPlan extends Macro {
  targetKcal: number;
  deviationPct: number;
  meals: PlannedMeal[];
}

function ingredientMacro(foodId: string, grams: number): Macro {
  const f = FOODS[foodId];
  const k = grams / 100;
  return {
    kcal: f.kcal * k,
    protein: f.protein * k,
    carbs: f.carbs * k,
    fat: f.fat * k,
  };
}

/** Làm tròn khối lượng đến 5 g để người dùng dễ cân. */
const roundGrams = (g: number) => Math.max(5, Math.round(g / 5) * 5);

export function dishKcal(dish: Dish, scale = 1): number {
  return dish.ingredients.reduce((s, i) => s + ingredientMacro(i.foodId, i.grams * scale).kcal, 0);
}

/** Khẩu phần gợi ý để món này đạt đúng phần calo của bữa, nằm trong khoảng cho phép. */
export function suggestedScale(dish: Dish, slot: Slot, targetKcal: number): number {
  const scale = (targetKcal * SLOT_SHARE[slot]) / Math.max(1, dishKcal(dish, 1));
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

export function buildMeal(dish: Dish, slot: Slot, scale: number): PlannedMeal {
  const ingredients: PlannedIngredient[] = dish.ingredients.map((i) => {
    const grams = roundGrams(i.grams * scale);
    const m = ingredientMacro(i.foodId, grams);
    return { foodId: i.foodId, name: FOODS[i.foodId].name, grams, ...m };
  });
  const sum = ingredients.reduce(
    (s, i) => ({ kcal: s.kcal + i.kcal, protein: s.protein + i.protein, carbs: s.carbs + i.carbs, fat: s.fat + i.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
  return {
    slot,
    dishId: dish.id,
    dishName: dish.name,
    how: dish.how,
    scale,
    ingredients,
    kcal: Math.round(sum.kcal),
    protein: Math.round(sum.protein),
    carbs: Math.round(sum.carbs),
    fat: Math.round(sum.fat),
  };
}

/**
 * Chọn một món cho mỗi bữa, điều chỉnh khẩu phần theo tỉ lệ calo của bữa đó.
 * avoid: các món vừa xem, cố gắng không lặp lại (nếu còn lựa chọn).
 */
/** Chọn một món cho một bữa, điều chỉnh khẩu phần theo tỉ lệ calo của bữa đó. */
export function buildSlot(
  slot: Slot,
  targetKcal: number,
  rng: () => number,
  avoid: readonly string[] = [],
  used: readonly string[] = [],
): PlannedMeal {
  const pool = DISHES.filter((d) => d.slot === slot && !used.includes(d.id));
  const basePool0 = pool.length ? pool : DISHES.filter((d) => d.slot === slot);
  const slotTarget = targetKcal * SLOT_SHARE[slot];
  const needScale = (d: Dish) => slotTarget / Math.max(1, dishKcal(d, 1));
  const inRange = (d: Dish) => {
    const k = needScale(d);
    return k >= MIN_SCALE && k <= MAX_SCALE;
  };
  // Ưu tiên món có khẩu phần hợp lý cho mức calo này, và món chưa xem gần đây
  const feasible = basePool0.filter(inRange);
  const basePool = feasible.length ? feasible : basePool0;
  const fresh = basePool.filter((d) => !avoid.includes(d.id));
  const candidates = fresh.length ? fresh : basePool;
  const dish = candidates[Math.floor(rng() * candidates.length)] ?? basePool0[0];
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, needScale(dish)));
  return buildMeal(dish, slot, scale);
}

/** Chọn một món cho mỗi bữa, theo đúng thứ tự Sáng-Trưa-Phụ-Tối. */
export function generateDay(targetKcal: number, rng: () => number, avoid: readonly string[] = []): DayPlan {
  const used: string[] = [];
  const meals: PlannedMeal[] = SLOT_ORDER.map((slot) => {
    const meal = buildSlot(slot, targetKcal, rng, avoid, used);
    used.push(meal.dishId);
    return meal;
  });

  const total = meals.reduce(
    (s, m) => ({ kcal: s.kcal + m.kcal, protein: s.protein + m.protein, carbs: s.carbs + m.carbs, fat: s.fat + m.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
  return {
    ...total,
    targetKcal,
    deviationPct: targetKcal > 0 ? ((total.kcal - targetKcal) / targetKcal) * 100 : 0,
    meals,
  };
}

/** Các món trong ngày, dùng cho "Đổi thực đơn khác" để tránh lặp. */
export function dishIdsOf(plan: DayPlan): string[] {
  return plan.meals.map((m) => m.dishId);
}

export { DISHES };
