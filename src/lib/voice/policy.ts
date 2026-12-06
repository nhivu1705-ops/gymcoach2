// Quyết định nên đọc gì và khi nào. Không gọi trình duyệt ở đây, nên test được.
import type { Joint } from "../pose/landmarks";
import type { RepSummary } from "../pose/repCounter";

export type Utterance = { kind: "count" | "cue" | "countdown" | "info" | "confirm"; text: string };

/** Tên khớp đọc to, để người tập ở xa vẫn biết chỗ nào cần sửa. */
export const JOINT_VI: Record<Joint, string> = {
  shoulder: "vai",
  elbow: "khuỷu tay",
  wrist: "cổ tay",
  hip: "hông",
  knee: "đầu gối",
  ankle: "cổ chân",
};

/** Câu nhắc sẽ đọc: nói trước chỗ sai rồi đến cách sửa, ví dụ "Chú ý đầu gối. Đẩy hông ra sau". */
export function cueSpeech(cue: string, joints: readonly Joint[]): string {
  const names = [...new Set(joints)].map((j) => JOINT_VI[j]);
  return names.length > 0 ? `Chú ý ${names.join(" và ")}. ${cue}` : cue;
}

export const COUNT_WORD: Record<3 | 2 | 1, string> = { 3: "Ba", 2: "Hai", 1: "Một" };

export function createSpeechPolicy(opts: { cueCooldownMs?: number } = {}) {
  const cooldown = opts.cueCooldownMs ?? 3000;
  // Cooldown tính riêng cho từng lỗi: lỗi A vừa được nhắc không được phép chặn lỗi B
  const lastCueAt = new Map<string, number>();
  // Lỗi đã được nhắc trong rep hiện tại, để không đọc lặp cả rep
  const saidThisRep = new Set<string>();
  let lastRepHadFault = false;

  // Cooldown theo thời gian cho từng lỗi (dùng cho bài giữ, không có rep)
  const cue = (text: string, t: number, key: string): Utterance | null => {
    const last = lastCueAt.get(key) ?? Number.NEGATIVE_INFINITY;
    if (t - last < cooldown) return null;
    lastCueAt.set(key, t);
    return { kind: "cue", text };
  };

  return {
    /** Đọc số rep chuẩn mỗi lần tăng. Không có cooldown vì đây là phản hồi chính. */
    repCount(validReps: number): Utterance {
      return { kind: "count", text: `Được ${validReps} rep chuẩn` };
    },
    /**
     * Câu nhắc sửa form. Mỗi lỗi (key, mặc định là chính câu nhắc) giới hạn mỗi cooldownMs
     * để không bị đọc lặp, nhưng các lỗi khác nhau vẫn được đọc ngay.
     */
    cue,
    /**
     * Câu nhắc lỗi trong một rep: mỗi lỗi chỉ đọc một lần mỗi rep, không đọc lặp khi giữ nguyên lỗi.
     * Rep kết thúc (afterRep) thì mở lại để lần sau nhắc tiếp nếu lỗi vẫn còn.
     */
    repCue(text: string, t: number, key: string): Utterance | null {
      if (saidThisRep.has(key)) return null;
      const utterance = cue(text, t, key);
      if (utterance) saidThisRep.add(key);
      return utterance;
    },
    /**
     * Xác nhận khi người tập đã sửa: rep trước có lỗi, rep này chuẩn và không lỗi nào.
     * Không nói gì nếu cả hai rep đều sạch, để không đọc quá nhiều.
     */
    afterRep(rep: RepSummary): Utterance | null {
      saidThisRep.clear();
      const hasFault = rep.majorFaults.length + rep.minorFaults.length > 0;
      const fixed = rep.valid && !hasFault && lastRepHadFault;
      lastRepHadFault = hasFault;
      return fixed ? { kind: "confirm", text: "Đúng rồi, giữ như vậy" } : null;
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
