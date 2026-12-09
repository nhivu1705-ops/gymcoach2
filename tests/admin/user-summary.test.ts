import { describe, expect, it } from "vitest";
import { summarizeUserData } from "@/lib/admin/user-summary";

describe("tóm tắt người dùng", () => {
  it("đọc tên, mục tiêu, số buổi, cân nặng gần nhất và vùng đau", () => {
    const s = summarizeUserData({
      onboarding: { name: "Hanh", goal: "muscle" },
      history: [{ startedAt: "2026-12-01T09:00:00Z" }, { startedAt: "2026-12-03T09:00:00Z" }],
      body: [{ date: "2026-12-01", weightKg: 66 }, { date: "2026-12-03", weightKg: 65.5 }],
      injuries: ["knee"],
      mistakes: [{ id: "a" }],
    });
    expect(s).toEqual({
      name: "Hanh",
      goal: "muscle",
      sessions: 2,
      lastSession: "2026-12-03T09:00:00Z",
      latestWeightKg: 65.5,
      injuries: ["knee"],
      mistakes: 1,
      hasOnboarding: true,
      level: null,
      daysPerWeek: null,
    });
  });
  it("tài khoản mới chưa có dữ liệu thì mọi số bằng 0 hoặc rỗng", () => {
    const s = summarizeUserData({});
    expect(s.sessions).toBe(0);
    expect(s.lastSession).toBeNull();
    expect(s.hasOnboarding).toBe(false);
  });
});
