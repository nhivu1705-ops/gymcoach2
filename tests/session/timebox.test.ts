import { describe, expect, it } from "vitest";
import { planTimeBox } from "@/lib/session/timebox";
import type { ExerciseId } from "@/lib/pose/exercises";

const POOL: ExerciseId[] = ["squat", "pushup", "plank", "lunge", "glute-bridge"];

describe("lắp buổi theo thời gian rảnh", () => {
  it("tổng thời gian không vượt ngân sách và khá sát ngân sách", () => {
    for (const minutes of [7, 15, 25]) {
      const plan = planTimeBox(minutes, "normal", POOL)!;
      expect(plan.totalSec, `${minutes} phút`).toBeLessThanOrEqual(minutes * 60);
      expect(plan.totalSec, `${minutes} phút`).toBeGreaterThanOrEqual(minutes * 60 * 0.8);
    }
  });

  it("số phút dài hơn cho buổi nhiều việc hơn", () => {
    const short = planTimeBox(7, "normal", POOL)!;
    const long = planTimeBox(25, "normal", POOL)!;
    expect(long.sets.length).toBeGreaterThan(short.sets.length);
  });

  it("mức hơi mệt ít hiệp và ít rep hơn mức sung sức", () => {
    const tired = planTimeBox(15, "tired", POOL)!;
    const strong = planTimeBox(15, "strong", POOL)!;
    expect(tired.setsEach).toBeLessThanOrEqual(2);
    expect(tired.sets[0].targetReps).toBeLessThan(strong.sets[0].targetReps);
  });

  it("các hiệp đánh số đúng và chỉ hiệp cuối có isLast", () => {
    const plan = planTimeBox(15, "normal", POOL)!;
    plan.sets.forEach((s, i) => expect(s.index).toBe(i));
    expect(plan.sets.filter((s) => s.isLast)).toHaveLength(1);
    expect(plan.sets[plan.sets.length - 1].isLast).toBe(true);
  });

  it("không có bài thì không lắp được", () => {
    expect(planTimeBox(15, "normal", [])).toBeNull();
  });

  it("ngoài khoảng 5–30 phút thì kẹp về khoảng hợp lệ", () => {
    expect(planTimeBox(1, "normal", POOL)!.minutes).toBe(5);
    expect(planTimeBox(99, "normal", POOL)!.minutes).toBe(30);
  });

  it("bài giữ tư thế dùng giây thay cho rep", () => {
    const plan = planTimeBox(7, "normal", ["plank"])!;
    expect(plan.sets[0].targetReps).toBe(20);
  });
});
