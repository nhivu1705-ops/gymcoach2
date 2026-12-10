import { translate, type MessageKey } from "../i18n/i18n";

// Hỏi đáp cộng đồng: logic thuần. Không đọc thời gian hay kho dữ liệu ở đây, truyền vào làm tham số.

export const TITLE_MIN = 5;
export const TITLE_MAX = 120;
export const BODY_MAX = 2000;
export const ANSWER_MAX = 1000;
export const TAG_MAX = 40;
/** Số báo cáo để tự ẩn bài, chờ admin xem lại. */
export const AUTO_HIDE_REPORTS = 3;
/** Tối đa câu trả lời trong một câu hỏi, để một bản ghi không phình mãi. */
export const MAX_ANSWERS = 50;

export interface Answer {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
  helpful: number;
}

export interface Question {
  id: string;
  authorName: string;
  title: string;
  body: string;
  tag: string | null;
  createdAt: string;
  answers: Answer[];
  reports: number;
  hidden: boolean;
  /** Băm email của người đã báo cáo, để một người không báo cáo nhiều lần. */
  reporters: string[];
}

type Vars = Record<string, string | number>;
/** Kết quả kiểm tra: lỗi có khoá dịch (`key`, `vars`) và chữ tiếng Việt dự phòng (`error`). */
export type Checked<T> = { ok: true; value: T } | { ok: false; error: string; key: MessageKey; vars?: Vars };

function fail(key: MessageKey, vars?: Vars): { ok: false; error: string; key: MessageKey; vars?: Vars } {
  return { ok: false, error: translate("vi", key, vars), key, vars };
}

// Số điện thoại Việt Nam và email, để không đăng thông tin cá nhân công khai
const PHONE_RE = /(?:\+?84|0)[\s.-]?\d{2,3}[\s.-]?\d{3}[\s.-]?\d{3,4}/;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

export function containsPersonalInfo(text: string): boolean {
  return PHONE_RE.test(text) || EMAIL_RE.test(text);
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export function checkQuestionInput(raw: unknown): Checked<{ title: string; body: string; tag: string | null }> {
  if (typeof raw !== "object" || raw === null) return fail("adm.e.badFormat");
  const r = raw as Record<string, unknown>;
  const title = str(r.title);
  const body = str(r.body);
  const tag = str(r.tag);
  if (title.length < TITLE_MIN) return fail("cm.v.titleMin", { min: TITLE_MIN });
  if (title.length > TITLE_MAX) return fail("cm.v.titleMax", { max: TITLE_MAX });
  if (body.length > BODY_MAX) return fail("cm.v.bodyMax", { max: BODY_MAX });
  if (tag.length > TAG_MAX) return fail("cm.v.tagMax", { max: TAG_MAX });
  if (containsPersonalInfo(`${title} ${body} ${tag}`)) return fail("cm.v.personal");
  return { ok: true, value: { title, body, tag: tag || null } };
}

export function checkAnswerInput(raw: unknown): Checked<{ body: string }> {
  if (typeof raw !== "object" || raw === null) return fail("adm.e.badFormat");
  const body = str((raw as Record<string, unknown>).body);
  if (!body) return fail("cm.v.answerEmpty");
  if (body.length > ANSWER_MAX) return fail("cm.v.answerMax", { max: ANSWER_MAX });
  if (containsPersonalInfo(body)) return fail("cm.v.personal");
  return { ok: true, value: { body } };
}

/** Chặn đăng quá nhanh: phải cách lần đăng trước ít nhất `cooldownMs`. */
export function canPost(lastPostAtMs: number | null, nowMs: number, cooldownMs: number): boolean {
  return lastPostAtMs === null || nowMs - lastPostAtMs >= cooldownMs;
}

export function newQuestion(id: string, author: string, input: { title: string; body: string; tag: string | null }, nowIso: string): Question {
  return { id, authorName: author, title: input.title, body: input.body, tag: input.tag, createdAt: nowIso, answers: [], reports: 0, hidden: false, reporters: [] };
}

export function addAnswer(q: Question, answer: Answer): Question {
  if (q.answers.length >= MAX_ANSWERS) return q;
  return { ...q, answers: [...q.answers, answer] };
}

export function markHelpful(q: Question, answerId: string): Question {
  return { ...q, answers: q.answers.map((a) => (a.id === answerId ? { ...a, helpful: a.helpful + 1 } : a)) };
}

/** Báo cáo một lần cho mỗi người. Đủ ngưỡng thì ẩn bài, chờ admin xem. */
export function reportQuestion(q: Question, reporterHash: string): Question {
  if (q.reporters.includes(reporterHash)) return q;
  const reports = q.reports + 1;
  return { ...q, reports, reporters: [...q.reporters, reporterHash], hidden: q.hidden || reports >= AUTO_HIDE_REPORTS };
}

export function isVisible(q: Question): boolean {
  return !q.hidden;
}
