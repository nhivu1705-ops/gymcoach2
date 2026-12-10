import { describe, expect, it } from "vitest";
import { buildInsights, countBy, frequencyBucket, funnelSteps, photoWeeks, type InsightUser } from "@/lib/admin/insights";
import type { DayStat } from "@/lib/admin/stats";

const NOW = Date.parse("2026-12-09T05:00:00Z");
const base: InsightUser = { verified: true, hasOnboarding: true, sessions: 0, lastSession: null, goal: "fatloss", level: "beginner", daysPerWeek: 3, injuries: [] };

describe("funnelSteps", () => {
  it("counts each step and checks recent activity", () => {
    const users: InsightUser[] = [
      { ...base, sessions: 2, lastSession: "2026-12-08T10:00:00Z" },
      { ...base, verified: false, hasOnboarding: false },
      { ...base, sessions: 1, lastSession: "2026-11-01T10:00:00Z" },
    ];
    const f = funnelSteps(users, NOW);
    expect(f.map((x) => x.count)).toEqual([3, 2, 2, 2, 1]);
  });
  it("keeps labels as i18n keys, with the window length as a variable", () => {
    const f = funnelSteps([base], NOW);
    expect(f.map((x) => x.labelKey)).toEqual(["adm.f.signup", "adm.f.verified", "adm.f.onboarding", "adm.f.session", "adm.f.active"]);
    expect(f[4].labelVars).toEqual({ n: 7 });
  });
});

describe("countBy and frequencyBucket", () => {
  it("drops empty values and sorts by count", () => {
    expect(countBy(["a", null, "b", "a", undefined])).toEqual([{ key: "a", count: 2 }, { key: "b", count: 1 }]);
  });
  it("groups weekly sessions into buckets", () => {
    expect(frequencyBucket(1)).toBe("1-2");
    expect(frequencyBucket(4)).toBe("3-4");
    expect(frequencyBucket(6)).toBe("5+");
    expect(frequencyBucket(null)).toBeNull();
  });
});

describe("photoWeeks", () => {
  it("compares the older and newer seven days", () => {
    const days: DayStat[] = Array.from({ length: 14 }, (_, i) => ({ date: `d${i}`, chats: 0, errors: 0, photos: i < 7 ? 2 : 4, photoErrors: i < 7 ? 1 : 0, photoMs: i < 7 ? 2000 : 8000 }));
    const w = photoWeeks(days);
    expect(w[0]).toMatchObject({ labelKey: "adm.w.prev", photos: 14, successPct: 50 });
    expect(w[1]).toMatchObject({ labelKey: "adm.w.this", photos: 28, successPct: 100 });
  });
});

describe("buildInsights", () => {
  it("returns an empty shape when there are no users", () => {
    const out = buildInsights([], [], NOW);
    expect(out.funnel[0].count).toBe(0);
    expect(out.goals).toEqual([]);
    expect(out.errorTrend).toEqual([]);
  });
});
