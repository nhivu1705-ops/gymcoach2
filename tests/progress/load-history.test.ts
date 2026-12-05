import { describe, expect, it } from "vitest";
import { isSessionRecord, type SessionRecord } from "@/lib/progress/history";

const base = (): SessionRecord => ({
  id: "s1",
  startedAt: "2026-12-01T10:00:00.000Z",
  endedAt: "2026-12-01T10:20:00.000Z",
  goal: "base",
  sets: [
    { exercise: "squat", setNumber: 1, targetReps: 8, validReps: 8, totalAttempts: 8, feeling: "moderate", faultCounts: {} },
  ],
});

describe("lịch sử có tạ và RIR", () => {
  it("buổi cũ không có trường tạ vẫn hợp lệ, để sao lưu cũ vẫn khôi phục được", () => {
    expect(isSessionRecord(base())).toBe(true);
  });

  it("nhận tạ và RIR hợp lệ, cả null", () => {
    const r = base();
    r.sets[0] = { ...r.sets[0], weightKg: 62.5, rir: 2 };
    expect(isSessionRecord(r)).toBe(true);
    r.sets[0] = { ...r.sets[0], weightKg: null, rir: null };
    expect(isSessionRecord(r)).toBe(true);
  });

  it("loại bản ghi có tạ âm, tạ quá lớn hoặc RIR ngoài 0 đến 10", () => {
    const withLoad = (fields: Partial<SessionRecord["sets"][number]>) => {
      const r = base();
      r.sets[0] = { ...r.sets[0], ...fields };
      return isSessionRecord(r);
    };
    expect(withLoad({ weightKg: -5 })).toBe(false);
    expect(withLoad({ weightKg: 6000 })).toBe(false);
    expect(withLoad({ rir: 11 })).toBe(false);
    expect(withLoad({ rir: 1.5 })).toBe(false);
  });
});
