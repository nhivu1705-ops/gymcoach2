import { describe, expect, it } from "vitest";
import { daysBetween, daysSinceLastTraining, isReturnFromLayoff, LAYOFF_DAYS } from "@/lib/program/layoff";
import { buildProgram, weekParams, type ProgramInput } from "@/lib/program/program";
import type { SessionRecord } from "@/lib/progress/history";

const session = (startedAt: string): SessionRecord => ({
  id: startedAt,
  startedAt,
  endedAt: startedAt,
  goal: "base",
  sets: [],
});

describe("khoảng cách ngày", () => {
  it("đếm đúng qua tháng và năm", () => {
    expect(daysBetween("2026-12-01", "2026-12-15")).toBe(14);
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
    expect(daysBetween("2026-12-15", "2026-12-01")).toBe(-14);
  });

  it("trả về null khi ngày sai định dạng", () => {
    expect(daysBetween("", "2026-12-01")).toBeNull();
    expect(daysBetween("2026-13", "2026-12-01")).toBeNull();
  });
});

describe("quay lại sau nghỉ", () => {
  it("người chưa có buổi nào không được coi là nghỉ", () => {
    expect(daysSinceLastTraining([], "2026-12-05")).toBeNull();
    expect(isReturnFromLayoff([], "2026-12-05")).toBe(false);
  });

  it("nghỉ đúng ngưỡng thì được coi là quay lại", () => {
    const s = [session("2026-11-21T09:00:00")];
    expect(daysSinceLastTraining(s, "2026-12-05")).toBe(14);
    expect(isReturnFromLayoff(s, "2026-12-05")).toBe(true);
  });

  it("tập gần đây thì không phải quay lại", () => {
    const s = [session("2026-12-01T09:00:00"), session("2026-11-20T09:00:00")];
    expect(isReturnFromLayoff(s, "2026-12-05")).toBe(false);
  });

  it("dùng buổi tập gần nhất, không dùng buổi đầu tiên", () => {
    const s = [session("2026-10-01T09:00:00"), session("2026-12-04T09:00:00")];
    expect(daysSinceLastTraining(s, "2026-12-05")).toBe(1);
  });

  it("ngày hôm nay không hợp lệ thì không báo nghỉ", () => {
    expect(isReturnFromLayoff([session("2026-10-01T09:00:00")], "")).toBe(false);
  });
});

describe("lộ trình quay lại sau nghỉ", () => {
  const INPUT: ProgramInput = {
    goal: "muscle",
    level: "beginner",
    daysPerWeek: 3,
    minutesPerSession: 25,
    equipment: "floor",
    injuries: [],
    focus: [],
  };

  it("tuần 1 có số hiệp nhẹ hơn, rep giữ nguyên", () => {
    const base = weekParams("muscle", "squat", 0);
    const eased = weekParams("muscle", "squat", 0, true);
    expect(eased.sets).toBeLessThan(base.sets);
    expect(eased.sets).toBeGreaterThanOrEqual(1);
    expect(eased.target).toBe(base.target);
  });

  it("các tuần sau trở về mức bình thường", () => {
    expect(weekParams("muscle", "squat", 1, true)).toEqual(weekParams("muscle", "squat", 1));
  });

  it("buildProgram áp dụng khi bật, không áp dụng khi tắt", () => {
    const on = buildProgram({ ...INPUT, returnToTraining: true }, "p", "2026-12-05");
    const off = buildProgram({ ...INPUT }, "p", "2026-12-05");
    expect(on.weeks[0].days[0].items[0].sets).toBeLessThan(off.weeks[0].days[0].items[0].sets);
    expect(on.weeks[1].days[0].items[0].sets).toBe(off.weeks[1].days[0].items[0].sets);
  });
});
