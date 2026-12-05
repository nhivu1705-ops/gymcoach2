// Xuất lộ trình ra file lịch (.ics) để app Lịch trên điện thoại tự nhắc trước mỗi buổi.
// Hàm thuần: ngày bắt đầu, giờ và thời điểm tạo file được truyền vào. Giờ là giờ địa phương của máy (floating),
// nên buổi 18:00 vẫn là 18:00 khi người dùng đi du lịch sang múi giờ khác.
import { EXERCISES } from "../pose/exercises";
import { isHoldExercise } from "../session/plan";
import type { Program } from "./program";

/** Thứ trong tuần cho từng số buổi, 0 là Chủ nhật. Các buổi được rải đều trong tuần, cách nhau ít nhất một ngày. */
const WEEKDAYS: Record<number, number[]> = {
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
};

/** Nhắc trước giờ tập bao nhiêu phút. */
export const REMINDER_LEAD_MIN = 10;

export interface CalendarOptions {
  /** Ngày buổi tập đầu tiên, YYYY-MM-DD. */
  startDate: string;
  /** Giờ bắt đầu buổi tập, 0–23. */
  hour: number;
  minute: number;
  /** Thời điểm tạo file, UTC, dạng YYYYMMDDTHHMMSSZ. Truyền vào để hàm thuần. */
  stamp: string;
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Cộng ngày theo lịch, không phụ thuộc múi giờ máy. Trả về YYYY-MM-DD. */
export function addDays(dateKey: string, days: number): string {
  const m = DATE_RE.exec(dateKey);
  if (!m) throw new Error(`Ngày không hợp lệ: ${dateKey}`);
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/** Thứ trong tuần (0 = Chủ nhật) của một ngày YYYY-MM-DD, tính theo lịch. */
export function weekdayOf(dateKey: string): number {
  const m = DATE_RE.exec(dateKey);
  if (!m) throw new Error(`Ngày không hợp lệ: ${dateKey}`);
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay();
}

/** Ngày các buổi tập trong 4 tuần, theo thứ tự thời gian. */
export function sessionDates(program: Program, startDate: string): { week: number; day: number; date: string }[] {
  const n = program.input.daysPerWeek;
  const weekdays = WEEKDAYS[n] ?? WEEKDAYS[3];
  const startDow = weekdayOf(startDate);
  const out: { week: number; day: number; date: string }[] = [];
  for (let w = 0; w < program.weeks.length; w++) {
    for (let d = 0; d < weekdays.length; d++) {
      // Tuần w bắt đầu từ ngày bắt đầu; mỗi buổi rơi vào thứ tương ứng gần nhất từ đó
      const offset = (weekdays[d] - startDow + 7) % 7;
      out.push({ week: w, day: d, date: addDays(startDate, 7 * w + offset) });
    }
  }
  return out;
}

/** Escape theo RFC 5545: dấu phẩy, chấm phẩy, gạch chéo ngược và xuống dòng. */
export function escapeText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Gấp dòng dài hơn 75 ký tự theo RFC 5545 (dòng tiếp bắt đầu bằng một khoảng trắng). */
export function foldLine(line: string): string {
  const chars = Array.from(line);
  if (chars.length <= 75) return line;
  const parts: string[] = [];
  parts.push(chars.slice(0, 75).join(""));
  for (let i = 75; i < chars.length; i += 74) parts.push(" " + chars.slice(i, i + 74).join(""));
  return parts.join("\r\n");
}

function dtLocal(dateKey: string, hour: number, minute: number): string {
  return `${dateKey.replace(/-/g, "")}T${String(hour).padStart(2, "0")}${String(minute).padStart(2, "0")}00`;
}

function exerciseLines(items: Program["weeks"][number]["days"][number]["items"]): string {
  return items
    .map((it) => {
      const unit = isHoldExercise(it.exercise) ? "giây" : "rep";
      return `${EXERCISES[it.exercise].name}: ${it.sets} hiệp × ${it.target} ${unit}`;
    })
    .join("\n");
}

/** File .ics của cả lộ trình: mỗi buổi là một sự kiện, có nhắc trước 10 phút. */
export function buildProgramIcs(program: Program, opts: CalendarOptions): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GymCoach//Lo trinh//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  for (const s of sessionDates(program, opts.startDate)) {
    const day = program.weeks[s.week].days[s.day];
    const minutes = Math.max(5, day.estimatedMinutes);
    const endTotal = opts.hour * 60 + opts.minute + minutes;
    const endH = Math.floor(endTotal / 60) % 24;
    const endM = endTotal % 60;
    const title = `Tập: Tuần ${s.week + 1} · Buổi ${s.day + 1} (${day.label})`;
    const desc = `${exerciseLines(day.items)}\n\nMở GymCoach > Lộ trình để bắt đầu buổi này.`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${program.id}-${s.week + 1}-${s.day + 1}@gymcoach`,
      `DTSTAMP:${opts.stamp}`,
      `DTSTART:${dtLocal(s.date, opts.hour, opts.minute)}`,
      `DTEND:${dtLocal(s.date, endH, endM)}`,
      `SUMMARY:${escapeText(title)}`,
      `DESCRIPTION:${escapeText(desc)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(title)}`,
      `TRIGGER:-PT${REMINDER_LEAD_MIN}M`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

export function isDateKey(v: string): boolean {
  return DATE_RE.test(v);
}
