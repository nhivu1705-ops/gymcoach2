// Bộ ca thử để đo độ chính xác ước lượng calo của AI. Đáp án lấy từ giá trị tham chiếu thông dụng
// (cơm trắng nấu chín ~130 kcal/100 g; ức gà luộc ~165 kcal/100 g; trứng gà ~72 kcal/50 g).
// Dùng khi có ảnh thật và khoá API. Không chứa ảnh; ảnh đặt trong tests/fixtures/food.

export interface EvalCase {
  id: string;
  /** Mô tả món để người đánh giá đối chiếu với ảnh. */
  description: string;
  /** Khoảng calo đúng chấp nhận được (kcal). */
  kcalRange: readonly [number, number];
}

export const EVAL_CASES: readonly EvalCase[] = [
  { id: "com-150g", description: "Một chén cơm trắng khoảng 150 g đã nấu chín", kcalRange: [146, 244] },
  { id: "uc-ga-120g", description: "Ức gà luộc khoảng 120 g", kcalRange: [148, 248] },
  { id: "trung-ga-1", description: "Một quả trứng gà luộc", kcalRange: [54, 90] },
  { id: "com-ga-rau", description: "Cơm trắng, ức gà luộc và rau muống luộc", kcalRange: [320, 470] },
];

/** Đúng nếu kcal của AI nằm trong khoảng chấp nhận được. */
export function withinRange(kcal: number, range: readonly [number, number]): boolean {
  return Number.isFinite(kcal) && kcal >= range[0] && kcal <= range[1];
}

/** Tỉ lệ ca đúng trong một lần chạy. Không có ca thì trả về null. */
export function accuracy(results: readonly { id: string; kcal: number }[]): number | null {
  if (results.length === 0) return null;
  const byId = new Map(EVAL_CASES.map((c) => [c.id, c] as const));
  const hits = results.filter((r) => {
    const c = byId.get(r.id);
    return c !== undefined && withinRange(r.kcal, c.kcalRange);
  }).length;
  return hits / results.length;
}
