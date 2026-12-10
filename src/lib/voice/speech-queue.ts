// Hàng đợi câu nhắc để các câu không đè lên nhau. Hàm thuần: thời gian được truyền vào, không đọc đồng hồ.
// Quy tắc: câu cùng khoá thì câu mới thay câu cũ (lỗi đang sửa dở không đọc hai bản), câu quá cũ thì bỏ
// (rep đã qua thì nhắc lại không còn đúng), và chỉ giữ số câu chờ tối đa để không tích lũy trễ.

export interface QueuedLine {
  key: string;
  text: string;
  /** Thời điểm câu được xếp vào hàng (ms, cùng đồng hồ với `now`). */
  at: number;
}

export interface SpeechQueueOptions {
  /** Câu chờ lâu hơn khoảng này thì bỏ. */
  maxAgeMs?: number;
  /** Số câu chờ tối đa; quá thì bỏ câu cũ nhất. */
  maxPending?: number;
}

export interface SpeechQueue {
  push(line: QueuedLine): void;
  /** Lấy câu tiếp theo còn tươi, bỏ các câu đã quá cũ. Trả null nếu không còn gì. */
  next(now: number): QueuedLine | null;
  /** Xoá hết câu chờ, dùng khi có lệnh ngắt (đếm ngược, bắt đầu). */
  clear(): void;
  size(): number;
}

export const SPEECH_MAX_AGE_MS = 4000;
export const SPEECH_MAX_PENDING = 3;

export function createSpeechQueue(opts: SpeechQueueOptions = {}): SpeechQueue {
  const maxAge = opts.maxAgeMs ?? SPEECH_MAX_AGE_MS;
  const maxPending = opts.maxPending ?? SPEECH_MAX_PENDING;
  let pending: QueuedLine[] = [];

  return {
    push(line) {
      // Cùng khoá thì thay câu cũ, giữ đúng một câu chờ cho mỗi khoá
      pending = pending.filter((p) => p.key !== line.key);
      pending.push(line);
      while (pending.length > maxPending) pending.shift();
    },
    next(now) {
      pending = pending.filter((p) => now - p.at <= maxAge);
      return pending.shift() ?? null;
    },
    clear() {
      pending = [];
    },
    size() {
      return pending.length;
    },
  };
}
