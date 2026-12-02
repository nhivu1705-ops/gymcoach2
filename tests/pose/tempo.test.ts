import { describe, expect, it } from "vitest";
import { measureDescentMs, tempoCue, TEMPO_CUE } from "@/lib/pose/tempo";

describe("đo pha hạ xuống", () => {
  it("đo từ đỉnh tới điểm thấp nhất", () => {
    const samples = [
      { t: 0, angle: 170 },
      { t: 500, angle: 150 },
      { t: 1000, angle: 110 },
      { t: 1500, angle: 90 },
      { t: 2000, angle: 120 },
    ];
    expect(measureDescentMs(samples)).toBe(1500);
  });
  it("chưa có điểm thấp hơn điểm đầu thì không đo được", () => {
    expect(measureDescentMs([{ t: 0, angle: 90 }, { t: 500, angle: 120 }])).toBeNull();
  });
});

describe("nhắc tốc độ", () => {
  it("hạ nhanh hơn ngưỡng thì nhắc", () => {
    expect(tempoCue("squat", 800)).toBe(TEMPO_CUE);
  });
  it("hạ đủ chậm thì không nhắc", () => {
    expect(tempoCue("squat", 1800)).toBeNull();
  });
  it("chưa đo được hoặc bài không có ngưỡng thì không nhắc", () => {
    expect(tempoCue("squat", null)).toBeNull();
    expect(tempoCue("plank", 200)).toBeNull();
  });
});
