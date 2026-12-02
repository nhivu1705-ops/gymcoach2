// Kiểm tra vị trí người tập trước khi bắt đầu (bước "Vào vị trí").
import { getJoint, JOINT_LABEL, type Joint, type Landmarks, MIN_VISIBILITY, SIDES } from "./landmarks";

export interface CalibrationOptions {
  /** Độ tin cậy tối thiểu của khớp. */
  minVisibility?: number;
  /** Khoảng cách tối thiểu từ mép khung hình, tính theo tỉ lệ 0..1. */
  margin?: number;
}

export interface CalibrationResult {
  ready: boolean;
  /** Khớp không thấy ở bên nào với độ tin cậy đủ. */
  missing: Joint[];
  /** Khớp thấy được nhưng nằm sát hoặc ra ngoài mép khung hình. */
  outOfFrame: Joint[];
  /** Câu hướng dẫn ngắn cho người dùng, null khi đã sẵn sàng. */
  hint: string | null;
}

/**
 * Mỗi khớp cần được thấy ở ít nhất một bên, nằm gọn trong khung hình.
 * Với ảnh nhìn ngang chỉ cần một bên, nhìn chính diện thì cả hai đều được.
 */
export function checkCalibration(
  lm: Landmarks,
  requiredJoints: readonly Joint[],
  opts: CalibrationOptions = {},
): CalibrationResult {
  const minVis = opts.minVisibility ?? MIN_VISIBILITY;
  const margin = opts.margin ?? 0.02;
  const missing: Joint[] = [];
  const outOfFrame: Joint[] = [];

  for (const joint of requiredJoints) {
    const visible = SIDES.map((s) => getJoint(lm, joint, s, minVis)).filter((p) => p !== null);
    if (visible.length === 0) {
      missing.push(joint);
      continue;
    }
    const inside = visible.some(
      (p) => p.x >= margin && p.x <= 1 - margin && p.y >= margin && p.y <= 1 - margin,
    );
    if (!inside) outOfFrame.push(joint);
  }

  const ready = missing.length === 0 && outOfFrame.length === 0;
  let hint: string | null = null;
  if (missing.length > 0) {
    hint = `Chưa thấy rõ ${missing.map((j) => JOINT_LABEL[j]).join(", ")}. Đứng lùi ra hoặc đổi góc máy.`;
  } else if (outOfFrame.length > 0) {
    hint = `${outOfFrame.map((j) => JOINT_LABEL[j]).join(", ")} đang sát mép khung hình. Lùi ra một chút.`;
  }
  return { ready, missing, outOfFrame, hint };
}

export type CountdownPhase = "searching" | "countdown" | "done";

export interface CountdownFrame {
  phase: CountdownPhase;
  /** 3, 2, 1 khi đang đếm ngược; null ở các pha khác. */
  count: 3 | 2 | 1 | null;
}

export interface CountdownOptions {
  /** Phải đứng đúng vị trí liên tục bao lâu mới bắt đầu đếm. */
  holdMs?: number;
  /** Thời lượng mỗi số trong 3-2-1. */
  stepMs?: number;
}

/**
 * Máy trạng thái đếm ngược 3-2-1. Nếu người tập rời vị trí trong lúc đếm,
 * đếm ngược bị hủy và quay lại trạng thái tìm vị trí.
 */
export function createCountdown(opts: CountdownOptions = {}) {
  const holdMs = opts.holdMs ?? 800;
  const stepMs = opts.stepMs ?? 1000;
  let phase: CountdownPhase = "searching";
  let holdStart: number | null = null;
  let countStart: number | null = null;

  return {
    update(ready: boolean, t: number): CountdownFrame {
      if (phase === "done") return { phase, count: null };
      if (!ready) {
        phase = "searching";
        holdStart = null;
        countStart = null;
        return { phase, count: null };
      }
      if (phase === "searching") {
        holdStart ??= t;
        if (t - holdStart >= holdMs) {
          phase = "countdown";
          countStart = t;
        }
      }
      if (phase === "countdown" && countStart !== null) {
        const elapsed = t - countStart;
        if (elapsed >= 3 * stepMs) {
          phase = "done";
          return { phase, count: null };
        }
        const count = (3 - Math.floor(elapsed / stepMs)) as 3 | 2 | 1;
        return { phase, count };
      }
      return { phase, count: null };
    },
    reset() {
      phase = "searching";
      holdStart = null;
      countStart = null;
    },
  };
}
