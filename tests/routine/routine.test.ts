import { describe, expect, it } from "vitest";
import { flattenRoutine, isRoutine, moveItem, MAX_ITEMS, validateRoutine, type Routine } from "@/lib/routine/routine";

const routine: Routine = {
  id: "r1",
  name: "Buổi sáng",
  items: [
    { exercise: "squat", sets: 2, target: 10, restSec: 30 },
    { exercise: "plank", sets: 1, target: 30, restSec: 20 },
  ],
};

describe("buổi tập tùy chỉnh", () => {
  it("ghép các bài thành dãy hiệp liên tiếp, đánh số và hiệp cuối đúng", () => {
    const sets = flattenRoutine(routine);
    expect(sets.map((s) => `${s.exercise}#${s.setNumber}`)).toEqual(["squat#1", "squat#2", "plank#1"]);
    expect(sets.map((s) => s.index)).toEqual([0, 1, 2]);
    expect(sets[2].isLast).toBe(true);
    expect(sets[1].isLast).toBe(false);
    expect(sets[2].targetReps).toBe(30);
  });
  it("kiểm tra tên, số bài và giới hạn", () => {
    expect(validateRoutine({ name: "  ", items: routine.items }).map((e) => e.key)).toContain("rt.err.name");
    expect(validateRoutine({ name: "x", items: [] }).map((e) => e.key)).toContain("rt.err.empty");
    const many = Array.from({ length: MAX_ITEMS + 1 }, () => routine.items[0]);
    expect(validateRoutine({ name: "x", items: many }).length).toBe(1);
    expect(validateRoutine(routine)).toEqual([]);
  });
  it("đổi thứ tự bài lên hoặc xuống, không vượt biên", () => {
    const moved = moveItem(routine.items, 0, 1);
    expect(moved[0].exercise).toBe("plank");
    expect(moveItem(routine.items, 0, -1)).toEqual(routine.items);
  });
  it("nhận diện dữ liệu lưu hợp lệ và bỏ qua dữ liệu hỏng", () => {
    expect(isRoutine(routine)).toBe(true);
    expect(isRoutine({ ...routine, items: [{ exercise: "khong-co", sets: 1, target: 1, restSec: 0 }] })).toBe(false);
    expect(isRoutine(null)).toBe(false);
  });
});
