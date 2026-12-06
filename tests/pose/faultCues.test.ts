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
