import { describe, expect, it } from "vitest";
import { dayDiff, isValidChange, RECOVERY_DAYS, trainingLoadOn, type TempChange } from "@/lib/session/temporary";

const ill: TempChange = { kind: "illness", start: "2026-12-10", end: "2026-12-12" };

describe("trainingLoadOn", () => {
  it("không có thay đổi thì tải bình thường", () => {
    expect(trainingLoadOn("2026-12-10", [])).toEqual({ load: 1, kind: null });
  });

  it("ốm: nghỉ hẳn trong khoảng ngày", () => {
    expect(trainingLoadOn("2026-12-11", [ill])).toEqual({ load: 0, kind: "illness" });
  });

  it("ốm xong: 7 ngày đầu ở 70%, rồi về bình thường", () => {
    expect(trainingLoadOn("2026-12-13", [ill])).toEqual({ load: 0.7, kind: "illness" });
    expect(trainingLoadOn("2026-12-12", [ill]).load).toBe(0);
    const lastRecovery = new Date(Date.UTC(2026, 11, 12 + RECOVERY_DAYS)).toISOString().slice(0, 10);
    expect(trainingLoadOn(lastRecovery, [ill]).load).toBe(0.7);
    const after = new Date(Date.UTC(2026, 11, 13 + RECOVERY_DAYS)).toISOString().slice(0, 10);
    expect(trainingLoadOn(after, [ill])).toEqual({ load: 1, kind: null });
  });

  it("đi công tác không đổi tải", () => {
    const travel: TempChange = { kind: "travel", start: "2026-12-14", end: "2026-12-16" };
    expect(trainingLoadOn("2026-12-15", [travel])).toEqual({ load: 1, kind: null });
  });

  it("tuần nghỉ giảm tải còn 60% trong khoảng ngày", () => {
    const deload: TempChange = { kind: "deload", start: "2026-12-20", end: "2026-12-26" };
    expect(trainingLoadOn("2026-12-22", [deload])).toEqual({ load: 0.6, kind: "deload" });
  });

  it("nhiều thay đổi cùng lúc: lấy mức thấp nhất", () => {
    const deload: TempChange = { kind: "deload", start: "2026-12-11", end: "2026-12-11" };
    expect(trainingLoadOn("2026-12-11", [deload, ill]).load).toBe(0);
  });

  it("bỏ qua thay đổi có ngày sai", () => {
    expect(trainingLoadOn("2026-12-11", [{ kind: "illness", start: "2026-12-12", end: "2026-12-10" }])).toEqual({ load: 1, kind: null });
    expect(trainingLoadOn("2026-12-11", [{ kind: "illness", start: "bad", end: "2026-12-12" }])).toEqual({ load: 1, kind: null });
  });
});

describe("dayDiff và isValidChange", () => {
  it("đếm ngày đúng qua tháng", () => {
    expect(dayDiff("2026-12-30", "2027-01-02")).toBe(3);
    expect(isValidChange(ill)).toBe(true);
  });
});
