import { describe, expect, it } from "vitest";
import { createRepCounter, type RepFrame } from "@/lib/pose/repCounter";
import { SQUAT } from "@/lib/pose/exercises/squat";
import { PUSHUP } from "@/lib/pose/exercises/pushup";
import type { ExerciseConfig } from "@/lib/pose/exercises/types";
import { hideJoint, pushupPose, squatPose } from "./fixtures";
import type { Point } from "@/lib/pose/math";

// Chạy bộ đếm qua một chuỗi frame cách nhau dt ms, trả về toàn bộ kết quả từng frame.
function run(cfg: ExerciseConfig, frames: Point[][], dt = 100): RepFrame[] {
  const counter = createRepCounter(cfg);
  return frames.map((lm, i) => counter.update(lm, i * dt));
}

const SQUAT_DEEP = [180, 170, 150, 130, 110, 85, 80, 85, 110, 130, 150, 165, 180, 180, 180];
const squatFrames = (knees: number[], lean = 10) => knees.map((knee) => squatPose({ knee, lean }));
const pushupFrames = (elbows: number[], body: number) => elbows.map((elbow) => pushupPose({ elbow, body }));
const last = (rs: RepFrame[]) => rs[rs.length - 1];

describe("squat", () => {
  it("rep chuẩn: đủ sâu, không lỗi → tính 1 rep chuẩn", () => {
    const rs = run(SQUAT, squatFrames(SQUAT_DEEP));
    expect(last(rs).validReps).toBe(1);
    expect(last(rs).totalAttempts).toBe(1);
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.valid).toBe(true);
    expect(done.reachedGoal).toBe(true);
    expect(done.majorFaults).toEqual([]);
  });

  it("xuống chưa đủ sâu: không cộng rep chuẩn nhưng vẫn tính là một lần thực hiện", () => {
    const shallow = [180, 170, 150, 135, 125, 120, 125, 135, 150, 165, 180, 180, 180];
    const rs = run(SQUAT, squatFrames(shallow));
    expect(last(rs).validReps).toBe(0);
    expect(last(rs).totalAttempts).toBe(1);
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.reachedGoal).toBe(false);
    expect(done.valid).toBe(false);
    expect(rs.some((r) => r.cue?.includes("Xuống sâu"))).toBe(true);
  });

  it("lưng cúi quá nhiều là lỗi nhẹ: vẫn tính rep chuẩn, nhưng vẫn nhắc và tô đỏ vai và hông", () => {
    const seq = [
      [180, 10], [150, 10], [120, 30], [100, 60], [95, 60], [80, 60], [95, 60], [120, 60], [150, 30], [180, 10], [180, 10], [180, 10],
    ] as const;
    const rs = run(SQUAT, seq.map(([k, l]) => squatPose({ knee: k, lean: l })));
    expect(last(rs).validReps).toBe(1);
    expect(last(rs).totalAttempts).toBe(1);
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.majorFaults).toEqual([]);
    expect(done.minorFaults).toEqual(["torso"]);
    const during = rs.find((r) => r.activeFaults.includes("torso"))!;
    expect(during.highlightJoints).toEqual(expect.arrayContaining(["shoulder", "hip"]));
    expect(during.cue).toBe("Giữ lưng thẳng, ngực mở");
  });

  it("hai rep liên tiếp đều chuẩn được cộng đủ", () => {
    const rs = run(SQUAT, squatFrames([...SQUAT_DEEP, ...SQUAT_DEEP]));
    expect(last(rs).validReps).toBe(2);
    expect(last(rs).totalAttempts).toBe(2);
  });

  it("mất khớp giữa rep thì huỷ rep đang dở, không tính vào số nào", () => {
    const frames = squatFrames(SQUAT_DEEP.slice(0, 7)); // đang ở đáy
    frames.push(hideJoint(squatPose({ knee: 85 }), "ankle"));
    frames.push(...squatFrames([110, 130, 150, 165, 180, 180, 180]));
    const rs = run(SQUAT, frames);
    const lost = rs[7];
    expect(lost.visible).toBe(false);
    expect(lost.hint).toContain("cổ chân");
    expect(last(rs).validReps).toBe(0);
    expect(last(rs).totalAttempts).toBe(0);
  });

  it("chuyển động quá nhanh (dưới minRepMs) bị coi là nhiễu", () => {
    const rs = run(SQUAT, squatFrames(SQUAT_DEEP), 30);
    expect(last(rs).totalAttempts).toBe(0);
    expect(last(rs).validReps).toBe(0);
  });

  it("lỗi nhẹ chỉ nhắc, không làm mất rep chuẩn", () => {
    const cfg: ExerciseConfig = {
      ...SQUAT,
      faults: [{ ...SQUAT.faults[0], id: "torsoLight", severity: "minor", threshold: 5 }],
    };
    const rs = run(cfg, squatFrames(SQUAT_DEEP));
    expect(last(rs).validReps).toBe(1);
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.minorFaults).toEqual(["torsoLight"]);
    expect(done.majorFaults).toEqual([]);
  });
});

describe("push-up", () => {
  const PUSH_DEEP = [180, 170, 140, 110, 85, 80, 90, 120, 150, 170, 180, 180, 180];

  it("rep chuẩn: thân thẳng, đủ sâu", () => {
    const rs = run(PUSHUP, pushupFrames(PUSH_DEEP, 172));
    expect(last(rs).validReps).toBe(1);
    expect(last(rs).totalAttempts).toBe(1);
  });

  it("hông hếch lên (chổng mông) là lỗi nặng riêng, không bị nhầm thành hông võng", () => {
    const rs = run(PUSHUP, pushupFrames(PUSH_DEEP, 140));
    expect(last(rs).validReps).toBe(0);
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.majorFaults).toEqual(["pike"]);
    const during = rs.find((r) => r.activeFaults.includes("pike"))!;
    expect(during.cue).toContain("Hạ hông xuống");
  });

  it("hông võng là lỗi nặng: có attempt nhưng không có rep chuẩn", () => {
    const rs = run(PUSHUP, pushupFrames(PUSH_DEEP, 220));
    expect(last(rs).validReps).toBe(0);
    expect(last(rs).totalAttempts).toBe(1);
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.majorFaults).toEqual(["sag"]);
    const during = rs.find((r) => r.activeFaults.includes("sag"))!;
    expect(during.highlightJoints).toContain("hip");
    expect(during.cue).toContain("Giữ thân thẳng");
  });

  it("xuống chưa đủ sâu thì không tính rep chuẩn", () => {
    const shallow = [180, 170, 150, 130, 120, 118, 125, 140, 160, 180, 180, 180];
    const rs = run(PUSHUP, pushupFrames(shallow, 172));
    expect(last(rs).validReps).toBe(0);
    expect(last(rs).totalAttempts).toBe(1);
  });
});
