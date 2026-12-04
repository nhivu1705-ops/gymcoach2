import { describe, expect, it } from "vitest";
import { applyModeration, isModerationAction, moderationQueue } from "@/lib/community/moderation";
import { newQuestion, type Question } from "@/lib/community/qa";

const mk = (id: string, patch: Partial<Question> = {}): Question => ({ ...newQuestion(id, "An", { title: "Câu hỏi thử", body: "", tag: null }, `2026-12-04T0${id.length}:00:00Z`), ...patch });

describe("moderationQueue", () => {
  it("keeps only reported or hidden questions, most reported first", () => {
    const qs = [mk("a"), mk("bb", { reports: 1 }), mk("ccc", { reports: 4 }), mk("dddd", { hidden: true })];
    expect(moderationQueue(qs).map((q) => q.id)).toEqual(["ccc", "bb", "dddd"]);
  });

  it("returns an empty list when nothing is reported", () => {
    expect(moderationQueue([mk("a")])).toEqual([]);
  });
});

describe("applyModeration", () => {
  it("hides and shows without losing reports", () => {
    const q = mk("a", { reports: 2 });
    expect(applyModeration(q, "hide").hidden).toBe(true);
    expect(applyModeration(applyModeration(q, "hide"), "show").hidden).toBe(false);
    expect(applyModeration(q, "show").reports).toBe(2);
  });

  it("clear resets reports and reporters and shows the question", () => {
    const q = mk("a", { reports: 3, reporters: ["x", "y"], hidden: true });
    expect(applyModeration(q, "clear")).toEqual({ ...q, hidden: false, reports: 0, reporters: [] });
  });

  it("does not mutate the input", () => {
    const q = mk("a", { reports: 1 });
    applyModeration(q, "clear");
    expect(q.reports).toBe(1);
  });
});

describe("isModerationAction", () => {
  it("accepts only the three actions", () => {
    expect(["hide", "show", "clear"].every(isModerationAction)).toBe(true);
    expect(isModerationAction("delete")).toBe(false);
    expect(isModerationAction(undefined)).toBe(false);
  });
});
