import { describe, expect, it } from "vitest";
import { analyzeVideoFrames, type VideoFrame } from "@/lib/pose/video-analysis";
import { SQUAT } from "@/lib/pose/exercises/squat";
import { hideJoint, squatPose } from "./fixtures";

const DEEP = [180, 170, 150, 130, 110, 85, 80, 85, 110, 130, 150, 165, 180, 180, 180];
const frames = (knees: number[], lean = 10, dt = 100): VideoFrame[] =>
  knees.map((knee, i) => ({ tMs: i * dt, landmarks: squatPose({ knee, lean }) }));

describe("phân tích video: rep và lỗi theo thời điểm", () => {
  it("một rep đủ sâu, không lỗi: 1 rep chuẩn, không có lỗi nào", () => {
    const r = analyzeVideoFrames(SQUAT, frames(DEEP));
    expect(r.totalAttempts).toBe(1);
    expect(r.validReps).toBe(1);
    expect(r.moments).toEqual([]);
    expect(r.totalFrames).toBe(DEEP.length);
  });

  it("rep không đủ sâu: vẫn được đếm là lần thực hiện nhưng không chuẩn", () => {
    const shallow = [180, 170, 150, 130, 120, 125, 130, 150, 165, 180, 180, 180];
    const r = analyzeVideoFrames(SQUAT, frames(shallow));
    expect(r.totalAttempts).toBe(1);
    expect(r.validReps).toBe(0);
  });

  it("lỗi nghiêng thân được ghi đúng rep và đúng thời điểm lần đầu xuất hiện", () => {
    // Thân nghiêng 60° suốt rep, đủ lâu để vượt xác nhận 4 khung
    const leaned = DEEP.map((knee, i) => ({ tMs: i * 100, landmarks: squatPose({ knee, lean: 60 }) }));
    const r = analyzeVideoFrames(SQUAT, leaned);
    // Lưng nghiêng là lỗi nhẹ nên rep vẫn tính là chuẩn, chỉ được ghi lại để nhắc
    expect(r.validReps).toBe(1);
    const torso = r.moments.find((m) => m.id === "torso");
    expect(torso).toBeDefined();
    expect(torso!.rep).toBe(1);
    // Thời điểm nằm trong rep, không phải lúc đứng yên đầu video
    expect(torso!.tMs).toBeGreaterThan(0);
  });

  it("khung không đo được được đếm riêng và không tạo rep giả", () => {
    const mixed: VideoFrame[] = frames(DEEP).map((f, i) => (i === 4 ? { tMs: f.tMs, landmarks: null } : f));
    const r = analyzeVideoFrames(SQUAT, mixed);
    expect(r.unmeasuredFrames).toBe(1);
    expect(r.totalAttempts).toBeLessThanOrEqual(1);
  });

  it("khớp bị che giữa chừng vẫn không làm sai số rep", () => {
    const hidden = DEEP.map((knee, i) => ({
      tMs: i * 100,
      landmarks: i === 6 ? hideJoint(squatPose({ knee }), "ankle") : squatPose({ knee }),
    }));
    expect(analyzeVideoFrames(SQUAT, hidden).totalAttempts).toBeLessThanOrEqual(1);
  });
});
