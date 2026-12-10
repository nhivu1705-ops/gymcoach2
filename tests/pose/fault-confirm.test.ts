import { describe, expect, it } from "vitest";
import { createRepCounter, type RepFrame } from "@/lib/pose/repCounter";
import { SQUAT } from "@/lib/pose/exercises/squat";
import type { ExerciseConfig } from "@/lib/pose/exercises/types";
import { squatPose } from "./fixtures";
import type { Point } from "@/lib/pose/math";

function run(cfg: ExerciseConfig, frames: Point[][], opts = {}): RepFrame[] {
  const counter = createRepCounter(cfg, opts);
  return frames.map((lm, i) => counter.update(lm, i * 100));
}

const DEEP_KNEES = [180, 170, 150, 130, 110, 85, 80, 85, 110, 130, 150, 165, 180, 180, 180];
// Lưng cúi 60° (vượt ngưỡng 45° của squat). Đặt ở các khung giữa lúc xuống sâu.
const withLean = (leans: number[]) => DEEP_KNEES.map((knee, i) => squatPose({ knee, lean: leans[i] ?? 10 }));

describe("xác nhận lỗi qua nhiều khung hình", () => {
  it("một khung hình nhiễu không làm hỏng rep chuẩn", () => {
    const leans = DEEP_KNEES.map((_, i) => (i === 6 ? 60 : 10));
    const rs = run(SQUAT, withLean(leans));
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.majorFaults).toEqual([]);
    expect(done.valid).toBe(true);
  });

  it("lỗi nhẹ kéo dài đủ 4 khung hình thì được ghi nhận, rep vẫn chuẩn", () => {
    const leans = DEEP_KNEES.map((_, i) => (i >= 5 && i <= 8 ? 60 : 10));
    const rs = run(SQUAT, withLean(leans));
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.minorFaults).toEqual(["torso"]);
    expect(done.valid).toBe(true);
  });

  it("3 khung vi phạm rồi một khung tốt thì chuỗi bị reset, không được tính", () => {
    const leans = DEEP_KNEES.map((_, i) => (i >= 5 && i <= 7 ? 60 : 10));
    const rs = run(SQUAT, withLean(leans));
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.majorFaults).toEqual([]);
  });

  it("số khung có thể chỉnh qua tuỳ chọn faultConfirmFrames", () => {
    const leans = DEEP_KNEES.map((_, i) => (i === 6 ? 60 : 10));
    const rs = run(SQUAT, withLean(leans), { faultConfirmFrames: 1 });
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.minorFaults).toEqual(["torso"]);
  });
});
