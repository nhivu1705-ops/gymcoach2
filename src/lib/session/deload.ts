// Gợi ý nghỉ nhẹ (deload) khi form giảm hoặc thấy quá mệt nhiều buổi liền. Hàm thuần.
import type { SessionRecord } from "../progress/history";
import { summarizeSession } from "../progress/history";

export const DELOAD_WINDOW = 3;

export interface DeloadAdvice {
  recommend: boolean;
  reason: string | null;
}

export function deloadAdvice(sessions: readonly SessionRecord[]): DeloadAdvice {
  const recent = [...sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, DELOAD_WINDOW);
  if (recent.length < DELOAD_WINDOW) return { recommend: false, reason: null };
  const lowForm = recent.filter((s) => summarizeSession(s).formPct < 70).length === DELOAD_WINDOW;
  const hardCount = recent.filter((s) => s.sets.some((x) => x.feeling === "hard")).length;
  if (lowForm) return { recommend: true, reason: "Form dưới 70% ba buổi liền. Nên nghỉ nhẹ 1 tuần để cơ hồi phục." };
  if (hardCount === DELOAD_WINDOW) return { recommend: true, reason: "Ba buổi liền thấy nặng. Nên giảm khối lượng một tuần." };
  return { recommend: false, reason: null };
}
