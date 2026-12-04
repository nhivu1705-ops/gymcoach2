import { describe, expect, it } from "vitest";
import { createOneEuro, createPoseSmoother } from "@/lib/pose/smoothing";

// Nhiễu ngẫu nhiên có hạt giống để test lặp lại được
function noise(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296 - 0.5;
  };
}

const variance = (xs: number[]) => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length;
};

describe("bộ lọc One Euro", () => {
  it("giá trị không đổi thì giữ nguyên", () => {
    const f = createOneEuro();
    for (let t = 0; t <= 1000; t += 33) expect(f.filter(0.42, t)).toBeCloseTo(0.42, 9);
  });

  it("giảm rung khi đứng yên có nhiễu", () => {
    const r = noise(7);
    const f = createOneEuro();
    const raw: number[] = [];
    const out: number[] = [];
    for (let i = 0; i < 300; i++) {
      const v = 0.5 + r() * 0.04;
      raw.push(v);
      out.push(f.filter(v, i * 33));
    }
    // Bỏ đoạn đầu khi bộ lọc còn khởi động
    expect(variance(out.slice(60))).toBeLessThan(variance(raw.slice(60)) * 0.5);
  });

  it("bám kịp khi chuyển động nhanh, không trễ quá nhiều", () => {
    const f = createOneEuro();
    for (let i = 0; i < 30; i++) f.filter(0.2, i * 33);
    let last = 0;
    for (let i = 0; i < 10; i++) last = f.filter(0.8, 1000 + i * 33);
    expect(last).toBeGreaterThan(0.7);
  });

  it("mất dữ liệu quá lâu thì bắt đầu lại, không nối với giá trị cũ", () => {
    const f = createOneEuro();
    f.filter(0.2, 0);
    expect(f.filter(0.9, 2000)).toBe(0.9);
  });
});

describe("làm mượt bộ khớp", () => {
  it("giữ visibility và các trường khác của từng điểm", () => {
    const s = createPoseSmoother<{ x: number; y: number; z: number; visibility: number }>();
    const out = s.apply([{ x: 0.1, y: 0.2, z: -0.3, visibility: 0.9 }], 0);
    expect(out[0]).toEqual({ x: 0.1, y: 0.2, z: -0.3, visibility: 0.9 });
  });
  it("reset thì khớp lại từ đầu", () => {
    const s = createPoseSmoother<{ x: number; y: number }>();
    s.apply([{ x: 0, y: 0 }], 0);
    s.reset();
    expect(s.apply([{ x: 1, y: 1 }], 33)[0]).toEqual({ x: 1, y: 1 });
  });
});
