// Quyết định nên đọc gì và khi nào. Không gọi trình duyệt ở đây, nên test được.
export type Utterance = { kind: "count" | "cue" | "countdown" | "info"; text: string };

export const COUNT_WORD: Record<3 | 2 | 1, string> = { 3: "Ba", 2: "Hai", 1: "Một" };

export function createSpeechPolicy(opts: { cueCooldownMs?: number } = {}) {
  const cooldown = opts.cueCooldownMs ?? 3000;
  let lastCueAt = Number.NEGATIVE_INFINITY;

  return {
    /** Đọc số rep chuẩn mỗi lần tăng. Không có cooldown vì đây là phản hồi chính. */
    repCount(validReps: number): Utterance {
      return { kind: "count", text: `Được ${validReps} rep chuẩn` };
    },
    /** Câu nhắc sửa form, giới hạn mỗi cooldownMs để không bị nói đè. */
    cue(text: string, t: number): Utterance | null {
      if (t - lastCueAt < cooldown) return null;
      lastCueAt = t;
      return { kind: "cue", text };
    },
    countdown(count: 3 | 2 | 1 | null): Utterance | null {
      if (count === null) return null;
      return { kind: "countdown", text: COUNT_WORD[count] };
    },
    start(): Utterance {
      return { kind: "countdown", text: "Bắt đầu" };
    },
  };
}
