import { describe, expect, it } from "vitest";
import { DEFAULT_ONBOARDING, hasBodyInfo, isOnboarding, loadOnboarding, saveOnboarding, ONBOARDING_KEY } from "@/lib/onboarding/onboarding";
import type { StorageLike } from "@/lib/storage";

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}
const valid = { ...DEFAULT_ONBOARDING, name: "Hanh" };

describe("bảng hỏi ban đầu", () => {
  it("chấp nhận dữ liệu hợp lệ có tên", () => {
    expect(isOnboarding(valid)).toBe(true);
  });
  it("bắt buộc có tên và tên không quá dài", () => {
    expect(isOnboarding({ ...valid, name: "   " })).toBe(false);
    expect(isOnboarding({ ...valid, name: "x".repeat(31) })).toBe(false);
  });
  it("cân nặng và thời gian rảnh phải nằm trong khoảng cho phép", () => {
    expect(isOnboarding({ ...valid, weightKg: 5 })).toBe(false);
    expect(isOnboarding({ ...valid, minutesPerSession: 10 })).toBe(false);
    expect(isOnboarding({ ...valid, minutesPerSession: 25 })).toBe(true);
  });
  it("từ chối số buổi ngoài 1–7 và trình độ lạ", () => {
    expect(isOnboarding({ ...valid, daysPerWeek: 0 })).toBe(false);
    expect(isOnboarding({ ...valid, daysPerWeek: 8 })).toBe(false);
    expect(isOnboarding({ ...valid, level: "pro" })).toBe(false);
  });
  it("từ chối vùng đau không có trong danh sách", () => {
    expect(isOnboarding({ ...valid, injuries: ["ankle"] })).toBe(false);
  });
  it("lưu rồi đọc lại đúng dữ liệu, khoá dùng phiên bản v2", () => {
    const store = memory();
    expect(saveOnboarding(valid, store)).toBe(true);
    expect(store.data.has(ONBOARDING_KEY)).toBe(true);
    expect(ONBOARDING_KEY).toContain("v2");
    expect(loadOnboarding(store)).toEqual(valid);
  });
  it("dữ liệu hỏng trong bộ nhớ thì coi như chưa hỏi", () => {
    const store = memory();
    store.setItem(ONBOARDING_KEY, "{hỏng");
    expect(loadOnboarding(store)).toBeNull();
  });
  it("dữ liệu cũ không có giới tính, tuổi, chiều cao vẫn hợp lệ", () => {
    expect(isOnboarding(valid)).toBe(true);
    expect(hasBodyInfo(valid)).toBe(false);
  });
  it("thông tin cơ thể, nếu có, phải nằm trong khoảng cho phép", () => {
    const body = { ...valid, sex: "female" as const, age: 25, heightCm: 160 };
    expect(isOnboarding(body)).toBe(true);
    expect(hasBodyInfo(body)).toBe(true);
    expect(isOnboarding({ ...body, sex: "other" })).toBe(false);
    expect(isOnboarding({ ...body, age: 13 })).toBe(false);
    expect(isOnboarding({ ...body, age: 25.5 })).toBe(false);
    expect(isOnboarding({ ...body, heightCm: 100 })).toBe(false);
  });
  it("các bước thói quen và mục tiêu bổ sung: giá trị lạ bị từ chối", () => {
    expect(isOnboarding({ ...valid, sleep: "9" })).toBe(false);
    expect(isOnboarding({ ...valid, avoidFoods: ["dairy", "beef"] })).toBe(false);
    expect(isOnboarding({ ...valid, extraGoals: "clothes" })).toBe(false);
    expect(isOnboarding({ ...valid, lifestyle: "office", sleep: "7-8", water: "mid", avoidFoods: [], pace: "steady", event: "none", extraGoals: ["clothes"] })).toBe(true);
  });
});
