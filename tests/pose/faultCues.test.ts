import { describe, expect, it } from "vitest";
import { faultCuesOf } from "@/lib/pose/faultCues";
import type { FaultRule } from "@/lib/pose/exercises/types";

const fault = (id: string, severity: FaultRule["severity"]): FaultRule =>
  ({ id, label: id, severity, metric: "primary", when: "above", threshold: 0, highlight: ["knee"], cue: `cue-${id}` }) as FaultRule;

describe("faultCuesOf", () => {
  it("keeps every active fault, not only the first", () => {
    const cues = faultCuesOf([fault("a", "minor"), fault("b", "minor")]);
    expect(cues.map((c) => c.id)).toEqual(["a", "b"]);
  });

  it("puts major faults before minor ones and keeps order within a level", () => {
    const cues = faultCuesOf([fault("m1", "minor"), fault("M1", "major"), fault("m2", "minor"), fault("M2", "major")]);
    expect(cues.map((c) => c.id)).toEqual(["M1", "M2", "m1", "m2"]);
  });

  it("returns no cues when nothing is active", () => {
    expect(faultCuesOf([])).toEqual([]);
  });

  it("copies the joints so callers cannot change the rule", () => {
    const rule = fault("x", "major");
    const [cue] = faultCuesOf([rule]);
    cue.joints.push("hip");
    expect(rule.highlight).toEqual(["knee"]);
  });
});

describe("faultCuesOf với số đo thực tế", () => {
  it("gắn giá trị xấu nhất và đơn vị theo chỉ số", () => {
    const rule = { ...fault("torso", "minor"), metric: "torso", when: "above", threshold: 50 } as FaultRule;
    const [cue] = faultCuesOf([rule], { worst: { torso: 62.34 }, unitOf: () => "°" });
    expect(cue.measured).toEqual({ value: 62.3, limit: 50, when: "above", unit: "°" });
  });
  it("không gắn số đo khi chưa có giá trị", () => {
    const [cue] = faultCuesOf([fault("a", "minor")], { worst: {}, unitOf: () => "°" });
    expect(cue.measured).toBeUndefined();
  });
  it("giữ hành vi cũ khi không truyền số đo", () => {
    const [cue] = faultCuesOf([fault("a", "minor")]);
    expect(cue).not.toHaveProperty("measured");
  });
});
