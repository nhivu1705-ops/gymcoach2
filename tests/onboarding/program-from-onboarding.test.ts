import { describe, expect, it } from "vitest";
import { buildProgram, PROGRAM_WEEKS, programInputFromOnboarding } from "@/lib/program/program";
import { DEFAULT_ONBOARDING } from "@/lib/onboarding/onboarding";

describe("lộ trình tạo ngay sau bảng hỏi", () => {
  it("giữ đúng mục tiêu, số buổi, thời gian, dụng cụ và vùng đau", () => {
    const o = { ...DEFAULT_ONBOARDING, goal: "muscle" as const, daysPerWeek: 4, minutesPerSession: 30, equipment: "gym" as const, injuries: ["knee" as const] };
    const input = programInputFromOnboarding(o);
    expect(input).toMatchObject({ goal: "muscle", daysPerWeek: 4, minutesPerSession: 30, equipment: "gym", injuries: ["knee"], focus: [] });
  });

  it("không dùng chung mảng vùng đau với bảng hỏi", () => {
    const o = { ...DEFAULT_ONBOARDING, injuries: ["knee" as const] };
    const input = programInputFromOnboarding(o);
    input.injuries.push("wrist");
    expect(o.injuries).toEqual(["knee"]);
  });

  it("sinh đủ 4 tuần, mỗi tuần đúng số buổi đã chọn, và mỗi buổi có bài", () => {
    const o = { ...DEFAULT_ONBOARDING, daysPerWeek: 3 };
    const p = buildProgram(programInputFromOnboarding(o), "test-id", "2026-12-07");
    expect(p.weeks).toHaveLength(PROGRAM_WEEKS);
    for (const w of p.weeks) {
      expect(w.days).toHaveLength(3);
      for (const d of w.days) expect(d.items.length).toBeGreaterThan(0);
    }
  });
});
