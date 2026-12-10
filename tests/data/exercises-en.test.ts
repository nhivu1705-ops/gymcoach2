import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises";
import { CAMERA_TIP_EN, EXERCISE_EN, MUSCLE_EN, localizedExercise } from "@/data/exercises-en";

describe("nội dung bài tập tiếng Anh", () => {
  it("mỗi bài có bản dịch tóm tắt, các bước và lỗi", () => {
    const missing = EXERCISES.filter((e) => !EXERCISE_EN[e.id]).map((e) => e.id);
    expect(missing).toEqual([]);
  });

  it("số bước và số lỗi khớp với bản tiếng Việt", () => {
    for (const e of EXERCISES) {
      const en = EXERCISE_EN[e.id];
      expect(en.steps.length, e.id).toBe(e.steps.length);
      expect(en.mistakes.length, e.id).toBe(e.mistakes.length);
    }
  });

  it("mọi nhãn nhóm cơ và gợi ý camera đều có bản dịch", () => {
    const muscles = new Set(EXERCISES.flatMap((e) => [...e.primary, ...e.secondary]));
    expect([...muscles].filter((m) => !MUSCLE_EN[m])).toEqual([]);
    const tips = new Set(EXERCISES.map((e) => e.cameraTip).filter((t): t is string => Boolean(t)));
    expect([...tips].filter((t) => !CAMERA_TIP_EN[t])).toEqual([]);
  });

  it("giữ chữ Việt khi locale là vi, dịch khi là en", () => {
    const squat = EXERCISES.find((e) => e.id === "squat")!;
    expect(localizedExercise(squat, "vi").summary).toBe(squat.summary);
    expect(localizedExercise(squat, "en").summary).toBe(EXERCISE_EN.squat.summary);
    expect(localizedExercise(squat, "en").primary).toEqual(["Quads", "Glutes"]);
  });
});
