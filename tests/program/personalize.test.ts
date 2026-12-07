import { describe, expect, it } from "vitest";
import { buildProgram, isProgram, programInputFromOnboarding, weekParams, type ProgramInput } from "@/lib/program/program";
import { DEFAULT_ONBOARDING } from "@/lib/onboarding/onboarding";

const INPUT: ProgramInput = { goal: "muscle", level: "intermediate", daysPerWeek: 3, minutesPerSession: 45, equipment: "gym", injuries: [], focus: [] };

describe("tốc độ đạt mục tiêu", () => {
  it("chậm thì tuần 3 không tăng rep, vừa phải thì tăng như cũ, nhanh thì tăng gấp đôi", () => {
    const base = weekParams("muscle", "squat", 0).target;
    expect(weekParams("muscle", "squat", 2, false, "steady").target).toBe(base);
    const moderate = weekParams("muscle", "squat", 2, false, "moderate").target;
    expect(moderate).toBeGreaterThan(base);
    expect(weekParams("muscle", "squat", 2, false, "fast").target - base).toBe(2 * (moderate - base));
  });
  it("không chọn tốc độ thì giữ hành vi vừa phải", () => {
    expect(weekParams("muscle", "squat", 2)).toEqual(weekParams("muscle", "squat", 2, false, "moderate"));
  });
  it("bảng hỏi chuyển tốc độ sang lộ trình", () => {
    const p = programInputFromOnboarding({ ...DEFAULT_ONBOARDING, name: "Nhi", pace: "fast" });
    expect(p.pace).toBe("fast");
  });
});

describe("giấc ngủ ít", () => {
  it("ngủ dưới 5 tiếng thì tuần 1 chỉ bằng một nửa số hiệp", () => {
    const p = programInputFromOnboarding({ ...DEFAULT_ONBOARDING, name: "Nhi", sleep: "lt5" });
    expect(p.gentleStart).toBe(true);
    const gentle = buildProgram(p, "p", "2026-12-07");
    const normal = buildProgram(INPUT, "p", "2026-12-07");
    expect(gentle.weeks[0].days[0].items[0].sets).toBeLessThan(normal.weeks[0].days[0].items[0].sets);
  });
  it("ngủ đủ thì không đặt cờ nhẹ tuần đầu", () => {
    expect(programInputFromOnboarding({ ...DEFAULT_ONBOARDING, name: "Nhi", sleep: "7-8" }).gentleStart).toBeUndefined();
  });
});

describe("lộ trình lưu được và kiểm tra lại được", () => {
  it("lộ trình có tốc độ và cờ nhẹ đọc lại đúng", () => {
    const p = buildProgram({ ...INPUT, pace: "fast", gentleStart: true }, "p", "2026-12-07");
    expect(isProgram(JSON.parse(JSON.stringify(p)))).toBe(true);
  });
  it("tốc độ lạ trong dữ liệu đã lưu bị từ chối", () => {
    const p = JSON.parse(JSON.stringify(buildProgram(INPUT, "p", "2026-12-07")));
    p.input.pace = "turbo";
    expect(isProgram(p)).toBe(false);
  });
});
