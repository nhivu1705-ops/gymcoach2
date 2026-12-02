import { describe, expect, it } from "vitest";
import { levelFor, muscleHeatStats, windowKeys, EXERCISE_REGIONS } from "@/lib/progress/heatmap";
import type { SessionRecord, SessionSet } from "@/lib/progress/history";
import { EXERCISES } from "@/lib/pose/exercises";

const set = (exercise: SessionSet["exercise"]): SessionSet => ({
  exercise,
  setNumber: 1,
  targetReps: 8,
  validReps: 8,
  totalAttempts: 8,
  feeling: null,
  faultCounts: {},
});

// Giờ địa phương để khoá ngày không lệch khi chạy ở múi giờ khác
const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 9).toISOString();
const session = (startedAt: string, exercises: SessionSet["exercise"][]): SessionRecord => ({
  id: startedAt,
  startedAt,
  endedAt: startedAt,
  goal: "base",
  sets: exercises.map(set),
});

describe("khoảng ngày", () => {
  it("lấy đúng N ngày kết thúc tại hôm nay", () => {
    expect(windowKeys("2026-12-10", 3)).toEqual(["2026-12-08", "2026-12-09", "2026-12-10"]);
  });
  it("qua tháng và năm vẫn đúng", () => {
    expect(windowKeys("2027-01-02", 3)).toEqual(["2026-12-31", "2027-01-01", "2027-01-02"]);
  });
});

describe("mức màu theo số ngày", () => {
  it("0 ngày là chưa tập, 1 ngày là đậm, từ 2 ngày là nhạt", () => {
    expect(levelFor(0)).toBe("untrained");
    expect(levelFor(1)).toBe("low");
    expect(levelFor(2)).toBe("high");
    expect(levelFor(5)).toBe("high");
  });
});

describe("thống kê bản đồ nhóm cơ", () => {
  it("mọi bài AI đều có vùng cơ khai báo", () => {
    for (const id of Object.keys(EXERCISES)) expect(EXERCISE_REGIONS[id as keyof typeof EXERCISE_REGIONS].length, id).toBeGreaterThan(0);
  });

  it("đếm hiệp và ngày riêng cho từng vùng trong 7 ngày gần nhất", () => {
    const sessions = [
      session(at(2026, 12, 10), ["squat", "squat"]),
      session(at(2026, 12, 8), ["pushup"]),
    ];
    const stats = muscleHeatStats(sessions, "2026-12-10", 7);
    const legs = stats.find((s) => s.id === "legs")!;
    expect(legs.sets).toBe(2);
    expect(legs.days).toBe(1);
    expect(legs.level).toBe("low");
    const chest = stats.find((s) => s.id === "chest")!;
    expect(chest.sets).toBe(1);
    expect(chest.level).toBe("low");
    expect(stats.find((s) => s.id === "back")!.level).toBe("untrained");
  });

  it("buổi ngoài cửa sổ 7 ngày không được tính", () => {
    const old = [session(at(2026, 12, 1), ["squat"])];
    const stats = muscleHeatStats(old, "2026-12-10", 7);
    expect(stats.every((s) => s.sets === 0 && s.level === "untrained")).toBe(true);
  });

  it("cùng một vùng tập nhiều ngày thì mức nhạt", () => {
    const sessions = [session(at(2026, 12, 9), ["lunge"]), session(at(2026, 12, 10), ["squat"])];
    const legs = muscleHeatStats(sessions, "2026-12-10").find((s) => s.id === "legs")!;
    expect(legs.days).toBe(2);
    expect(legs.level).toBe("high");
  });
});
