import type { MetricDef } from "../metrics";
import type { Joint } from "../landmarks";

export type Severity = "major" | "minor";

/**
 * Một lỗi form. Lỗi được xét trên giá trị tệ nhất trong rep:
 * - when "above": lỗi khi chỉ số vượt threshold ở bất kỳ lúc nào trong rep.
 * - when "below": lỗi khi chỉ số xuống dưới threshold ở bất kỳ lúc nào trong rep.
 */
export interface FaultRule {
  id: string;
  /** Nhãn ngắn để hiển thị trong tổng kết, ví dụ "Lưng cúi". */
  label: string;
  severity: Severity;
  metric: string;
  when: "above" | "below";
  threshold: number;
  /** Các khớp cần tô đỏ trên khung xương khi lỗi này đang xảy ra. */
  highlight: Joint[];
  /** Câu nhắc sửa form, ngắn, tiếng Việt. */
  cue: string;
}

/**
 * Điều kiện vào tư thế cho bài giữ (thay cho kiểm tra nằm ngang của plank).
 * Chỉ tính giây khi chỉ số nằm trong [min, max]. Nếu quá cao thì nhắc tooHighCue.
 */
export interface HoldCheck {
  metric: string;
  min: number;
  max: number;
  hint: string;
  tooHighCue: string;
  highlight: Joint[];
}

/** Vùng cơ thể có thể đang nhạy cảm, người dùng chọn trong hồ sơ. */
export type InjuryZone = "knee" | "wrist" | "lowerBack" | "shoulder";

export interface ExerciseConfig {
  id: string;
  name: string;
  /** "reps" đếm rep (mặc định). "hold" đếm số giây giữ đúng tư thế (plank). */
  mode?: "reps" | "hold";
  holdCheck?: HoldCheck;
  /** Gợi ý nhịp thở hiển thị khi tập. */
  breathing?: string;
  /** Vùng nhạy cảm mà bài này gây áp lực lên; dùng để thay bài an toàn. */
  avoidForInjuries?: InjuryZone[];
  /** Khớp cần thấy để đo (ở ít nhất một bên). */
  requiredJoints: Joint[];
  /** Chỉ số phụ; BẮT BUỘC có khoá "primary" để đếm rep. */
  metrics: Record<string, MetricDef> & { primary: MetricDef };
  /** Góc chính xuống dưới ngưỡng này thì bắt đầu một rep (đi xuống). */
  descendBelow: number;
  /** Góc chính vượt ngưỡng này thì kết thúc rep (đứng lên). */
  ascendAbove: number;
  /** Góc chính phải chạm ≤ giá trị này mới đủ độ sâu để tính là rep chuẩn. */
  goalAngle: number;
  faults: FaultRule[];
}
