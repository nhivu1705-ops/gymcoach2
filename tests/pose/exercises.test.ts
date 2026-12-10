import { issueVi } from "@/lib/pose/issue";
import { describe, expect, it } from "vitest";
import { EXERCISES, getExercise, validateExercise, type ExerciseConfig } from "@/lib/pose/exercises";
import { SQUAT } from "@/lib/pose/exercises/squat";
import { PUSHUP } from "@/lib/pose/exercises/pushup";

// Mọi cấu hình đăng ký phải hợp lệ, không chỉ squat và push-up
it("tất cả cấu hình đã đăng ký đều hợp lệ", () => {
  for (const cfg of Object.values(EXERCISES)) {
    expect(validateExercise(cfg), cfg.id).toEqual([]);
  }
});

describe("cấu hình bài tập", () => {
  it("squat và push-up hợp lệ", () => {
    expect(validateExercise(SQUAT)).toEqual([]);
    expect(validateExercise(PUSHUP)).toEqual([]);
  });

  it("mã bài tập duy nhất và tra cứu được", () => {
    expect(getExercise("squat").name).toBe("Squat");
    expect(getExercise("pushup").name).toBe("Push-up");
    expect(Object.keys(EXERCISES)).toHaveLength(113);
  });

  it("phát hiện cấu hình sai: thiếu primary, ngưỡng đảo, lỗi trỏ tới chỉ số không có", () => {
    const bad: ExerciseConfig = {
      ...SQUAT,
      metrics: { torso: SQUAT.metrics.torso } as unknown as ExerciseConfig["metrics"],
      descendBelow: 170,
      ascendAbove: 150,
      goalAngle: 175,
      faults: [{ ...SQUAT.faults[0], metric: "khongco", cue: "" }],
    };
    const errors = validateExercise(bad).map(issueVi);
    expect(errors.join(" ")).toContain("primary");
    expect(errors.join(" ")).toContain("descendBelow");
    expect(errors.join(" ")).toContain("goalAngle");
    expect(errors.join(" ")).toContain("khongco");
    expect(errors.join(" ")).toContain("câu nhắc");
  });
});
