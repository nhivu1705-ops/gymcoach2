// Chat trực tiếp với PT (người thật). Logic thuần: kiểm tra tin nhắn, sắp xếp, trạng thái chờ trả lời.

export const PT_MSG_MAX = 1000;

export type PtSender = "user" | "pt";

export interface PtMessage {
  id: string;
  from: PtSender;
  body: string;
  /** Thời điểm ISO. */
  at: string;
}

export type Checked<T> = { ok: true; value: T } | { ok: false; error: string };

export function checkPtBody(raw: unknown): Checked<{ body: string }> {
  if (typeof raw !== "object" || raw === null) return { ok: false, error: "Dữ liệu không đúng định dạng." };
  const body = typeof (raw as Record<string, unknown>).body === "string" ? ((raw as Record<string, unknown>).body as string).trim() : "";
  if (!body) return { ok: false, error: "Tin nhắn không được trống." };
  if (body.length > PT_MSG_MAX) return { ok: false, error: `Tin nhắn tối đa ${PT_MSG_MAX} ký tự.` };
  return { ok: true, value: { body } };
}

export function sortByTime(msgs: readonly PtMessage[]): PtMessage[] {
  return [...msgs].sort((a, b) => a.at.localeCompare(b.at));
}

/** Người dùng nhắn mà PT chưa trả lời lần nào sau tin cuối. */
export function waitingForPt(msgs: readonly PtMessage[]): boolean {
  const sorted = sortByTime(msgs);
  return sorted.length > 0 && sorted[sorted.length - 1].from === "user";
}

/** Số tin nhắn của người dùng chưa có phản hồi, tính từ tin PT cuối cùng. */
export function unansweredCount(msgs: readonly PtMessage[]): number {
  let n = 0;
  for (const m of sortByTime(msgs)) n = m.from === "pt" ? 0 : n + 1;
  return n;
}

export function isPtMessage(v: unknown): v is PtMessage {
  if (typeof v !== "object" || v === null) return false;
  const m = v as Record<string, unknown>;
  return typeof m.id === "string" && (m.from === "user" || m.from === "pt") && typeof m.body === "string" && typeof m.at === "string";
}
