import { describe, expect, it } from "vitest";
import { weeklyReportFor } from "@/lib/report/weekly-input";
import type { SessionRecord } from "@/lib/progress/history";

// Giờ viết không có "Z" nên đọc theo giờ địa phương, ngày sẽ đúng ở mọi múi giờ
const session = (id: string, startedAt: string, validReps: number): SessionRecord => ({
  id,
  startedAt,
  endedAt: startedAt,
  goal: "base",
  sets: [{ exerciseId: "squat", validReps, totalAttempts: validReps, targetReps: 8 } as unknown as SessionRecord["sets"][number]],
});

describe("weeklyReportFor", () => {
  it("chỉ tính buổi trong tuần chứa hôm nay, thứ Hai đến Chủ nhật", () => {
    // 2026-12-09 là thứ Tư; tuần là 07/12 đến 13/12
    const history = [
      session("a", "2026-12-07T08:00:00", 6),
      session("b", "2026-12-10T18:00:00", 4),
      session("c", "2026-12-14T08:00:00", 9),
      session("d", "2026-12-06T08:00:00", 9),
    ];
    const r = weeklyReportFor("2026-12-09", history, []);
    expect(r.sessions).toBe(2);
    expect(r.totalValidReps).toBe(10);
  });

  it("cân nặng đầu và cuối tuần cho ra thay đổi; chưa đủ hai lần cân thì null", () => {
    const body = [
      { date: "2026-12-07", weightKg: 65 },
      { date: "2026-12-12", weightKg: 64.2 },
    ];
    expect(weeklyReportFor("2026-12-09", [], body).weightChangeKg).toBe(-0.8);
    expect(weeklyReportFor("2026-12-09", [], body.slice(0, 1)).weightChangeKg).toBeNull();
  });

  it("tuần ít buổi thì gợi ý thêm buổi, và luôn có ít nhất một gợi ý", () => {
    const r = weeklyReportFor("2026-12-09", [], []);
    expect(r.suggestions).toContain("add_session");
    expect(r.suggestions.length).toBeGreaterThan(0);
  });
});
