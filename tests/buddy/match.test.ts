import { describe, expect, it } from "vitest";
import { isBuddyProfile, matchScore, normalizeArea, rankBuddies, type BuddyCandidate, type BuddyProfile } from "@/lib/buddy/match";

const p = (over: Partial<BuddyProfile> = {}): BuddyProfile => ({ optIn: true, goal: "muscle", level: "intermediate", area: "Cầu Giấy", updatedAt: "2026-12-06", ...over });

describe("matchScore", () => {
  it("returns null when either side has not opted in", () => {
    expect(matchScore(p({ optIn: false }), p())).toBeNull();
    expect(matchScore(p(), p({ optIn: false }))).toBeNull();
  });

  it("rejects levels two steps apart", () => {
    expect(matchScore(p({ level: "beginner" }), p({ level: "advanced" }))).toBeNull();
  });

  it("needs the same goal or the same area", () => {
    expect(matchScore(p({ goal: "muscle", area: "A" }), p({ goal: "fatloss", area: "B" }))).toBeNull();
  });

  it("scores same area above same goal, and same level higher still", () => {
    const same = matchScore(p(), p());
    const sameGoalOnly = matchScore(p({ area: "A" }), p({ area: "B" }));
    const sameAreaOnly = matchScore(p({ goal: "muscle" }), p({ goal: "base", level: "beginner" }));
    expect(same).toBe(6);
    expect(sameGoalOnly).toBe(3);
    expect(sameAreaOnly).toBe(3);
  });

  it("treats areas with different spacing and case as the same", () => {
    expect(normalizeArea("  Cầu   Giấy ")).toBe("cầu giấy");
    expect(matchScore(p({ area: "  CẦU GIẤY " }), p({ area: "cầu  giấy" }))).not.toBeNull();
  });

  it("does not match an empty area with another empty area", () => {
    expect(matchScore(p({ goal: "base", area: "" }), p({ goal: "fatloss", area: "" }))).toBeNull();
  });
});

describe("rankBuddies", () => {
  it("drops yourself and ranks the best match first", () => {
    const me = p();
    const candidates: BuddyCandidate[] = [
      { email: "me@x.io", name: "Me", profile: p() },
      { email: "a@x.io", name: "An", profile: p({ level: "beginner", area: "Đống Đa" }) },
      { email: "b@x.io", name: "Bình", profile: p() },
    ];
    const ranked = rankBuddies(me, "me@x.io", candidates);
    expect(ranked.map((c) => c.email)).toEqual(["b@x.io", "a@x.io"]);
  });
});

describe("isBuddyProfile", () => {
  it("accepts a valid profile and rejects bad values", () => {
    expect(isBuddyProfile(p())).toBe(true);
    expect(isBuddyProfile({ ...p(), goal: "bulk" })).toBe(false);
    expect(isBuddyProfile({ ...p(), area: "x".repeat(81) })).toBe(false);
    expect(isBuddyProfile(null)).toBe(false);
  });
});
