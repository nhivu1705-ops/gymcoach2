import { describe, expect, it } from "vitest";
import { detectExercise, countCycles, pushWindow, scoreExercise } from "@/lib/pose/detect-exercise";
import { SQUAT } from "@/lib/pose/exercises/squat";
import { PUSHUP } from "@/lib/pose/exercises/pushup";
import type { ExerciseConfig } from "@/lib/pose/exercises/types";
import { hideJoint, pushupPose, squatPose } from "./fixtures";
import type { Point } from "@/lib/pose/math";

// Hai chu kỳ xuống–lên đủ sâu cho squat (đáy 80°, đỉnh 170°)
const SQUAT_ANGLES = [170, 140, 110, 80, 110, 140, 170, 140, 110, 80, 110, 140, 170];
const squatFrames = (angles: number[]): Point[][] => angles.map((knee) => squatPose({ knee }));
const pushupFrames = (elbows: number[]): Point[][] => elbows.map((elbow) => pushupPose({ elbow, body: 180 }));

describe("countCycles", () => {
  it("đếm một chu kỳ khi xuống dưới ngưỡng rồi vượt ngưỡng lên", () => {
    expect(countCycles([170, 80, 170], 150, 160)).toBe(1);
  });
  it("không đếm khi chỉ xuống mà không lên", () => {
    expect(countCycles([170, 80, 90], 150, 160)).toBe(0);
  });
});

describe("scoreExercise", () => {
  it("bỏ bài giữ tư thế", () => {
    const hold: ExerciseConfig = { ...SQUAT, id: "x", mode: "hold" };
    expect(scoreExercise(squatFrames(SQUAT_ANGLES), hold)).toBeNull();
  });
  it("bỏ bài khi đa số frame không đo được", () => {
    const frames = squatFrames(SQUAT_ANGLES).map((f) => hideJoint(f, "knee"));
    expect(scoreExercise(frames, SQUAT)).toBeNull();
  });
});

describe("detectExercise", () => {
  it("nhận ra squat khi chuyển động đúng là squat", () => {
    const result = detectExercise(squatFrames(SQUAT_ANGLES), [SQUAT, PUSHUP]);
    expect(result?.id).toBe("squat");
    expect(result?.cycles).toBe(2);
  });
  it("nhận ra chống đẩy khi chuyển động đúng là chống đẩy", () => {
    const elbows = [170, 120, 80, 120, 170, 120, 80, 120, 170];
    const result = detectExercise(pushupFrames(elbows), [SQUAT, PUSHUP]);
    expect(result?.id).toBe("pushup");
  });
  it("trả về null khi chỉ có một chu kỳ, vì dễ nhầm với nhiễu", () => {
    expect(detectExercise(squatFrames([170, 110, 80, 110, 170]), [SQUAT])).toBeNull();
  });
  it("trả về null khi hai bài cho kết quả gần như nhau, không đoán", () => {
    const copy: ExerciseConfig = { ...SQUAT, id: "squat-copy" };
    expect(detectExercise(squatFrames(SQUAT_ANGLES), [SQUAT, copy])).toBeNull();
  });
  it("trả về null khi không có bài nào", () => {
    expect(detectExercise([], [SQUAT])).toBeNull();
  });
});

describe("khớp bắt buộc khi nhận diện", () => {
  it("bỏ frame thiếu khớp bắt buộc, dù chỉ số chính vẫn đo được", () => {
    // Thiếu cổ chân: góc hông–gối–cổ chân không xác định nên frame không được tính
    const frames = squatFrames(SQUAT_ANGLES).map((f) => hideJoint(f, "ankle"));
    expect(scoreExercise(frames, SQUAT)).toBeNull();
  });
});

describe("pushWindow", () => {
  it("giữ tối đa size frame mới nhất và không đổi mảng cũ", () => {
    const w = [1, 2, 3];
    expect(pushWindow(w, 4, 3)).toEqual([2, 3, 4]);
    expect(w).toEqual([1, 2, 3]);
  });
  it("chưa đầy thì chỉ thêm vào", () => {
    expect(pushWindow([1], 2, 5)).toEqual([1, 2]);
  });
});
