import { describe, expect, it } from "vitest";
import { exerciseName } from "@/lib/session/plan";

describe("plan helpers", () => {
  it("lấy tên bài tập tiếng Việt từ cấu hình", () => {
    expect(exerciseName("squat")).toBe("Squat");
    expect(exerciseName("pushup")).toBe("Push-up");
  });
});
