import { describe, expect, it } from "vitest";
import { BASE_EXERCISES, EXERCISES, applyRuntimeTuning, getCueCooldownMs, isExerciseEnabled } from "@/lib/pose/exercises";
import { applyTuning, DEFAULT_TUNING_FILE, parseTuningFile, validateExerciseTuning, validateTuningFile } from "@/lib/pose/tuning";
import { SQUAT } from "@/lib/pose/exercises/squat";

describe("applyTuning", () => {
  it("không đổi cấu hình gốc và chỉ thay trường được tinh chỉnh", () => {
    const out = applyTuning(SQUAT, { goalAngle: 110, faults: { torso: 40 } });
    expect(out.goalAngle).toBe(110);
    expect(out.faults.find((f) => f.id === "torso")?.threshold).toBe(40);
    expect(out.descendBelow).toBe(SQUAT.descendBelow);
    expect(SQUAT.goalAngle).toBe(100);
  });
  it("không tinh chỉnh thì trả về đúng cấu hình gốc", () => {
    expect(applyTuning(SQUAT, undefined)).toBe(SQUAT);
  });
});

describe("validateExerciseTuning", () => {
  it("nhận tinh chỉnh hợp lệ", () => {
    expect(validateExerciseTuning(SQUAT, { goalAngle: 110 }).ok).toBe(true);
  });
  it("từ chối góc ngoài khoảng cho phép", () => {
    expect(validateExerciseTuning(SQUAT, { goalAngle: 10 }).ok).toBe(false);
  });
  it("từ chối khi goal không nhỏ hơn descend (bài không đếm được rep)", () => {
    expect(validateExerciseTuning(SQUAT, { goalAngle: 160 }).ok).toBe(false);
  });
  it("từ chối lỗi không tồn tại", () => {
    expect(validateExerciseTuning(SQUAT, { faults: { khong_co: 5 } }).ok).toBe(false);
  });
  it("từ chối kiểu sai", () => {
    expect(validateExerciseTuning(SQUAT, { enabled: "có" }).ok).toBe(false);
    expect(validateExerciseTuning(SQUAT, null).ok).toBe(false);
  });
});

describe("parseTuningFile (không bao giờ ném lỗi)", () => {
  it("dữ liệu rác trả về mặc định", () => {
    expect(parseTuningFile("rác", BASE_EXERCISES)).toEqual(DEFAULT_TUNING_FILE);
    expect(parseTuningFile(null, BASE_EXERCISES)).toEqual(DEFAULT_TUNING_FILE);
  });
  it("bỏ bài lạ và bài sai, giữ bài đúng", () => {
    const file = parseTuningFile(
      { cueCooldownMs: 4000, exercises: { squat: { goalAngle: 110 }, khong_co: { goalAngle: 100 }, pushup: { goalAngle: 9999 } } },
      BASE_EXERCISES,
    );
    expect(file.cueCooldownMs).toBe(4000);
    expect(Object.keys(file.exercises)).toEqual(["squat"]);
  });
  it("cooldown ngoài khoảng thì dùng mặc định", () => {
    expect(parseTuningFile({ cueCooldownMs: 1 }, BASE_EXERCISES).cueCooldownMs).toBe(DEFAULT_TUNING_FILE.cueCooldownMs);
  });
});

describe("validateTuningFile", () => {
  it("báo đủ lỗi khi lưu", () => {
    const r = validateTuningFile({ cueCooldownMs: 0, exercises: { squat: { goalAngle: 10 } } }, BASE_EXERCISES);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.length).toBe(2);
    if (!r.ok) expect(r.errors.map((e) => e.key)).toEqual(["tune.cooldown", "tune.angle"]);
  });
});

describe("applyRuntimeTuning", () => {
  it("áp tinh chỉnh vào bảng đang dùng, bật/tắt bài và cooldown", () => {
    applyRuntimeTuning({ cueCooldownMs: 5000, exercises: { squat: { goalAngle: 112, enabled: false } } });
    expect(EXERCISES.squat.goalAngle).toBe(112);
    expect(isExerciseEnabled("squat")).toBe(false);
    expect(getCueCooldownMs()).toBe(5000);
    // Trả về mặc định: bài và cooldown trở lại như cũ
    applyRuntimeTuning(DEFAULT_TUNING_FILE);
    expect(EXERCISES.squat.goalAngle).toBe(SQUAT.goalAngle);
    expect(isExerciseEnabled("squat")).toBe(true);
    expect(getCueCooldownMs()).toBe(3000);
  });
});
