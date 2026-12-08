import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises";
import { BASE_EXERCISES, EXERCISES as RUNTIME } from "@/lib/pose/exercises";
import { validateExercise } from "@/lib/pose/exercises/validate";

const NEW_IDS = ["incline-push-up", "cossack-squat", "dead-bug", "mountain-climber", "tree-pose", "calf-stretch", "triangle-pose", "incline-dumbbell-press", "neutral-grip-dumbbell-press", "arnold-press", "dumbbell-fly", "incline-dumbbell-fly", "rear-delt-fly", "upright-row", "triceps-kickback"] as const;

describe("đợt AI thứ 6: giữ tư thế yoga", () => {
  it("mỗi bài mới có cấu hình hợp lệ theo bộ kiểm tra chung", () => {
    for (const id of NEW_IDS) {
      expect(validateExercise(BASE_EXERCISES[id]), id).toEqual([]);
    }
  });

  it("cờ aiSupported khớp với việc bài có cấu hình AI hay không", () => {
    for (const id of NEW_IDS) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e?.aiSupported, id).toBe(true);
    }
  });

  it("bảng đang dùng khi tập có đủ bài mới", () => {
    for (const id of NEW_IDS) expect(RUNTIME[id].id, id).toBe(id);
  });

  it("bài đếm rep: đi xuống trước, đứng lên sau, mục tiêu nằm trong khoảng", () => {
    for (const id of NEW_IDS) {
      const c = BASE_EXERCISES[id];
      if (c.mode === "hold") continue;
      expect(c.descendBelow, id).toBeLessThan(c.ascendAbove);
      expect(c.goalAngle, id).toBeLessThanOrEqual(c.descendBelow + 10);
    }
  });

  it("bài giữ tư thế: có khoảng giữ hợp lệ", () => {
    for (const id of NEW_IDS) {
      const c = BASE_EXERCISES[id];
      if (c.mode !== "hold") continue;
      expect(c.holdCheck, id).toBeDefined();
      if (c.holdCheck) expect(c.holdCheck.min, id).toBeLessThan(c.holdCheck.max);
    }
  });
});
