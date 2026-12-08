import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises";
import { filterExercises, normalize } from "@/lib/library/filter";
import { EXERCISES as AI_EXERCISES } from "@/lib/pose/exercises";

describe("dữ liệu thư viện", () => {
  it("có ít nhất 12 bài, mã duy nhất, đủ hướng dẫn và lỗi thường gặp", () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(12);
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    for (const e of EXERCISES) {
      expect(e.steps.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.mistakes.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.primary.length, e.id).toBeGreaterThan(0);
    }
  });

  it("các bài đánh dấu AI đều có cấu hình chấm form, mã khớp với thư viện", () => {
    const ai = EXERCISES.filter((e) => e.aiSupported).map((e) => e.id).sort();
    expect(ai).toEqual(
      [
        "bicep-curl", "donkey-kick", "glute-bridge", "high-knees", "jumping-jack", "lateral-raise", "lunge",
        "lying-leg-raise", "overhead-press", "plank", "pushup", "romanian-deadlift", "side-leg-raise", "squat",
        "sumo-squat", "wall-sit", "chair-squat", "tricep-dip",
        "crunch", "step-up", "pike-pushup",
        "single-leg-squat", "reverse-lunge", "split-squat", "single-leg-bridge", "single-leg-rdl",
        "decline-push-up", "close-grip-push-up", "kneeling-push-up", "hammer-curl", "concentration-curl",
        "zottman-curl", "front-raise", "dumbbell-row", "dumbbell-floor-press", "side-plank",
        "chair-pose", "warrior-two", "downward-dog", "child-pose", "seated-forward-fold",
        "hip-flexor-stretch", "quad-stretch", "knee-to-chest",
        "bench-press", "lat-pulldown", "seated-cable-row", "hip-thrust", "leg-press", "pull-up", "dips", "triceps-pushdown", "overhead-triceps-extension", "barbell-row", "deadlift", "inverted-row",
        "incline-push-up", "cossack-squat", "dead-bug", "mountain-climber", "tree-pose", "calf-stretch", "triangle-pose",
        "incline-dumbbell-press", "neutral-grip-dumbbell-press", "arnold-press", "dumbbell-fly", "incline-dumbbell-fly", "rear-delt-fly", "upright-row", "triceps-kickback",
      ].sort(),
    );
    for (const id of ai) expect(id in AI_EXERCISES).toBe(true);
  });

  it("mỗi nhóm cơ đều có ít nhất một bài", () => {
    for (const g of ["arms", "hips", "legs", "chest_back", "core", "fullbody"] as const) {
      expect(EXERCISES.some((e) => e.group === g), g).toBe(true);
    }
  });
});

describe("tìm kiếm và lọc", () => {
  it("bỏ dấu tiếng Việt khi tìm", () => {
    expect(normalize("Chống đẩy")).toBe("chong day");
    const found = filterExercises(EXERCISES, { query: "chong day", group: "all" });
    expect(found.map((e) => e.id)).toContain("pushup");
  });

  it("tìm theo tên tiếng Anh và tên nhóm cơ", () => {
    expect(filterExercises(EXERCISES, { query: "burpee", group: "all" }).map((e) => e.id)).toEqual(["burpee"]);
    expect(filterExercises(EXERCISES, { query: "mong", group: "all" }).length).toBeGreaterThan(1);
  });

  it("lọc theo nhóm và kết hợp với tìm kiếm", () => {
    const legs = filterExercises(EXERCISES, { query: "", group: "legs" });
    expect(legs.every((e) => e.group === "legs")).toBe(true);
    expect(filterExercises(EXERCISES, { query: "gập bụng", group: "core" }).map((e) => e.id)).toEqual(["crunch", "cable-crunch"]);
    expect(filterExercises(EXERCISES, { query: "squat", group: "chest_back" })).toEqual([]);
  });
});

describe("gợi ý camera cho bài AI", () => {
  it("mọi bài AI đều có góc camera và câu hướng dẫn", () => {
    for (const e of EXERCISES.filter((x) => x.aiSupported)) {
      expect(["side", "front"], e.id).toContain(e.cameraAngle);
      expect(e.cameraTip?.length ?? 0, e.id).toBeGreaterThan(10);
    }
  });
});
