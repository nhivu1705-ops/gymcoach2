// Đối chiếu tên món do AI nhận diện với bảng thực phẩm nội bộ (src/data/foods.ts), rồi tính lại
// calo và macros theo khối lượng. Món không khớp vẫn giữ ước lượng của AI và được đánh dấu.
// Hàm thuần: không gọi mạng, không đọc đồng hồ.
import { FOODS, type Food } from "@/data/foods";
import { type FoodItem, type Macro, sumMacros } from "./food";

export type ItemSource = "table" | "ai";
export type SourcedItem = FoodItem & { source: ItemSource };

/** Từ khoá không dấu, viết thường, mỗi cụm là một chuỗi từ liên tiếp. Đặt theo id của FOODS. */
export const FOOD_KEYWORDS: Record<string, readonly string[]> = {
  egg: ["trung ga", "trung"],
  chicken: ["uc ga", "ga"],
  beef: ["thit bo", "bo"],
  salmon: ["ca hoi"],
  basa: ["ca basa", "basa"],
  tofu: ["dau hu", "dau phu", "dau hu non"],
  brownRice: ["gao lut"],
  sweetPotato: ["khoai lang"],
  oats: ["yen mach"],
  bread: ["banh mi"],
  banana: ["chuoi"],
  apple: ["tao"],
  milk: ["sua tuoi", "sua"],
  almonds: ["hanh nhan"],
  broccoli: ["bong cai xanh", "bong cai"],
  morningGlory: ["rau muong"],
  spinach: ["cai bo xoi", "bo xoi"],
  oil: ["dau oliu", "dau olive"],
  porkLean: ["thit heo", "heo nac"],
  shrimp: ["tom"],
  yogurt: ["sua chua"],
  quinoa: ["diem mach"],
  whiteRice: ["com trang"],
  pumpkin: ["bi do"],
  tomato: ["ca chua"],
  greenBeans: ["dau que"],
};

/** Bỏ dấu tiếng Việt, đổi đ thành d, viết thường, gom khoảng trắng. */
export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const containsWords = (haystack: string, needle: string) => ` ${haystack} `.includes(` ${needle} `);

/** Tìm món trong bảng. Từ khoá dài hơn được ưu tiên, ví dụ "trung ga" thắng "ga". */
export function matchFood(name: string, foods: Record<string, Food> = FOODS): Food | null {
  const n = normalizeName(name);
  if (!n) return null;
  let best: { food: Food; len: number } | null = null;
  for (const [id, keys] of Object.entries(FOOD_KEYWORDS)) {
    const food = foods[id];
    if (!food) continue;
    for (const k of keys) {
      if (containsWords(n, k) && (!best || k.length > best.len)) best = { food, len: k.length };
    }
  }
  return best?.food ?? null;
}

const round1 = (x: number) => Math.round(x * 10) / 10;

/** Macros của một khối lượng (gram) theo giá trị trên 100 g của bảng. */
export function macrosForGrams(food: Food, grams: number): Macro {
  const f = grams / 100;
  return {
    kcal: Math.round(food.kcal * f),
    protein: round1(food.protein * f),
    carbs: round1(food.carbs * f),
    fat: round1(food.fat * f),
  };
}

/** Thay số của món khớp bảng bằng số tính từ khối lượng. Món không khớp giữ nguyên ước lượng AI. */
export function reconcileItems(items: readonly FoodItem[], foods: Record<string, Food> = FOODS): SourcedItem[] {
  return items.map((it) => {
    const food = matchFood(it.name, foods);
    if (!food || it.grams <= 0) return { ...it, source: "ai" as const };
    return { ...it, ...macrosForGrams(food, it.grams), source: "table" as const };
  });
}

/**
 * Đổi khối lượng một món và tính lại calo theo tỉ lệ. Giữ nguyên tỉ lệ so với khối lượng cũ,
 * nên đúng cho cả món khớp bảng lẫn món do AI ước lượng.
 */
export function rescaleItem(item: SourcedItem, grams: number): SourcedItem {
  if (!Number.isFinite(grams) || grams <= 0 || item.grams <= 0) return item;
  const f = grams / item.grams;
  return {
    ...item,
    grams: Math.round(grams),
    kcal: Math.round(item.kcal * f),
    protein: round1(item.protein * f),
    carbs: round1(item.carbs * f),
    fat: round1(item.fat * f),
  };
}

/** Tổng của cả món từ các thành phần. */
export function totalOf(items: readonly FoodItem[]): Macro {
  return sumMacros(items);
}
