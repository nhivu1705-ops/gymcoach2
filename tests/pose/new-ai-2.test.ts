import { describe, expect, it } from "vitest";
import { createRepCounter, type RepFrame } from "@/lib/pose/repCounter";
import { EXERCISES, validateExercise } from "@/lib/pose/exercises";
import { EXERCISES as LIBRARY } from "@/data/exercises";
import { FIGURES } from "@/data/figures";
import { squatPose } from "./fixtures";

const run = (id: keyof typeof EXERCISES, frames: ReturnType<typeof squatPose>[], dt = 100): RepFrame[] => {
  const c = createRepCounter(EXERCISES[id]);
  return frames.map((lm, i) => c.update(lm, i * dt));
};
const last = (rs: RepFrame[]) => rs[rs.length - 1];

describe("Squat ghế (chair-squat)", () => {
  it("cấu hình hợp lệ và có trong thư viện là bài AI, có minh hoạ", () => {
    expect(validateExercise(EXERCISES["chair-squat"])).toEqual([]);
    expect(LIBRARY.find((e) => e.id === "chair-squat")?.aiSupported).toBe(true);
    expect(FIGURES["chair-squat"]).toBeDefined();
  });
  it("ngồi sâu đến ghế với lưng thẳng: rep chuẩn", () => {
    const knees = [180, 170, 150, 130, 110, 95, 88, 95, 110, 130, 150, 165, 180, 180, 180];
    expect(last(run("chair-squat", knees.map((k) => squatPose({ knee: k, lean: 10 })))).validReps).toBe(1);
  });
  it("lưng đổ về trước quá 50° là lỗi nặng: không tính rep chuẩn", () => {
    const knees = [180, 170, 150, 130, 110, 95, 88, 95, 110, 130, 150, 165, 180, 180, 180];
    expect(last(run("chair-squat", knees.map((k) => squatPose({ knee: k, lean: 60 })))).validReps).toBe(0);
  });
});

describe("Chống tay sau ghế (tricep-dip)", () => {
  it("cấu hình hợp lệ và được đánh dấu là bài AI", () => {
    expect(validateExercise(EXERCISES["tricep-dip"])).toEqual([]);
    expect(LIBRARY.find((e) => e.id === "tricep-dip")?.aiSupported).toBe(true);
  });
});

describe("Đợt bài AI thứ hai", () => {
  it("gập bụng, bước lên bục, chống đẩy gập hông đều hợp lệ và được bật AI trong thư viện", () => {
    for (const id of ["crunch", "step-up", "pike-pushup"] as const) {
      expect(validateExercise(EXERCISES[id]), id).toEqual([]);
      expect(LIBRARY.find((e) => e.id === id)?.aiSupported, id).toBe(true);
      expect(FIGURES[id], id).toBeDefined();
    }
  });
});
