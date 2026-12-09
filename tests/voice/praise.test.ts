import { describe, expect, it } from "vitest";
import { CLEAN_STREAK_EVERY, isCleanRep, nextCleanStreak, PRAISE_LINES, praiseFor } from "@/lib/voice/praise";
import type { RepSummary } from "@/lib/pose/repCounter";

const rep = (over: Partial<RepSummary> = {}): RepSummary => ({
  index: 1,
  valid: true,
  reachedGoal: true,
  minPrimary: 90,
  durationMs: 2000,
  majorFaults: [],
  minorFaults: [],
  ...over,
});

describe("praise", () => {
  it("rep sạch là rep chuẩn và không có lỗi nào", () => {
    expect(isCleanRep(rep())).toBe(true);
    expect(isCleanRep(rep({ minorFaults: ["heel"] }))).toBe(false);
    expect(isCleanRep(rep({ valid: false }))).toBe(false);
  });

  it("chuỗi tăng khi rep sạch, về 0 khi có lỗi", () => {
    let s = 0;
    s = nextCleanStreak(s, rep());
    s = nextCleanStreak(s, rep());
    expect(s).toBe(2);
    expect(nextCleanStreak(s, rep({ majorFaults: ["torso"] }))).toBe(0);
  });

  it("khen đúng mốc, đổi câu theo mốc", () => {
    expect(praiseFor(0)).toBeNull();
    expect(praiseFor(1)).toBeNull();
    expect(praiseFor(CLEAN_STREAK_EVERY)).toBe(PRAISE_LINES[0]);
    expect(praiseFor(CLEAN_STREAK_EVERY * 2)).toBe(PRAISE_LINES[1]);
    expect(praiseFor(CLEAN_STREAK_EVERY + 1)).toBeNull();
  });

  it("vòng lại câu khi hết danh sách", () => {
    const n = PRAISE_LINES.length;
    expect(praiseFor(CLEAN_STREAK_EVERY * (n + 1))).toBe(PRAISE_LINES[0]);
  });
});
