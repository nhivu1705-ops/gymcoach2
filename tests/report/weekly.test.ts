import { describe, expect, it } from "vitest";
import { buildWeeklyReport } from "@/lib/report/weekly";

const WEEK = ["2026-12-07", "2026-12-13"] as const;

describe("buildWeeklyReport", () => {
  it("chỉ tính dữ liệu trong tuần", () => {
    const r = buildWeeklyReport(...WEEK, {
      sessions: [{ date: "2026-12-06", validReps: 50 }, { date: "2026-12-08", validReps: 20 }],
      food: [],
      weights: [],
    });
    expect(r.sessions).toBe(1);
    expect(r.totalValidReps).toBe(20);
  });

  it("gợi ý thêm buổi khi ít hơn 2 buổi", () => {
    const r = buildWeeklyReport(...WEEK, { sessions: [{ date: "2026-12-08", validReps: 5 }], food: [], weights: [] });
    expect(r.suggestions).toContain("add_session");
  });

  it("gợi ý giữ calo khi lệch quá 10% mục tiêu", () => {
    const r = buildWeeklyReport(...WEEK, {
      sessions: [{ date: "2026-12-08", validReps: 5 }, { date: "2026-12-09", validReps: 5 }],
      food: [{ date: "2026-12-08", kcal: 2400, targetKcal: 2000 }],
      weights: [],
    });
    expect(r.avgKcalDeviationPct).toBe(20);
    expect(r.suggestions).toContain("hold_calories");
  });

  it("tính thay đổi cân nặng từ lần cân đầu và cuối tuần", () => {
    const r = buildWeeklyReport(...WEEK, {
      sessions: [],
      food: [],
      weights: [{ date: "2026-12-12", kg: 70.4 }, { date: "2026-12-07", kg: 71.0 }],
    });
    expect(r.weightChangeKg).toBe(-0.6);
  });

  it("cân nặng không đổi khi đã tập đủ buổi thì gợi ý xem lại xu hướng", () => {
    const r = buildWeeklyReport(...WEEK, {
      sessions: [{ date: "2026-12-08", validReps: 5 }, { date: "2026-12-09", validReps: 5 }],
      food: [],
      weights: [{ date: "2026-12-07", kg: 70 }, { date: "2026-12-13", kg: 70.1 }],
    });
    expect(r.suggestions).toContain("review_weight_trend");
  });

  it("không có gì cần sửa thì nói tiếp tục", () => {
    const r = buildWeeklyReport(...WEEK, {
      sessions: [{ date: "2026-12-08", validReps: 5 }, { date: "2026-12-09", validReps: 5 }],
      food: [{ date: "2026-12-08", kcal: 2000, targetKcal: 2000 }],
      weights: [],
    });
    expect(r.suggestions).toEqual(["keep_going"]);
  });
});
