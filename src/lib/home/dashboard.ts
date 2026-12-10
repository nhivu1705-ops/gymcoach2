// Số liệu cho trang Tổng quan: buổi và phút tập trong tuần, chuỗi ngày, biểu đồ 7 ngày. Hàm thuần.
import { currentStreak, localDateKey, trainedDays, type SessionRecord } from "../progress/history";
import type { MessageKey } from "../i18n/i18n";

/** Khoá nhãn thứ trong tuần, từ thứ Hai đến Chủ nhật. */
export const WEEKDAY_LABELS: readonly MessageKey[] = ["wk.short.0", "wk.short.1", "wk.short.2", "wk.short.3", "wk.short.4", "wk.short.5", "wk.short.6"];

export interface DashboardStats {
  weekSessions: number;
  weekMinutes: number;
  streak: number;
  /** Số buổi mục tiêu trong tuần (lấy từ bảng hỏi ban đầu). */
  target: number;
  trainedToday: boolean;
  /** Số buổi mỗi ngày trong tuần, từ thứ Hai tới Chủ nhật. */
  activity: { labelKey: MessageKey; sessions: number; key: string }[];
}

/** Khoá ngày của thứ Hai..Chủ nhật trong tuần chứa `now`. */
export function weekKeys(now: Date): string[] {
  const mondayOffset = (now.getDay() + 6) % 7;
  const keys: string[] = [];
  for (let i = 0; i < 7; i++) {
    keys.push(localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset + i, 12)));
  }
  return keys;
}

export function dashboardStats(sessions: readonly SessionRecord[], now: Date, target: number): DashboardStats {
  const keys = weekKeys(now);
  const keySet = new Set(keys);
  const perDay = new Map<string, number>(keys.map((k) => [k, 0]));
  let weekSessions = 0;
  let weekMinutes = 0;
  for (const s of sessions) {
    const day = localDateKey(new Date(s.startedAt));
    if (!keySet.has(day)) continue;
    weekSessions += 1;
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
    const minutes = (new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime()) / 60000;
    if (minutes > 0) weekMinutes += minutes;
  }
  const todayKey = localDateKey(now);
  return {
    weekSessions,
    weekMinutes: Math.round(weekMinutes),
    streak: currentStreak(trainedDays(sessions), now),
    target,
    trainedToday: (perDay.get(todayKey) ?? 0) > 0,
    activity: keys.map((key, i) => ({ labelKey: WEEKDAY_LABELS[i], sessions: perDay.get(key) ?? 0, key })),
  };
}

/** Gợi ý ngắn trên trang Tổng quan, chọn theo số liệu tuần và vùng đang chú ý. */
export function dashboardTip(stats: DashboardStats, injuryCount: number): string {
  if (injuryCount > 0) return "Bạn đang chú ý vùng đau. Các bài gây áp lực đã được thay tự động trong buổi tập.";
  if (stats.streak === 0) return "Bắt đầu lại bằng một buổi nhẹ khoảng 10 phút. Đều đặn quan trọng hơn cường độ.";
  if (stats.weekSessions >= stats.target) return "Bạn đã đạt mục tiêu tuần. Ngủ đủ và nghỉ ngơi là phần giúp cơ phát triển.";
  const left = stats.target - stats.weekSessions;
  return `Còn ${left} buổi nữa để đạt mục tiêu tuần. Chọn buổi ngắn nếu hôm nay bận.`;
}
