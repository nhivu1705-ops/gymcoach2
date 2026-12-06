import { describe, expect, it } from "vitest";
import { buildShareCard, dateLabelOf } from "@/lib/progress/share";
import type { SessionRecord, SessionSet } from "@/lib/progress/history";

const NOW = new Date(2026, 11, 10, 12);
const set = (exercise: SessionSet["exercise"], validReps: number, totalAttempts: number): SessionSet => ({
  exercise, setNumber: 1, targetReps: 10, validReps, totalAttempts, feeling: null, faultCounts: {},
});

describe("dữ liệu thẻ chia sẻ", () => {
  const session: SessionRecord = {
    id: "a",
    startedAt: new Date(2026, 11, 10, 9).toISOString(),
    endedAt: new Date(2026, 11, 10, 9, 20).toISOString(),
    goal: "fatloss",
    sets: [set("squat", 8, 10), set("pushup", 6, 8)],
  };

  it("tính rep chuẩn tổng và tỷ lệ form", () => {
    const card = buildShareCard(session, [session], NOW);
    expect(card.validTotal).toBe(14);
    expect(card.formPct).toBe(Math.round((14 / 18) * 100));
  });

  it("tiêu đề lấy nhãn mục tiêu của buổi", () => {
    expect(buildShareCard(session, [session], NOW).title).toBe("Buổi Giảm cân");
  });

  it("liệt kê bài đã tập và các vùng cơ tương ứng", () => {
    const card = buildShareCard(session, [session], NOW);
    expect(card.exercises).toEqual(["Squat", "Push-up"]);
    const labels = card.regions.map((r) => r.label);
    expect(labels).toContain("Chân");
    expect(labels).toContain("Ngực");
  });

  it("ngày hiển thị theo dd/mm/yyyy", () => {
    expect(dateLabelOf(new Date(2026, 0, 5, 9).toISOString())).toBe("05/01/2026");
  });
});
