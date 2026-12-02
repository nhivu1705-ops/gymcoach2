// Đoạn xương để vẽ khung xương. Đoạn nào có khớp đang lỗi thì đánh dấu faulty để UI tô đỏ.
import { getJoint, type Joint, type Landmarks, SIDES, MIN_VISIBILITY } from "./landmarks";
import type { Point } from "./math";

// Các đoạn nối trong cùng một bên cơ thể
const PER_SIDE: ReadonlyArray<readonly [Joint, Joint]> = [
  ["shoulder", "elbow"],
  ["elbow", "wrist"],
  ["shoulder", "hip"],
  ["hip", "knee"],
  ["knee", "ankle"],
];

// Các đoạn nối hai bên: vai với vai, hông với hông
const CROSS: ReadonlyArray<readonly [Joint, Joint]> = [
  ["shoulder", "shoulder"],
  ["hip", "hip"],
];

export interface Segment {
  a: Point;
  b: Point;
  joints: readonly [Joint, Joint];
  faulty: boolean;
}

export interface JointDot {
  p: Point;
  joint: Joint;
  faulty: boolean;
}

export function skeletonSegments(
  lm: Landmarks,
  highlight: readonly Joint[],
  minVisibility: number = MIN_VISIBILITY,
): Segment[] {
  const out: Segment[] = [];
  const hl = new Set(highlight);
  for (const side of SIDES) {
    for (const [ja, jb] of PER_SIDE) {
      const a = getJoint(lm, ja, side, minVisibility);
      const b = getJoint(lm, jb, side, minVisibility);
      if (a && b) out.push({ a, b, joints: [ja, jb], faulty: hl.has(ja) || hl.has(jb) });
    }
  }
  for (const [ja, jb] of CROSS) {
    const a = getJoint(lm, ja, "left", minVisibility);
    const b = getJoint(lm, jb, "right", minVisibility);
    if (a && b) out.push({ a, b, joints: [ja, jb], faulty: hl.has(ja) || hl.has(jb) });
  }
  return out;
}

export function skeletonDots(
  lm: Landmarks,
  highlight: readonly Joint[],
  minVisibility: number = MIN_VISIBILITY,
): JointDot[] {
  const hl = new Set(highlight);
  const joints: Joint[] = ["shoulder", "elbow", "wrist", "hip", "knee", "ankle"];
  const out: JointDot[] = [];
  for (const joint of joints) {
    for (const side of SIDES) {
      const p = getJoint(lm, joint, side, minVisibility);
      if (p) out.push({ p, joint, faulty: hl.has(joint) });
    }
  }
  return out;
}
