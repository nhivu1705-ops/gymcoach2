// Ngân hàng câu nhắc sinh sẵn (src/data/cue-bank.json, do scripts/gen-cue-bank.mjs tạo).
// Hàm thuần: không đọc file, không gọi Math.random. Người gọi truyền chỉ số đã chọn vào.
// Không có câu nào trong ngân hàng thì dùng lại câu gốc của lỗi, nên app vẫn nhắc được.

export interface CueBank {
  readonly version: number;
  readonly cues: Readonly<Record<string, readonly string[]>>;
}

export function cueKey(exercise: string, fault: string): string {
  return `${exercise}:${fault}`;
}

// Kiểm tra kiểu cho dữ liệu đọc từ JSON trước khi dùng (quy tắc 7 trong CLAUDE.md).
export function isCueBank(value: unknown): value is CueBank {
  if (typeof value !== "object" || value === null) return false;
  const v = value as { version?: unknown; cues?: unknown };
  if (typeof v.version !== "number" || typeof v.cues !== "object" || v.cues === null) return false;
  return Object.values(v.cues as Record<string, unknown>).every(
    (list) => Array.isArray(list) && list.every((s) => typeof s === "string" && s.trim().length > 0),
  );
}

// variantIndex: số nguyên bất kỳ; được đưa về khoảng hợp lệ để không bao giờ vượt mảng.
export function pickCue(
  bank: CueBank,
  exercise: string,
  fault: string,
  fallback: string,
  variantIndex: number,
): string {
  const list = bank.cues[cueKey(exercise, fault)];
  if (!list || list.length === 0) return fallback;
  const n = list.length;
  const i = ((Math.trunc(variantIndex) % n) + n) % n;
  return list[i];
}
