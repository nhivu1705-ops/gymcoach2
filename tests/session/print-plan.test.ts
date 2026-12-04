import { describe, expect, it } from "vitest";
import { buildPrintPlan, WEEKDAY_LABELS } from "@/lib/session/print-plan";
import { GOALS } from "@/lib/session/plan";

describe("buildPrintPlan", () => {
  it("đủ 7 ngày, đúng thứ tự, mỗi bài có số hiệp và mục tiêu theo mục tiêu đã chọn", () => {
    const plan = buildPrintPlan("fatloss");
    expect(plan.map((d) => d.weekday)).toEqual([...WEEKDAY_LABELS]);
    const row = plan[0].rows[0];
    expect(row.sets).toBe(GOALS.fatloss.sets);
    expect(row.restSec).toBe(GOALS.fatloss.restSec);
    expect(row.unit).toBe("rep chuẩn");
  });
  it("bài giữ tư thế tính bằng giây", () => {
    const core = buildPrintPlan("base")[2];
    const plank = core.rows.find((r) => r.name.toLowerCase().includes("plank") || r.name.toLowerCase().includes("gập") || r.unit === "giây chuẩn");
    expect(plank?.unit).toBe("giây chuẩn");
  });
  it("mỗi ngày có thời gian ước tính dương", () => {
    for (const d of buildPrintPlan("muscle")) expect(d.minutes).toBeGreaterThan(0);
  });
});
