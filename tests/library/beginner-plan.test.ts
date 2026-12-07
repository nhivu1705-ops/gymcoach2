import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises";
import { BEGINNER_PLAN } from "@/data/beginner-plan";

const byId = new Map(EXERCISES.map((e) => [e.id, e]));

describe("lộ trình người mới", () => {
  it("chỉ dùng mã bài có trong thư viện", () => {
    for (const week of BEGINNER_PLAN) {
      for (const item of week.items) {
        expect(byId.has(item.exerciseId), item.exerciseId).toBe(true);
        if (item.easierId) expect(byId.has(item.easierId), item.easierId).toBe(true);
      }
    }
  });

  it("mọi bài trong lộ trình đều ở mức cơ bản", () => {
    for (const week of BEGINNER_PLAN) {
      for (const item of week.items) {
        expect(byId.get(item.exerciseId)?.difficulty, item.exerciseId).toBe("basic");
      }
    }
  });

  it("đánh số tuần liên tiếp từ 1 và mỗi tuần có 5 bài", () => {
    expect(BEGINNER_PLAN.map((w) => w.n)).toEqual([1, 2]);
    for (const week of BEGINNER_PLAN) expect(week.items).toHaveLength(5);
  });
});
