import { describe, expect, it } from "vitest";
import { doubleProgression, REP_RANGE } from "@/lib/session/double-progression";
import { deloadAdvice, DELOAD_WINDOW } from "@/lib/session/deload";
import { goalProgress, loadGoals, saveGoals, EXERCISE_GOALS_KEY } from "@/lib/progress/goals";
import { haversine, summarizeTrack } from "@/lib/cardio/activity";
import type { SessionRecord, SessionSet } from "@/lib/progress/history";
import { memoryStore } from "../helpers";

const set = (exercise: SessionSet["exercise"], validReps: number, totalAttempts = validReps, feeling: SessionSet["feeling"] = "moderate"): SessionSet => ({
  exercise, setNumber: 1, targetReps: 8, validReps, totalAttempts, feeling, faultCounts: {},
});
const sess = (id: string, day: number, sets: SessionSet[]): SessionRecord => ({
  id, startedAt: new Date(2026, 11, day, 9).toISOString(), endedAt: new Date(2026, 11, day, 9, 20).toISOString(), goal: "base", sets,
});

describe("gợi ý tăng khối lượng", () => {
  it("mọi hiệp đạt đỉnh khoảng thì gợi ý tăng", () => {
    const r = doubleProgression([sess("a", 1, [set("pushup", REP_RANGE.high), set("pushup", REP_RANGE.high + 1)])], "pushup");
    expect(r.action).toBe("increase");
  });
  it("có hiệp dưới đáy thì giữ nguyên", () => {
    const r = doubleProgression([sess("a", 1, [set("pushup", REP_RANGE.low - 2)])], "pushup");
    expect(r.action).toBe("hold");
  });
  it("chưa có dữ liệu thì không gợi ý", () => {
    expect(doubleProgression([], "pushup").action).toBe("none");
  });
});

describe("nghỉ nhẹ tự động", () => {
  it("form dưới 70% ba buổi liền thì khuyên nghỉ nhẹ", () => {
    const sessions = [1, 2, 3].map((d) => sess(`s${d}`, d, [set("squat", 4, 10)]));
    expect(deloadAdvice(sessions).recommend).toBe(true);
  });
  it("ít hơn ba buổi thì chưa khuyên", () => {
    const sessions = Array.from({ length: DELOAD_WINDOW - 1 }, (_, i) => sess(`s${i}`, i + 1, [set("squat", 4, 10)]));
    expect(deloadAdvice(sessions).recommend).toBe(false);
  });
  it("form tốt thì không khuyên nghỉ", () => {
    const sessions = [1, 2, 3].map((d) => sess(`s${d}`, d, [set("squat", 9, 10)]));
    expect(deloadAdvice(sessions).recommend).toBe(false);
  });
});

describe("mục tiêu theo bài", () => {
  it("lưu và đọc lại mục tiêu, bỏ dữ liệu sai", () => {
    const store = memoryStore();
    saveGoals({ squat: 100 }, store);
    expect(loadGoals(store)).toEqual({ squat: 100 });
    store.setItem(EXERCISE_GOALS_KEY, '{"squat":"abc"}');
    expect(loadGoals(store)).toEqual({});
  });
  it("tiến độ tính trên tổng rep chuẩn và không vượt 100%", () => {
    const p = goalProgress({ squat: 20 }, [sess("a", 1, [set("squat", 15)]), sess("b", 2, [set("squat", 15)])]);
    expect(p[0]).toEqual({ exercise: "squat", target: 20, done: 30, pct: 100 });
  });
});

describe("file GPX và TCX", () => {
  it("khoảng cách hai điểm gần nhau đúng cỡ", () => {
    // Khoảng 0.001 độ vĩ tuyến ≈ 111 m
    const d = haversine({ lat: 21.0, lon: 105.8 }, { lat: 21.001, lon: 105.8 });
    expect(d).toBeGreaterThan(105);
    expect(d).toBeLessThan(115);
  });
  it("tóm tắt quãng đường, thời gian và tốc độ trung bình", () => {
    const t0 = Date.UTC(2026, 11, 1, 6);
    const a = summarizeTrack("Chạy sáng", [
      { lat: 21.0, lon: 105.8, timeMs: t0 },
      { lat: 21.001, lon: 105.8, timeMs: t0 + 60000 },
      { lat: 21.002, lon: 105.8, timeMs: t0 + 120000 },
    ], "x")!;
    expect(a.durationSec).toBe(120);
    expect(a.distanceM).toBeGreaterThan(210);
    expect(a.avgSpeed).toBeGreaterThan(1.5);
  });
  it("ít hơn hai điểm thì không tạo buổi", () => {
    expect(summarizeTrack("x", [{ lat: 1, lon: 1 }], "x")).toBeNull();
  });
});
