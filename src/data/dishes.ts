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
  { id: "yogurt-oats-apple", name: "Sữa chua, yến mạch & táo", slot: "breakfast", how: "Trộn yến mạch với sữa chua không đường, thêm táo thái miếng.", ingredients: [{ foodId: "yogurt", grams: 200 }, { foodId: "oats", grams: 40 }, { foodId: "apple", grams: 100 }] },
  { id: "chicken-pumpkin-porridge", name: "Cháo gà bí đỏ", slot: "breakfast", how: "Nấu cháo gạo với ức gà xé và bí đỏ thái hạt lựu, nêm ít muối.", ingredients: [{ foodId: "chicken", grams: 100 }, { foodId: "whiteRice", grams: 100 }, { foodId: "pumpkin", grams: 100 }] },
  { id: "scrambled-egg-spinach", name: "Trứng bác cải bó xôi & bánh mì", slot: "breakfast", how: "Bác trứng ít dầu với cải bó xôi, ăn kèm một lát bánh mì nguyên cám.", ingredients: [{ foodId: "egg", grams: 150 }, { foodId: "spinach", grams: 80 }, { foodId: "bread", grams: 60 }, { foodId: "oil", grams: 5 }] },
  { id: "shrimp-morningglory-rice", name: "Tôm rim rau muống & cơm trắng", slot: "lunch", how: "Rim tôm với tỏi và ít dầu, xào rau muống, ăn với cơm trắng.", ingredients: [{ foodId: "shrimp", grams: 150 }, { foodId: "whiteRice", grams: 150 }, { foodId: "morningGlory", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "pork-greenbeans-rice", name: "Thịt heo nạc xào đậu que", slot: "lunch", how: "Xào thịt heo nạc thái mỏng với đậu que, ăn với cơm trắng.", ingredients: [{ foodId: "porkLean", grams: 130 }, { foodId: "greenBeans", grams: 150 }, { foodId: "whiteRice", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "chicken-quinoa-salad", name: "Salad ức gà, diêm mạch & cà chua", slot: "lunch", how: "Áp chảo ức gà, trộn với diêm mạch nấu chín, cà chua và xà lách.", ingredients: [{ foodId: "chicken", grams: 150 }, { foodId: "quinoa", grams: 150 }, { foodId: "tomato", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "shrimp-pumpkin-sweetpotato", name: "Tôm hấp bí đỏ & khoai lang", slot: "dinner", how: "Hấp tôm với gừng, ăn kèm bí đỏ và khoai lang luộc.", ingredients: [{ foodId: "shrimp", grams: 150 }, { foodId: "pumpkin", grams: 200 }, { foodId: "sweetPotato", grams: 150 }] },
  { id: "basa-tomato-brownrice", name: "Cá basa sốt cà chua & gạo lứt", slot: "dinner", how: "Kho cá basa với cà chua, ăn với gạo lứt.", ingredients: [{ foodId: "basa", grams: 150 }, { foodId: "tomato", grams: 150 }, { foodId: "brownRice", grams: 120 }] },
  { id: "tofu-tomato-broccoli", name: "Đậu hũ sốt cà chua & bông cải", slot: "dinner", how: "Chiên đậu hũ vàng, rim với cà chua, ăn kèm bông cải luộc.", ingredients: [{ foodId: "tofu", grams: 200 }, { foodId: "tomato", grams: 150 }, { foodId: "broccoli", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "yogurt-almonds", name: "Sữa chua & hạnh nhân", slot: "snack", how: "Ăn sữa chua không đường với một nắm hạnh nhân nhỏ.", ingredients: [{ foodId: "yogurt", grams: 150 }, { foodId: "almonds", grams: 15 }] },
  { id: "banana-yogurt", name: "Chuối & sữa chua", slot: "snack", how: "Ăn chuối cùng sữa chua không đường.", ingredients: [{ foodId: "banana", grams: 120 }, { foodId: "yogurt", grams: 150 }] },
  { id: "apple-almonds", name: "Táo & hạnh nhân", slot: "snack", how: "Ăn táo cùng một nắm hạnh nhân nhỏ.", ingredients: [{ foodId: "apple", grams: 150 }, { foodId: "almonds", grams: 20 }] },
  // Các món ít đạm (chủ yếu tinh bột, rau, trái cây): cần để thực đơn đạt được mục tiêu protein khi mục tiêu calo thấp.
  { id: "bread-banana", name: "Bánh mì nguyên cám & chuối", slot: "breakfast", how: "Nướng bánh mì nguyên cám, ăn cùng chuối chín.", ingredients: [{ foodId: "bread", grams: 80 }, { foodId: "banana", grams: 120 }] },
  { id: "rice-sweetpotato-morningglory", name: "Cơm trắng, khoai lang & rau muống xào", slot: "lunch", how: "Xào rau muống với ít dầu oliu và tỏi, ăn cùng cơm trắng và khoai lang luộc.", ingredients: [{ foodId: "whiteRice", grams: 200 }, { foodId: "sweetPotato", grams: 150 }, { foodId: "morningGlory", grams: 150 }, { foodId: "oil", grams: 10 }] },
  { id: "sweetpotato-pumpkin-spinach", name: "Khoai lang, bí đỏ & cải bó xôi", slot: "dinner", how: "Luộc khoai lang và bí đỏ, xào cải bó xôi với ít dầu oliu.", ingredients: [{ foodId: "sweetPotato", grams: 200 }, { foodId: "pumpkin", grams: 200 }, { foodId: "spinach", grams: 100 }, { foodId: "oil", grams: 10 }] },
  { id: "oats-apple-almonds", name: "Yến mạch táo, hạnh nhân & sữa", slot: "breakfast", how: "Nấu yến mạch với sữa ít béo, thêm táo thái miếng và hạnh nhân rang.", ingredients: [{ foodId: "oats", grams: 50 }, { foodId: "milk", grams: 200 }, { foodId: "apple", grams: 100 }, { foodId: "almonds", grams: 15 }] },
  { id: "tofu-tomato-bread", name: "Đậu hũ sốt cà chua & bánh mì", slot: "breakfast", how: "Chiên đậu hũ vàng, rim với cà chua, ăn kèm một lát bánh mì nguyên cám.", ingredients: [{ foodId: "tofu", grams: 150 }, { foodId: "tomato", grams: 100 }, { foodId: "bread", grams: 60 }, { foodId: "oil", grams: 5 }] },
  { id: "beef-greenbeans-rice", name: "Bò xào đậu que & cơm trắng", slot: "lunch", how: "Xào bò với đậu que trên lửa lớn, ăn với cơm trắng.", ingredients: [{ foodId: "beef", grams: 120 }, { foodId: "greenBeans", grams: 150 }, { foodId: "whiteRice", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "basa-tomato-rice", name: "Cá basa kho cà chua & cơm trắng", slot: "lunch", how: "Kho cá basa với cà chua và ít nước mắm, ăn với cơm trắng.", ingredients: [{ foodId: "basa", grams: 150 }, { foodId: "tomato", grams: 100 }, { foodId: "whiteRice", grams: 150 }] },
  { id: "chicken-pumpkin-brownrice", name: "Gà xào bí đỏ & gạo lứt", slot: "lunch", how: "Xào ức gà với bí đỏ thái lát và ít dầu oliu, ăn với gạo lứt.", ingredients: [{ foodId: "chicken", grams: 150 }, { foodId: "pumpkin", grams: 150 }, { foodId: "brownRice", grams: 150 }, { foodId: "oil", grams: 5 }] },
  { id: "shrimp-greenbeans-quinoa", name: "Tôm xào đậu que & diêm mạch", slot: "dinner", how: "Xào tôm với đậu que và tỏi, ăn kèm diêm mạch nấu chín.", ingredients: [{ foodId: "shrimp", grams: 150 }, { foodId: "greenBeans", grams: 150 }, { foodId: "quinoa", grams: 120 }, { foodId: "oil", grams: 5 }] },
  { id: "porklean-steamed-sweetpotato", name: "Thịt heo nạc hấp, khoai lang & bông cải", slot: "dinner", how: "Hấp thịt heo nạc với gừng, ăn kèm khoai lang và bông cải luộc.", ingredients: [{ foodId: "porkLean", grams: 130 }, { foodId: "sweetPotato", grams: 200 }, { foodId: "broccoli", grams: 150 }] },
  { id: "yogurt-apple", name: "Sữa chua & táo", slot: "snack", how: "Ăn sữa chua không đường cùng táo thái miếng.", ingredients: [{ foodId: "yogurt", grams: 150 }, { foodId: "apple", grams: 120 }] },
  { id: "banana-almonds", name: "Chuối & hạnh nhân", slot: "snack", how: "Ăn chuối cùng một nắm hạnh nhân nhỏ.", ingredients: [{ foodId: "banana", grams: 120 }, { foodId: "almonds", grams: 15 }] },
];
