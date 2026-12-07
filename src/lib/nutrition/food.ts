// Kiểm tra và xử lý kết quả AI nhận diện món ăn. Hàm thuần, không gọi mạng.
export interface Macro {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodItem extends Macro {
  name: string;
  grams: number;
}

export type Confidence = "high" | "medium" | "low";

export interface FoodAnalysis {
  dishName: string;
  items: FoodItem[];
  total: Macro;
  confidence: Confidence;
  note: string;
}

export const CONFIDENCES: readonly Confidence[] = ["high", "medium", "low"];
export const FACTORS = [0.5, 1, 1.5] as const;
const MAX_ITEMS = 15;
const MAX_KCAL_PER_ITEM = 3000;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const num = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;

export function sumMacros(list: readonly Macro[]): Macro {
  const t = list.reduce((s, m) => ({ kcal: s.kcal + m.kcal, protein: s.protein + m.protein, carbs: s.carbs + m.carbs, fat: s.fat + m.fat }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });
  return { kcal: Math.round(t.kcal), protein: Math.round(t.protein), carbs: Math.round(t.carbs), fat: Math.round(t.fat) };
}

/**
 * Kiểm tra cấu trúc JSON do AI trả về. Tổng calo và macros được tính lại từ các thành phần
 * (không tin con số tổng của AI), để kết quả luôn khớp với danh sách món.
 */
export function validateAnalysis(raw: unknown): { ok: true; value: FoodAnalysis } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (!isObj(raw)) return { ok: false, errors: ["Kết quả AI không đúng định dạng."] };

  const dishName = typeof raw.dishName === "string" ? raw.dishName.trim() : "";
  if (!dishName || dishName.length > 80) errors.push("Thiếu tên món hợp lệ.");

  if (!Array.isArray(raw.items) || raw.items.length === 0 || raw.items.length > MAX_ITEMS) {
    errors.push(`Cần từ 1 đến ${MAX_ITEMS} thành phần.`);
  }

  const items: FoodItem[] = [];
  if (Array.isArray(raw.items)) {
    for (const it of raw.items.slice(0, MAX_ITEMS)) {
      if (!isObj(it) || typeof it.name !== "string" || !it.name.trim()) {
        errors.push("Có thành phần thiếu tên.");
        continue;
      }
      const ok = num(it.grams, 0, 2000) && num(it.calories, 0, MAX_KCAL_PER_ITEM) && num(it.protein, 0, 300) && num(it.carbs, 0, 500) && num(it.fat, 0, 300);
      if (!ok) {
        errors.push(`Thành phần "${it.name}" có số liệu không hợp lệ.`);
        continue;
      }
      items.push({
        name: it.name.trim(),
        grams: Math.round(it.grams as number),
        kcal: Math.round(it.calories as number),
        protein: Math.round(it.protein as number),
        carbs: Math.round(it.carbs as number),
        fat: Math.round(it.fat as number),
      });
    }
  }

  const confidence = raw.confidence;
  if (!CONFIDENCES.includes(confidence as Confidence)) errors.push("Mức độ tự tin không hợp lệ.");
  const note = typeof raw.note === "string" ? raw.note.trim().slice(0, 200) : "";

  if (errors.length > 0 || items.length === 0) return { ok: false, errors: errors.length ? errors : ["Không có thành phần nào."] };

  return {
    ok: true,
    value: { dishName, items, total: sumMacros(items), confidence: confidence as Confidence, note },
  };
}

/** Nhân khẩu phần: 0.5x, 1x, 1.5x. */
export function scaleMacro(m: Macro, factor: number): Macro {
  return { kcal: Math.round(m.kcal * factor), protein: Math.round(m.protein * factor), carbs: Math.round(m.carbs * factor), fat: Math.round(m.fat * factor) };
}

/** Chỉnh tổng calo theo số người dùng nhập, giữ tỉ lệ macros. */
export function adjustToKcal(m: Macro, kcal: number): Macro {
  if (m.kcal <= 0 || kcal < 0) return m;
  return scaleMacro(m, kcal / m.kcal);
}

export const RESPONSE_JSON_SCHEMA = {
  type: "object",
  properties: {
    dishName: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          grams: { type: "number" },
          calories: { type: "number" },
          protein: { type: "number" },
          carbs: { type: "number" },
          fat: { type: "number" },
        },
        required: ["name", "grams", "calories", "protein", "carbs", "fat"],
      },
    },
    total: {
      type: "object",
      properties: { calories: { type: "number" }, protein: { type: "number" }, carbs: { type: "number" }, fat: { type: "number" } },
      required: ["calories", "protein", "carbs", "fat"],
    },
    confidence: { type: "string", enum: ["high", "medium", "low"] },
    note: { type: "string" },
  },
  required: ["dishName", "items", "total", "confidence", "note"],
};

const FOOD_PROMPT_VI = `Bạn là chuyên gia dinh dưỡng, am hiểu ẩm thực Việt Nam và thực đơn tập gym.
Nhìn ảnh món ăn, nhận diện món chính và từng thành phần nhìn thấy (ví dụ: cơm trắng, ức gà áp chảo, rau cải luộc).
Với mỗi thành phần, ước lượng khối lượng (gram) theo khẩu phần thông thường và calo, protein, carbs, fat (gram).
Tính tổng cho cả món. Đánh giá độ tự tin: high nếu rõ ràng, medium nếu đoán được, low nếu ảnh mờ hoặc khó đoán.
Ghi chú ngắn bằng tiếng Việt về các yếu tố có thể làm lệch ước lượng (ví dụ nhiều dầu mỡ, nước sốt).
Khẩu phần tham chiếu để ước lượng khối lượng: một chén cơm trắng đã nấu chín khoảng 150 g; một quả trứng gà khoảng 50 g; một khẩu phần ức gà khoảng 120 g.
Tên mỗi thành phần viết rõ, không kèm mô tả dài, ví dụ "ức gà", "cơm trắng", "rau muống", "trứng gà", để hệ thống đối chiếu được với bảng dinh dưỡng.
Phân biệt rõ món chiên, xào, kho nhiều dầu với món luộc, hấp, và ghi vào note nếu có thể có nhiều dầu mỡ.
Chỉ trả về JSON đúng theo schema, không kèm chữ nào khác. Nếu ảnh không phải đồ ăn, đặt confidence là low và ghi chú rõ trong note.`;

/** Prompt cho model. Với giao diện tiếng Anh, tên món và ghi chú viết bằng tiếng Anh; tên thành phần vẫn tiếng Việt để đối chiếu bảng dinh dưỡng. */
export function foodPrompt(lang: "vi" | "en"): string {
  if (lang === "vi") return FOOD_PROMPT_VI;
  return `${FOOD_PROMPT_VI}
Viết dishName và note bằng tiếng Anh. Giữ tên từng thành phần bằng tiếng Việt như hướng dẫn trên để đối chiếu với bảng dinh dưỡng.`;
}
