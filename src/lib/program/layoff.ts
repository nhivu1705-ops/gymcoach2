// Phát hiện người dùng quay lại sau một thời gian nghỉ, để lộ trình tuần đầu nhẹ hơn. Hàm thuần.
import { trainedDays, type SessionRecord } from "../progress/history";

/** Nghỉ từ bao nhiêu ngày thì coi là quay lại sau nghỉ dài. */
export const LAYOFF_DAYS = 14;

const KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function utcMs(key: string): number | null {
  const m = KEY_RE.exec(key);
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/** Số ngày từ `fromKey` đến `toKey` (YYYY-MM-DD). Null nếu một trong hai không hợp lệ. */
export function daysBetween(fromKey: string, toKey: string): number | null {
  const a = utcMs(fromKey);
  const b = utcMs(toKey);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86_400_000);
}

/** Ngày tập gần nhất cách hôm nay bao nhiêu ngày. Null nếu chưa có buổi nào. */
export function daysSinceLastTraining(sessions: readonly SessionRecord[], todayKey: string): number | null {
  const days = [...trainedDays(sessions)].sort();
  if (days.length === 0) return null;
  return daysBetween(days[days.length - 1], todayKey);
}

/** Người mới chưa có buổi nào không được coi là quay lại sau nghỉ. */
export function isReturnFromLayoff(sessions: readonly SessionRecord[], todayKey: string, thresholdDays = LAYOFF_DAYS): boolean {
  const since = daysSinceLastTraining(sessions, todayKey);
  return since !== null && since >= thresholdDays;
}
