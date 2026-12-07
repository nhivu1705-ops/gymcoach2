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
  nameEn: string;
  grams: number;
}

export interface PlannedMeal extends Macro {
  slot: Slot;
  dishId: string;
  dishName: string;
  dishNameEn: string;
  how: string;
  howEn: string;
  scale: number;
  ingredients: PlannedIngredient[];
}

/** Mục tiêu đạm và chất béo (g/ngày). Carb không nhắm riêng: với calo và hai chất kia cố định thì carb tự khớp. */
export interface MacroGoals {
  protein: number;
  fat: number;
}

export interface DayPlan extends Macro {
  targetKcal: number;
  deviationPct: number;
  /** Mục tiêu đã nhắm tới, giữ lại để đổi lẻ một bữa vẫn bám đúng mục tiêu. */
  goals?: MacroGoals;
  meals: PlannedMeal[];
}

/**
 * Độ lệch (tổng sai số tương đối đạm + béo) được chấp nhận so với tổ hợp tốt nhất.
 * Trong nhóm đủ gần, chọn ngẫu nhiên để thực đơn vẫn đa dạng khi đổi hạt giống.
 */
const GOAL_SLACK = 0.1;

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
    return { foodId: i.foodId, name: FOODS[i.foodId].name, nameEn: FOODS[i.foodId].nameEn ?? FOODS[i.foodId].name, grams, ...m };
  });
  const sum = ingredients.reduce(
    (s, i) => ({ kcal: s.kcal + i.kcal, protein: s.protein + i.protein, carbs: s.carbs + i.carbs, fat: s.fat + i.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
  return {
    slot,
    dishId: dish.id,
    dishName: dish.name,
    dishNameEn: dish.nameEn ?? dish.name,
    how: dish.how,
    howEn: dish.howEn ?? dish.how,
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
export function buildSlot(
  slot: Slot,
  targetKcal: number,
  rng: () => number,
  avoid: readonly string[] = [],
  used: readonly string[] = [],
): PlannedMeal {
  const options = slotOptions(slot, targetKcal, avoid).filter((m) => !used.includes(m.dishId));
  const list = options.length ? options : slotOptions(slot, targetKcal, avoid);
  return list[Math.floor(rng() * list.length)];
}

/** Các phương án cho một bữa, khẩu phần đã chỉnh theo calo của bữa. Ưu tiên món chưa xem gần đây. */
export function slotOptions(slot: Slot, targetKcal: number, avoid: readonly string[] = []): PlannedMeal[] {
  const pool = DISHES.filter((d) => d.slot === slot);
  const slotTarget = targetKcal * SLOT_SHARE[slot];
  const needScale = (d: Dish) => slotTarget / Math.max(1, dishKcal(d, 1));
  const scaleOf = (d: Dish) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, needScale(d)));
  // Ưu tiên món có khẩu phần hợp lý cho mức calo này
  const feasible = pool.filter((d) => needScale(d) >= MIN_SCALE && needScale(d) <= MAX_SCALE);
  const basePool = feasible.length ? feasible : pool;
  const fresh = basePool.filter((d) => !avoid.includes(d.id));
  return (fresh.length ? fresh : basePool).map((d) => buildMeal(d, slot, scaleOf(d)));
}

/** Sai số tương đối của tổng đạm và béo so với mục tiêu, cộng lại. */
function macroError(protein: number, fat: number, goals: MacroGoals): number {
  return Math.abs(protein - goals.protein) / Math.max(1, goals.protein) + Math.abs(fat - goals.fat) / Math.max(1, goals.fat);
}

/**
 * Chọn một phương án cho mỗi bữa để tổng đạm và béo của ngày gần mục tiêu nhất.
 * Duyệt mọi tổ hợp (số tổ hợp nhỏ), rồi chọn ngẫu nhiên trong nhóm gần nhất để thực đơn vẫn đa dạng.
 */
export function pickMeals(options: readonly (readonly PlannedMeal[])[], goals: MacroGoals, rng: () => number): PlannedMeal[] {
  const scored: { meals: PlannedMeal[]; err: number }[] = [];
  const walk = (i: number, chosen: PlannedMeal[], protein: number, fat: number) => {
    if (i === options.length) {
      scored.push({ meals: chosen, err: macroError(protein, fat, goals) });
      return;
    }
    for (const m of options[i]) walk(i + 1, [...chosen, m], protein + m.protein, fat + m.fat);
  };
  walk(0, [], 0, 0);
  const best = Math.min(...scored.map((s) => s.err));
  const near = scored.filter((s) => s.err <= best + GOAL_SLACK);
  return near[Math.floor(rng() * near.length)].meals;
}

/** Chọn một món cho mỗi bữa, theo đúng thứ tự Sáng-Trưa-Phụ-Tối. */
export function generateDay(targetKcal: number, rng: () => number, avoid: readonly string[] = [], goals?: MacroGoals): DayPlan {
  let meals: PlannedMeal[];
  if (goals) {
    meals = pickMeals(SLOT_ORDER.map((slot) => slotOptions(slot, targetKcal, avoid)), goals, rng);
  } else {
    const used: string[] = [];
    meals = SLOT_ORDER.map((slot) => {
      const meal = buildSlot(slot, targetKcal, rng, avoid, used);
      used.push(meal.dishId);
      return meal;
    });
  }

  const total = meals.reduce(
    (s, m) => ({ kcal: s.kcal + m.kcal, protein: s.protein + m.protein, carbs: s.carbs + m.carbs, fat: s.fat + m.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
  return {
    ...total,
    targetKcal,
    deviationPct: targetKcal > 0 ? ((total.kcal - targetKcal) / targetKcal) * 100 : 0,
    goals,
    meals,
  };
}

/** Các món trong ngày, dùng cho "Đổi thực đơn khác" để tránh lặp. */
export function dishIdsOf(plan: DayPlan): string[] {
  return plan.meals.map((m) => m.dishId);
}

export { DISHES };
