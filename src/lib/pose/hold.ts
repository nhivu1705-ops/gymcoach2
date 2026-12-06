// Bộ đếm giữ tư thế (plank). Đếm số giây thân nằm ngang và đúng form.
// "Form trước, số sau": chỉ giây không có lỗi nặng mới được tính vào validSeconds.
import type { ExerciseConfig } from "./exercises/types";
import { measure } from "./metrics";
import { getJoint, JOINT_LABEL, type Joint, type Landmarks, SIDES, visibleSide } from "./landmarks";
import type { Point } from "./math";
import { faultCuesOf, type FaultCue } from "./faultCues";

// Khoảng cách tối đa giữa hai khung (ms). Nếu lớn hơn, coi như mất hình và không cộng giây.
const MAX_STEP_MS = 500;
// Thân được coi là nằm ngang khi đoạn vai→cổ chân lệch không quá 35° so với phương ngang
const HORIZONTAL_MAX_DEG = 35;

function midpoint(lm: Landmarks, joint: Joint): Point | null {
  const pts = SIDES.map((s) => getJoint(lm, joint, s)).filter((p): p is Point => p !== null);
  if (pts.length === 0) return null;
  return {
    x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
    y: pts.reduce((s, p) => s + p.y, 0) / pts.length,
  };
}

/** true: nằm ngang, false: đứng/nghiêng, null: không đủ khớp để xét. */
export function isHorizontal(lm: Landmarks): boolean | null {
  const shoulder = midpoint(lm, "shoulder");
  const ankle = midpoint(lm, "ankle");
  if (!shoulder || !ankle) return null;
  const dx = Math.abs(ankle.x - shoulder.x);
  const dy = Math.abs(ankle.y - shoulder.y);
  if (dx === 0 && dy === 0) return false;
  return (Math.atan2(dy, dx) * 180) / Math.PI <= HORIZONTAL_MAX_DEG;
}

export interface HoldFrame {
  visible: boolean;
  hint: string | null;
  inPosition: boolean;
  validSeconds: number;
  totalSeconds: number;
  activeFaults: string[];
  highlightJoints: Joint[];
  cue: string | null;
  faultCues: FaultCue[];
}

const toSeconds = (ms: number) => Math.floor(ms / 1000);

export function createHoldCounter(config: ExerciseConfig) {
  let validMs = 0;
  let totalMs = 0;
  let lastT: number | null = null;

  return {
    update(lm: Landmarks, t: number): HoldFrame {
      const missing = config.requiredJoints.filter((j) => visibleSide(lm, j) === null);
      const value = measure(config.metrics.primary, lm);
      if (missing.length > 0 || value === null) {
        lastT = null;
        return {
          visible: false,
          hint:
            missing.length > 0
              ? `Chưa thấy rõ ${missing.map((j) => JOINT_LABEL[j]).join(", ")}.`
              : "Đứng lùi ra để thấy toàn thân.",
          inPosition: false,
          validSeconds: toSeconds(validMs),
          totalSeconds: toSeconds(totalMs),
          activeFaults: [],
          highlightJoints: [],
          cue: null,
          faultCues: [],
        };
      }

      const dt = lastT === null ? 0 : Math.min(MAX_STEP_MS, Math.max(0, t - lastT));
      lastT = t;
      const check = config.holdCheck;
      const checkValue = check ? (check.metric === "primary" ? value : measure(config.metrics[check.metric], lm)) : null;
      const inPosition = check
        ? checkValue !== null && checkValue >= check.min && checkValue <= check.max
        : isHorizontal(lm) === true;
      const tooHigh = check !== undefined && checkValue !== null && checkValue > (check?.max ?? Infinity);
      const active = config.faults.filter((f) => (f.when === "above" ? value > f.threshold : value < f.threshold));
      const major = active.filter((f) => f.severity === "major");

      if (inPosition) {
        totalMs += dt;
        if (major.length === 0) validMs += dt;
      }

      // Khi đang giữ đúng tư thế: đọc mọi lỗi. Khi lệch quá cao: một câu nhắc hạ hông xuống
      const faultCues: FaultCue[] = inPosition
        ? faultCuesOf(active)
        : tooHigh && check
          ? [{ id: "too-high", severity: "major", cue: check.tooHighCue, joints: [...check.highlight] }]
          : [];

      return {
        visible: true,
        hint: inPosition ? null : (check?.hint ?? "Vào tư thế plank: thân nằm ngang, chống khuỷu xuống sàn."),
        inPosition,
        validSeconds: toSeconds(validMs),
        totalSeconds: toSeconds(totalMs),
        activeFaults: active.map((f) => f.id),
        highlightJoints: [...new Set([...active.flatMap((f) => f.highlight), ...(tooHigh && check ? check.highlight : [])])],
        cue: faultCues[0]?.cue ?? null,
        faultCues,
      };
    },
  };
}
