// Kiểm tra quy tắc trả lời tự động do admin nhập, trước khi lưu. Hàm thuần.
import type { AutoRule } from "../coach-chat/auto-reply";
import { translate, type MessageKey } from "../i18n/i18n";

export const MAX_RULES = 40;
export const MAX_KEYWORDS = 12;
export const MAX_ANSWER = 600;
const ID_RE = /^[a-z0-9-]{1,40}$/;

type RuleVars = Record<string, string | number>;
export type RulesResult = { ok: true; rules: AutoRule[] } | { ok: false; error: string; key: MessageKey; vars?: RuleVars };

/** Lỗi có khoá dịch: `error` là tiếng Việt, `key` và `vars` để giao diện dịch lại. */
function fail(key: MessageKey, vars?: RuleVars): RulesResult {
  return { ok: false, error: translate("vi", key, vars), key, vars };
}

export function validateRules(raw: unknown): RulesResult {
  if (!Array.isArray(raw)) return fail("adm.v.rulesList");
  if (raw.length > MAX_RULES) return fail("adm.v.rulesMax", { max: MAX_RULES });
  const seen = new Set<string>();
  const rules: AutoRule[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) return fail("adm.v.ruleShape");
    const r = item as Record<string, unknown>;
    if (typeof r.id !== "string" || !ID_RE.test(r.id)) return fail("adm.v.ruleId");
    if (seen.has(r.id)) return fail("adm.v.ruleDup", { id: r.id });
    seen.add(r.id);
    if (!Array.isArray(r.keywords) || r.keywords.length === 0 || r.keywords.length > MAX_KEYWORDS) {
      return fail("adm.v.ruleKeywords", { id: r.id, max: MAX_KEYWORDS });
    }
    const keywords = r.keywords.filter((k): k is string => typeof k === "string" && k.trim().length > 0).map((k) => k.trim());
    if (keywords.length !== r.keywords.length) return fail("adm.v.ruleKeywordBad", { id: r.id });
    if (typeof r.answer !== "string" || r.answer.trim().length === 0 || r.answer.length > MAX_ANSWER) {
      return fail("adm.v.ruleAnswer", { id: r.id, max: MAX_ANSWER });
    }
    rules.push({ id: r.id, keywords, answer: r.answer.trim(), ...(r.safety === true ? { safety: true } : {}) });
  }
  return { ok: true, rules };
}
