// Danh sách đi chợ gom từ thực đơn nhiều ngày. Hàm thuần, không đọc giờ hay bộ nhớ.
import { FOODS } from "../../data/foods";
import { generateDay, mulberry32, type DayPlan, type MacroGoals } from "./meal-plan";

/** Khối lượng một quả, để đổi gam sang số quả khi mua (trứng). */
const PIECE_GRAMS: Record<string, { grams: number; unit: string; unitEn: string }> = {
  egg: { grams: 50, unit: "quả", unitEn: "eggs" },
  banana: { grams: 120, unit: "quả", unitEn: "bananas" },
};

export interface GroceryItem {
  foodId: string;
  name: string;
  nameEn: string;
  grams: number;
  /** Chuỗi hiển thị sẵn, ví dụ "1.2 kg", "10 quả", "350 g". */
  amount: string;
  /** Bản tiếng Anh của chuỗi trên, ví dụ "10 eggs". */
  amountEn: string;
}

export function formatAmount(foodId: string, grams: number, lang: "vi" | "en" = "vi"): string {
  const piece = PIECE_GRAMS[foodId];
  if (piece) return `${Math.max(1, Math.round(grams / piece.grams))} ${lang === "en" ? piece.unitEn : piece.unit}`;
  if (grams >= 1000) return `${(Math.round(grams / 100) / 10).toString()} kg`;
  return `${Math.round(grams)} g`;
}

/** Gom gam nguyên liệu theo từng thực phẩm trên mọi ngày, sắp theo tên. */
export function groceryList(plans: readonly DayPlan[]): GroceryItem[] {
  const totals = new Map<string, number>();
  for (const day of plans) {
    for (const meal of day.meals) {
      for (const ing of meal.ingredients) totals.set(ing.foodId, (totals.get(ing.foodId) ?? 0) + ing.grams);
    }
  }
  return [...totals.entries()]
    .map(([foodId, grams]) => ({
      foodId,
      name: FOODS[foodId]?.name ?? foodId,
      nameEn: FOODS[foodId]?.nameEn ?? FOODS[foodId]?.name ?? foodId,
      grams: Math.round(grams),
      amount: formatAmount(foodId, grams),
      amountEn: formatAmount(foodId, grams, "en"),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));
}

/** Món tự thêm khi đi chợ, không lấy từ thực đơn. */
export interface ManualGroceryItem {
  id: string;
  name: string;
  amount: string;
}

/** Thêm món mới. Tên trống hoặc chỉ có khoảng trắng thì giữ nguyên danh sách. Không đổi mảng gốc. */
export function addManualItem(items: readonly ManualGroceryItem[], name: string, amount: string, id: string): ManualGroceryItem[] {
  const trimmed = name.trim();
  if (trimmed === "") return [...items];
  return [...items, { id, name: trimmed, amount: amount.trim() }];
}

export function removeManualItem(items: readonly ManualGroceryItem[], id: string): ManualGroceryItem[] {
  return items.filter((it) => it.id !== id);
}

/** Thực đơn nhiều ngày từ một mục tiêu calo, cùng hạt giống để lần nào cũng ra cùng danh sách. */
export function weekPlans(targetKcal: number, days: number, seed = 1, goals?: MacroGoals): DayPlan[] {
  return Array.from({ length: days }, (_, i) => generateDay(targetKcal, mulberry32(seed + i * 7919), [], goals));
}
