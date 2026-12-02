import type { Slot } from "@/lib/nutrition/meal-plan";

export interface DishIngredient {
  foodId: string;
  /** Khối lượng cho một khẩu phần chuẩn (100% trước khi điều chỉnh theo mục tiêu calo). */
  grams: number;
}

export interface Dish {
  id: string;
  name: string;
  slot: Slot;
  ingredients: DishIngredient[];
  /** Gợi ý cách nấu ngắn, để người dùng dễ làm theo. */
  how: string;
}

export const DISHES: Dish[] = [
  { id: "eggs-sweetpotato", name: "Trứng luộc & khoai lang", slot: "breakfast", how: "Luộc trứng và khoai lang 20 phút, ăn kèm nước lọc.", ingredients: [{ foodId: "egg", grams: 100 }, { foodId: "sweetPotato", grams: 150 }] },
  { id: "oats-banana", name: "Yến mạch sữa chuối", slot: "breakfast", how: "Nấu yến mạch với sữa ít béo khoảng 5 phút, thêm chuối thái lát.", ingredients: [{ foodId: "oats", grams: 50 }, { foodId: "milk", grams: 250 }, { foodId: "banana", grams: 100 }] },
  { id: "toast-egg", name: "Bánh mì nguyên cám trứng ốp", slot: "breakfast", how: "Ốp trứng ít dầu, ăn kèm bánh mì nướng giòn.", ingredients: [{ foodId: "bread", grams: 80 }, { foodId: "egg", grams: 100 }] },
  { id: "chicken-rice-broccoli", name: "Ức gà, gạo lứt & bông cải", slot: "lunch", how: "Áp chảo ức gà với ít dầu oliu, luộc bông cải, ăn với gạo lứt.", ingredients: [{ foodId: "chicken", grams: 150 }, { foodId: "brownRice", grams: 150 }, { foodId: "broccoli", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "beef-broccoli-rice", name: "Bò xào bông cải & gạo lứt", slot: "lunch", how: "Xào bò với bông cải trên lửa lớn, ăn với gạo lứt.", ingredients: [{ foodId: "beef", grams: 120 }, { foodId: "broccoli", grams: 150 }, { foodId: "brownRice", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "basa-morningglory", name: "Cá basa hấp & rau muống", slot: "lunch", how: "Hấp cá với gừng, xào rau muống tỏi, ăn với gạo lứt.", ingredients: [{ foodId: "basa", grams: 150 }, { foodId: "brownRice", grams: 150 }, { foodId: "morningGlory", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "salmon-sweetpotato", name: "Cá hồi áp chảo, khoai lang & cải", slot: "lunch", how: "Áp chảo cá hồi 3–4 phút mỗi mặt, luộc khoai lang và cải bó xôi.", ingredients: [{ foodId: "salmon", grams: 150 }, { foodId: "sweetPotato", grams: 200 }, { foodId: "spinach", grams: 150 }] },
  { id: "tofu-morningglory", name: "Đậu hũ xào rau muống & gạo lứt", slot: "lunch", how: "Chiên đậu hũ vàng, xào rau muống, ăn với gạo lứt.", ingredients: [{ foodId: "tofu", grams: 200 }, { foodId: "brownRice", grams: 150 }, { foodId: "morningGlory", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "chicken-sweetpotato", name: "Ức gà hấp, khoai lang & bông cải", slot: "dinner", how: "Hấp ức gà với gừng và hành, luộc khoai lang và bông cải.", ingredients: [{ foodId: "chicken", grams: 150 }, { foodId: "sweetPotato", grams: 150 }, { foodId: "broccoli", grams: 150 }] },
  { id: "salmon-spinach", name: "Cá hồi & cải bó xôi", slot: "dinner", how: "Nướng cá hồi với chút muối tiêu, xào cải bó xôi tỏi.", ingredients: [{ foodId: "salmon", grams: 150 }, { foodId: "spinach", grams: 200 }, { foodId: "brownRice", grams: 80 }] },
  { id: "egg-tofu-soup", name: "Trứng & đậu hũ canh rau", slot: "dinner", how: "Nấu canh đậu hũ với cải bó xôi, thả trứng khuấy đều.", ingredients: [{ foodId: "egg", grams: 100 }, { foodId: "tofu", grams: 150 }, { foodId: "spinach", grams: 150 }] },
  { id: "beef-morningglory", name: "Bò luộc, rau muống & gạo lứt", slot: "dinner", how: "Luộc bò tái ngọt, ăn với rau muống luộc và gạo lứt.", ingredients: [{ foodId: "beef", grams: 120 }, { foodId: "morningGlory", grams: 150 }, { foodId: "brownRice", grams: 100 }] },
  { id: "milk-banana", name: "Sữa tươi & chuối", slot: "snack", how: "Uống sữa lạnh cùng một quả chuối.", ingredients: [{ foodId: "milk", grams: 250 }, { foodId: "banana", grams: 120 }] },
  { id: "apple-almonds", name: "Táo & hạnh nhân", slot: "snack", how: "Ăn táo cùng một nắm hạnh nhân nhỏ.", ingredients: [{ foodId: "apple", grams: 150 }, { foodId: "almonds", grams: 20 }] },
];
