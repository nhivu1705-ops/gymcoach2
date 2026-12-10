import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/lib/pose/exercises";
import { focusForDate, WEEK, weekExercisesAreAi } from "@/lib/session/week";
import { localDateKey } from "@/lib/progress/history";

describe("lộ trình tuần", () => {
  it("có đúng 7 ngày và mọi bài đều là bài AI có cấu hình", () => {
    expect(WEEK).toHaveLength(7);
    expect(weekExercisesAreAi()).toBe(true);
    for (const day of WEEK) {
      expect(day.exercises.length, day.labelKey).toBeGreaterThan(0);
      for (const id of day.exercises) expect(id in EXERCISES, id).toBe(true);
    }
  });
  it("Thứ Hai là Thân dưới & Mông, Chủ nhật là Nghỉ nhẹ", () => {
    const monday = new Date(2026, 11, 7); // Thứ Hai
    const sunday = new Date(2026, 11, 13); // Chủ nhật
    expect(monday.getDay()).toBe(1);
    expect(focusForDate(localDateKey(monday)).labelKey).toBe("wk.focus.0");
    expect(focusForDate(localDateKey(sunday)).labelKey).toBe("wk.focus.6");
  });
});
