import { describe, expect, it } from "vitest";
import { buildTipInput, clampSpeech, SPEECH_MAX_CHARS } from "@/lib/voice/tip";

describe("buildTipInput", () => {
  it("lists only the numbers and labels it was given", () => {
    const text = buildTipInput({ exercise: "Squat", unit: "rep", validReps: 8, totalAttempts: 10, feeling: "nặng", topFault: "Gối đổ vào trong" });
    expect(text).toContain("Số rep chuẩn: 8 trên 10 lần thực hiện");
    expect(text).toContain("Cảm nhận: nặng");
    expect(text).toContain("Lỗi hay gặp nhất: Gối đổ vào trong");
  });

  it("says so when there is no fault and no feeling", () => {
    const text = buildTipInput({ exercise: "Plank", unit: "giây", validReps: 30, totalAttempts: 30, feeling: null, topFault: null });
    expect(text).not.toContain("Cảm nhận");
    expect(text).toContain("Không có lỗi nổi bật");
  });
});

describe("clampSpeech", () => {
  it("keeps short text unchanged apart from whitespace", () => {
    expect(clampSpeech("  Tốt lắm.   Giữ nhịp này. ")).toBe("Tốt lắm. Giữ nhịp này.");
  });

  it("cuts long text at the last sentence end under the limit", () => {
    const long = "Câu một. " + "a".repeat(SPEECH_MAX_CHARS) ;
    const out = clampSpeech(long);
    expect(out.length).toBeLessThanOrEqual(SPEECH_MAX_CHARS);
    expect(out).toBe("Câu một.");
  });

  it("falls back to a hard cut when there is no sentence end", () => {
    const out = clampSpeech("x".repeat(500));
    expect(out.length).toBe(SPEECH_MAX_CHARS);
  });
});
