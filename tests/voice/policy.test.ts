import { describe, expect, it } from "vitest";
import { createSpeechPolicy } from "@/lib/voice/policy";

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
