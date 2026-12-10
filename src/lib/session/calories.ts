// Ước tính calo tiêu hao của một buổi tập sức mạnh. Hàm thuần: không đọc giờ hệ thống hay bộ nhớ.
// Công thức: kcal = MET × cân nặng (kg) × giờ, giống phần cardio. MET theo cảm nhận của từng hiệp,
// nên đây chỉ là con số ước lượng (sai số thường khoảng 20–30%).
import type { Feeling } from "./workout";

/** MET cho tập tạ và bài tự trọng theo cảm nhận. Không có cảm nhận thì lấy mức vừa sức. */
export const STRENGTH_MET: Record<Feeling | "none", number> = {
  light: 3.0,
  moderate: 3.5,
  hard: 5.0,
  none: 3.5,
};

/** Buổi dài hơn mức này thường là buổi bị quên kết thúc, không tính calo. */
export const MAX_SESSION_MINUTES = 180;

export interface CalorieInput {
  startedAt: string;
  endedAt: string;
  sets: readonly { feeling: Feeling | null }[];
}

/** Số phút giữa hai mốc ISO. Thiếu hoặc không hợp lệ thì trả về null. */
export function sessionMinutes(startedAt: string, endedAt: string): number | null {
  const start = Date.parse(startedAt);
  const end = Date.parse(endedAt);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return (end - start) / 60_000;
}

/**
 * Calo ước tính của một buổi, làm tròn đến kcal. Trả về null khi không đủ dữ liệu:
 * thiếu cân nặng, không có hiệp, thời lượng không hợp lệ hoặc quá dài.
 */
export function estimateSessionKcal(session: CalorieInput, weightKg: number | null | undefined): number | null {
  if (weightKg === null || weightKg === undefined || !Number.isFinite(weightKg) || weightKg <= 0) return null;
  if (session.sets.length === 0) return null;
  const minutes = sessionMinutes(session.startedAt, session.endedAt);
  if (minutes === null || minutes > MAX_SESSION_MINUTES) return null;
  // MET trung bình theo số hiệp, để buổi nặng và buổi nhẹ ra số khác nhau
  const met = session.sets.reduce((sum, s) => sum + STRENGTH_MET[s.feeling ?? "none"], 0) / session.sets.length;
  return Math.round(met * weightKg * (minutes / 60));
}
