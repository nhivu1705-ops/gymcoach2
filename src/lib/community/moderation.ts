// Hàng chờ kiểm duyệt cho admin. Thuần: nhận danh sách câu hỏi, trả về kết quả mới.
import type { Question } from "./qa";

export type ModerationAction = "hide" | "show" | "clear";

/** Bài có báo cáo hoặc đang bị ẩn, bài nhiều báo cáo nhất xếp đầu. */
export function moderationQueue(questions: readonly Question[]): Question[] {
  return questions
    .filter((q) => q.reports > 0 || q.hidden)
    .sort((a, b) => b.reports - a.reports || a.createdAt.localeCompare(b.createdAt));
}

/** Admin xử lý một bài. "clear" xóa báo cáo và hiện lại bài, dùng khi báo cáo sai. */
export function applyModeration(q: Question, action: ModerationAction): Question {
  if (action === "hide") return { ...q, hidden: true };
  if (action === "show") return { ...q, hidden: false };
  return { ...q, hidden: false, reports: 0, reporters: [] };
}

export function isModerationAction(v: unknown): v is ModerationAction {
  return v === "hide" || v === "show" || v === "clear";
}
