// Chuyển dữ liệu đã lưu (buổi tập, cân nặng) thành đầu vào của báo cáo tuần. Hàm thuần: không đọc localStorage hay đồng hồ.
import { weekDates } from "../home/week-strip";
import type { BodyEntry } from "../body/body";
import { localDateKey, summarizeSession, type SessionRecord } from "../progress/history";
import { buildWeeklyReport, type WeekSession, type WeekWeight, type WeeklyReport } from "./weekly";

/**
 * Báo cáo của tuần chứa `todayKey` (thứ Hai đến Chủ nhật).
 * Chưa đưa calo vào: cần mục tiêu calo theo từng ngày, hiện chưa lưu cùng nhật ký ăn.
 * Vì vậy gợi ý "hold_calories" chưa hoạt động cho đến khi có dữ liệu đó.
 */
export function weeklyReportFor(todayKey: string, history: readonly SessionRecord[], body: readonly BodyEntry[]): WeeklyReport {
  const days = weekDates(todayKey);
  const sessions: WeekSession[] = history.map((s) => ({
    // Ngày theo giờ địa phương của buổi tập, đúng với cách lịch đang hiển thị
    date: localDateKey(new Date(s.startedAt)),
    validReps: summarizeSession(s).validTotal,
  }));
  const weights: WeekWeight[] = body.map((b) => ({ date: b.date, kg: b.weightKg }));
  return buildWeeklyReport(days[0], days[6], { sessions, food: [], weights });
}
