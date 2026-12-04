// Kiểm tra quy tắc trả lời tự động do admin nhập, trước khi lưu. Hàm thuần.
import type { AutoRule } from "../coach-chat/auto-reply";

export const MAX_RULES = 40;
export const MAX_KEYWORDS = 12;
export const MAX_ANSWER = 600;
const ID_RE = /^[a-z0-9-]{1,40}$/;

export function validateRules(raw: unknown): { ok: true; rules: AutoRule[] } | { ok: false; error: string } {
  if (!Array.isArray(raw)) return { ok: false, error: "Dữ liệu quy tắc phải là một danh sách." };
  if (raw.length > MAX_RULES) return { ok: false, error: `Tối đa ${MAX_RULES} quy tắc.` };
  const seen = new Set<string>();
  const rules: AutoRule[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) return { ok: false, error: "Có quy tắc không đúng định dạng." };
    const r = item as Record<string, unknown>;
    if (typeof r.id !== "string" || !ID_RE.test(r.id)) return { ok: false, error: "Mã quy tắc chỉ gồm chữ thường, số và dấu gạch ngang." };
    if (seen.has(r.id)) return { ok: false, error: `Trùng mã quy tắc: ${r.id}.` };
    seen.add(r.id);
    if (!Array.isArray(r.keywords) || r.keywords.length === 0 || r.keywords.length > MAX_KEYWORDS) {
      return { ok: false, error: `Quy tắc ${r.id} cần từ 1 đến ${MAX_KEYWORDS} từ khoá.` };
    }
    const keywords = r.keywords.filter((k): k is string => typeof k === "string" && k.trim().length > 0).map((k) => k.trim());
    if (keywords.length !== r.keywords.length) return { ok: false, error: `Từ khoá của ${r.id} không hợp lệ.` };
    if (typeof r.answer !== "string" || r.answer.trim().length === 0 || r.answer.length > MAX_ANSWER) {
      return { ok: false, error: `Câu trả lời của ${r.id} trống hoặc quá ${MAX_ANSWER} ký tự.` };
    }
    rules.push({ id: r.id, keywords, answer: r.answer.trim(), ...(r.safety === true ? { safety: true } : {}) });
  }
  return { ok: true, rules };
}
