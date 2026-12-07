// Chấm kỹ thuật tức thời cho chế độ "kiểm tra kỹ thuật": không đếm rep, chỉ cho biết
// hiện tại tư thế có lỗi nào không. Dùng lại bảng lỗi của từng bài để không lặp logic.
import type { ExerciseConfig } from "./exercises/types";
import { faultCuesOf, type FaultCue } from "./faultCues";

export type FormStatus = "unseen" | "good" | "fix";

export interface FormCheckResult {
  status: FormStatus;
  cues: FaultCue[];
}

// Khoá của chỉ số chính trong cfg.metrics. Đếm rep và kiểm tra kỹ thuật đều dựa vào nó.
const PRIMARY_KEY = "primary";

/**
 * Đánh giá một khung hình. `visible` lấy từ calibration: khi chưa thấy đủ khớp thì
 * không chấm lỗi, tránh báo sai (quy tắc "độ tin cậy trước khi đo" trong CLAUDE.md).
 */
export function evaluateForm(
  config: ExerciseConfig,
  values: Readonly<Record<string, number | null | undefined>>,
  visible: boolean,
): FormCheckResult {
  const primary = values[PRIMARY_KEY];
  if (!visible || primary === null || primary === undefined) return { status: "unseen", cues: [] };
  const active = config.faults.filter((f) => {
    const v = values[f.metric];
    if (v === null || v === undefined) return false;
    return f.when === "above" ? v > f.threshold : v < f.threshold;
  });
  const cues = faultCuesOf(active);
  return { status: cues.length > 0 ? "fix" : "good", cues };
}
