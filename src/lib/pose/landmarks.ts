import type { Point } from "./math";

// Chỉ số landmark theo chuẩn MediaPipe Pose (33 điểm).
export type Joint = "shoulder" | "elbow" | "wrist" | "hip" | "knee" | "ankle";
export type Side = "left" | "right";

export const SIDES: readonly Side[] = ["left", "right"];

export const LANDMARK_INDEX: Record<Joint, Record<Side, number>> = {
  shoulder: { left: 11, right: 12 },
  elbow: { left: 13, right: 14 },
  wrist: { left: 15, right: 16 },
  hip: { left: 23, right: 24 },
  knee: { left: 25, right: 26 },
  ankle: { left: 27, right: 28 },
};

// Tên tiếng Việt dùng trong câu nhắc và thông báo thiếu khớp
export const JOINT_LABEL: Record<Joint, string> = {
  shoulder: "vai",
  elbow: "khuỷu tay",
  wrist: "cổ tay",
  hip: "hông",
  knee: "đầu gối",
  ankle: "cổ chân",
};

/**
 * Gót và mũi chân (MediaPipe 29–32). Không nằm trong Joint vì chỉ dùng cho luật gót nhấc lên,
 * không cần tô đỏ hay thông báo thiếu khớp.
 */
export const FOOT_INDEX = {
  heel: { left: 29, right: 30 },
  toe: { left: 31, right: 32 },
} as const;

/** Dưới ngưỡng này, khớp coi như bị khuất và không được dùng để đo. */
export const MIN_VISIBILITY = 0.5;

export type Landmarks = readonly Point[];

/** Lấy một khớp ở một bên, chỉ khi đủ độ tin cậy. */
export function getJoint(
  lm: Landmarks,
  joint: Joint,
  side: Side,
  minVisibility: number = MIN_VISIBILITY,
): Point | null {
  const p = lm[LANDMARK_INDEX[joint][side]];
  if (!p) return null;
  if ((p.visibility ?? 1) < minVisibility) return null;
  return p;
}

/** Trả về bên nào của khớp đang nhìn thấy (ưu tiên trái nếu cả hai đều thấy). */
export function visibleSide(lm: Landmarks, joint: Joint, minVisibility?: number): Side | null {
  for (const side of SIDES) {
    if (getJoint(lm, joint, side, minVisibility)) return side;
  }
  return null;
}

/** Đảo bên trái ↔ phải. */
export function mirror(side: Side): Side {
  return side === "left" ? "right" : "left";
}
