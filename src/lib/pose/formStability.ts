// Làm ổn định kết quả kiểm tra kỹ thuật qua nhiều khung hình.
// Một khung nhiễu (khớp rung, người chớp) không được đổi câu nhắc trên màn hình.
// Trạng thái "lỗi" chỉ hiện khi lỗi kéo dài đủ số khung, và chỉ tắt khi khung tốt kéo dài đủ.
// Hàm thuần: không đọc thời gian, mỗi lần gọi là một khung hình.
import type { FormCheckResult } from "./formCheck";

export interface FormStabilityOptions {
  /** Số khung lỗi liên tiếp cần có trước khi báo lỗi. */
  badFrames: number;
  /** Số khung tốt liên tiếp cần có trước khi xoá lỗi đã báo. */
  goodFrames: number;
}

export const DEFAULT_FORM_STABILITY: FormStabilityOptions = { badFrames: 3, goodFrames: 5 };

export interface FormStabilityState {
  shown: FormCheckResult;
  bad: number;
  good: number;
}

export const INITIAL_FORM_STABILITY: FormStabilityState = { shown: { status: "unseen", cues: [] }, bad: 0, good: 0 };

export function stepFormStability(
  state: FormStabilityState,
  raw: FormCheckResult,
  opts: FormStabilityOptions = DEFAULT_FORM_STABILITY,
): FormStabilityState {
  if (raw.status === "unseen") {
    // Mất người thì không giữ lỗi cũ: để người dùng biết đang không thấy họ
    return { shown: raw, bad: 0, good: 0 };
  }
  if (raw.status === "fix") {
    const bad = state.bad + 1;
    const good = 0;
    if (bad >= opts.badFrames) return { shown: { status: "fix", cues: raw.cues }, bad, good };
    // Chưa đủ khung lỗi: giữ kết quả đang hiện, nhưng nếu đang hiện "tốt" thì vẫn giữ tốt
    return { shown: state.shown.status === "fix" ? { status: "fix", cues: raw.cues } : state.shown, bad, good };
  }
  // raw.status === "good"
  const good = state.good + 1;
  const bad = 0;
  if (good >= opts.goodFrames || state.shown.status !== "fix") {
    return { shown: { status: "good", cues: [] }, bad, good };
  }
  return { shown: state.shown, bad, good };
}
