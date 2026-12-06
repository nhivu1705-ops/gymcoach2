// Thay đổi tạm thời theo khoảng ngày: ốm, đi công tác, tuần nghỉ. Hết hạn thì tự về lịch cũ.
// Hàm thuần: ngày hôm nay được truyền vào dưới dạng "YYYY-MM-DD", không đọc đồng hồ.

export type TempKind = "illness" | "travel" | "deload";

export interface TempChange {
  kind: TempKind;
  /** Ngày bắt đầu, "YYYY-MM-DD", gồm cả ngày này. */
  start: string;
  /** Ngày kết thúc, "YYYY-MM-DD", gồm cả ngày này. */
  end: string;
}

/** Sau khi ốm hết, tăng dần lại trong bấy nhiêu ngày với tải này. */
export const RECOVERY_DAYS = 7;
export const RECOVERY_LOAD = 0.7;
export const DELOAD_LOAD = 0.6;

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Số ngày từ `from` đến `to` (âm nếu `to` trước). Chỉ dùng chuỗi, không đọc đồng hồ. */
export function dayDiff(from: string, to: string): number {
  const a = Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10));
  const b = Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10));
  return Math.round((b - a) / 86_400_000);
}

export function isValidChange(c: TempChange): boolean {
  return ISO.test(c.start) && ISO.test(c.end) && dayDiff(c.start, c.end) >= 0;
}

/**
 * Tỉ lệ tải tập hôm nay: 1 là bình thường, 0 là nghỉ hẳn, số giữa là giảm tải.
 * Khi nhiều thay đổi cùng lúc, lấy tỉ lệ thấp nhất (an toàn nhất).
 * Thay đổi không hợp lệ bị bỏ qua.
 */
export function trainingLoadOn(today: string, changes: readonly TempChange[]): { load: number; kind: TempKind | null } {
  let load = 1;
  let kind: TempKind | null = null;
  const apply = (l: number, k: TempKind) => {
    if (l < load) {
      load = l;
      kind = k;
    }
  };
  for (const c of changes) {
    if (!isValidChange(c)) continue;
    const fromStart = dayDiff(c.start, today);
    const fromEnd = dayDiff(c.end, today);
    if (fromStart >= 0 && fromEnd <= 0) {
      if (c.kind === "illness") apply(0, "illness");
      else if (c.kind === "deload") apply(DELOAD_LOAD, "deload");
      // travel: không đổi tải, chỉ đổi bài (xử lý ở chỗ khác)
    } else if (c.kind === "illness" && fromEnd >= 1 && fromEnd <= RECOVERY_DAYS) {
      apply(RECOVERY_LOAD, "illness");
    }
  }
  return { load, kind };
}
