import { describe, expect, it } from "vitest";
import { angleDeg, leanFromVerticalDeg, lineDeviationDeg, mean } from "@/lib/pose/math";

const p = (x: number, y: number) => ({ x, y });

describe("angleDeg", () => {
  it("góc vuông là 90°", () => {
    expect(angleDeg(p(1, 0), p(0, 0), p(0, 1))).toBeCloseTo(90, 6);
  });
  it("ba điểm thẳng hàng là 180°", () => {
    expect(angleDeg(p(0, 1), p(0, 0), p(0, -1))).toBeCloseTo(180, 6);
  });
  it("hai tia trùng nhau là 0°", () => {
    expect(angleDeg(p(1, 0), p(0, 0), p(2, 0))).toBeCloseTo(0, 6);
  });
  it("trả về null khi điểm trùng đỉnh (không xác định được góc)", () => {
    expect(angleDeg(p(0, 0), p(0, 0), p(1, 1))).toBeNull();
  });
  it("không bị lỗi làm tròn khi cosin vượt 1 nhẹ", () => {
    expect(angleDeg(p(1, 1e-12), p(0, 0), p(1, 0))).toBeCloseTo(0, 4);
  });
});

describe("lineDeviationDeg", () => {
  it("0° khi thẳng hàng, 90° khi gập vuông", () => {
    expect(lineDeviationDeg(p(0, 1), p(0, 0), p(0, -1))).toBeCloseTo(0, 6);
    expect(lineDeviationDeg(p(1, 0), p(0, 0), p(0, 1))).toBeCloseTo(90, 6);
  });
  it("null khi góc không xác định", () => {
    expect(lineDeviationDeg(p(0, 0), p(0, 0), p(1, 0))).toBeNull();
  });
});

describe("leanFromVerticalDeg", () => {
  it("0° khi thân đứng thẳng, dương khi nghiêng", () => {
    expect(leanFromVerticalDeg(p(0.5, 0.2), p(0.5, 0.6))).toBeCloseTo(0, 6);
    expect(leanFromVerticalDeg(p(0.6, 0.6 - 0.2 * Math.cos(Math.PI / 6)), p(0.5, 0.6))).toBeCloseTo(30, 4);
  });
});

describe("mean", () => {
  it("trả về null với mảng rỗng", () => {
    expect(mean([])).toBeNull();
    expect(mean([2, 4])).toBe(3);
  });
});
