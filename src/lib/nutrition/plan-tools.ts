// Công cụ thực đơn: đổi lẻ một bữa, tổng calo, yêu thích, tick "đã ăn" theo ngày. Hàm thuần.
import { DISHES } from "@/data/dishes";
import { buildMeal, buildSlot, type DayPlan, MAX_SCALE, type Macro, MIN_SCALE, mulberry32, pickMeals, type PlannedMeal, type Slot, SLOT_ORDER, slotOptions, suggestedScale } from "./meal-plan";
import type { StorageLike } from "../storage";
import { readJSON, writeJSON } from "../storage";

/** Tổng dinh dưỡng của một danh sách bữa. */
export function totalsOf(meals: readonly PlannedMeal[]): Macro {
  return meals.reduce(
    (s, m) => ({ kcal: s.kcal + m.kcal, protein: s.protein + m.protein, carbs: s.carbs + m.carbs, fat: s.fat + m.fat }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

/** Đổi lẻ một bữa: chọn món khác cho bữa đó, giữ nguyên các bữa khác. */
export function rerollSlot(plan: DayPlan, slot: Slot, seed: number): DayPlan {
  const current = plan.meals.find((m) => m.slot === slot);
  const avoid = current ? [current.dishId] : [];
  let meals: PlannedMeal[];
  if (plan.goals) {
    // Giữ các bữa khác, chọn lại bữa này sao cho tổng đạm và béo của ngày vẫn gần mục tiêu
    const options = SLOT_ORDER.map((s) => (s === slot ? slotOptions(slot, plan.targetKcal, avoid) : plan.meals.filter((m) => m.slot === s)));
    meals = pickMeals(options, plan.goals, mulberry32(seed));
  } else {
    const replacement = buildSlot(slot, plan.targetKcal, mulberry32(seed), avoid, plan.meals.map((m) => m.dishId));
    meals = plan.meals.map((m) => (m.slot === slot ? replacement : m));
  }
  const t = totalsOf(meals);
  return { ...t, targetKcal: plan.targetKcal, deviationPct: ((t.kcal - plan.targetKcal) / plan.targetKcal) * 100, goals: plan.goals, meals };
}

/** Chỉnh tay: thay món của một bữa bằng món khác cùng bữa. Khẩu phần mặc định theo calo của bữa, hoặc scale được truyền vào. */
export function setSlotDish(plan: DayPlan, slot: Slot, dishId: string, scale?: number): DayPlan {
  const dish = DISHES.find((d) => d.id === dishId && d.slot === slot);
  if (!dish) return plan;
  const s = scale ?? suggestedScale(dish, slot, plan.targetKcal);
  return replaceMeal(plan, slot, buildMeal(dish, slot, clampScale(s)));
}

/** Chỉnh tay: đổi khẩu phần của bữa hiện có, giữ món. */
export function setSlotScale(plan: DayPlan, slot: Slot, scale: number): DayPlan {
  const current = plan.meals.find((m) => m.slot === slot);
  const dish = current && DISHES.find((d) => d.id === current.dishId);
  if (!dish) return plan;
  return replaceMeal(plan, slot, buildMeal(dish, slot, clampScale(scale)));
}

function clampScale(s: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
}

function replaceMeal(plan: DayPlan, slot: Slot, meal: PlannedMeal): DayPlan {
  const meals = plan.meals.map((m) => (m.slot === slot ? meal : m));
  const t = totalsOf(meals);
  return { ...t, targetKcal: plan.targetKcal, deviationPct: ((t.kcal - plan.targetKcal) / plan.targetKcal) * 100, goals: plan.goals, meals };
}

/** Calo đã ăn (các bữa được tick) và tổng calo kế hoạch. */
export function eatenProgress(meals: readonly PlannedMeal[], eaten: readonly Slot[]) {
  const done = meals.filter((m) => eaten.includes(m.slot));
  return {
    eatenKcal: done.reduce((s, m) => s + m.kcal, 0),
    eatenProtein: done.reduce((s, m) => s + m.protein, 0),
    planKcal: meals.reduce((s, m) => s + m.kcal, 0),
    doneCount: done.length,
    total: meals.length,
  };
}

// ---- Tick "đã ăn" theo ngày ----
export const EATEN_KEY = "gymcoach.eaten.v1";
export interface EatenDay {
  date: string;
  slots: Slot[];
}
const isEaten = (v: unknown): v is EatenDay => {
  if (typeof v !== "object" || v === null) return false;
  const e = v as Record<string, unknown>;
  return typeof e.date === "string" && Array.isArray(e.slots) && e.slots.every((s) => SLOT_ORDER.includes(s as Slot));
};
export function loadEaten(date: string, store?: StorageLike): Slot[] {
  const e = readJSON<EatenDay | null>(EATEN_KEY, (v): v is EatenDay | null => v === null || isEaten(v), null, store);
  return e && e.date === date ? e.slots : [];
}
export function toggleEaten(date: string, slot: Slot, store?: StorageLike): Slot[] {
  const current = loadEaten(date, store);
  const next = current.includes(slot) ? current.filter((s) => s !== slot) : [...current, slot];
  writeJSON(EATEN_KEY, { date, slots: next }, store);
  return next;
}

// ---- Thực đơn yêu thích ----
export const FAVORITES_KEY = "gymcoach.favMeals.v1";
export interface FavoritePlan {
  id: string;
  name: string;
  items: { slot: Slot; dishId: string; scale: number }[];
}
const isFavorite = (v: unknown): v is FavoritePlan => {
  if (typeof v !== "object" || v === null) return false;
  const f = v as Record<string, unknown>;
  return (
    typeof f.id === "string" &&
    typeof f.name === "string" &&
    Array.isArray(f.items) &&
    f.items.every((i) => {
      const it = i as Record<string, unknown>;
      return SLOT_ORDER.includes(it.slot as Slot) && typeof it.dishId === "string" && DISHES.some((d) => d.id === it.dishId) && typeof it.scale === "number";
    })
  );
};
export const isFavoriteList = (v: unknown): v is FavoritePlan[] => Array.isArray(v) && v.every(isFavorite);
export function favoriteFrom(plan: DayPlan, name: string, id: string): FavoritePlan {
  return { id, name, items: plan.meals.map((m) => ({ slot: m.slot, dishId: m.dishId, scale: m.scale })) };
}
/** Dựng lại thực đơn từ bản yêu thích (theo món và khẩu phần đã lưu). */
export function planFromFavorite(f: FavoritePlan, targetKcal: number): DayPlan {
  const meals = f.items.map((it) => {
    const dish = DISHES.find((d) => d.id === it.dishId);
    if (!dish) throw new Error(`Không có món ${it.dishId}`);
    return buildMeal(dish, it.slot, it.scale);
  });
  const t = totalsOf(meals);
  return { ...t, targetKcal, deviationPct: targetKcal > 0 ? ((t.kcal - targetKcal) / targetKcal) * 100 : 0, meals };
}
