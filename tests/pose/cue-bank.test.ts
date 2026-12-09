import { describe, expect, it } from "vitest";
import { cueKey, isCueBank, pickCue, type CueBank } from "@/lib/pose/cue-bank";

const bank: CueBank = {
  version: 1,
  cues: { "squat:kneeCave": ["Đầu gối đẩy ra ngoài", "Gối thẳng hàng mũi chân"] },
};

describe("cue bank", () => {
  it("dùng câu sinh sẵn theo chỉ số", () => {
    expect(pickCue(bank, "squat", "kneeCave", "gốc", 0)).toBe("Đầu gối đẩy ra ngoài");
    expect(pickCue(bank, "squat", "kneeCave", "gốc", 1)).toBe("Gối thẳng hàng mũi chân");
  });

  it("chỉ số âm hoặc lớn vẫn nằm trong mảng", () => {
    expect(pickCue(bank, "squat", "kneeCave", "gốc", 2)).toBe("Đầu gối đẩy ra ngoài");
    expect(pickCue(bank, "squat", "kneeCave", "gốc", -1)).toBe("Gối thẳng hàng mũi chân");
  });

  it("không có trong ngân hàng thì dùng câu gốc", () => {
    expect(pickCue(bank, "squat", "torso", "Giữ lưng thẳng", 0)).toBe("Giữ lưng thẳng");
    expect(pickCue({ version: 1, cues: {} }, "squat", "kneeCave", "gốc", 5)).toBe("gốc");
  });

  it("khoá ghép theo bài và lỗi", () => {
    expect(cueKey("squat", "kneeCave")).toBe("squat:kneeCave");
  });

  it("kiểm tra dữ liệu JSON trước khi dùng", () => {
    expect(isCueBank({ version: 1, cues: { a: ["x"] } })).toBe(true);
    expect(isCueBank({ version: 1, cues: { a: [""] } })).toBe(false);
    expect(isCueBank({ version: 1, cues: { a: [1] } })).toBe(false);
    expect(isCueBank({ version: "1", cues: {} })).toBe(false);
    expect(isCueBank(null)).toBe(false);
  });
});
