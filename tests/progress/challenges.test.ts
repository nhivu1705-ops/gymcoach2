import { describe, expect, it } from "vitest";
import { CHALLENGES, consecutiveDaysOf, earnedBadges, evaluateChallenges, totalValidOf } from "@/lib/progress/challenges";
import type { SessionRecord, SessionSet } from "@/lib/progress/history";

const NOW = new Date(2026, 11, 10, 12);
const dayAgo = (n: number) => new Date(2026, 11, 10 - n, 9).toISOString();
const set = (exercise: SessionSet["exercise"], validReps: number): SessionSet => ({
  exercise, setNumber: 1, targetReps: 10, validReps, totalAttempts: validReps, feeling: null, faultCounts: {},
});
const session = (n: number, sets: SessionSet[]): SessionRecord => ({
  id: `s${n}`, startedAt: dayAgo(n), endedAt: dayAgo(n), goal: "base", sets,
});

describe("chuỗi theo từng bài", () => {
  it("đếm ngày liên tiếp có bài đó đạt chuẩn", () => {
    const sessions = [session(0, [set("plank", 30)]), session(1, [set("plank", 25)]), session(2, [set("squat", 8)])];
    expect(consecutiveDaysOf(sessions, NOW, "plank")).toBe(2);
  });
  it("ngày có hiệp nhưng không có rep chuẩn không tính", () => {
    const sessions = [session(0, [set("plank", 0)])];
    expect(consecutiveDaysOf(sessions, NOW, "plank")).toBe(0);
  });
  it("cộng dồn số rep chuẩn của một bài qua các buổi", () => {
    const sessions = [session(0, [set("squat", 8), set("pushup", 5)]), session(3, [set("squat", 12)])];
    expect(totalValidOf(sessions, "squat")).toBe(20);
  });
});

describe("thử thách và huy hiệu", () => {
  it("chuỗi 7 ngày hoàn thành khi tập đủ 7 ngày liền", () => {
    const sessions = [0, 1, 2, 3, 4, 5, 6].map((n) => session(n, [set("squat", 8)]));
    const status = evaluateChallenges(sessions, NOW).find((s) => s.id === "streak-7")!;
    expect(status.progress).toBe(7);
    expect(status.done).toBe(true);
    expect(status.pct).toBe(100);
  });
  it("thanh tiến độ không vượt 100% khi đã vượt mục tiêu", () => {
    const sessions = [session(0, [set("squat", 600)])];
    const status = evaluateChallenges(sessions, NOW).find((s) => s.id === "squat-500")!;
    expect(status.done).toBe(true);
    expect(status.pct).toBe(100);
  });
  it("chưa có lịch sử thì không có huy hiệu nào", () => {
    const statuses = evaluateChallenges([], NOW);
    expect(statuses).toHaveLength(CHALLENGES.length);
    expect(earnedBadges(statuses)).toEqual([]);
  });
  it("huy hiệu chỉ gồm thử thách đã xong", () => {
    const sessions = [session(0, [set("pushup", 100)])];
    const badges = earnedBadges(evaluateChallenges(sessions, NOW));
    expect(badges.map((b) => b.id)).toEqual(["pushup-100"]);
  });
});
