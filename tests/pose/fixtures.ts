// Tư thế tổng hợp để test. Tọa độ dựng từ góc mong muốn nên kết quả đo được đã biết trước.
import type { Point } from "@/lib/pose/math";
import { LANDMARK_INDEX, type Side } from "@/lib/pose/landmarks";

export const pt = (x: number, y: number, visibility = 1): Point => ({ x, y, visibility });

const rad = (deg: number) => (deg * Math.PI) / 180;
// Vector dài `len`, lệch khỏi phương thẳng đứng hướng lên một góc `deg`.
// Dùng để góc tại khớp giữa hai đoạn đúng bằng `deg`.
const vec = (len: number, deg: number) => ({ x: len * Math.sin(rad(deg)), y: -len * Math.cos(rad(deg)) });
const add = (p: Point, v: { x: number; y: number }, vis = 1) => pt(p.x + v.x, p.y + v.y, vis);

function blank(): Point[] {
  return Array.from({ length: 33 }, () => pt(0, 0, 0));
}

function put(lm: Point[], joint: keyof typeof LANDMARK_INDEX, side: Side, p: Point) {
  lm[LANDMARK_INDEX[joint][side]] = p;
}

const SIDE_HIP_X: Record<Side, number> = { left: 0.45, right: 0.55 };

/**
 * Squat nhìn ngang-ish: góc gối = `knee`, độ nghiêng thân = `lean`.
 * Hai bên dựng giống nhau nên góc trung bình chính là `knee`.
 */
export function squatPose(opts: { knee: number; lean?: number; visibility?: number }): Point[] {
  const lm = blank();
  const vis = opts.visibility ?? 1;
  for (const side of ["left", "right"] as const) {
    const hip = pt(SIDE_HIP_X[side], 0.4, vis);
    const knee = add(hip, { x: 0, y: 0.2 }, vis);
    const ankle = add(knee, vec(0.2, opts.knee), vis);
    const shoulder = add(hip, vec(0.2, opts.lean ?? 0), vis);
    put(lm, "hip", side, hip);
    put(lm, "knee", side, knee);
    put(lm, "ankle", side, ankle);
    put(lm, "shoulder", side, shoulder);
  }
  return lm;
}

/**
 * Push-up nhìn ngang: góc khuỷu = `elbow`, góc thân tại hông = `body` (180 là thẳng).
 * Hai bên trùng nhau.
 */
export function pushupPose(opts: { elbow: number; body: number; visibility?: number }): Point[] {
  const lm = blank();
  const vis = opts.visibility ?? 1;
  const S = pt(0.3, 0.4, vis);
  const E = add(S, { x: 0, y: 0.2 }, vis);
  const W = add(E, vec(0.2, opts.elbow), vis);
  const H = pt(0.6, 0.4, vis);
  const b = rad(opts.body);
  const A = pt(H.x - 0.3 * Math.cos(b), H.y + 0.3 * Math.sin(b), vis);
  for (const side of ["left", "right"] as const) {
    put(lm, "shoulder", side, S);
    put(lm, "elbow", side, E);
    put(lm, "wrist", side, W);
    put(lm, "hip", side, H);
    put(lm, "ankle", side, A);
  }
  return lm;
}

/** Đứng chính diện, hai gối thu vào `kneeInset` mỗi bên so với hông, cổ chân giữ nguyên. */
export function frontStancePose(kneeInset: number): Point[] {
  const lm = blank();
  for (const side of ["left", "right"] as const) {
    const sign = side === "left" ? 1 : -1;
    put(lm, "shoulder", side, pt(SIDE_HIP_X[side], 0.2));
    put(lm, "hip", side, pt(SIDE_HIP_X[side], 0.4));
    put(lm, "knee", side, pt(SIDE_HIP_X[side] + sign * kneeInset, 0.6));
    put(lm, "ankle", side, pt(SIDE_HIP_X[side], 0.8));
  }
  return lm;
}

/** Tạo bản sao với độ tin cậy của một khớp bị hạ xuống, mô phỏng khớp bị khuất. */
export function hideJoint(lm: Point[], joint: keyof typeof LANDMARK_INDEX): Point[] {
  const out = lm.map((p) => ({ ...p }));
  for (const side of ["left", "right"] as const) out[LANDMARK_INDEX[joint][side]].visibility = 0;
  return out;
}

/** Hai chân đứng nhìn chính diện/nghiêng với góc gối riêng từng bên, dùng cho Lunge. */
export function legPose(opts: { kneeL: number; kneeR: number; lean?: number }): Point[] {
  const lm = blank();
  const lean = opts.lean ?? 0;
  for (const side of ["left", "right"] as const) {
    const hip = pt(SIDE_HIP_X[side], 0.4);
    const knee = add(hip, { x: 0, y: 0.2 });
    const ankle = add(knee, vec(0.2, side === "left" ? opts.kneeL : opts.kneeR));
    const shoulder = add(hip, vec(0.2, lean));
    put(lm, "hip", side, hip);
    put(lm, "knee", side, knee);
    put(lm, "ankle", side, ankle);
    put(lm, "shoulder", side, shoulder);
  }
  return lm;
}

/** Tay nhìn từ phía trước: góc tay so với thân = armDeg (10 = thả xuống, 170 = giơ cao). */
export function armPose(armDeg: number): Point[] {
  const lm = blank();
  for (const side of ["left", "right"] as const) {
    const shoulder = pt(SIDE_HIP_X[side], 0.3);
    const hip = pt(SIDE_HIP_X[side], 0.6);
    const wrist = add(shoulder, { x: 0.2 * Math.sin(rad(armDeg)) * (side === "left" ? 1 : -1), y: 0.2 * Math.cos(rad(armDeg)) });
    put(lm, "shoulder", side, shoulder);
    put(lm, "hip", side, hip);
    put(lm, "wrist", side, wrist);
  }
  return lm;
}

/** Nằm ngửa nâng hông: góc tại hông (vai-hông-gối) = hipAngle. */
export function bridgePose(hipAngle: number): Point[] {
  const lm = blank();
  for (const side of ["left", "right"] as const) {
    const hip = pt(0.5, 0.6);
    const shoulder = pt(0.2, 0.6);
    const knee = pt(hip.x - 0.3 * Math.cos(rad(hipAngle)), hip.y + 0.3 * Math.sin(rad(hipAngle)));
    put(lm, "shoulder", side, shoulder);
    put(lm, "hip", side, hip);
    put(lm, "knee", side, knee);
  }
  return lm;
}
