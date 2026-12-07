// Dải lịch 7 ngày trên trang Hôm nay: trạng thái từng ngày và nhãn tiêu đề. Hàm thuần.
// Nhãn tiếng Việt viết trực tiếp trong lib vì đây là chuỗi hiển thị cố định của màn hình này.
import { addDays, weekdayOf } from "../program/calendar";

export type DayStatus = "done" | "missed" | "planned" | "rest" | "none";

/** Thứ Hai đến Chủ nhật của tuần chứa `todayKey`, lùi/tiến theo `offsetWeeks`. */
export function weekDates(todayKey: string, offsetWeeks = 0): string[] {
  const mondayBased = (weekdayOf(todayKey) + 6) % 7;
  const monday = addDays(todayKey, -mondayBased + offsetWeeks * 7);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export const WEEKDAY_SHORT = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;
const WEEKDAY_LONG = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const WEEKDAY_LONG_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["", "tháng 1", "tháng 2", "tháng 3", "tháng 4", "tháng 5", "tháng 6", "tháng 7", "tháng 8", "tháng 9", "tháng 10", "tháng 11", "tháng 12"];

/** Ngày đầu, cuối của dải, dạng "30/11 – 6/12". */
export function rangeLabel(dates: readonly string[]): string {
  const short = (k: string) => {
    const [, m, d] = k.split("-").map(Number);
    return `${d}/${m}`;
  };
  return `${short(dates[0])} – ${short(dates[dates.length - 1])}`;
}

/** Tiêu đề ngày, ví dụ "THỨ BẢY, 5 THÁNG 12". */
export function formatDayHeader(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${WEEKDAY_LONG[dow]}, ${d} ${MONTHS[m]}`.toUpperCase();
}

/** Nhãn ngắn cho một ngày, ví dụ "Thứ Hai 7/12". */
export function formatDayLabel(dateKey: string, lang: "vi" | "en" = "vi"): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const name = lang === "en" ? WEEKDAY_LONG_EN[dow] : WEEKDAY_LONG[dow];
  return `${name} ${d}/${m}`;
}

/**
 * Trạng thái một ngày. Ưu tiên: đã tập, rồi nghỉ, rồi có lịch (quá hạn thì là lỡ lịch).
 * `planned` là ngày có buổi theo lịch; `done` là có buổi đã ghi hoặc có thời lượng tự ghi.
 */
export function dayStatus(date: string, todayKey: string, flags: { done: boolean; planned: boolean; rest: boolean }): DayStatus {
  if (flags.done) return "done";
  if (flags.rest) return "rest";
  if (flags.planned) return date < todayKey ? "missed" : "planned";
  return "none";
}
