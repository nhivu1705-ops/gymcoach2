import { describe, expect, it } from "vitest";
import { bestOneRmByExercise, personalRecords } from "@/lib/progress/records";
import { monthGrid } from "@/lib/progress/calendar";
import { sessionAsText } from "@/lib/progress/copy-text";
import type { SessionRecord } from "@/lib/progress/history";
import { platesPerSide } from "@/lib/session/plates";

const s = (id: string, day: number, sets: SessionRecord["sets"]): SessionRecord => ({
  id,
  startedAt: new Date(2026, 11, day, 9).toISOString(),
  endedAt: new Date(2026, 11, day, 9, 20).toISOString(),
  goal: "base",
  sets,
});
const set = (exercise: SessionRecord["sets"][number]["exercise"], validReps: number, targetReps = 8): SessionRecord["sets"][number] => ({
  exercise, setNumber: 1, targetReps, validReps, totalAttempts: validReps, feeling: null, faultCounts: {},
});

describe("kỷ lục cá nhân", () => {
  it("lấy hiệp tốt nhất cho từng bài và ngày đạt", () => {
    const r = personalRecords([s("a", 1, [set("squat", 10)]), s("b", 3, [set("squat", 12), set("pushup", 5)])]);
    expect(r[0]).toEqual({ exercise: "squat", best: 12, date: "2026-12-03", hold: false });
    expect(r.map((x) => x.exercise)).toEqual(["squat", "pushup"]);
  });
  it("bỏ hiệp không có rep chuẩn", () => {
    expect(personalRecords([s("a", 1, [set("squat", 0)])])).toEqual([]);
  });
});

describe("lịch tháng", () => {
  it("tuần bắt đầu thứ Hai, đúng số ô và đánh dấu ngày đã tập", () => {
    // Tháng 12/2026 bắt đầu thứ Ba: có 1 ô trống đầu tuần
    const weeks = monthGrid(2026, 12, new Set(["2026-12-04"]), "2026-12-04");
    expect(weeks[0][0].key).toBeNull();
    expect(weeks[0][1].key).toBe("2026-12-01");
    const day4 = weeks.flat().find((c) => c.key === "2026-12-04")!;
    expect(day4.trained).toBe(true);
    expect(day4.today).toBe(true);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });
});

describe("sao chép buổi tập", () => {
  it("ghi tên bài, rep chuẩn trên mục tiêu và tổng kết", () => {
    const text = sessionAsText(s("a", 2, [set("squat", 7, 8), set("squat", 8, 8)]));
    expect(text).toContain("Squat: 7/8, 8/8");
    expect(text).toContain("Tổng: 15 rep chuẩn");
  });
});

describe("máy tính đĩa tạ", () => {
  it("60 kg với thanh 20 kg: mỗi bên 20 kg (một đĩa 20)", () => {
    const r = platesPerSide(60);
    expect(r.perSide).toEqual([20]);
    expect(r.achievedKg).toBe(60);
    expect(r.leftoverKg).toBe(0);
  });
  it("tải không khớp đĩa thì báo phần dư", () => {
    const r = platesPerSide(42.6, 20, [25, 20, 15, 10, 5, 2.5, 1.25]);
    expect(r.achievedKg).toBeLessThanOrEqual(42.6);
    expect(r.leftoverKg).toBeGreaterThanOrEqual(0);
  });
  it("tải nhỏ hơn thanh thì không có đĩa", () => {
    expect(platesPerSide(10).perSide).toEqual([]);
  });
});

describe("1RM ước lượng theo bài", () => {
  const wset = (exercise: SessionRecord["sets"][number]["exercise"], validReps: number, weightKg: number | null): SessionRecord["sets"][number] => ({
    ...set(exercise, validReps), weightKg,
  });
  it("chọn 1RM cao nhất và giữ tạ, rep đã dùng để tính", () => {
    const r = bestOneRmByExercise([
      s("a", 1, [wset("squat", 5, 100)]),
      s("b", 3, [wset("squat", 8, 90)]),
    ]);
    // 100 × (1 + 5/30) = 116.7 ; 90 × (1 + 8/30) = 114.0
    expect(r).toEqual([{ exercise: "squat", oneRm: 116.7, weightKg: 100, reps: 5, date: "2026-12-01" }]);
  });
  it("bỏ qua hiệp không ghi tạ, không có rep chuẩn, hoặc bài giữ tư thế", () => {
    const r = bestOneRmByExercise([
      s("a", 1, [wset("squat", 5, null), wset("squat", 0, 100), wset("plank", 30, 10)]),
    ]);
    expect(r).toEqual([]);
  });
  it("tạo 1RM cho nhiều bài và sắp xếp giảm dần", () => {
    const r = bestOneRmByExercise([s("a", 1, [wset("pushup", 10, 20), wset("squat", 5, 100)])]);
    expect(r.map((x) => x.exercise)).toEqual(["squat", "pushup"]);
  });
});
