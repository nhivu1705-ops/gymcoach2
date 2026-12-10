import { describe, expect, it } from "vitest";
import { dashboardStats, dashboardTip, weekKeys } from "@/lib/home/dashboard";
import type { SessionRecord } from "@/lib/progress/history";

// Thứ Tư 2 tháng 12 năm 2026 (giờ địa phương)
const NOW = new Date(2026, 11, 2, 12);
const at = (y: number, m: number, d: number, h = 9, min = 0) => new Date(y, m - 1, d, h, min).toISOString();
const session = (id: string, startedAt: string, minutes: number): SessionRecord => ({
  id,
  startedAt,
  endedAt: new Date(new Date(startedAt).getTime() + minutes * 60000).toISOString(),
  goal: "base",
  sets: [],
});

describe("khoá ngày trong tuần", () => {
  it("bắt đầu từ thứ Hai và có đủ 7 ngày", () => {
    const keys = weekKeys(NOW);
    expect(keys[0]).toBe("2026-11-30");
    expect(keys[6]).toBe("2026-12-06");
  });
});

describe("số liệu tổng quan", () => {
  it("đếm buổi và phút trong tuần, không tính buổi tuần trước", () => {
    const sessions = [
      session("a", at(2026, 12, 1, 9), 20),
      session("b", at(2026, 12, 2, 7), 15),
      session("c", at(2026, 11, 20, 9), 30),
    ];
    const s = dashboardStats(sessions, NOW, 4);
    expect(s.weekSessions).toBe(2);
    expect(s.weekMinutes).toBe(35);
    expect(s.trainedToday).toBe(true);
    expect(s.target).toBe(4);
  });

  it("biểu đồ 7 ngày đúng vị trí thứ trong tuần", () => {
    const s = dashboardStats([session("a", at(2026, 12, 1, 9), 10)], NOW, 3);
    expect(s.activity.map((a) => a.labelKey)).toEqual(["wk.short.0", "wk.short.1", "wk.short.2", "wk.short.3", "wk.short.4", "wk.short.5", "wk.short.6"]);
    expect(s.activity[1].sessions).toBe(1);
    expect(s.activity[2].sessions).toBe(0);
  });

  it("chuỗi ngày được tính từ lịch sử", () => {
    const sessions = [session("a", at(2026, 12, 2, 9), 10), session("b", at(2026, 12, 1, 9), 10)];
    expect(dashboardStats(sessions, NOW, 3).streak).toBe(2);
  });

  it("chưa có buổi nào thì mọi số liệu bằng 0", () => {
    const s = dashboardStats([], NOW, 3);
    expect(s.weekSessions).toBe(0);
    expect(s.weekMinutes).toBe(0);
    expect(s.streak).toBe(0);
    expect(s.trainedToday).toBe(false);
  });
});

describe("gợi ý trên trang tổng quan", () => {
  const base = { weekSessions: 0, weekMinutes: 0, streak: 3, target: 3, trainedToday: false, activity: [] };
  it("ưu tiên vùng đau trước mọi thứ khác", () => {
    expect(dashboardTip({ ...base, streak: 0 }, 1)).toContain("vùng đau");
  });
  it("chuỗi bị đứt thì khuyên bắt đầu lại nhẹ nhàng", () => {
    expect(dashboardTip({ ...base, streak: 0 }, 0)).toContain("Bắt đầu lại");
  });
  it("đủ mục tiêu tuần thì khen và nhắc nghỉ", () => {
    expect(dashboardTip({ ...base, weekSessions: 3 }, 0)).toContain("đạt mục tiêu");
  });
  it("còn thiếu buổi thì nói rõ còn bao nhiêu", () => {
    expect(dashboardTip({ ...base, weekSessions: 1 }, 0)).toContain("Còn 2 buổi");
  });
});
