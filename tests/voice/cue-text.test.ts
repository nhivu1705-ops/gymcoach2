import { describe, expect, it } from "vitest";
import { loadCueBank, spokenCue } from "@/lib/voice/cue-text";
import type { CueBank } from "@/lib/pose/cue-bank";

const bank: CueBank = { version: 1, cues: { "squat:torso": ["Ngực mở ra", "Lưng thẳng lại"] } };

describe("spokenCue", () => {
  it("không có ngân hàng thì dùng câu gốc", () => {
    expect(spokenCue(null, "squat", "torso", "Giữ lưng thẳng", 3)).toBe("Giữ lưng thẳng");
  });

  it("đổi câu theo số lần làm", () => {
    expect(spokenCue(bank, "squat", "torso", "gốc", 0)).toBe("Ngực mở ra");
    expect(spokenCue(bank, "squat", "torso", "gốc", 1)).toBe("Lưng thẳng lại");
    expect(spokenCue(bank, "squat", "torso", "gốc", 2)).toBe("Ngực mở ra");
  });

  it("lỗi chưa có trong ngân hàng thì dùng câu gốc", () => {
    expect(spokenCue(bank, "squat", "kneeCave", "Giữ gối thẳng", 0)).toBe("Giữ gối thẳng");
  });
});

describe("loadCueBank", () => {
  it("nhận dữ liệu đúng và bỏ dữ liệu hỏng", () => {
    expect(loadCueBank(bank)).toEqual(bank);
    expect(loadCueBank({ version: 1, cues: { a: [1] } })).toBeNull();
    expect(loadCueBank("x")).toBeNull();
  });
});
