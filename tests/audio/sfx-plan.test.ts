import { describe, expect, it } from "vitest";
import { planFor, shouldPlayAgain, type SfxKind } from "@/lib/audio/sfx-plan";

const KINDS: SfxKind[] = ["beep", "repSuccess", "formWarning", "restDone"];

describe("thiết kế âm thanh", () => {
  it("mỗi âm có ít nhất một nốt, tần số và âm lượng hợp lý", () => {
    for (const k of KINDS) {
      const tones = planFor(k);
      expect(tones.length, k).toBeGreaterThan(0);
      for (const t of tones) {
        expect(t.freq, k).toBeGreaterThan(50);
        expect(t.freq, k).toBeLessThan(5000);
        expect(t.gain, k).toBeGreaterThan(0);
        expect(t.gain, k).toBeLessThanOrEqual(0.5);
        expect(t.dur, k).toBeGreaterThan(0);
      }
    }
  });
  it("cảnh báo sai form trầm hơn tiếng ting khi rep chuẩn", () => {
    expect(planFor("formWarning")[0].freq).toBeLessThan(planFor("repSuccess")[0].freq);
  });
  it("chuông hết nghỉ có hai nốt tách nhau", () => {
    const tones = planFor("restDone");
    expect(tones).toHaveLength(2);
    expect(tones[1].start).toBeGreaterThan(tones[0].start);
  });
});

describe("cooldown cho cảnh báo", () => {
  it("chưa phát lần nào thì được phát", () => {
    expect(shouldPlayAgain(null, 1000, 3000)).toBe(true);
  });
  it("trong khoảng cooldown thì không phát lại, sau đó mới phát", () => {
    expect(shouldPlayAgain(1000, 2999, 3000)).toBe(false);
    expect(shouldPlayAgain(1000, 4000, 3000)).toBe(true);
  });
});
