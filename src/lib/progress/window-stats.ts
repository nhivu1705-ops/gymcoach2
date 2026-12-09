// Khối lượng, thời gian và số bài trong một khoảng ngày gần đây. Hàm thuần: "hôm nay" được truyền vào.
// Streak và chuỗi dài nhất đã có ở history.ts nên không lặp lại ở đây.
import { localDateKey, type SessionRecord } from "./history";

/**
 * Khối lượng của một buổi, kg: tổng tạ × rep chuẩn trên các hiệp.
 * Dùng rep chuẩn để khớp với triết lý "Form trước, số sau". Hiệp không ghi tạ thì không cộng.
 */
export function sessionVolumeKg(session: SessionRecord): number {
  let total = 0;
  for (const set of session.sets) {
    const w = set.weightKg;
    if (w === undefined || w === null || !Number.isFinite(w) || w <= 0) continue;
    if (!Number.isFinite(set.validReps) || set.validReps <= 0) continue;
    total += w * set.validReps;
  }
  return Math.round(total * 10) / 10;
}

/** Số phút tập của một buổi, làm tròn xuống. Nếu thời gian không hợp lệ thì trả về 0. */
export function sessionMinutes(session: SessionRecord): number {
  const start = Date.parse(session.startedAt);
  const end = Date.parse(session.endedAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.floor((end - start) / 60000);
}

/**
 * Các buổi rơi trong `days` ngày theo giờ địa phương, tính cả `now`.
 * days = 7 nghĩa là 7 ngày gần nhất, gồm hôm nay.
 */
export function sessionsInWindow(sessions: readonly SessionRecord[], now: Date, days: number): SessionRecord[] {
  if (!Number.isInteger(days) || days <= 0) return [];
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const startKey = localDateKey(start);
  const endKey = localDateKey(now);
  return sessions.filter((s) => {
    const key = localDateKey(new Date(s.startedAt));
    return key >= startKey && key <= endKey;
  });
}

export function volumeInWindow(sessions: readonly SessionRecord[], now: Date, days: number): number {
  const total = sessionsInWindow(sessions, now, days).reduce((sum, s) => sum + sessionVolumeKg(s), 0);
  return Math.round(total * 10) / 10;
}

export function minutesInWindow(sessions: readonly SessionRecord[], now: Date, days: number): number {
  return sessionsInWindow(sessions, now, days).reduce((sum, s) => sum + sessionMinutes(s), 0);
}

/** Số bài tập khác nhau đã làm trong khoảng ngày, đếm theo mã bài. */
export function exercisesInWindow(sessions: readonly SessionRecord[], now: Date, days: number): number {
  const ids = new Set<string>();
  for (const s of sessionsInWindow(sessions, now, days)) for (const set of s.sets) ids.add(set.exercise);
  return ids.size;
}
