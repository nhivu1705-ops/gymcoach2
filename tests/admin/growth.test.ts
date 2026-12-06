import { describe, expect, it } from "vitest";
import { growthSeries, newInMonth, returningPct, sumDays } from "@/lib/admin/growth";

describe("admin growth helpers", () => {
  it("counts sign-ups in the current month only", () => {
    expect(newInMonth(["2026-11-30", "2026-12-01", "2026-12-06"], "2026-12-06")).toBe(2);
  });

  it("builds cumulative totals for the last days, oldest first", () => {
    const series = growthSeries(["2026-12-01", "2026-12-03", "2026-12-06"], "2026-12-06", 3);
    expect(series).toEqual([
      { date: "2026-12-04", total: 2 },
      { date: "2026-12-05", total: 2 },
      { date: "2026-12-06", total: 3 },
    ]);
  });

  it("computes the share of today's users who were active earlier", () => {
    expect(returningPct(["a", "b", "c", "d"], [["b"], ["c", "x"]])).toBe(50);
    expect(returningPct([], [["a"]])).toBeNull();
  });

  it("sums chats, photos and errors over days", () => {
    const d = (date: string, chats: number, photos: number, errors: number) => ({ date, chats, photos, errors, photoErrors: 0, photoMs: 0 });
    expect(sumDays([d("2026-12-05", 2, 3, 1), d("2026-12-06", 4, 0, 0)])).toEqual({ chats: 6, photos: 3, errors: 1 });
  });
});
