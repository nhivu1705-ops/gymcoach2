import { describe, expect, it } from "vitest";
import { estimatedOneRm, isLoadKg, isRir, parseLoadKg } from "@/lib/session/load";
import { createWorkout, workoutReducer, type SetStats } from "@/lib/session/workout";

const stats = (validReps: number): SetStats => ({ validReps, totalAttempts: validReps, faultCounts: {} });

describe("kiểm tra tạ và RIR", () => {
  it("tạ trong khoảng 0 đến 500 kg là hợp lệ", () => {
    expect(isLoadKg(0)).toBe(true);
    expect(isLoadKg(60)).toBe(true);
    expect(isLoadKg(501)).toBe(false);
    expect(isLoadKg(-1)).toBe(false);
    expect(isLoadKg(NaN)).toBe(false);
  });

  it("RIR là số nguyên từ 0 đến 10", () => {
    expect(isRir(0)).toBe(true);
    expect(isRir(10)).toBe(true);
    expect(isRir(2.5)).toBe(false);
    expect(isRir(11)).toBe(false);
  });
});

describe("parseLoadKg", () => {
  it("chấp nhận dấu phẩy và làm tròn một chữ số thập phân", () => {
    expect(parseLoadKg("62,5")).toBe(62.5);
    expect(parseLoadKg(" 60 ")).toBe(60);
    expect(parseLoadKg("61.27")).toBe(61.3);
  });

  it("trống hoặc sai thì trả null thay vì đoán", () => {
    expect(parseLoadKg("")).toBeNull();
    expect(parseLoadKg("abc")).toBeNull();
    expect(parseLoadKg("6000")).toBeNull();
  });
});

describe("estimatedOneRm (Epley)", () => {
  it("60 kg × 8 rep ra khoảng 76 kg", () => {
    expect(estimatedOneRm(60, 8)).toBe(76);
  });

  it("1 rep thì chính là tạ đó nhân 1,03", () => {
    expect(estimatedOneRm(100, 1)).toBe(103.3);
  });

  it("từ chối tạ bằng 0, rep ngoài 1 đến 10 và số thập phân", () => {
    expect(estimatedOneRm(0, 5)).toBeNull();
    expect(estimatedOneRm(60, 0)).toBeNull();
    expect(estimatedOneRm(60, 11)).toBeNull();
    expect(estimatedOneRm(60, 5.5)).toBeNull();
  });
});

describe("reducer ghi tạ và RIR cho hiệp vừa xong", () => {
  const atRest = () => {
    let s = workoutReducer(createWorkout("base"), { type: "START", goal: "base" });
    s = workoutReducer(s, { type: "CALIBRATED" });
    return workoutReducer(s, { type: "SET_DONE", stats: stats(8) });
  };

  it("hiệp mới chưa có tạ và RIR", () => {
    const r = atRest().records[0];
    expect(r.weightKg).toBeNull();
    expect(r.rir).toBeNull();
  });

  it("LOAD gán tạ và RIR cho đúng hiệp đang nghỉ", () => {
    const s = workoutReducer(atRest(), { type: "LOAD", weightKg: 62.5, rir: 2 });
    expect(s.records[0].weightKg).toBe(62.5);
    expect(s.records[0].rir).toBe(2);
  });

  it("LOAD với giá trị không hợp lệ bị đưa về null", () => {
    const s = workoutReducer(atRest(), { type: "LOAD", weightKg: 9999, rir: 42 });
    expect(s.records[0].weightKg).toBeNull();
    expect(s.records[0].rir).toBeNull();
  });

  it("LOAD không đổi state khi không ở giai đoạn nghỉ", () => {
    const active = workoutReducer(workoutReducer(createWorkout("base"), { type: "START", goal: "base" }), { type: "CALIBRATED" });
    expect(workoutReducer(active, { type: "LOAD", weightKg: 60, rir: 1 })).toBe(active);
  });
});
