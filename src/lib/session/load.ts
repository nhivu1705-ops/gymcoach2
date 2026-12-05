// Tạ và RIR của một hiệp. Hàm thuần: kiểm tra đầu vào và ước lượng 1RM, không đọc DOM hay store.

/** Tạ tối đa hợp lý cho một hiệp, kg. Chặn số nhập nhầm như 6000 thay vì 60. */
export const MAX_LOAD_KG = 500;
/** RIR (reps in reserve): số rep còn có thể làm thêm khi dừng hiệp. Từ 0 đến 10. */
export const MAX_RIR = 10;
/** Epley chỉ đáng tin với vài rep đầu; trên mức này ước lượng 1RM kém chính xác. */
const EPLEY_MAX_REPS = 10;

export const isLoadKg = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= MAX_LOAD_KG;

export const isRir = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= MAX_RIR;

/** Chuỗi người dùng gõ thành kg (chấp nhận dấu phẩy). Trống hoặc sai thì trả null, không đoán. */
export function parseLoadKg(raw: string): number | null {
  const text = raw.trim().replace(",", ".");
  if (text === "") return null;
  const n = Number(text);
  return isLoadKg(n) ? Math.round(n * 10) / 10 : null;
}

/** Ước lượng 1RM theo Epley: tạ × (1 + rep / 30). Null khi tạ hoặc số rep không hợp lý. */
export function estimatedOneRm(weightKg: number, reps: number): number | null {
  if (!isLoadKg(weightKg) || weightKg <= 0) return null;
  if (!Number.isInteger(reps) || reps < 1 || reps > EPLEY_MAX_REPS) return null;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}
