// Báo cáo tuần gộp buổi tập, calo và cân nặng. Hàm thuần: nhận dữ liệu đã có, trả về số liệu và
// mã gợi ý. Gợi ý không tự áp dụng; người dùng phải xác nhận mới đổi kế hoạch.

export interface WeekSession {
  /** "YYYY-MM-DD" */
  date: string;
  /** Số rep chuẩn của buổi đó. */
  validReps: number;
}

export interface WeekDayFood {
  date: string;
  kcal: number;
  targetKcal: number;
}

export interface WeekWeight {
  date: string;
  kg: number;
}

export type WeekSuggestion = "add_session" | "hold_calories" | "review_weight_trend" | "keep_going";

export interface WeeklyReport {
  sessions: number;
  totalValidReps: number;
  /** Lệch trung bình so với mục tiêu calo, theo phần trăm. Null khi không có dữ liệu ăn. */
  avgKcalDeviationPct: number | null;
  /** Thay đổi cân nặng giữa đầu và cuối tuần, kg. Null khi chưa đủ hai lần cân. */
  weightChangeKg: number | null;
  suggestions: WeekSuggestion[];
}

/** Ít hơn số buổi này trong tuần thì gợi ý thêm buổi. */
export const MIN_SESSIONS_PER_WEEK = 2;
/** Lệch calo trung bình vượt mức này (phần trăm) thì gợi ý xem lại calo. */
export const ON_TARGET_PCT = 10;
/** Cân nặng đổi dưới mức này (kg) trong tuần thì coi là không đổi. */
export const FLAT_WEIGHT_KG = 0.2;

const inWeek = (date: string, start: string, end: string) => date >= start && date <= end;

/** Tạo báo cáo cho tuần từ `start` đến `end` (cả hai đầu, định dạng "YYYY-MM-DD"). */
export function buildWeeklyReport(
  start: string,
  end: string,
  data: { sessions: readonly WeekSession[]; food: readonly WeekDayFood[]; weights: readonly WeekWeight[] },
): WeeklyReport {
  const sessions = data.sessions.filter((s) => inWeek(s.date, start, end));
  const food = data.food.filter((f) => inWeek(f.date, start, end) && f.targetKcal > 0);
  const weights = data.weights.filter((w) => inWeek(w.date, start, end)).sort((a, b) => a.date.localeCompare(b.date));

  const avgKcalDeviationPct =
    food.length === 0
      ? null
      : food.reduce((sum, f) => sum + ((f.kcal - f.targetKcal) / f.targetKcal) * 100, 0) / food.length;
  const weightChangeKg = weights.length < 2 ? null : weights[weights.length - 1].kg - weights[0].kg;

  const suggestions: WeekSuggestion[] = [];
  if (sessions.length < MIN_SESSIONS_PER_WEEK) suggestions.push("add_session");
  if (avgKcalDeviationPct !== null && Math.abs(avgKcalDeviationPct) > ON_TARGET_PCT) suggestions.push("hold_calories");
  if (weightChangeKg !== null && Math.abs(weightChangeKg) < FLAT_WEIGHT_KG && sessions.length >= MIN_SESSIONS_PER_WEEK) {
    suggestions.push("review_weight_trend");
  }
  if (suggestions.length === 0) suggestions.push("keep_going");

  return {
    sessions: sessions.length,
    totalValidReps: sessions.reduce((sum, s) => sum + s.validReps, 0),
    avgKcalDeviationPct: avgKcalDeviationPct === null ? null : Math.round(avgKcalDeviationPct * 10) / 10,
    weightChangeKg: weightChangeKg === null ? null : Math.round(weightChangeKg * 10) / 10,
    suggestions,
  };
}
