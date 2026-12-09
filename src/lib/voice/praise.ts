// Lời khen khi người tập làm đúng liên tiếp, để app nghe giống PT đứng cạnh chứ không chỉ nhắc lỗi.
// Hàm thuần: không đọc thời gian, không đọc bộ nhớ. Câu khen dưới đây là tiếng Việt có dấu, viết tay.
import type { RepSummary } from "@/lib/pose/repCounter";

/** Cứ đúng bao nhiêu rep liên tiếp thì khen một lần. */
export const CLEAN_STREAK_EVERY = 3;

export const PRAISE_LINES: readonly string[] = [
  "Đúng rồi, giữ nhịp này",
  "Lưng thẳng quá đẹp",
  "Chuẩn form, cứ thế nhé",
  "Rep này rất sạch",
  "Tốt lắm, giữ tốc độ đều",
];

/** Rep được tính là sạch khi chuẩn và không có lỗi nào, kể cả lỗi nhẹ. */
export function isCleanRep(rep: RepSummary): boolean {
  return rep.valid && rep.majorFaults.length === 0 && rep.minorFaults.length === 0;
}

/** Số rep sạch liên tiếp sau rep vừa xong. Rep có lỗi thì về 0. */
export function nextCleanStreak(streak: number, rep: RepSummary): number {
  return isCleanRep(rep) ? streak + 1 : 0;
}

/** Câu khen cho chuỗi hiện tại, hoặc null nếu chưa đến mốc. Câu đổi dần theo mốc. */
export function praiseFor(streak: number): string | null {
  if (streak <= 0 || streak % CLEAN_STREAK_EVERY !== 0) return null;
  const step = streak / CLEAN_STREAK_EVERY - 1;
  return PRAISE_LINES[step % PRAISE_LINES.length];
}
