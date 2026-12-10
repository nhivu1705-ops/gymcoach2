import { describe, expect, it } from "vitest";
import { volumeBand, volumePct, VOLUME_LANDMARKS } from "@/lib/progress/volume";
import { REGRESSION_LADDER, RED_FLAGS, RETURN_RULE } from "@/lib/pain/regression";

describe("mốc khối lượng", () => {
  it("phân vùng đúng theo MV, MEV, MAV, MRV", () => {
    expect(volumeBand(2)).toBe("below-maintenance");
    expect(volumeBand(VOLUME_LANDMARKS.MV)).toBe("maintenance");
    expect(volumeBand(VOLUME_LANDMARKS.MEV)).toBe("growing");
    expect(volumeBand(VOLUME_LANDMARKS.MAV)).toBe("high");
    expect(volumeBand(VOLUME_LANDMARKS.MRV + 1)).toBe("over-recovery");
  });
  it("thanh tiến độ không vượt 100%", () => {
    expect(volumePct(0)).toBe(0);
    expect(volumePct(100)).toBe(100);
  });
});

describe("bậc thang giảm tải", () => {
  it("có đủ 5 bậc theo thứ tự, và có dấu hiệu cần gặp bác sĩ", () => {
    expect(REGRESSION_LADDER.map((s) => s.step)).toEqual([1, 2, 3, 4, 5]);
    expect(RED_FLAGS.length).toBeGreaterThanOrEqual(4);
    expect(RETURN_RULE).toBe("pain.return");
  });
});
