import { describe, expect, it } from "vitest";
import { addWater, isWaterDay, waterTargetMl, waterToday } from "@/lib/nutrition/water";

describe("mục tiêu nước", () => {
  it("cân nặng × 35 ml, làm tròn tới 100 ml", () => {
    expect(waterTargetMl(65)).toBe(2300); // 2275 → 2300
    expect(waterTargetMl(70)).toBe(2500); // 2450 → 2500
    expect(waterTargetMl(50)).toBe(1800); // 1750 → 1800
  });
});

describe("bộ đếm trong ngày", () => {
  it("cộng và trừ theo bước, không xuống dưới 0", () => {
    let day = addWater(null, "2026-12-02", 250);
    day = addWater(day, "2026-12-02", 250);
    expect(day).toEqual({ date: "2026-12-02", ml: 500 });
    day = addWater(day, "2026-12-02", -250);
    expect(day.ml).toBe(250);
    day = addWater(day, "2026-12-02", -1000);
    expect(day.ml).toBe(0);
  });
  it("sang ngày mới thì bộ đếm về 0", () => {
    const yesterday = { date: "2026-12-01", ml: 1800 };
    expect(waterToday(yesterday, "2026-12-02")).toBe(0);
    expect(addWater(yesterday, "2026-12-02", 250)).toEqual({ date: "2026-12-02", ml: 250 });
  });
  it("không vượt 10 lít", () => {
    expect(addWater({ date: "2026-12-02", ml: 9900 }, "2026-12-02", 250).ml).toBe(10000);
  });
  it("kiểm tra dữ liệu lưu: ngày hợp lệ và số nguyên không âm", () => {
    expect(isWaterDay({ date: "2026-12-02", ml: 500 })).toBe(true);
    expect(isWaterDay({ date: "2026-12-02", ml: 1.5 })).toBe(false);
    expect(isWaterDay({ date: "2/12", ml: 500 })).toBe(false);
  });
});
