import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises";
import { FIGURES } from "@/data/figures";

const NEW_IDS = [
  "incline-dumbbell-press", "decline-push-up", "single-leg-rdl", "lateral-lunge",
  "front-raise", "rear-delt-fly", "cossack-squat", "dumbbell-side-bend",
];

describe("đợt bài IronM thứ 4", () => {
  it("mỗi bài mới có mặt, chưa đánh dấu AI và có hướng dẫn đầy đủ", () => {
    for (const id of NEW_IDS) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      if (!e) continue;
      expect(e.aiSupported, id).toBe(false);
      expect(e.steps.length, id).toBeGreaterThanOrEqual(2);
      expect(e.mistakes.length, id).toBeGreaterThanOrEqual(2);
    }
  });

  it("mỗi bài mới có minh họa tư thế", () => {
    for (const id of NEW_IDS) expect(FIGURES[id], id).toBeDefined();
  });

  it("không có mã trùng", () => {
    const ids = EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
