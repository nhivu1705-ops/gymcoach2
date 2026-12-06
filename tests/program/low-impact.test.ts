import { describe, expect, it } from "vitest";
import { buildProgram, IMPACT_IDS, isProgram, usableExercises, type ProgramInput } from "@/lib/program/program";

const base: ProgramInput = {
  goal: "base",
  level: "beginner",
  daysPerWeek: 3,
  minutesPerSession: 25,
  equipment: "floor",
  injuries: [],
  focus: [],
};

describe("low-impact programs", () => {
  it("never schedules impact exercises, and every day still has work", () => {
    for (const level of ["beginner", "intermediate"] as const) {
      const program = buildProgram({ ...base, level, lowImpact: true }, "p1", "2026-12-06");
      for (const w of program.weeks) for (const d of w.days) expect(d.items.length).toBeGreaterThan(0);
      const ids = program.weeks.flatMap((w) => w.days.flatMap((d) => d.items.map((i) => i.exercise)));
      for (const id of ids) expect(IMPACT_IDS).not.toContain(id);
    }
  });

  it("keeps impact exercises when the option is off, with cardio focus", () => {
    const program = buildProgram({ ...base, level: "intermediate", focus: ["cardio"] }, "p2", "2026-12-06");
    const ids = program.weeks.flatMap((w) => w.days.flatMap((d) => d.items.map((i) => i.exercise)));
    expect(ids.some((id) => IMPACT_IDS.includes(id))).toBe(true);
  });

  it("replaces the cardio pool with non-jumping options when low impact is on", () => {
    const pool = usableExercises("cardio", { level: "intermediate", equipment: "floor", injuries: [], lowImpact: true });
    expect(pool.length).toBeGreaterThan(0);
    for (const id of pool) expect(IMPACT_IDS).not.toContain(id);
  });

  it("accepts the lowImpact flag in a saved program and rejects a non-boolean one", () => {
    const program = buildProgram({ ...base, lowImpact: true }, "p3", "2026-12-06");
    expect(isProgram(program)).toBe(true);
    expect(isProgram({ ...program, input: { ...program.input, lowImpact: "yes" } })).toBe(false);
  });
});
