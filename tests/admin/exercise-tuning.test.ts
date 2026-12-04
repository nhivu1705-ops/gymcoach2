import { describe, expect, it } from "vitest";
import { draftFrom, overrideFor, type DefaultExercise } from "@/lib/admin/exercise-tuning";

const def: DefaultExercise = {
  id: "squat",
  name: "Squat",
  mode: "reps",
  descendBelow: 150,
  ascendAbove: 160,
  goalAngle: 100,
  faults: [{ id: "torso", label: "Lưng", metric: "torso", when: "above", threshold: 50, cue: "x" }],
};

describe("draftFrom", () => {
  it("không có override thì lấy mặc định", () => {
    expect(draftFrom(def)).toEqual({ enabled: true, descendBelow: 150, ascendAbove: 160, goalAngle: 100, faults: { torso: 50 } });
  });
  it("lấy override khi có", () => {
    const d = draftFrom(def, { enabled: false, goalAngle: 110, faults: { torso: 40 } });
    expect(d).toEqual({ enabled: false, descendBelow: 150, ascendAbove: 160, goalAngle: 110, faults: { torso: 40 } });
  });
});

describe("overrideFor", () => {
  it("nháp đúng bằng mặc định thì không có override", () => {
    expect(overrideFor(def, draftFrom(def))).toBeNull();
  });
  it("chỉ giữ trường khác mặc định", () => {
    const d = { ...draftFrom(def), goalAngle: 105, faults: { torso: 50 } };
    expect(overrideFor(def, d)).toEqual({ goalAngle: 105 });
  });
  it("ghi nhận tắt bài và lỗi đổi ngưỡng", () => {
    const d = { ...draftFrom(def), enabled: false, faults: { torso: 45 } };
    expect(overrideFor(def, d)).toEqual({ enabled: false, faults: { torso: 45 } });
  });
  it("khôi phục đúng mặc định thì trở về không override", () => {
    const d = draftFrom(def, { goalAngle: 110 });
    expect(overrideFor(def, { ...d, goalAngle: 100 })).toBeNull();
  });
});
