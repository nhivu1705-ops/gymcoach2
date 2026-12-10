import { translate, type MessageKey } from "../i18n/i18n";

/** Một lỗi kiểm tra cấu hình: khoá dịch, biến thay vào, và tên bài nếu lỗi thuộc một bài cụ thể. */
export interface Issue {
  key: MessageKey;
  vars?: Record<string, string | number>;
  name?: string;
}

/** Chữ tiếng Việt của lỗi, dùng cho log và phần `error` dự phòng của API. */
export function issueVi(issue: Issue): string {
  const body = translate("vi", issue.key, issue.vars);
  return issue.name ? `${issue.name}: ${body}` : body;
}
