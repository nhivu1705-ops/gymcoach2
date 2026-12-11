import { describe, expect, it } from "vitest";
import { measure } from "@/lib/pose/metrics";
import { createRepCounter, type RepFrame } from "@/lib/pose/repCounter";
import { SQUAT } from "@/lib/pose/exercises/squat";
import { FOOT_INDEX } from "@/lib/pose/landmarks";
import type { Point } from "@/lib/pose/math";
import { pt, squatPose } from "./fixtures";

// Thêm gót và mũi chân. Chân phẳng: gót và mũi cùng độ cao. Gót nhấc: gót cao hơn `lift` × chiều dài chân.
function withFeet(lm: Point[], lift: number, visibility = 1): Point[] {
  const out = [...lm];
  for (const side of ["left", "right"] as const) {
    const ankle = lm[{ left: 27, right: 28 }[side]];
    const hip = lm[{ left: 23, right: 24 }[side]];
    const leg = Math.hypot(ankle.x - hip.x, ankle.y - hip.y);
    out[FOOT_INDEX.toe[side]] = pt(ankle.x + 0.05, ankle.y, visibility);
    out[FOOT_INDEX.heel[side]] = pt(ankle.x, ankle.y - lift * leg, visibility);
  }
  return out;
}

const DEEP_KNEES = [180, 170, 150, 130, 110, 85, 80, 85, 110, 130, 150, 165, 180, 180, 180];

describe("gót nhấc khỏi sàn (heelLift)", () => {
  it("chân phẳng cho giá trị gần 0", () => {
    const v = measure(SQUAT.metrics.heel, withFeet(squatPose({ knee: 180 }), 0));
    expect(v).toBeCloseTo(0, 5);
  });

  it("gót nhấc lên cho giá trị dương tỉ lệ với độ nhấc", () => {
    const v = measure(SQUAT.metrics.heel, withFeet(squatPose({ knee: 180 }), 0.2));
    expect(v).toBeCloseTo(0.2, 2);
  });

  it("không đo khi gót hoặc mũi chân khuất", () => {
    const v = measure(SQUAT.metrics.heel, withFeet(squatPose({ knee: 180 }), 0.2, 0.2));
    expect(v).toBeNull();
  });

  it("không đo khi thiếu gót và mũi chân (tư thế cũ không có chân)", () => {
    expect(measure(SQUAT.metrics.heel, squatPose({ knee: 180 }))).toBeNull();
  });

  it("squat không còn chấm lỗi gót nhấc: rep vẫn chuẩn, không có lỗi gót", () => {
    const frames = DEEP_KNEES.map((knee, i) =>
      withFeet(squatPose({ knee }), i >= 5 && i <= 8 ? 0.2 : 0),
    );
    const counter = createRepCounter(SQUAT);
    const rs: RepFrame[] = frames.map((lm, i) => counter.update(lm, i * 100));
    const done = rs.find((r) => r.completedRep)!.completedRep!;
    expect(done.minorFaults).toEqual([]);
    expect(done.majorFaults).toEqual([]);
    expect(done.valid).toBe(true);
    expect(rs.some((r) => r.faultCues.some((f) => f.id === "heel"))).toBe(false);
  });
});
