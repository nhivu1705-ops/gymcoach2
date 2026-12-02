// Điều khiển không chạm bằng tay: giữ tay đúng tư thế đủ lâu thì phát lệnh. Hàm thuần.
// Chỉ số khớp theo MediaPipe Pose. Toạ độ y tăng xuống dưới, nên "cao hơn" nghĩa là y nhỏ hơn.

export interface Pt {
  x: number;
  y: number;
  visibility?: number;
}

export type Gesture = "skip" | "pause";

const NOSE = 0;
const L_SHOULDER = 11;
const R_SHOULDER = 12;
const L_WRIST = 15;
const R_WRIST = 16;
const VISIBLE = 0.5;
/** Tay được coi là ngang vai khi lệch y không quá 6% khung hình. */
export const SHOULDER_BAND = 0.06;

const seen = (p: Pt | undefined): p is Pt => p !== undefined && (p.visibility ?? 1) >= VISIBLE;

export interface HandPose {
  /** Hai cổ tay đều cao hơn mũi. */
  bothUp: boolean;
  /** Ít nhất một cổ tay ngang vai và không ở trên đầu. */
  oneAtShoulder: boolean;
}

export function handPose(lm: readonly Pt[]): HandPose {
  const nose = lm[NOSE];
  const lw = lm[L_WRIST];
  const rw = lm[R_WRIST];
  const ls = lm[L_SHOULDER];
  const rs = lm[R_SHOULDER];
  const noseOk = seen(nose);
  const bothUp = noseOk && seen(lw) && seen(rw) && lw.y < nose.y && rw.y < nose.y;
  const atShoulder = (w: Pt | undefined, s: Pt | undefined) =>
    seen(w) && seen(s) && Math.abs(w.y - s.y) <= SHOULDER_BAND && (!noseOk || w.y > nose.y);
  const oneAtShoulder = atShoulder(lw, ls) || atShoulder(rw, rs);
  return { bothUp, oneAtShoulder };
}

/** Phát lệnh một lần khi tư thế được giữ đủ `holdMs`. Buông tay thì reset, muốn lặp lại phải làm lại. */
export function createGestureDetector(holdMs = 2000) {
  let current: Gesture | null = null;
  let since = 0;
  let fired = false;
  return {
    update(lm: readonly Pt[], t: number): Gesture | null {
      const hand = handPose(lm);
      const g: Gesture | null = hand.bothUp ? "skip" : hand.oneAtShoulder ? "pause" : null;
      if (g === null || g !== current) {
        current = g;
        since = t;
        fired = false;
        return null;
      }
      if (!fired && t - since >= holdMs) {
        fired = true;
        return g;
      }
      return null;
    },
  };
}
