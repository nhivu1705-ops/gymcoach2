// Nhắc giờ tập. Hàm thuần: thời gian và lịch sử được truyền vào, không đọc Date.now() hay localStorage.

export const REMINDER_KEY = "gymcoach.reminder.v1";

export interface ReminderPref {
  enabled: boolean;
  /** Giờ nhắc, 0–23 theo giờ máy người dùng. */
  hour: number;
  minute: number;
  /** Các thứ trong tuần cần nhắc: 0 là Chủ nhật, 6 là thứ Bảy. */
  days: number[];
}

export const DEFAULT_REMINDER: ReminderPref = { enabled: false, hour: 18, minute: 0, days: [1, 3, 5] };

export function isReminderPref(v: unknown): v is ReminderPref {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.enabled === "boolean" &&
    Number.isInteger(o.hour) && (o.hour as number) >= 0 && (o.hour as number) <= 23 &&
    Number.isInteger(o.minute) && (o.minute as number) >= 0 && (o.minute as number) <= 59 &&
    Array.isArray(o.days) && o.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
  );
}

export type ReminderState = "off" | "waiting" | "due" | "done";

/**
 * Trạng thái nhắc tại thời điểm `now`.
 * - off: chưa bật, hoặc hôm nay không nằm trong lịch nhắc.
 * - done: hôm nay đã có buổi tập.
 * - due: đã tới giờ nhắc mà chưa tập.
 * - waiting: chưa tới giờ.
 */
export function reminderState(pref: ReminderPref, now: Date, trainedToday: boolean): ReminderState {
  if (!pref.enabled || !pref.days.includes(now.getDay())) return "off";
  if (trainedToday) return "done";
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  return minutesNow >= pref.hour * 60 + pref.minute ? "due" : "waiting";
}

/** Chuỗi giờ dạng HH:MM để hiển thị và đặt cho ô nhập giờ. */
export function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** Đọc giờ dạng HH:MM. Trả về null nếu sai định dạng. */
export function parseTime(raw: string): { hour: number; minute: number } | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(raw.trim());
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}
