import { describe, expect, it } from "vitest";
import { measure } from "@/lib/pose/metrics";
import { pushupPose } from "./fixtures";
import type { MetricDef } from "@/lib/pose/metrics";
import type { Point } from "@/lib/pose/math";

const BEND: MetricDef = { kind: "bend", joints: ["shoulder", "hip", "ankle"], agg: "max" };
const flipX = (lm: Point[]): Point[] => lm.map((p) => ({ ...p, x: 1 - p.x }));

describe("bend: độ lệch có dấu", () => {
  it("thân thẳng cho gần 0", () => {
    expect(measure(BEND, pushupPose({ elbow: 180, body: 180 }))).toBeCloseTo(0, 3);
  });

  it("hông nhô lên cho dương, hông võng xuống cho âm", () => {
    expect(measure(BEND, pushupPose({ elbow: 180, body: 140 }))!).toBeGreaterThan(20);
    expect(measure(BEND, pushupPose({ elbow: 180, body: 220 }))!).toBeLessThan(-20);
  });

  it("dấu không đổi khi người tập được lật sang bên kia màn hình", () => {
    const up = measure(BEND, pushupPose({ elbow: 180, body: 140 }));
    const flipped = measure(BEND, flipX(pushupPose({ elbow: 180, body: 140 })));
    expect(flipped).toBeCloseTo(up!, 4);
  });
});
