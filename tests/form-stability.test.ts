import { describe, expect, it } from "vitest";
import type { FormCheckResult } from "@/lib/pose/formCheck";
import { INITIAL_FORM_STABILITY, stepFormStability, type FormStabilityState } from "@/lib/pose/formStability";

const GOOD: FormCheckResult = { status: "good", cues: [] };
const FIX: FormCheckResult = { status: "fix", cues: [{ id: "torso", severity: "major", cue: "Giữ lưng thẳng", joints: ["shoulder", "hip"] }] };
const UNSEEN: FormCheckResult = { status: "unseen", cues: [] };
const opts = { badFrames: 3, goodFrames: 5 };

function run(seq: FormCheckResult[], start: FormStabilityState = INITIAL_FORM_STABILITY): FormStabilityState {
  return seq.reduce((s, r) => stepFormStability(s, r, opts), start);
}

describe("stepFormStability", () => {
  it("does not show a fault from a single noisy frame", () => {
    const s = run([GOOD, FIX, GOOD]);
    expect(s.shown.status).not.toBe("fix");
  });

  it("shows a fault after the required run of bad frames", () => {
    expect(run([FIX, FIX]).shown.status).not.toBe("fix");
    const s = run([FIX, FIX, FIX]);
    expect(s.shown.status).toBe("fix");
    expect(s.shown.cues[0]?.cue).toBe("Giữ lưng thẳng");
  });

  it("keeps a fault shown through a brief good frame", () => {
    const s = run([FIX, FIX, FIX, GOOD, FIX]);
    expect(s.shown.status).toBe("fix");
  });

  it("clears a shown fault only after enough good frames", () => {
    const shown = run([FIX, FIX, FIX]);
    expect(run([GOOD, GOOD, GOOD, GOOD], shown).shown.status).toBe("fix");
    expect(run([GOOD, GOOD, GOOD, GOOD, GOOD], shown).shown.status).toBe("good");
  });

  it("shows good right away from the start when there is no fault", () => {
    expect(stepFormStability(INITIAL_FORM_STABILITY, GOOD, opts).shown.status).toBe("good");
  });

  it("drops to unseen immediately and forgets any pending fault", () => {
    const s = run([FIX, FIX, UNSEEN]);
    expect(s.shown.status).toBe("unseen");
    expect(s.bad).toBe(0);
    expect(run([FIX, UNSEEN, FIX, FIX]).shown.status).not.toBe("fix");
  });

  it("updates the cue text to the latest bad frame once a fault is shown", () => {
    const newer: FormCheckResult = { status: "fix", cues: [{ id: "kneeCave", severity: "minor", cue: "Đẩy gối ra", joints: ["knee"] }] };
    const s = run([FIX, FIX, FIX, newer]);
    expect(s.shown.cues[0]?.cue).toBe("Đẩy gối ra");
  });
});
