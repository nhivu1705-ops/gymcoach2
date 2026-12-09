import { describe, expect, it } from "vitest";
import type { SessionRecord, SessionSet } from "@/lib/progress/history";
import { exercisesInWindow, minutesInWindow, sessionMinutes, sessionVolumeKg, sessionsInWindow, volumeInWindow } from "@/lib/progress/window-stats";

const set = (over: Partial<SessionSet> = {}): SessionSet => ({
  exercise: "squat",
  setNumber: 1,
  targetReps: 10,
  validReps: 10,
  totalAttempts: 10,
  feeling: null,
  faultCounts: {},
  weightKg: 40,
  ...over,
});

const session = (startedAt: string, sets: SessionSet[], endedAt?: string): SessionRecord => ({
  id: startedAt,
  startedAt,
  endedAt: endedAt ?? startedAt,
  goal: "base",
  sets,
});

// Giờ địa phương để test không phụ thuộc múi giờ máy chạy.
const NOW = new Date(2026, 11, 9, 12, 0);

describe("sessionVolumeKg", () => {
  it("sums weight times valid reps and skips sets without weight", () => {
    const s = session("2026-12-09T08:00:00", [set({ weightKg: 60, validReps: 8 }), set({ weightKg: null, validReps: 10 }), set({ weightKg: 20, validReps: 5 })]);
    expect(sessionVolumeKg(s)).toBe(580);
  });
  it("ignores zero, negative and non-finite weights", () => {
    const s = session("2026-12-09T08:00:00", [set({ weightKg: 0 }), set({ weightKg: -3 }), set({ weightKg: Number.NaN })]);
    expect(sessionVolumeKg(s)).toBe(0);
  });
});

describe("sessionMinutes", () => {
  it("floors the duration and returns 0 for bad ranges", () => {
    expect(sessionMinutes(session("2026-12-09T08:00:00", [], "2026-12-09T08:50:40"))).toBe(50);
    expect(sessionMinutes(session("2026-12-09T08:00:00", [], "2026-12-09T07:00:00"))).toBe(0);
    expect(sessionMinutes(session("bad", [], "2026-12-09T07:00:00"))).toBe(0);
  });
});

describe("sessionsInWindow", () => {
  it("includes today and exactly days-1 earlier days", () => {
    const sessions = [
      session("2026-12-02T09:00:00", []),
      session("2026-12-03T09:00:00", []),
      session("2026-12-09T09:00:00", []),
      session("2026-12-10T09:00:00", []),
    ];
    expect(sessionsInWindow(sessions, NOW, 7).map((s) => s.startedAt)).toEqual(["2026-12-03T09:00:00", "2026-12-09T09:00:00"]);
  });
  it("returns nothing for a non-positive or fractional window", () => {
    expect(sessionsInWindow([session("2026-12-09T09:00:00", [])], NOW, 0)).toEqual([]);
    expect(sessionsInWindow([session("2026-12-09T09:00:00", [])], NOW, 1.5)).toEqual([]);
  });
});

describe("window totals", () => {
  const sessions = [
    session("2026-12-09T08:00:00", [set({ weightKg: 60, validReps: 8, exercise: "pushup" })], "2026-12-09T08:50:00"),
    session("2026-12-08T08:00:00", [set({ weightKg: 40, validReps: 10, exercise: "squat" }), set({ exercise: "squat" })], "2026-12-08T08:40:00"),
    session("2026-11-01T08:00:00", [set({ weightKg: 100, validReps: 5, exercise: "lunge" })], "2026-11-01T09:30:00"),
  ];
  it("sums volume and minutes only inside the window", () => {
    expect(volumeInWindow(sessions, NOW, 7)).toBe(1280);
    expect(minutesInWindow(sessions, NOW, 7)).toBe(90);
  });
  it("counts distinct exercises inside the window", () => {
    expect(exercisesInWindow(sessions, NOW, 7)).toBe(2);
    expect(exercisesInWindow(sessions, NOW, 60)).toBe(3);
  });
});
