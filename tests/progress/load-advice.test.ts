import { describe, expect, it } from "vitest";
import { adviceReason, loadAdvice, LOAD_STEP_KG } from "@/lib/progress/load-advice";
import type { SessionRecord, SessionSet } from "@/lib/progress/history";

const set = (over: Partial<SessionSet> = {}): SessionSet => ({
  exercise: "squat",
  setNumber: 1,
  targetReps: 8,
  validReps: 8,
  totalAttempts: 8,
  feeling: "moderate",
  faultCounts: {},
  weightKg: 20,
  rir: 2,
  ...over,
});

const session = (id: string, startedAt: string, sets: SessionSet[]): SessionRecord => ({
  id,
  startedAt,
  endedAt: startedAt,
  goal: "muscle",
  sets,
});

describe("loadAdvice", () => {
  it("không có dữ liệu tạ thì không gợi ý", () => {
    const s = session("a", "2026-12-01T10:00:00Z", [set({ weightKg: null })]);
    expect(loadAdvice([s], "squat", 8)).toBeNull();
    expect(loadAdvice([], "squat", 8)).toBeNull();
  });

  it("đạt đủ rep ở mọi hiệp và còn dư RIR thì tăng một bước", () => {
    const s = session("a", "2026-12-01T10:00:00Z", [set({ setNumber: 1 }), set({ setNumber: 2 })]);
    const a = loadAdvice([s], "squat", 8);
    expect(a?.kind).toBe("increase");
    expect(a?.weightKg).toBe(20 + LOAD_STEP_KG);
    expect(a?.lastKg).toBe(20);
  });

  it("một hiệp chưa đủ rep thì không tăng", () => {
    const s = session("a", "2026-12-01T10:00:00Z", [set({ setNumber: 1 }), set({ setNumber: 2, validReps: 6 })]);
    const a = loadAdvice([s], "squat", 8);
    expect(a?.kind).not.toBe("increase");
  });

  it("RIR dưới 2 thì không tăng", () => {
    const s = session("a", "2026-12-01T10:00:00Z", [set({ rir: 1 })]);
    expect(loadAdvice([s], "squat", 8)?.kind).toBe("hold");
  });

  it("RIR 0 hoặc làm dưới nửa mục tiêu thì giữ nguyên tạ", () => {
    const zero = session("a", "2026-12-01T10:00:00Z", [set({ rir: 0 })]);
    expect(loadAdvice([zero], "squat", 8)).toMatchObject({ kind: "hold", weightKg: 20 });
    const low = session("b", "2026-12-01T10:00:00Z", [set({ validReps: 3, rir: null })]);
    expect(loadAdvice([low], "squat", 8)).toMatchObject({ kind: "hold", weightKg: 20 });
  });

  it("không có RIR thì đạt đủ rep vẫn tăng", () => {
    const s = session("a", "2026-12-01T10:00:00Z", [set({ rir: null })]);
    expect(loadAdvice([s], "squat", 8)?.kind).toBe("increase");
  });

  it("dùng buổi gần nhất có bài đó, không dùng buổi cũ hơn", () => {
    const old = session("old", "2026-11-01T10:00:00Z", [set({ weightKg: 10 })]);
    const recent = session("new", "2026-12-01T10:00:00Z", [set({ weightKg: 30 })]);
    expect(loadAdvice([recent, old], "squat", 8)?.lastKg).toBe(30);
  });

  it("chỉ xét tạ của bài được hỏi", () => {
    const s = session("a", "2026-12-01T10:00:00Z", [set({ exercise: "pushup", weightKg: 50 })]);
    expect(loadAdvice([s], "squat", 8)).toBeNull();
  });

  it("lý do ghi rõ số liệu lần trước và tạ đề xuất", () => {
    const a = loadAdvice([session("a", "2026-12-01T10:00:00Z", [set()])], "squat", 8);
    expect(a).not.toBeNull();
    const text = adviceReason(a!);
    expect(text).toContain("20 kg");
    expect(text).toContain("8/8");
    expect(text).toContain("22.5 kg");
  });
});
