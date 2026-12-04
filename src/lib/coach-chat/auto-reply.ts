// Trả lời tự động cho các câu hỏi thường gặp, không cần gọi AI. Hàm thuần.
// So khớp theo cụm từ nguyên vẹn sau khi bỏ dấu, nên "chóng mặt" và "chong mat" đều khớp.

export interface AutoRule {
  id: string;
  /** Các cụm từ kích hoạt. Chỉ cần một cụm khớp. */
  keywords: string[];
  answer: string;
  /** Quy tắc an toàn: luôn được ưu tiên hơn các quy tắc thường. */
  safety?: boolean;
}

/** Chữ thường, bỏ dấu tiếng Việt, đổi mọi ký tự không phải chữ hay số thành khoảng trắng. */
export function normalizeVi(text: string): string {
  return text
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function containsPhrase(tokens: readonly string[], phrase: string): boolean {
  const p = normalizeVi(phrase).split(" ");
  if (p.length === 0 || p[0] === "") return false;
  for (let i = 0; i + p.length <= tokens.length; i++) {
    if (p.every((w, j) => tokens[i + j] === w)) return true;
  }
  return false;
}

/**
 * Quy tắc đầu tiên khớp được chọn. Quy tắc an toàn được xét trước, rồi tới các quy tắc thường theo thứ tự trong danh sách.
 */
export function matchAutoReply(text: string, rules: readonly AutoRule[]): AutoRule | null {
  const tokens = normalizeVi(text).split(" ").filter(Boolean);
  if (tokens.length === 0) return null;
  const ordered = [...rules.filter((r) => r.safety), ...rules.filter((r) => !r.safety)];
  for (const rule of ordered) {
    if (rule.keywords.some((k) => containsPhrase(tokens, k))) return rule;
  }
  return null;
}
