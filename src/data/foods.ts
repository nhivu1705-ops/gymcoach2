// Giá trị dinh dưỡng trên 100 g, làm tròn từ bảng thành phần thực phẩm thông dụng.
// Chỉ dùng để ước lượng; người dùng nên đối chiếu nhãn thực tế khi cần độ chính xác cao.
export interface Food {
  id: string;
  name: string;
  /** Tên tiếng Anh cho giao diện EN. */
  nameEn?: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export const FOODS: Record<string, Food> = {
  egg: { id: "egg", name: "Trứng gà", nameEn: "Egg", kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5 },
  chicken: { id: "chicken", name: "Ức gà", nameEn: "Chicken breast", kcal: 165, protein: 31, carbs: 0, fat: 3.6 },
  beef: { id: "beef", name: "Thịt bò nạc", nameEn: "Lean beef", kcal: 200, protein: 29, carbs: 0, fat: 9 },
  salmon: { id: "salmon", name: "Cá hồi", nameEn: "Salmon", kcal: 208, protein: 20, carbs: 0, fat: 13 },
  basa: { id: "basa", name: "Cá basa", nameEn: "Basa fish", kcal: 105, protein: 18, carbs: 0, fat: 3 },
  tofu: { id: "tofu", name: "Đậu hũ", nameEn: "Tofu", kcal: 76, protein: 8, carbs: 1.9, fat: 4.8 },
  brownRice: { id: "brownRice", name: "Gạo lứt (nấu chín)", nameEn: "Brown rice (cooked)", kcal: 112, protein: 2.6, carbs: 23.5, fat: 0.9 },
  sweetPotato: { id: "sweetPotato", name: "Khoai lang luộc", nameEn: "Boiled sweet potato", kcal: 86, protein: 1.6, carbs: 20, fat: 0.1 },
  oats: { id: "oats", name: "Yến mạch khô", nameEn: "Rolled oats (dry)", kcal: 389, protein: 16.9, carbs: 66, fat: 6.9 },
  bread: { id: "bread", name: "Bánh mì nguyên cám", nameEn: "Wholegrain bread", kcal: 247, protein: 13, carbs: 41, fat: 3.4 },
  banana: { id: "banana", name: "Chuối", nameEn: "Banana", kcal: 89, protein: 1.1, carbs: 22.8, fat: 0.3 },
  apple: { id: "apple", name: "Táo", nameEn: "Apple", kcal: 52, protein: 0.3, carbs: 14, fat: 0.2 },
  milk: { id: "milk", name: "Sữa tươi ít béo", nameEn: "Low-fat milk", kcal: 47, protein: 3.4, carbs: 5, fat: 1.5 },
  almonds: { id: "almonds", name: "Hạnh nhân", nameEn: "Almonds", kcal: 579, protein: 21, carbs: 22, fat: 50 },
  broccoli: { id: "broccoli", name: "Bông cải xanh", nameEn: "Broccoli", kcal: 34, protein: 2.8, carbs: 6.6, fat: 0.4 },
  morningGlory: { id: "morningGlory", name: "Rau muống", nameEn: "Water spinach", kcal: 19, protein: 2.6, carbs: 3.1, fat: 0.2 },
  spinach: { id: "spinach", name: "Cải bó xôi", nameEn: "Spinach", kcal: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  oil: { id: "oil", name: "Dầu oliu", nameEn: "Olive oil", kcal: 884, protein: 0, carbs: 0, fat: 100 },
  porkLean: { id: "porkLean", name: "Thịt heo nạc", nameEn: "Lean pork", kcal: 143, protein: 21, carbs: 0, fat: 6 },
  shrimp: { id: "shrimp", name: "Tôm", nameEn: "Shrimp", kcal: 85, protein: 20, carbs: 0, fat: 0.5 },
  yogurt: { id: "yogurt", name: "Sữa chua không đường", nameEn: "Plain yogurt", kcal: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  quinoa: { id: "quinoa", name: "Diêm mạch nấu chín", nameEn: "Quinoa (cooked)", kcal: 120, protein: 4.4, carbs: 21.3, fat: 1.9 },
  whiteRice: { id: "whiteRice", name: "Cơm trắng nấu chín", nameEn: "White rice (cooked)", kcal: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  pumpkin: { id: "pumpkin", name: "Bí đỏ", nameEn: "Pumpkin", kcal: 26, protein: 1, carbs: 6.5, fat: 0.1 },
  tomato: { id: "tomato", name: "Cà chua", nameEn: "Tomato", kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
  greenBeans: { id: "greenBeans", name: "Đậu que", nameEn: "Green beans", kcal: 31, protein: 1.8, carbs: 7, fat: 0.2 },
};
