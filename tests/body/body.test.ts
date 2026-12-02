import { describe, expect, it } from "vitest";
import { isBodyEntry, sortByDate, upsertBody, weightChange, type BodyEntry } from "@/lib/body/body";

const e = (date: string, weightKg: number, extra: Partial<BodyEntry> = {}): BodyEntry => ({ date, weightKg, ...extra });

describe("kiểm tra một mục cân nặng", () => {
  it("nhận ngày YYYY-MM-DD và số đo trong khoảng hợp lý", () => {
    expect(isBodyEntry(e("2026-12-02", 70, { waistCm: 82 }))).toBe(true);
    expect(isBodyEntry(e("02/12/2026", 70))).toBe(false);
    expect(isBodyEntry(e("2026-12-02", 5))).toBe(false);
    expect(isBodyEntry(e("2026-12-02", 70, { hipCm: 1000 }))).toBe(false);
    expect(isBodyEntry({ date: "2026-12-02", weightKg: NaN })).toBe(false);
  });
});

describe("ghi nhận và xu hướng", () => {
  it("cùng một ngày chỉ giữ lần ghi mới nhất", () => {
    const list = upsertBody([e("2026-12-01", 71)], e("2026-12-01", 70.5));
    expect(list).toEqual([e("2026-12-01", 70.5)]);
  });
  it("sắp xếp theo ngày tăng dần", () => {
    const list = sortByDate([e("2026-12-03", 70), e("2026-12-01", 71)]);
    expect(list.map((x) => x.date)).toEqual(["2026-12-01", "2026-12-03"]);
  });
  it("biến động so với lần ghi trước, làm tròn 0.1 kg", () => {
    expect(weightChange([e("2026-12-01", 71), e("2026-12-02", 70.4)])).toBe(-0.6);
    expect(weightChange([e("2026-12-01", 71)])).toBeNull();
  });
});
