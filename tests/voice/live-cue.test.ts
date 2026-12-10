import { describe, expect, it } from "vitest";
import { buildLiveInput, LIVE_MIN_GAP_MS, liveSpeech, shouldAskLive, type LiveCueFacts } from "@/lib/voice/live-cue";

const base: LiveCueFacts = {
  exercise: "Squat",
  fault: "Lưng cúi quá nhiều",
  cue: "Giữ lưng thẳng, ngực mở",
  joints: ["vai", "hông"],
  measured: { value: 62, limit: 50, when: "above", unit: "°" },
  repNumber: 3,
  recent: [],
};

describe("buildLiveInput", () => {
  it("đưa số đo thật và ngưỡng vào, ghi rõ chiều vượt", () => {
    const text = buildLiveInput(base);
    expect(text).toContain("Số đo: 62 ° (vượt ngưỡng 50 °)");
    expect(text).toContain("Rep thứ: 3");
    expect(text).toContain("Bộ phận: vai, hông");
  });
  it("ghi rõ khi thiếu số đo để AI không tự bịa", () => {
    expect(buildLiveInput({ ...base, measured: null })).toContain("Không có số đo cụ thể");
  });
  it("đưa các câu đã nói vào để AI không lặp lại", () => {
    const text = buildLiveInput({ ...base, recent: ["Giữ lưng thẳng nhé.", "Ngực ưỡn lên thêm chút."] });
    expect(text).toContain("- Giữ lưng thẳng nhé.");
    expect(text).toContain("- Ngực ưỡn lên thêm chút.");
  });
  it("không thêm mục câu đã nói khi chưa có câu nào", () => {
    expect(buildLiveInput(base)).not.toContain("Các câu đã nói");
  });
  it("dùng chiều thấp hơn ngưỡng khi chỉ số đi xuống", () => {
    const text = buildLiveInput({ ...base, measured: { value: 0.6, limit: 0.75, when: "below", unit: "tỉ lệ" } });
    expect(text).toContain("thấp hơn ngưỡng 0.75 tỉ lệ");
  });
});

describe("shouldAskLive", () => {
  it("hỏi lần đầu, rồi chờ đủ khoảng mới hỏi lại", () => {
    expect(shouldAskLive(undefined, 1000)).toBe(true);
    expect(shouldAskLive(1000, 1000 + LIVE_MIN_GAP_MS - 1)).toBe(false);
    expect(shouldAskLive(1000, 1000 + LIVE_MIN_GAP_MS)).toBe(true);
  });
});

describe("liveSpeech", () => {
  it("cắt câu dài về dưới giới hạn đọc, không dừng giữa chừng", () => {
    const long = "Giữ lưng thẳng hơn. " + "a".repeat(200) + ".";
    const out = liveSpeech(long);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith(".")).toBe(true);
  });
});
