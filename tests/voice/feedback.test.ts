import { describe, expect, it } from "vitest";
import { createSpeechPolicy, cueSpeech, JOINT_VI } from "@/lib/voice/policy";
import type { RepSummary } from "@/lib/pose/repCounter";

const rep = (over: Partial<RepSummary> = {}): RepSummary => ({
  index: 1,
  valid: true,
  reachedGoal: true,
  minPrimary: 80,
  durationMs: 2000,
  majorFaults: [],
  minorFaults: [],
  ...over,
});

describe("cueSpeech", () => {
  it("says where first, then the fix", () => {
    expect(cueSpeech("Đẩy hông ra sau", ["knee"])).toBe("Chú ý đầu gối. Đẩy hông ra sau");
  });

  it("joins several joints once each and keeps the cue alone when there are none", () => {
    expect(cueSpeech("Giữ thẳng", ["knee", "knee", "hip"])).toBe("Chú ý đầu gối và hông. Giữ thẳng");
    expect(cueSpeech("Giữ thẳng", [])).toBe("Giữ thẳng");
  });

  it("has a Vietnamese name for every joint", () => {
    for (const name of Object.values(JOINT_VI)) expect(name.length).toBeGreaterThan(0);
  });
});

describe("afterRep confirmation", () => {
  it("confirms when a faulty rep is followed by a clean one", () => {
    const policy = createSpeechPolicy();
    expect(policy.afterRep(rep({ majorFaults: ["knee"] }))).toBeNull();
    expect(policy.afterRep(rep())?.text).toBe("Đúng rồi, giữ như vậy");
  });

  it("stays silent when clean reps follow each other", () => {
    const policy = createSpeechPolicy();
    expect(policy.afterRep(rep())).toBeNull();
    expect(policy.afterRep(rep())).toBeNull();
  });

  it("does not confirm a rep that is not valid", () => {
    const policy = createSpeechPolicy();
    policy.afterRep(rep({ minorFaults: ["hip"] }));
    expect(policy.afterRep(rep({ valid: false }))).toBeNull();
  });

  it("does not confirm when the rep still has a minor fault", () => {
    const policy = createSpeechPolicy();
    policy.afterRep(rep({ majorFaults: ["knee"] }));
    expect(policy.afterRep(rep({ minorFaults: ["hip"] }))).toBeNull();
  });
});
