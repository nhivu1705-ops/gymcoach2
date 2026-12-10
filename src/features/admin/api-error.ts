import type { MessageKey } from "@/lib/i18n/i18n";

/** Lỗi trả từ API quản trị: `errorKey` để dịch theo ngôn ngữ đang chọn, `error` là chữ tiếng Việt dự phòng. */
/** Một lỗi kiểm tra cấu hình bài tập: khoá, biến, và tên bài nếu có. */
export interface ApiIssue {
  key: MessageKey;
  vars?: Record<string, string | number>;
  name?: string;
}

export interface ApiErr {
  error?: string | null;
  errorKey?: MessageKey | null;
  errorVars?: Record<string, string | number> | null;
  issues?: ApiIssue[] | null;
}

type Tr = (key: MessageKey, vars?: Record<string, string | number>) => string;

/** Chữ hiển thị cho một lỗi. Không có lỗi thì trả về null. */
export function errText(e: ApiErr | null | undefined, t: Tr): string | null {
  if (!e) return null;
  if (e.issues && e.issues.length > 0) {
    return e.issues.map((i) => (i.name ? `${i.name}: ${t(i.key, i.vars)}` : t(i.key, i.vars))).join(" ");
  }
  if (e.errorKey) return t(e.errorKey, e.errorVars ?? undefined);
  return e.error ?? null;
}

/** Dùng lỗi từ phản hồi nếu có, không thì dùng khoá dự phòng. */
export function pick(d: ApiErr, fallback: MessageKey): ApiErr {
  return d.error || d.errorKey || d.issues?.length ? d : { errorKey: fallback };
}
