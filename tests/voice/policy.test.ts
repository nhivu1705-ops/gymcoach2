import { describe, expect, it } from "vitest";
import { createSpeechPolicy, cueSpeech } from "@/lib/voice/policy";
import type { RepSummary } from "@/lib/pose/repCounter";

const rep = (over: Partial<RepSummary> = {}): RepSummary => ({
  index: 1, valid: true, reachedGoal: true, minPrimary: 80, durationMs: 2000,
  majorFaults: [], minorFaults: [], ...over,
});

describe("createSpeechPolicy", () => {
  it("cùng một lỗi bị giới hạn bởi cooldown 3 giây", () => {
    const p = createSpeechPolicy({ cueCooldownMs: 3000 });
    expect(p.cue("Giữ lưng thẳng", 0, "back")?.text).toBe("Giữ lưng thẳng");
    expect(p.cue("Giữ lưng thẳng", 1000, "back")).toBeNull();
    expect(p.cue("Giữ lưng thẳng", 2999, "back")).toBeNull();
    expect(p.cue("Giữ lưng thẳng", 3000, "back")?.text).toBe("Giữ lưng thẳng");
  });

  it("lỗi khác nhau không chặn nhau, mỗi lỗi có cooldown riêng", () => {
    const p = createSpeechPolicy({ cueCooldownMs: 3000 });
    expect(p.cue("Đẩy hông ra sau", 0, "hip")?.text).toBe("Đẩy hông ra sau");
    expect(p.cue("Siết bụng", 500, "core")?.text).toBe("Siết bụng");
    expect(p.cue("Đẩy hông ra sau", 1000, "hip")).toBeNull();
  });

  it("đọc số rep chuẩn không bị cooldown", () => {
    const p = createSpeechPolicy();
    expect(p.repCount(1).text).toBe("Được 1 rep chuẩn");
    expect(p.repCount(2).text).toBe("Được 2 rep chuẩn");
  });

  it("đếm ngược đọc đúng tiếng Việt, rồi 'Bắt đầu'", () => {
    const p = createSpeechPolicy();
    expect(p.countdown(3)?.text).toBe("Ba");
    expect(p.countdown(2)?.text).toBe("Hai");
    expect(p.countdown(1)?.text).toBe("Một");
    expect(p.countdown(null)).toBeNull();
    expect(p.start().text).toBe("Bắt đầu");
  });
});

describe("repCue: mỗi lỗi một lần mỗi rep", () => {
  it("cùng một lỗi không được đọc lại trong cùng rep, dù đã hết cooldown", () => {
    const p = createSpeechPolicy({ cueCooldownMs: 3000 });
    expect(p.repCue("Đẩy hông ra sau", 0, "hip")?.text).toBe("Đẩy hông ra sau");
    expect(p.repCue("Đẩy hông ra sau", 5000, "hip")).toBeNull();
  });

  it("sang rep mới thì lỗi còn lại được nhắc lại", () => {
    const p = createSpeechPolicy({ cueCooldownMs: 3000 });
    p.repCue("Đẩy hông ra sau", 0, "hip");
    p.afterRep(rep({ majorFaults: ["hip"] }));
    expect(p.repCue("Đẩy hông ra sau", 5000, "hip")?.text).toBe("Đẩy hông ra sau");
  });

  it("các lỗi khác nhau trong cùng rep đều được đọc một lần", () => {
    const p = createSpeechPolicy();
    expect(p.repCue("Giữ lưng thẳng", 0, "torso")).not.toBeNull();
    expect(p.repCue("Đẩy hông ra sau", 0, "hip")).not.toBeNull();
  });
});

describe("createSpeechPolicy (tiếng Anh)", () => {
  it("đọc số rep, mốc giữ và đếm ngược bằng tiếng Anh", () => {
    const p = createSpeechPolicy({ locale: "en" });
    expect(p.repCount(2).text).toBe("2 good reps");
    expect(p.holdTime(10).text).toBe("Held for 10 seconds");
    expect(p.countdown(3)?.text).toBe("Three");
    expect(p.countdown(1)?.text).toBe("One");
    expect(p.start().text).toBe("Start");
  });

  it("xác nhận sửa form bằng tiếng Anh", () => {
    const p = createSpeechPolicy({ locale: "en" });
    p.afterRep(rep({ valid: false, majorFaults: [{ id: "x", severity: "major", cue: "c", joints: ["hip"] } as never] }));
    expect(p.afterRep(rep())?.text).toBe("Good, keep it that way");
  });

  it("câu nhắc lỗi chỉ đọc tên khớp, không đọc nội dung tiếng Việt", () => {
    expect(cueSpeech("Đẩy hông ra sau", ["knee", "knee"], "en")).toBe("Watch your knee.");
    expect(cueSpeech("Đẩy hông ra sau", [], "en")).toBe("Check your form.");
  });
});
