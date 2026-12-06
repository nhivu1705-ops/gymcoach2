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

/** Khoá lưu danh sách thay đổi tạm thời trong localStorage. */
export const TEMP_CHANGES_KEY = "gymcoach.tempchanges.v1";
/** Giới hạn số thay đổi giữ lại, tránh danh sách phình ra vô hạn. */
export const MAX_TEMP_CHANGES = 50;
const TEMP_KINDS: readonly TempKind[] = ["illness", "travel", "deload"];

export const isTempChange = (v: unknown): v is TempChange => {
  if (typeof v !== "object" || v === null) return false;
  const c = v as Record<string, unknown>;
  return (
    typeof c.kind === "string" &&
    (TEMP_KINDS as readonly string[]).includes(c.kind) &&
    typeof c.start === "string" &&
    typeof c.end === "string" &&
    isValidChange({ kind: c.kind as TempKind, start: c.start, end: c.end })
  );
};

export const isTempChangeList = (v: unknown): v is TempChange[] => Array.isArray(v) && v.every(isTempChange);

/** Thêm một thay đổi hợp lệ, giữ danh sách theo ngày bắt đầu. Thay đổi không hợp lệ thì trả về danh sách cũ. */
export function addTempChange(list: readonly TempChange[], change: TempChange): TempChange[] {
  if (!isTempChange(change)) return [...list];
  return [...list, change].sort((a, b) => a.start.localeCompare(b.start)).slice(-MAX_TEMP_CHANGES);
}

/** Bỏ thay đổi ở vị trí `index` trong danh sách đã sắp xếp. Chỉ số không hợp lệ thì giữ nguyên. */
export function removeTempChange(list: readonly TempChange[], index: number): TempChange[] {
  return list.filter((_, i) => i !== index);
}

/** Những thay đổi còn hiệu lực hoặc chưa tới hạn, dùng để hiển thị. Hết hạn đã lâu thì ẩn đi. */
export function upcomingOrActive(today: string, list: readonly TempChange[]): TempChange[] {
  return list.filter((c) => isValidChange(c) && dayDiff(today, c.end) >= -RECOVERY_DAYS);
}

/**
 * Khoá thông báo (i18n) cho hôm nay, hoặc null nếu không có gì cần báo. Ưu tiên ốm, rồi giảm tải, rồi vừa khỏi ốm, rồi công tác.
 * Chỉ là lời khuyên: không đổi lịch tập.
 */
export function tempNoticeKey(today: string, list: readonly TempChange[]): "dash.temp.illness" | "dash.temp.deload" | "dash.temp.recovery" | "dash.temp.travel" | null {
  const active = (c: TempChange) => isValidChange(c) && dayDiff(c.start, today) >= 0 && dayDiff(today, c.end) >= 0;
  const { load, kind } = trainingLoadOn(today, list);
  if (kind === "illness" && load === 0) return "dash.temp.illness";
  if (kind === "deload") return "dash.temp.deload";
  if (kind === "illness") return "dash.temp.recovery";
  if (list.some((c) => c.kind === "travel" && active(c))) return "dash.temp.travel";
  return null;
}

/** Có thay đổi công tác nào bao phủ ngày `today` không. Khi đi công tác, lịch dùng bài không cần dụng cụ. */
export function travelOn(today: string, list: readonly TempChange[]): boolean {
  return list.some((c) => c.kind === "travel" && isValidChange(c) && dayDiff(c.start, today) >= 0 && dayDiff(today, c.end) >= 0);
}
